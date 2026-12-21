import {GoogleAuth} from 'google-auth-library';
import {z} from 'zod/v4';
import {StorageError} from '../store';
import type {SavedRationale} from './order-rationale';
import {rationaleSheetBatch} from './regional-sheet-layout';

const spreadsheetId=z.string().regex(/^[a-zA-Z0-9_-]{20,200}$/);
const spreadsheetSettings=z.record(z.string(),z.record(z.string(),spreadsheetId));
const auth=new GoogleAuth({scopes:['https://www.googleapis.com/auth/spreadsheets']});

export function regionalSheet(campaign:string,region:string) {
  try {
    const settings=spreadsheetSettings.parse(JSON.parse(process.env.FINAL_FORE_REGIONAL_SHEETS||'{}'));
    return Object.hasOwn(settings,campaign)&&Object.hasOwn(settings[campaign],region)?settings[campaign][region]:undefined;
  } catch {
    return undefined;
  }
}

export async function regionalSheetAccess(id:string) {
  let client;
  try { client=await auth.getClient(); }
  catch { throw new StorageError('Google Sheets credentials are unavailable on the app server.'); }
  const url='https://sheets.googleapis.com/v4/spreadsheets/'+spreadsheetId.parse(id);
  return {
    async read(includeChartSpecs=false) {
      try {
        const response=await client.request({url,params:{fields:
          'spreadsheetId,namedRanges(namedRangeId,name,range),sheets(properties(sheetId,title,gridProperties(rowCount,columnCount)),charts(chartId,position,spec'+
            (includeChartSpecs?'':'(altText)')+'))',
        },timeout:15000,retry:false});
        return response.data;
      } catch {
        throw new StorageError('Unable to read the regional spreadsheet. Check the app’s Google Sheets access.');
      }
    },
    async readValues(ranges:string[]) {
      if(!ranges.length)return [];
      try {
        const params=new URLSearchParams({valueRenderOption:'UNFORMATTED_VALUE'});
        for(const range of ranges)params.append('ranges',range);
        const response=await client.request({url:url+'/values:batchGet?'+params,timeout:15000,retry:false});
        const {valueRanges}=z.object({valueRanges:z.array(z.object({
          values:z.array(z.array(z.union([z.string(),z.number(),z.boolean(),z.null()]))).default([]),
        }))}).parse(response.data);
        if(valueRanges.length!==ranges.length)throw Error('Incomplete regional spreadsheet response.');
        return valueRanges.map(range=>range.values);
      } catch {
        throw new StorageError('Unable to read the published Mid rationales.');
      }
    },
    async write(requests:Record<string,unknown>[]) {
      try { await client.request({url:url+':batchUpdate',method:'POST',data:{requests},timeout:20000,retry:false}); }
      catch { throw new StorageError('The Google Sheet update could not be confirmed. Open the sheet to check before trying again.'); }
    },
  };
}

export async function writeRegionalRationale(id:string,marketId:string,marketTitle:string,rationale:SavedRationale,
  stale:boolean,assertCurrent:()=>Promise<void>,
  mirror?:(metadata:unknown,charts:ReturnType<typeof rationaleSheetBatch>['publishedCharts'])=>Record<string,unknown>[]) {
  const sheet=await regionalSheetAccess(id);
  const spreadsheet=await sheet.read();
  const {requests,sheetId,rowNumber,publishedCharts}=rationaleSheetBatch(spreadsheet,marketId,marketTitle,rationale,stale);
  const mirrored=mirror?.(spreadsheet,publishedCharts)??[];
  await assertCurrent();
  await sheet.write([...requests,...mirrored]);
  return 'https://docs.google.com/spreadsheets/d/'+id+'/edit#gid='+sheetId+'&range=A'+rowNumber;
}
