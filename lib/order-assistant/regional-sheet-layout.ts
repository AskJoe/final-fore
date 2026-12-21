import {createHash} from 'node:crypto';
import {z} from 'zod/v4';
import {InputError} from '../domain/types';
import {StorageError} from '../store';
import {rationaleMetricLabels,rationaleMetricOrder,rationaleScopeNames,type ComparisonScope,type SavedRationale} from './order-rationale';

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
    properties:z.object({sheetId:z.number().int().nonnegative(),title:z.string().optional(),gridProperties:z.object({
      rowCount:z.number().int().positive(),columnCount:z.number().int().positive(),
    })}),
    charts:z.array(z.object({chartId:z.number().int(),spec:z.object({altText:z.string().optional()})})).default([]),
  })),
});

const decisionsId=202702704;
const decisionsTitle='Spot decisions';
const decisionRows=426;
const decisionHeadings=['Market','Media','Station','Program / daypart','Schedule','Decision','Basis','Why',
  'Imps / spot','2027 rate in this decision','2026 paid','2027 CPM','Offer / placement ID','Quote ID','Source'];
const decisionWidths=[175,65,100,220,170,95,170,550,95,100,100,100,200,200,360];

type PublishedCell=Value|boolean;
type PublishedRows=PublishedCell[][];
export type PublishedRationale = {
  summary:string;
  reasons:string[];
  verification:string[];
  decisions:{id:string;station:string;program:string;schedule:string;decision:string;evidence:string;reason:string;source:string}[];
  currentRevision:number;
  draftRevision:number;
  comparison:SavedRationale['comparison'];
};
const textValue=(value:PublishedCell|undefined)=>typeof value==='string'?value:'';

export function publishedRationaleReader(raw:unknown,marketIds:string[]) {
  const metadata=spreadsheetSchema.parse(raw);
  const sorted=[...marketIds].sort();
  const hasDecisions=metadata.sheets.some(sheet=>sheet.properties.sheetId===decisionsId&&
    sheet.properties.title===decisionsTitle&&sheet.properties.gridProperties.rowCount>=1+sorted.length*decisionRows);
  const markets=sorted.flatMap((id,index)=>{
    const names=[marketRangeName(id),dataRangeName(id)];
    if(!names.every(name=>metadata.namedRanges.some(range=>range.name===name)))return [];
    sectionRanges(metadata,id);
    const start=2+index*decisionRows;
    return [{id,names,decisions:hasDecisions?"'Spot decisions'!A"+start+':O'+(start+decisionRows-1):null}];
  });
  const ranges=markets.flatMap(market=>[...market.names,...(market.decisions?[market.decisions]:[])]);
  return {ranges,read(values:PublishedRows[]) {
    const reports:Record<string,PublishedRationale>={};
    let index=0;
    for(const market of markets){
      const report=publishedRationale(values[index++]??[],values[index++]??[],market.decisions?values[index++]??[]:[]);
      if(report)reports[market.id]=report;
    }
    return reports;
  }};
}

function publishedRationale(report:PublishedRows,chart:PublishedRows,decisions:PublishedRows):PublishedRationale|undefined {
  const summary=textValue(report[1]?.[1]);
  const scope=Object.entries(rationaleScopeNames).find(([,name])=>name===report[1]?.[0])?.[0] as ComparisonScope|undefined;
  const revisions=textValue(report[2]?.[1]).match(/^Current order (\d+) · Frankie’s proposed order (\d+)$/);
  if(!summary||!scope||!revisions)return undefined;
  const currentRevision=Number(revisions[1]),draftRevision=Number(revisions[2]);
  const metricNumber=(value:PublishedCell|undefined,currency:boolean)=>{
    if(typeof value==='number')return currency?Math.round(value*100):value;
    const digits=textValue(value).replace(/[$,]/g,'');
    if(!/^\d+(?:\.\d+)?$/.test(digits))return null;
    return currency?Math.round(Number(digits)*100):Number(digits);
  };
  const metrics=rationaleMetricOrder.map((key,index)=>{
    const currency=key==='cost'||key==='cpm';
    const current=metricNumber(report[index+5]?.[1],currency),proposed=metricNumber(report[index+5]?.[2],currency);
    const publishedIndex=chart.slice(1,5).find(([label])=>label===rationaleMetricLabels[key]||key==='cost'&&label==='Planned cost')?.[2];
    return {key,current,proposed,index:typeof publishedIndex==='number'?publishedIndex:
      current!==null&&current>0&&proposed!==null?100*proposed/current:null};
  });
  const chartOrder=['impressions','spots','cost','cpm','weeklySpots'] as const;
  const changes=chart.slice(6).flatMap(([label,current,proposed])=>typeof label==='string'&&label&&label!=='No changes in spots by program'
    ?[{label,current:typeof current==='number'?current:null,proposed:typeof proposed==='number'?proposed:null}]:[]);
  const spotDecisions=decisions[0]?.[3]==='Draft revision '+draftRevision?decisions.slice(1).flatMap(row=>row[12]&&row[5]
    ?[{id:textValue(row[12]),station:textValue(row[2]),program:textValue(row[3]),schedule:textValue(row[4]),
      decision:textValue(row[5]),evidence:textValue(row[6]),reason:textValue(row[7]),source:textValue(row[14])}]:[]):[];
  return {summary,reasons:report.slice(13,21).map(row=>textValue(row[1])).filter(Boolean),
    verification:report.slice(22,32).map(row=>textValue(row[1])).filter(Boolean),
    decisions:spotDecisions,currentRevision,draftRevision,comparison:{scope,metrics:chartOrder.map(key=>metrics.find(metric=>metric.key===key)!),changes}};
}

