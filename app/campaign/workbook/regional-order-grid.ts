import {createHash} from 'node:crypto';
import {z} from 'zod/v4';
import {InputError} from '@/lib/domain/types';
import {rationaleMetricOrder} from '@/lib/order-assistant/order-rationale';
import {columns,modeLabel,negotiationColumns,negotiationOrange,negotiationWidths,orderColumns,placementPricing,rankDescription,rankLabel,
  rankedColumns,rankedHours,rankedPanels,rankedProgram,widths,type RegionsMode,type RegionsTab} from './regions-grid';
import {negotiationPicks,rateIncrease,type RegionalMarketOffers,type RegionsLine,type RegionsMarket,type RegionsOffers} from './regions-data';

const orderTabs={current:{id:202702701,title:'Current Order'},proposed:{id:202702702,title:'Frankie Draft'}} as const;
const negotiationTab={id:202702703,title:'Negotiations'};
const modes=['current','proposed'] as const;
const textColor={red:.114,green:.188,blue:.282};
const navy={red:.125,green:.2,blue:.298};
const pale={red:.906,green:.937,blue:.976};
const green={red:0,green:.408,blue:.361};
const greenFill={red:.886,green:.961,blue:.933};
const orangeChannels=negotiationOrange.slice(1).match(/../g)!.map(channel=>parseInt(channel,16)/255);
const orange={red:orangeChannels[0],green:orangeChannels[1],blue:orangeChannels[2]};
const white={red:1,green:1,blue:1};
const rationaleWidth=4;
const totalColumns=columns.length+5;
const tvStart=orderColumns.length;
const radioStart=tvStart+rankedColumns.length;
const rationaleStart=radioStart+rankedColumns.length;
const chartColumn=rationaleStart+rationaleWidth;
const chartWidth=650;
const sheetWidths=[...widths.slice(0,-1),218,138,145,124,chartWidth+24,128];
sheetWidths[10]=210;
sheetWidths[11]=250;
for(const column of [5,tvStart+6,radioStart+6])sheetWidths[column]=125;
const orderRowHeight=52;
const separatorHeight=12;
const currency={type:'CURRENCY',pattern:'$#,##0.00'};
const range=(sheetId:number,startRowIndex:number,endRowIndex:number,startColumnIndex:number,endColumnIndex:number)=>
  ({sheetId,startRowIndex,endRowIndex,startColumnIndex,endColumnIndex});
type GridRange=ReturnType<typeof range>;
type Request=Record<string,unknown>;
type Cell={userEnteredValue?:Record<string,string|number>;note?:string};
const key=(market:string)=>market.replaceAll('-','_');
const marketName=(mode:RegionsMode,market:string)=>'ff_grid_'+mode+'_'+key(market);
const rationaleName=(market:string)=>'ff_market_'+key(market);
const chartDescription=(tab:number,market:string,kind:'performance'|'spots')=>'Final Fore order grid '+tab+' '+market+' '+kind;
const stripe={red:.953,green:.965,blue:.98};
const cell=(value?:string|number|null,note?:string):Cell=>({
  ...(value!=null&&value!==''&&{userEnteredValue:typeof value==='number'?{numberValue:value}:{stringValue:value}}),
  ...(note&&{note}),
});
const price=(value?:number|null,empty='',note?:string)=>cell(value==null?empty:value/100,note);
const missingPaidRate='The prior-year paid rate is blank because this placement has no verified paid-rate link.';
const paidRate=(value:number|null|undefined,source:string|undefined,unlinked:boolean)=>
  price(value,'',value!=null?source:unlinked?missingPaidRate:undefined);

function orderGridHeadings(year:number) {
  const pricing=[year+' rep quote',(year-1)+' paid',year+' negotiated rate'];
  const ranked=(medium:'TV'|'Radio')=>[medium+' rank',...rankedColumns.slice(1,4),...pricing,'Quote source rate',
    medium==='Radio'?'Quoted hours / dates':'Quoted hours'];
  return [...orderColumns.slice(0,3),...pricing,'Spots','Planned total','Quoted hours / dates','Agreed / used hours / flight',
    ...orderColumns.slice(10,12),'Planning rate (hidden)','Previous comparison (hidden)',...ranked('TV'),...ranked('Radio'),
    columns.at(-1)!,'','','','Frankie’s charts',''];
}
const gridSchema=z.object({sheetId:z.number().int().default(0),startRowIndex:z.number().int().nonnegative().default(0),
  endRowIndex:z.number().int().positive(),startColumnIndex:z.number().int().nonnegative().default(0),endColumnIndex:z.number().int().positive()});
