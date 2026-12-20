import {createHash} from 'node:crypto';
import {z} from 'zod/v4';
import {InputError} from '../domain/types';
import {StorageError} from '../store';
import {rationaleMetricLabels,rationaleMetricOrder,rationaleScopeNames,type SavedRationale} from './order-rationale';

const visibleColumns=15;
const reportColumns=5;
const sectionRows=33;
// A proposal and its baseline can each contain up to 200 placement lines.
const chartRows=407;
const rowHeight=24;
const navy={red:0.125,green:0.2,blue:0.3};
const paleBlue={red:0.906,green:0.937,blue:0.976};
const white={red:1,green:1,blue:1};
const colors=[{red:0.35,green:0.37,blue:0.44},{red:0.63,green:0,blue:0.40}];
const marketKey=(id:string)=>id.replaceAll('-','_');
const marketRangeName=(id:string)=>'ff_market_'+marketKey(id);
const dataRangeName=(id:string)=>'ff_chart_'+marketKey(id);

type Request=Record<string,unknown>;
type Value=string|number|null;
type GridRange={sheetId:number;startRowIndex:number;endRowIndex:number;startColumnIndex:number;endColumnIndex:number};
const grid=(sheetId:number,startRowIndex:number,endRowIndex:number,startColumnIndex:number,endColumnIndex:number):GridRange=>
  ({sheetId,startRowIndex,endRowIndex,startColumnIndex,endColumnIndex});
function cells(range:GridRange,rows:Value[][]):Request {
  const width=range.endColumnIndex-range.startColumnIndex;
  const count=range.endRowIndex-range.startRowIndex;
  if(rows.length>count||rows.some(row=>row.length>width))throw new InputError('The report does not fit its market section.');
  return {updateCells:{range,fields:'userEnteredValue',rows:rows.map(row=>({values:
    Array.from({length:width},(_,index)=>{
      const value=row[index];
      return value==null?{}:{userEnteredValue:typeof value==='number'?{numberValue:value}:{stringValue:value}};
    }),
  }))}};
}
function format(range:GridRange,userEnteredFormat:Record<string,unknown>,fields:string):Request {
  return {repeatCell:{range,cell:{userEnteredFormat},fields}};
}
function dimension(sheetId:number,dim:'ROWS'|'COLUMNS',startIndex:number,endIndex:number,
  properties:{pixelSize?:number;hiddenByUser?:boolean}):Request {
  return {updateDimensionProperties:{range:{sheetId,dimension:dim,startIndex,endIndex},properties,fields:Object.keys(properties).join(',')}};
}

export function makeRegionalSheet(sheetId:number,title:string,markets:{id:string;title:string}[]):Request[] {
  const rowCount=Math.max(chartRows,2+sectionRows*markets.length);
  const columnCount=visibleColumns+3*markets.length;
  const requests:Request[]=[
    {updateSheetProperties:{properties:{sheetId,title:'Market rationales',
      gridProperties:{rowCount,columnCount,frozenRowCount:2,hideGridlines:true}},
    fields:'title,gridProperties(rowCount,columnCount,frozenRowCount,hideGridlines)'}},
    dimension(sheetId,'COLUMNS',0,1,{pixelSize:205}),
    dimension(sheetId,'COLUMNS',1,2,{pixelSize:435}),
    dimension(sheetId,'COLUMNS',2,5,{pixelSize:130}),
    dimension(sheetId,'COLUMNS',5,visibleColumns,{pixelSize:70}),
    dimension(sheetId,'ROWS',0,2+sectionRows*markets.length,{pixelSize:rowHeight}),
    dimension(sheetId,'COLUMNS',visibleColumns,columnCount,{hiddenByUser:true}),
    format(grid(sheetId,0,2+sectionRows*markets.length,0,visibleColumns),{
      textFormat:{fontFamily:'Arial',fontSize:10},verticalAlignment:'TOP',wrapStrategy:'WRAP',
    },'userEnteredFormat(textFormat,verticalAlignment,wrapStrategy)'),
    format(grid(sheetId,0,1,0,visibleColumns),{
      backgroundColor:navy,textFormat:{fontFamily:'Arial',fontSize:13,bold:true,foregroundColor:white},
    },'userEnteredFormat(backgroundColor,textFormat)'),
    {mergeCells:{range:grid(sheetId,0,1,0,visibleColumns),mergeType:'MERGE_ALL'}},
    {mergeCells:{range:grid(sheetId,1,2,0,visibleColumns),mergeType:'MERGE_ALL'}},
    cells(grid(sheetId,0,2,0,1),[[title],['Each market section shows the rationale last published from Final Fore.']]),
  ];
  for(const [index,market] of markets.entries()) {
    const start=2+sectionRows*index;
    const marketRange=grid(sheetId,start,start+sectionRows,0,visibleColumns);
    const dataRange=grid(sheetId,0,chartRows,visibleColumns+index*3,visibleColumns+(index+1)*3);
    requests.push(
      {addNamedRange:{namedRange:{name:marketRangeName(market.id),range:marketRange}}},
      {addNamedRange:{namedRange:{name:dataRangeName(market.id),range:dataRange}}},
      format(grid(sheetId,start,start+1,0,visibleColumns),{
        backgroundColor:paleBlue,textFormat:{fontFamily:'Arial',fontSize:11,bold:true,foregroundColor:navy},
      },'userEnteredFormat(backgroundColor,textFormat)'),
      {mergeCells:{range:grid(sheetId,start,start+1,0,visibleColumns),mergeType:'MERGE_ALL'}},
      cells(grid(sheetId,start,start+2,0,1),[[market.title],['No rationale published.']]),
      dimension(sheetId,'ROWS',start+2,start+sectionRows,{hiddenByUser:true}),
    );
  }
  return requests;
}