export function prepareRationaleSections(raw:unknown,markets:{id:string;title:string}[]) {
  const metadata=spreadsheetSchema.parse(raw);
  const sheet=metadata.sheets.find(item=>item.properties.title==='Market rationales');
  if(!sheet)throw new InputError('The Market rationales tab is missing.');
  const {sheetId,gridProperties}=sheet.properties;
  let nextRow=Math.max(2,...metadata.namedRanges.filter(item=>item.range.sheetId===sheetId&&item.name.startsWith('ff_market_')).map(item=>item.range.endRowIndex));
  let nextColumn=Math.max(visibleColumns,...metadata.namedRanges.filter(item=>item.range.sheetId===sheetId&&item.name.startsWith('ff_chart_')).map(item=>item.range.endColumnIndex));
  const additions:Request[]=[];
  for(const market of markets){
    const reportName=marketRangeName(market.id),chartName=dataRangeName(market.id);
    const existing=metadata.namedRanges.filter(item=>item.name===reportName||item.name===chartName);
    if(existing.length){
      sectionRanges(metadata,market.id);
      continue;
    }
    const report=grid(sheetId,nextRow,nextRow+sectionRows,0,visibleColumns);
    const chart=grid(sheetId,0,chartRows,nextColumn,nextColumn+3);
    for(const namedRange of [{name:reportName,range:report},{name:chartName,range:chart}]){
      metadata.namedRanges.push(namedRange);
      additions.push({addNamedRange:{namedRange}});
    }
    const heading=grid(sheetId,nextRow,nextRow+1,0,visibleColumns);
    additions.push(format(report,{textFormat:{fontFamily:'Arial',fontSize:10},verticalAlignment:'TOP',wrapStrategy:'WRAP'},
      'userEnteredFormat(textFormat,verticalAlignment,wrapStrategy)'),
    format(heading,{backgroundColor:paleBlue,textFormat:{fontFamily:'Arial',fontSize:11,bold:true,foregroundColor:navy}},
      'userEnteredFormat(backgroundColor,textFormat)'),
    {mergeCells:{range:heading,mergeType:'MERGE_ALL'}},
    cells(grid(sheetId,nextRow,nextRow+2,0,1),[[market.title],['No rationale published.']]),
    dimension(sheetId,'COLUMNS',nextColumn,nextColumn+3,{hiddenByUser:true}));
    nextRow+=sectionRows;
    nextColumn+=3;
  }
  if(!additions.length)return {metadata,requests:[] as Request[]};
  gridProperties.rowCount=Math.max(gridProperties.rowCount,nextRow,chartRows);
  gridProperties.columnCount=Math.max(gridProperties.columnCount,nextColumn);
  return {metadata,requests:[{updateSheetProperties:{properties:{sheetId,gridProperties},fields:'gridProperties(rowCount,columnCount)'}},...additions]};
}