const chartSchema=z.object({
  chartId:z.number().int(),
  spec:z.object({altText:z.string().optional()}).passthrough(),
  position:z.object({overlayPosition:z.object({anchorCell:z.object({
    columnIndex:z.number().int().default(0),rowIndex:z.number().int().default(0),sheetId:z.number().int().default(0),
  }),offsetXPixels:z.number().int().default(0),offsetYPixels:z.number().int().default(0),
    widthPixels:z.number().int(),heightPixels:z.number().int()}).optional()}).optional(),
});
const metadataSchema=z.object({spreadsheetId:z.string().regex(/^[a-zA-Z0-9_-]+$/).optional(),
  namedRanges:z.array(z.object({namedRangeId:z.string(),name:z.string(),range:gridSchema})).default([]),
  sheets:z.array(z.object({properties:z.object({sheetId:z.number().int(),title:z.string(),
    gridProperties:z.object({rowCount:z.number().int(),columnCount:z.number().int()})}),
    charts:z.array(chartSchema).default([])}))});
type Chart=z.infer<typeof chartSchema>;
type Metadata=z.infer<typeof metadataSchema>;

const sheetLink=(id:string,tab:number,row:number)=>'https://docs.google.com/spreadsheets/d/'+id+'/edit#gid='+tab+'&range=A'+row;
export function regionalOrderGridLinks(raw:unknown,id:string) {
  const metadata=metadataSchema.parse(raw);
  const links=Object.fromEntries(modes.flatMap(mode=>{
    const tab=orderTabs[mode];
    if(!metadata.sheets.some(sheet=>sheet.properties.sheetId===tab.id&&sheet.properties.title===tab.title))return [];
    return [[mode,{url:sheetLink(id,tab.id,1),markets:Object.fromEntries(metadata.namedRanges.filter(item=>
      item.range.sheetId===tab.id&&item.name.startsWith('ff_grid_'+mode+'_')).map(item=>[
        item.name.slice(('ff_grid_'+mode+'_').length),sheetLink(id,tab.id,item.range.startRowIndex+1),
      ]))}]];
  })) as Partial<Record<RegionsTab,{url:string;markets:Record<string,string>}>>;
  if(metadata.sheets.some(sheet=>sheet.properties.sheetId===negotiationTab.id&&sheet.properties.title===negotiationTab.title))
    links.negotiations={url:sheetLink(id,negotiationTab.id,1),markets:{}};
  return links;
}

function format(area:GridRange,userEnteredFormat:Record<string,unknown>):Request {
  return {repeatCell:{range:area,cell:{userEnteredFormat},fields:'userEnteredFormat('+Object.keys(userEnteredFormat).join(',')+')'}};
}
function size(id:number,dimension:'ROWS'|'COLUMNS',startIndex:number,endIndex:number,pixelSize:number):Request {
  return {updateDimensionProperties:{range:{sheetId:id,dimension,startIndex,endIndex},properties:{pixelSize},fields:'pixelSize'}};
}
function values(id:number,start:number,rows:Cell[][],columnCount=totalColumns):Request {
  return {updateCells:{range:range(id,start,start+rows.length,0,columnCount),fields:'userEnteredValue,note',
    rows:rows.map(row=>({values:Array.from({length:columnCount},(_,index)=>{
      const entry=row[index]??{};
      return {...(entry.userEnteredValue&&{userEnteredValue:entry.userEnteredValue}),...(entry.note&&{note:entry.note})};
    })}))}};
}
function orderRow(market:RegionsMarket,line:RegionsLine,mode:RegionsMode,offers?:RegionsOffers):Cell[] {
  const p=placementPricing(line,offers,market.current.find(saved=>saved.id===line.id),mode);
  return [cell(market.title),cell(line.station),cell(p.program),price(p.repQuote),
    paidRate(p.prior,p.priorSource,!!p.priorLabel),price(line.rateApproval?.rate),
    cell(line.quantity),price(line.total),cell(p.quotedHours),cell(p.agreedHours),cell(p.sourceLabel,p.source),
    cell(p.file,p.locator),price(line.rate),price(p.target,p.targetLabel)];
}
type RankedSlot=RegionsOffers['ranked'][number];
function rankedRow(slot:RankedSlot,useSlotIds:boolean,negotiatedRate?:number):Cell[] {
  const submitted=slot.rate??slot.quote;
  const quotePeriod=slot.quoteStart&&slot.quoteEnd&&slot.rate!==slot.quote
    ?'Rep quote for '+slot.quoteStart+' through '+slot.quoteEnd+(slot.locator?' · '+slot.locator:''):undefined;
  return [cell(rankLabel(slot)+(slot.needsNegotiation?'\nNeeds negotiation':'')),cell(slot.station),cell(rankedProgram(slot)),cell(slot.audience??'—'),
    price(submitted,'',quotePeriod),
    paidRate(slot.priorRate,slot.priorRateSource,!slot.slotId&&useSlotIds),price(negotiatedRate),
    price(slot.quote),cell(rankedHours(slot))];
}