const gridSchema=z.object({
  // Sheets omits the ID of the default tab in named-range GridRanges.
  sheetId:z.number().int().nonnegative().default(0),
  startRowIndex:z.number().int().nonnegative().default(0),
  startColumnIndex:z.number().int().nonnegative().default(0),
  endRowIndex:z.number().int().positive(),
  endColumnIndex:z.number().int().positive(),
});
const spreadsheetSchema=z.object({
  namedRanges:z.array(z.object({name:z.string(),range:gridSchema})).default([]),
  sheets:z.array(z.object({
    properties:z.object({sheetId:z.number().int().nonnegative(),gridProperties:z.object({
      rowCount:z.number().int().positive(),columnCount:z.number().int().positive(),
    })}),
    charts:z.array(z.object({chartId:z.number().int(),spec:z.object({altText:z.string().optional()})})).default([]),
  })),
});

function sectionRanges(raw:unknown,marketId:string) {
  const result=spreadsheetSchema.safeParse(raw);
  if(!result.success)throw new StorageError('Google did not return an editable regional spreadsheet.');
  const {namedRanges,sheets}=result.data;
  const market=namedRanges.filter(item=>item.name===marketRangeName(marketId));
  const chart=namedRanges.filter(item=>item.name===dataRangeName(marketId));
  if(market.length!==1||chart.length!==1)throw new InputError('This market’s section is missing or ambiguous in the regional spreadsheet.');
  const report=market[0].range,data=chart[0].range;
  const sheet=sheets.find(item=>item.properties.sheetId===report.sheetId);
  if(!sheet||report.sheetId!==data.sheetId||report.endRowIndex-report.startRowIndex!==sectionRows||
    report.startColumnIndex!==0||report.endColumnIndex!==visibleColumns||data.startColumnIndex<report.endColumnIndex||
    data.endColumnIndex-data.startColumnIndex!==3||data.endRowIndex-data.startRowIndex!==chartRows||
    report.endRowIndex>sheet.properties.gridProperties.rowCount||data.endRowIndex>sheet.properties.gridProperties.rowCount||
    data.endColumnIndex>sheet.properties.gridProperties.columnCount)
    throw new InputError('The market section or chart data range has an unexpected layout.');
  const overlaps=(left:GridRange,right:GridRange)=>left.sheetId===right.sheetId&&left.startRowIndex<right.endRowIndex&&
    right.startRowIndex<left.endRowIndex&&left.startColumnIndex<right.endColumnIndex&&right.startColumnIndex<left.endColumnIndex;
  if(namedRanges.some(item=>item!==market[0]&&item!==chart[0]&&/^ff_(market|chart)_/.test(item.name)&&
    (overlaps(report,item.range)||overlaps(data,item.range))))
    throw new InputError('This market section overlaps another market in the regional spreadsheet.');
  return {report,data,charts:sheets.flatMap(item=>item.charts.map(chart=>({...chart,sheetId:item.properties.sheetId})))};
}

const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const percents = new Intl.NumberFormat('en-US',{maximumFractionDigits:1,signDisplay:'exceptZero'});
const values = new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
function reportData(rationale:SavedRationale,stale:boolean) {
  const {comparison}=rationale;
  const metrics=new Map(comparison.metrics.map(metric=>[metric.key,metric]));
  const display=(key:keyof typeof rationaleMetricLabels,value:number|null|undefined)=>value==null?'Unavailable':
    key==='cost'||key==='cpm'?dollars.format(value/100):values.format(value);
  const delta=(key:'impressions'|'cpm')=>{
    const index=metrics.get(key)?.index;
    return index==null?'Unavailable':percents.format(index-100)+'%';
  };
  const rows:Value[][]=Array.from({length:sectionRows-1},()=>[]);
  rows[0]=[rationaleScopeNames[comparison.scope],rationale.summary];
  rows[1]=['Saved order revisions','Current order '+rationale.currentRevision+' · Frankie’s proposed order '+rationale.draftRevision];
  if(stale)rows[2]=['Orders have changed','This report reflects the saved revisions shown above.'];
  rows[3]=['Metric','Current order','Frankie’s proposed order'];
  rationaleMetricOrder.forEach((key,index)=>{
    const metric=metrics.get(key);
    rows[4+index]=[rationaleMetricLabels[key],display(key,metric?.current),display(key,metric?.proposed)];
  });
  rows[9]=['Impressions change',delta('impressions'),'CPM change',delta('cpm')];
  rows[10]=['Where I would move the money',comparison.changes.length?'See the spots-by-program chart.':'No changes in spots by program.'];
  rows[11]=['Rationale'];
  rationale.reasons.forEach((reason,index)=>{rows[12+index]=[String(index+1),reason.title+' '+reason.detail];});
  if(rationale.verification.length)rows[20]=['Still to verify'];
  rationale.verification.forEach((item,index)=>{rows[21+index]=['•',item];});
  rows[31]=['Estimated gross impressions','Repeat views by the same person can count more than once.'];
  return rows;
}

