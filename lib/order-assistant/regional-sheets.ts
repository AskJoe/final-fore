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

export async function writeRegionalRationale(id:string,marketId:string,marketTitle:string,rationale:SavedRationale,
  stale:boolean,assertCurrent:()=>Promise<void>) {
  let client;
  try { client=await auth.getClient(); }
  catch { throw new StorageError('Google Sheets credentials are unavailable on the app server.'); }
  const url='https://sheets.googleapis.com/v4/spreadsheets/'+spreadsheetId.parse(id);
  let spreadsheet;
  try {
    const response=await client.request({url,params:{
      fields:'namedRanges(name,range),sheets(properties(sheetId,gridProperties(rowCount,columnCount)),charts(chartId,spec(altText)))',
    },timeout:15000,retry:false});
    spreadsheet=response.data;
  } catch {
    throw new StorageError('Unable to read the regional spreadsheet. Check the app’s Google Sheets access.');
  }
  const {requests,sheetId,rowNumber}=rationaleSheetBatch(spreadsheet,marketId,marketTitle,rationale,stale);
  await assertCurrent();
  try {
    await client.request({url:url+':batchUpdate',method:'POST',data:{requests},timeout:15000,retry:false});
  } catch {
    throw new StorageError('The Google Sheet update could not be confirmed. Open the sheet to check before trying again.');
  }
  return 'https://docs.google.com/spreadsheets/d/'+id+'/edit#gid='+sheetId+'&range=A'+rowNumber;
}