function rankedAgreements(order:RegionsLine[],pricing?:RegionsOffers['orderPricing']) {
  const agreements=new Map<string,RegionsLine[]>();
  for(const line of order){
    const slotId=pricing?.[line.id]?.slotId;
    if(!slotId||!line.rateApproval||!line.start||!line.end)continue;
    const lines=agreements.get(slotId)??[];
    lines.push(line);
    agreements.set(slotId,lines);
  }
  return (slot:RankedSlot)=>{
    const {slotId,quoteStart,quoteEnd}=slot;
    if(!slotId||!quoteStart||!quoteEnd)return undefined;
    const matches=agreements.get(slotId)?.filter(line=>line.start<=quoteStart&&line.end>=quoteEnd)??[];
    const rate=matches[0]?.rateApproval?.rate;
    return matches.every(line=>line.rateApproval?.rate===rate)?rate:undefined;
  };
}
function totals(label:string,rows:RegionsLine[]):Cell[] {
  const spots=rows.reduce((sum,line)=>sum+(line.quantity??0),0);
  const total=rows.reduce((sum,line)=>sum+(line.total??0),0);
  return [cell(label),{},{},{},{},{},cell(rows.some(line=>line.quantity==null)?spots+' + TBD':spots),price(total)];
}
type RationaleRow={cells:Cell[];wide?:boolean;heading?:boolean};
function publishedRationaleRows(metadata:Metadata,market:string):RationaleRow[] {
  const published=metadata.namedRanges.find(item=>item.name===rationaleName(market));
  const original=metadata.sheets.find(item=>item.properties.sheetId===published?.range.sheetId);
  if(!published||!original)return [];
  const name="'"+original.properties.title.replaceAll("'","''")+"'";
  if(published.range.endRowIndex-published.range.startRowIndex<33)return [];
  const first=published.range.startRowIndex+2;
  const ref=(index:number,column:string)=>name+'!'+column+(first+index);
  const formula=(expression:string):Cell=>({userEnteredValue:{formulaValue:'='+expression}});
  const value=(index:number,column:string)=>formula('IF('+ref(index,column)+'="","",'+ref(index,column)+')');
  const wide=(entry:Cell,heading=false):RationaleRow=>({cells:[entry],wide:true,heading});
  const details=(index:number,glue:string)=>'TEXTJOIN("'+glue+'",TRUE,'+ref(index,'A')+':B'+(first+index)+')';
  const stacked=(entries:string[])=>wide(formula('TEXTJOIN(CHAR(10),TRUE,'+entries.join(',')+')'));
  return [
    wide(formula('IF('+ref(0,'B')+'="","No rationale published.",TEXTJOIN(" · ",TRUE,'+ref(0,'A')+','+ref(0,'B')+'))'),true),
    wide(formula('TEXTJOIN(CHAR(10),TRUE,'+ref(1,'B')+','+ref(2,'A')+','+ref(2,'B')+')')),
    {cells:['Metric','Current Order','Frankie Draft','Change'].map(label=>cell(label)),heading:true},
    ...rationaleMetricOrder.map((key,index)=>({cells:[value(index+4,'A'),value(index+4,'B'),value(index+4,'C'),
      key==='impressions'?value(9,'B'):key==='cpm'?value(9,'D'):{}]})),
    wide(formula(details(10,' · '))),
    wide(value(11,'A'),true),
    stacked(Array.from({length:8},(_,index)=>details(index+12,'. '))),
    wide(value(20,'A'),true),
    stacked([...Array.from({length:10},(_,index)=>details(index+21,' ')),details(31,' · ')]),
  ];
}