export function rationaleSheetBatch(raw:unknown,marketId:string,title:string,rationale:SavedRationale,stale:boolean) {
  const {report,data,charts}=sectionRanges(raw,marketId);
  const {sheetId,startRowIndex:start,endRowIndex:end}=report;
  const rows=reportData(rationale,stale);
  const indexed:Value[][]=[['Metric','Current order','Frankie’s proposed order'],
    ...rationale.comparison.metrics.filter(metric=>metric.key!=='weeklySpots').map(metric=>[
      rationaleMetricLabels[metric.key],metric.index===null?null:100,metric.index,
    ])];
  const placements:Value[][]=[['Station and program','Current order','Frankie’s proposed order'],
    ...(rationale.comparison.changes.length?rationale.comparison.changes.map(change=>[
      change.label,change.current,change.proposed,
    ]):[['No changes in spots by program',0,0]])];
  const chartData=[...indexed,...placements];
  const requests:Request[]=[
    cells(grid(sheetId,start+1,end,0,reportColumns),rows),
    cells(data,chartData),
    dimension(sheetId,'ROWS',start+1,end,{hiddenByUser:false,pixelSize:rowHeight}),
  ];
  for(const line of [3,11,20].filter(index=>rows[index].length)) {
    requests.push(format(grid(sheetId,start+1+line,start+2+line,0,reportColumns),{
      backgroundColor:paleBlue,textFormat:{fontFamily:'Arial',fontSize:10,bold:true,foregroundColor:navy},
    },'userEnteredFormat(backgroundColor,textFormat)'));
  }
  for(const [index,row] of rows.entries()) {
    const height=Math.min(260,Math.max(rowHeight,...row.map(value=>typeof value==='string'?8+16*Math.ceil(value.length/62):rowHeight)));
    if(height>rowHeight)requests.push(dimension(sheetId,'ROWS',start+1+index,start+2+index,{pixelSize:height}));
  }
  const publishedCharts:{chartId:number;spec:Record<string,unknown>&{altText:string}}[]=[];
  function chart(offset:number,count:number,kind:'performance'|'spots',anchor:number) {
    const description='Final Fore '+marketId+' '+kind+' chart';
    const chartId=createHash('sha256').update(description).digest().readUInt32BE(0)%2_000_000_000+1;
    const existing=charts.find(item=>item.chartId===chartId);
    if(existing&&(existing.spec.altText!==description||existing.sheetId!==sheetId))
      throw new InputError('The reserved chart ID belongs to another chart in this spreadsheet.');
    const sourceRange=(column:number)=>({sourceRange:{sources:[grid(sheetId,data.startRowIndex+offset,
      data.startRowIndex+offset+count,data.startColumnIndex+column,data.startColumnIndex+column+1)]}});
    const spec={
      title:title+(kind==='performance'?' · Campaign performance comparison':' · Spots by station and program'),
      altText:description,
      subtitle:kind==='performance'?'Current order indexed to 100%':'Where I would move the money',
      hiddenDimensionStrategy:'SHOW_ALL',
      basicChart:{chartType:'BAR',legendPosition:'BOTTOM_LEGEND',headerCount:1,stackedType:'NOT_STACKED',
        domains:[{domain:sourceRange(0)}],series:colors.map((color,index)=>({
          series:sourceRange(index+1),targetAxis:'BOTTOM_AXIS',colorStyle:{rgbColor:color},
        }))},
    };
    publishedCharts.push({chartId,spec});
    const position={overlayPosition:{anchorCell:{sheetId,rowIndex:start+anchor,columnIndex:reportColumns},
      widthPixels:690,heightPixels:290}};
    if(existing)requests.push({updateChartSpec:{chartId,spec}},
      {updateEmbeddedObjectPosition:{objectId:chartId,newPosition:position,fields:'anchorCell,widthPixels,heightPixels'}});
    else requests.push({addChart:{chart:{chartId,spec,position}}});
  }
  chart(0,indexed.length,'performance',1);
  chart(indexed.length,placements.length,'spots',16);
  return {requests,sheetId,rowNumber:start+1,publishedCharts};
}