export function spotDecisionSheetBatch(raw:unknown,marketIds:string[],reports:{id:string;title:string;rationale:SavedRationale}[]) {
  const data=spreadsheetSchema.parse(raw);
  const tab=data.sheets.find(item=>item.properties.sheetId===decisionsId);
  if(tab&&tab.properties.title!==decisionsTitle||!tab&&data.sheets.some(item=>item.properties.title===decisionsTitle))
    throw new InputError('A sheet already uses the reserved Spot decisions name or ID.');
  const width=decisionHeadings.length;
  const properties={sheetId:decisionsId,title:decisionsTitle,gridProperties:{
    rowCount:Math.max(1+marketIds.length*decisionRows,tab?.properties.gridProperties.rowCount??0),
    columnCount:Math.max(width,tab?.properties.gridProperties.columnCount??0),frozenRowCount:1,hideGridlines:true,
  }};
  const requests:Request[]=[tab?{updateSheetProperties:{properties,fields:'gridProperties(rowCount,columnCount,frozenRowCount,hideGridlines)'}}:
    {addSheet:{properties}},cells(grid(decisionsId,0,1,0,width),[decisionHeadings]),
    format(grid(decisionsId,0,1,0,width),{backgroundColor:navy,textFormat:{bold:true,foregroundColor:white}},'userEnteredFormat(backgroundColor,textFormat)'),
    ...decisionWidths.map((pixelSize,index)=>dimension(decisionsId,'COLUMNS',index,index+1,{pixelSize}))];
  for(const {id,title,rationale} of reports){
    const index=marketIds.indexOf(id);
    if(index<0)throw new InputError('A decision report is outside the selected region.');
    const start=1+index*decisionRows,end=start+decisionRows;
    const rows:Value[][]=[[title,null,null,'Draft revision '+rationale.draftRevision],...(rationale.decisions??[]).map(item=>[
      title,item.medium,item.station,item.program,item.schedule,item.decision,item.evidence,item.reason,item.impressions,
      item.rate===null?null:item.rate/100,item.priorRate===null?null:item.priorRate/100,item.cpm===null?null:item.cpm/100,
      item.id,item.quoteId??null,item.source,
    ])];
    requests.push(cells(grid(decisionsId,start,end,0,width),rows),
      dimension(decisionsId,'ROWS',start,start+rows.length,{hiddenByUser:false}),
      dimension(decisionsId,'ROWS',start,start+1,{pixelSize:30}),
      format(grid(decisionsId,start,start+1,0,width),{backgroundColor:paleBlue,textFormat:{bold:true,foregroundColor:navy}},'userEnteredFormat(backgroundColor,textFormat)'),
      ...(rows.length<decisionRows?[dimension(decisionsId,'ROWS',start+rows.length,end,{hiddenByUser:true})]:[]));
    if(rows.length>1)requests.push(dimension(decisionsId,'ROWS',start+1,start+rows.length,{pixelSize:110}),
      format(grid(decisionsId,start+1,start+rows.length,0,width),{wrapStrategy:'WRAP',verticalAlignment:'TOP'},'userEnteredFormat(wrapStrategy,verticalAlignment)'),
      format(grid(decisionsId,start+1,start+rows.length,9,12),{numberFormat:{type:'CURRENCY',pattern:'$#,##0.00'}},'userEnteredFormat(numberFormat)'));
  }
  return requests;
}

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
  const display=(key:keyof typeof rationaleMetricLabels,value:number|null|undefined,spots?:number|null)=>value==null?
    key==='cpm'&&spots===0?'No placements':'—':
    key==='cost'||key==='cpm'?dollars.format(value/100):values.format(value);
  const delta=(key:'impressions'|'cpm')=>{
    const metric=metrics.get(key);
    if(metric?.index!=null)return percents.format(metric.index-100)+'%';
    if(key==='impressions'&&metric?.current===0&&metric.proposed!=null)
      return (metric.proposed>0?'+':'')+values.format(metric.proposed);
    return '—';
  };
  const rows:Value[][]=Array.from({length:sectionRows-1},()=>[]);
  rows[0]=[rationaleScopeNames[comparison.scope],rationale.summary];
  rows[1]=['Saved order revisions','Current order '+rationale.currentRevision+' · Frankie’s proposed order '+rationale.draftRevision];
  if(stale)rows[2]=['Orders have changed','This report reflects the saved revisions shown above.'];
  rows[3]=['Metric','Current order','Frankie’s proposed order'];
  rationaleMetricOrder.forEach((key,index)=>{
    const metric=metrics.get(key);
    rows[4+index]=[key==='cost'?'Planned cost':rationaleMetricLabels[key],display(key,metric?.current,metrics.get('spots')?.current),
      display(key,metric?.proposed,metrics.get('spots')?.proposed)];
  });
  rows[9]=['Impressions change',delta('impressions'),'CPM change',delta('cpm')];
  rows[10]=['Where I would move the money',comparison.changes.length?'See the spots-by-program chart.':'No changes in spots by program.'];
  rows[11]=['What changed and why'];
  rationale.reasons.forEach((reason,index)=>{rows[12+index]=[String(index+1),reason.title+' '+reason.detail];});
  if(rationale.verification.length)rows[20]=['Buying decisions'];
  rationale.verification.forEach((item,index)=>{rows[21+index]=['•',item];});
  return rows;
}

export function rationaleSheetBatch(raw:unknown,marketId:string,title:string,rationale:SavedRationale,stale:boolean) {
  const {report,data,charts}=sectionRanges(raw,marketId);
  const {sheetId,startRowIndex:start,endRowIndex:end}=report;
  const rows=reportData(rationale,stale);
  const indexed:Value[][]=[['Metric','Current order','Frankie’s proposed order'],
    ...rationale.comparison.metrics.filter(metric=>metric.key!=='weeklySpots').map(metric=>[
      metric.key==='cost'?'Planned cost':rationaleMetricLabels[metric.key],metric.index===null?null:100,metric.index,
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