function chartPlacement(area:GridRange,type:'performance'|'spots') {
  const offset=type==='spots'?(area.endColumnIndex===totalColumns?7:11):0;
  const available=(area.endRowIndex-area.startRowIndex-offset)*orderRowHeight-8;
  if(available<(type==='spots'?270:320))return null;
  return {row:area.startRowIndex+offset,height:Math.min(available,type==='spots'?408:320)};
}

function mirroredCharts(metadata:Metadata,tab:number,area:GridRange,market:string,charts:Chart[]) {
  return charts.flatMap<Request>(chart=>{
    const type=chart.spec.altText==='Final Fore '+market+' performance chart'?'performance':
      chart.spec.altText==='Final Fore '+market+' spots chart'?'spots':null;
    if(!type)return [];
    const description=chartDescription(tab,market,type);
    const chartId=createHash('sha256').update(description).digest().readUInt32BE(0)%2_000_000_000+1;
    const owning=metadata.sheets.find(sheet=>sheet.charts.some(entry=>entry.chartId===chartId));
    if(owning&&(owning.properties.sheetId!==tab||owning.charts.find(entry=>entry.chartId===chartId)?.spec.altText!==description))
      throw new InputError('An existing chart uses a reserved order-grid ID.');
    const placement=chartPlacement(area,type);
    if(!placement)return owning?[{deleteEmbeddedObject:{objectId:chartId}}]:[];
    const spec={...chart.spec,altText:description};
    const position={overlayPosition:{anchorCell:{sheetId:tab,rowIndex:placement.row,
      columnIndex:area.endColumnIndex===totalColumns?chartColumn:area.endColumnIndex-1},
      offsetXPixels:8,offsetYPixels:8,widthPixels:area.endColumnIndex===totalColumns?chartWidth:590,
      heightPixels:placement.height}};
    return owning?[{updateChartSpec:{chartId,spec}},
      {updateEmbeddedObjectPosition:{objectId:chartId,newPosition:position,fields:'anchorCell,offsetXPixels,offsetYPixels,widthPixels,heightPixels'}}]:
      [{addChart:{chart:{chartId,spec,position}}}];
  });
}

export function mirrorPublishedRationaleCharts(raw:unknown,market:string,charts:Chart[]) {
  const metadata=metadataSchema.parse(raw);
  return modes.flatMap(mode=>{
    const tab=orderTabs[mode];
    const area=metadata.namedRanges.find(item=>item.name===marketName(mode,market)&&item.range.sheetId===tab.id)?.range;
    return area?mirroredCharts(metadata,tab.id,area,market,charts):[];
  });
}

export function verifyOrderGridCharts(raw:unknown) {
  const metadata=metadataSchema.parse(raw);
  for(const mode of modes) {
    const tab=orderTabs[mode];
    const sheet=metadata.sheets.find(item=>item.properties.sheetId===tab.id);
    for(const report of metadata.namedRanges.filter(item=>item.range.sheetId===tab.id&&item.name.startsWith('ff_grid_'+mode+'_'))) {
      for(const type of ['performance','spots'] as const) {
        const market=report.name.slice(('ff_grid_'+mode+'_').length);
        const suffix=' '+type+' chart';
        const published=metadata.sheets.flatMap(item=>item.charts).find(chart=>{
          const label=chart.spec.altText;
          return label?.startsWith('Final Fore ')&&label.endsWith(suffix)&&
            key(label.slice('Final Fore '.length,-suffix.length))===market;
        });
        if(!published)continue;
        const marketId=published.spec.altText!.slice('Final Fore '.length,-suffix.length);
        const description=chartDescription(tab.id,marketId,type);
        const position=sheet?.charts.find(item=>item.spec.altText===description)?.position?.overlayPosition;
        const placement=chartPlacement(report.range,type);
        if(!placement&&!position)continue;
        if(!position||position.anchorCell.sheetId!==tab.id||position.anchorCell.columnIndex!==chartColumn||
            position.anchorCell.rowIndex!==placement?.row||position.heightPixels!==placement.height||
            position.widthPixels+position.offsetXPixels>sheetWidths[chartColumn])
          throw new InputError('The tabs were updated, but Google did not verify the chart placement for '+tab.title+'.');
      }
    }
  }
}

export function regionalOrderGridBatch(raw:unknown,name:string,region:string,year:number,markets:RegionalMarketOffers[]) {
  const metadata=metadataSchema.parse(raw);
  const originals=metadata.sheets.flatMap(sheet=>sheet.charts);
  const headings=orderGridHeadings(year);
  return modes.flatMap(mode=>{
    const {id,title}=orderTabs[mode];
    const tab=metadata.sheets.find(sheet=>sheet.properties.sheetId===id);
    if(metadata.sheets.some(sheet=>sheet.properties.title===title&&sheet.properties.sheetId!==id)||
       tab&&tab.properties.title!==title)throw new InputError('A Google Sheet tab already uses a reserved order-grid name or ID.');
    const blocks=markets.map(({market,offers})=>{
      const order=mode==='current'?market.current:market.proposed;
      const agreement=rankedAgreements(order,mode==='current'?offers?.orderPricing:offers?.proposalPricing);
      const {tv,radio}=rankedPanels(offers);
      const rationale=publishedRationaleRows(metadata,market.id);
      const published=originals.some(chart=>chart.spec.altText==='Final Fore '+market.id+' performance chart');
      const hasBroadcast=!!(order.length||tv.length||radio.length);
      const count=Math.max(order.length+1,tv.length,radio.length,published&&hasBroadcast?rationale.length:0);
      const reportRange=metadata.namedRanges.find(item=>item.name===rationaleName(market.id))?.range;
      const reportLink:Cell=reportRange&&metadata.spreadsheetId?{userEnteredValue:{formulaValue:'=HYPERLINK("'+
        sheetLink(metadata.spreadsheetId,reportRange.sheetId,reportRange.startRowIndex+1)+'","Full rationale")'}}:{};
      const rows=Array.from({length:count},(_,index)=>{
        const row=order[index];
        const isSubtotal=order.length>0&&index===order.length;
        const message=mode==='proposed'&&!market.proposalRevision?'No saved Frankie proposal.':
          !market.orderId?'No saved market order.':market.digital?'No broadcast placements.':'No saved broadcast placements.';
        const left=row?orderRow(market,row,mode,offers):isSubtotal?totals(market.title+' broadcast total',order):
          index===0?[cell(market.title),cell(message)]:[];
        const panels=([['TV',tv],['Radio',radio]] as const).flatMap(([medium,picks])=>{
          const slot=picks[index];
          const panel=slot?rankedRow(slot,!!offers?.slotCatalogRevision,agreement(slot)):
            index===0?[cell(!offers||offers.unavailable.includes(medium)?medium+' research unavailable.':'No ranked '+medium+' slots with estimated impressions.')]:[];
          return Array.from({length:rankedColumns.length},(_,i)=>panel[i]??{});
        });
        const report=rationale[index]?.cells??(index===0&&!rationale.length?[cell('No rationale published.')]:[]);
        return [...Array.from({length:orderColumns.length},(_,i)=>left[i]??{}),...panels,
          ...Array.from({length:rationaleWidth},(_,i)=>report[i]??{}),{},index===0?reportLink:{}];
      });
      return {market:market.id,rows,order,tv,radio,rationale:rationale.slice(0,count),savedRationale:market.rationale};
    });
    const rows:Cell[][]=[
      [{},cell(name+' / '+region+' broadcast rates · '+modeLabel[mode])],
      [{},cell('Rates are per spot. The '+year+' negotiated rate is blank until there’s a documented agreement. Planned totals and rationale use the rates in each plan.')],
      [{},cell(rankDescription)],
      headings.map(label=>cell(label)),...blocks.flatMap((block,index)=>index?[[],...block.rows]:block.rows),
      totals('All active buys',blocks.flatMap(block=>block.order)),
    ];
    const dataRows=Math.max(rows.length,tab?.properties.gridProperties.rowCount??0);
    const gridProperties={rowCount:dataRows,columnCount:Math.max(totalColumns,tab?.properties.gridProperties.columnCount??0),
      frozenRowCount:4,frozenColumnCount:1,hideGridlines:true};
    const requests:Request[]=[
      tab?{updateSheetProperties:{properties:{sheetId:id,gridProperties},
        fields:'gridProperties(rowCount,columnCount,frozenRowCount,frozenColumnCount,hideGridlines)'}}:
        {addSheet:{properties:{sheetId:id,title,gridProperties}}},
      ...(tab?[{unmergeCells:{range:range(id,4,dataRows,rationaleStart,chartColumn)}}]:[]),
      ...(tab?[{updateDimensionProperties:{range:{sheetId:id,dimension:'ROWS',startIndex:4,endIndex:rows.length},
        properties:{hiddenByUser:false},fields:'hiddenByUser'}}]:[]),
      values(id,0,rows),
      ...(dataRows>rows.length?[{updateCells:{range:range(id,rows.length,dataRows,0,totalColumns),
        rows:[],fields:'userEnteredValue,note,userEnteredFormat'}}]:[]),
      size(id,'ROWS',0,4,39),
      size(id,'ROWS',4,rows.length,orderRowHeight),
      ...sheetWidths.map((width,index)=>size(id,'COLUMNS',index,index+1,width)),
      ...[[12,14],[tvStart+7,tvStart+8],[radioStart+7,radioStart+8]].map(([startIndex,endIndex])=>({updateDimensionProperties:{
        range:{sheetId:id,dimension:'COLUMNS',startIndex,endIndex},properties:{hiddenByUser:true},fields:'hiddenByUser',
      }})),
      format(range(id,4,rows.length,0,totalColumns),{backgroundColor:white,wrapStrategy:'WRAP',verticalAlignment:'MIDDLE',
        textFormat:{fontFamily:'Arial',fontSize:10,foregroundColor:textColor}}),
      ...[3,4,5,7,12,13,...[tvStart,radioStart].flatMap(start=>[4,5,6,7].map(index=>start+index))]
        .map(col=>format(range(id,4,rows.length,col,col+1),{numberFormat:currency})),
      format(range(id,0,1,0,totalColumns),{backgroundColor:navy,textFormat:{fontFamily:'Arial',fontSize:14,bold:true,foregroundColor:white}}),
      format(range(id,1,3,0,totalColumns),{backgroundColor:pale,textFormat:{fontFamily:'Arial',fontSize:10,foregroundColor:textColor}}),
      format(range(id,3,4,0,totalColumns),{backgroundColor:navy,wrapStrategy:'WRAP',
        textFormat:{fontFamily:'Arial',fontSize:10,bold:true,foregroundColor:white}}),
      format(range(id,3,4,5,6),{backgroundColor:green}),
      format(range(id,4,rows.length,rationaleStart,totalColumns),{backgroundColor:stripe,verticalAlignment:'TOP',horizontalAlignment:'LEFT'}),
    ];
    if(!tab)for(let row=0;row<3;row++)requests.push({mergeCells:{range:range(id,row,row+1,1,totalColumns),mergeType:'MERGE_ALL'}});
    let next=4;
    for(const [index,block] of blocks.entries()){
      if(index){
        requests.push(format(range(id,next,next+1,0,totalColumns),{backgroundColor:navy}),
          size(id,'ROWS',next,next+1,separatorHeight));
        next++;
      }
      const area=range(id,next,next+block.rows.length,0,totalColumns);
      const rangeName=marketName(mode,block.market);
      const old=metadata.namedRanges.find(item=>item.name===rangeName);
      if(old&&old.range.sheetId!==id)throw new InputError('A reserved market range belongs to a different tab.');
      requests.push(old?{updateNamedRange:{namedRange:{namedRangeId:old.namedRangeId,name:rangeName,range:area},fields:'range'}}:
        {addNamedRange:{namedRange:{name:rangeName,range:area}}});
      requests.push(format(range(id,next,next+1,0,1),{backgroundColor:pale,
        textFormat:{fontFamily:'Arial',fontSize:10,bold:true,foregroundColor:textColor}}));
      if(block.order.length)requests.push(format(range(id,next+block.order.length,next+block.order.length+1,0,tvStart),{backgroundColor:pale}));
      for(const [offset,report] of block.rationale.entries()) {
        const area=range(id,next+offset,next+offset+1,rationaleStart,chartColumn);
        if(report.wide)requests.push({mergeCells:{range:area,mergeType:'MERGE_ALL'}});
        if(report.heading)requests.push(format(area,{backgroundColor:pale,textFormat:{fontFamily:'Arial',fontSize:10,bold:true,foregroundColor:textColor}}));
        if(!report.wide)requests.push(format(range(id,next+offset,next+offset+1,rationaleStart+1,chartColumn),
          {horizontalAlignment:'RIGHT'}));
        const lines=offset===0?[block.savedRationale?.summary??'']:
          offset===10?block.savedRationale?.reasons.map(reason=>reason.title+' '+reason.detail):
          offset===12?[...block.savedRationale?.verification??[],'Estimated gross impressions']:[];
        const height=12+15*(lines??[]).reduce((sum,line)=>sum+Math.ceil(line.length/92),0);
        if(height>orderRowHeight)requests.push(size(id,'ROWS',next+offset,next+offset+1,height));
      }
      for(const [offset,row] of block.rows.entries()) {
        if(row[5]?.userEnteredValue?.numberValue!=null)
          requests.push(format(range(id,next+offset,next+offset+1,5,6),{backgroundColor:greenFill}));
        for(const [start,slot] of [[tvStart,block.tv[offset]],[radioStart,block.radio[offset]]] as const)
          if(slot?.needsNegotiation)
            requests.push(format(range(id,next+offset,next+offset+1,start,start+rankedColumns.length),{backgroundColor:orange}));
      }
      requests.push(...mirroredCharts(metadata,id,area,block.market,originals));
      next+=block.rows.length;
    }
    requests.push(format(range(id,rows.length-1,rows.length,0,totalColumns),{backgroundColor:pale}));
    return requests;
  });
}

export function negotiationGridBatch(raw:unknown,region:string,year:number,markets:RegionalMarketOffers[]) {
  const {id,title}=negotiationTab;
  const metadata=metadataSchema.parse(raw);
  const tab=metadata.sheets.find(sheet=>sheet.properties.sheetId===id);
  if(metadata.sheets.some(sheet=>sheet.properties.title===title&&sheet.properties.sheetId!==id)||
     tab&&tab.properties.title!==title)throw new InputError('A Google Sheet tab already uses the reserved Negotiations name or ID.');
  const headers=negotiationColumns(year);
  const count=headers.length;
  const entries=markets.flatMap(({market,offers})=>negotiationPicks(offers).map(slot=>[
    cell(market.title),cell(slot.medium),cell(slot.rank),cell(slot.station),cell(rankedProgram(slot)),cell(slot.slot),
    cell(slot.audience),price(slot.priorRate,'',slot.priorRateSource),price(slot.rate),price(rateIncrease(slot)),
    cell(slot.repContact?.firm),cell(slot.repContact?.name),cell(slot.repContact?.email),
  ]));
  const rows=[[cell(region+' broadcast negotiations')],headers.map(label=>cell(label)),...entries];
  const rowCount=Math.max(rows.length,tab?.properties.gridProperties.rowCount??0);
  const gridProperties={rowCount,columnCount:Math.max(count,tab?.properties.gridProperties.columnCount??0),frozenRowCount:2,
    frozenColumnCount:1,hideGridlines:true};
  return [
    tab?{updateSheetProperties:{properties:{sheetId:id,gridProperties},
      fields:'gridProperties(rowCount,columnCount,frozenRowCount,frozenColumnCount,hideGridlines)'}}:
      {addSheet:{properties:{sheetId:id,title,gridProperties}}},
    values(id,0,rows,count),
    ...(rowCount>rows.length?[{updateCells:{range:range(id,rows.length,rowCount,0,count),rows:[],fields:'userEnteredValue,note'}}]:[]),
    ...negotiationWidths.map((width,index)=>size(id,'COLUMNS',index,index+1,width)),
    format(range(id,0,2,0,count),{backgroundColor:navy,wrapStrategy:'WRAP',
      textFormat:{fontFamily:'Arial',fontSize:10,bold:true,foregroundColor:white}}),
    ...(rowCount>2?[format(range(id,2,rowCount,0,count),{backgroundColor:white,wrapStrategy:'WRAP',
      textFormat:{fontFamily:'Arial',fontSize:10,foregroundColor:textColor}})]:[]),
    ...(entries.length?[format(range(id,2,rows.length,0,count),{backgroundColor:orange}),
      format(range(id,2,rows.length,7,10),{numberFormat:currency}),
      format(range(id,2,rows.length,10,count),{numberFormat:{type:'TEXT'}})]:[]),
  ];
}
