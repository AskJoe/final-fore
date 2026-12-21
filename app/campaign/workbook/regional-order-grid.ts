import {createHash} from 'node:crypto';
import {z} from 'zod/v4';
import {InputError} from '@/lib/domain/types';
import {columns,modeLabel,negotiationColumns,negotiationOrange,negotiationWidths,orderColumns,placementPricing,rankDescription,rankLabel,
  rankedColumns,rankedPanels,rankedSource,widths,type RegionsMode,type RegionsTab} from './regions-grid';
import {negotiationPicks,rateIncrease,type RegionalMarketOffers,type RegionsLine,type RegionsMarket,type RegionsOffers} from './regions-data';

const orderTabs={current:{id:202702701,title:'Current Order'},proposed:{id:202702702,title:'Frankie Draft'}} as const;
const negotiationTab={id:202702703,title:'Negotiations'};
const modes=['current','proposed'] as const;
const textColor={red:.114,green:.188,blue:.282};
const navy={red:.125,green:.2,blue:.298};
const pale={red:.906,green:.937,blue:.976};
const green={red:0,green:.408,blue:.361};
const greenFill={red:.886,green:.961,blue:.933};
const amber={red:1,green:.941,blue:.776};
const orangeChannels=negotiationOrange.slice(1).match(/../g)!.map(channel=>parseInt(channel,16)/255);
const orange={red:orangeChannels[0],green:orangeChannels[1],blue:orangeChannels[2]};
const white={red:1,green:1,blue:1};
const headings=[...columns,'Frankie’s charts'];
const totalColumns=headings.length;
const tvStart=orderColumns.length;
const radioStart=tvStart+rankedColumns.length;
const rationaleStart=radioStart+rankedColumns.length;
const sourceColumnWidths:Partial<Record<number,number>>={10:210,11:250,[radioStart-1]:270,[rationaleStart-1]:270};
const sheetWidths=[...widths,610].map((width,index)=>sourceColumnWidths[index]??width);
const maxChartRows=33;
const currency={type:'CURRENCY',pattern:'$#,##0.00'};
const range=(sheetId:number,startRowIndex:number,endRowIndex:number,startColumnIndex:number,endColumnIndex:number)=>
  ({sheetId,startRowIndex,endRowIndex,startColumnIndex,endColumnIndex});
type GridRange=ReturnType<typeof range>;
type Request=Record<string,unknown>;
type Cell={userEnteredValue?:Record<string,string|number>;note?:string};
const key=(market:string)=>market.replaceAll('-','_');
const marketName=(mode:RegionsMode,market:string)=>'ff_grid_'+mode+'_'+key(market);
const rationaleName=(market:string)=>'ff_market_'+key(market);
const stripe={red:.953,green:.965,blue:.98};
const cell=(value?:string|number|null,note?:string):Cell=>({
  ...(value!=null&&value!==''&&{userEnteredValue:typeof value==='number'?{numberValue:value}:{stringValue:value}}),
  ...(note&&{note}),
});
const price=(value?:number|null,empty='',note?:string)=>cell(value==null?empty:value/100,note);
const gridSchema=z.object({sheetId:z.number().int().default(0),startRowIndex:z.number().int().nonnegative().default(0),
  endRowIndex:z.number().int().positive(),startColumnIndex:z.number().int().nonnegative().default(0),endColumnIndex:z.number().int().positive()});
const chartSchema=z.object({chartId:z.number().int(),spec:z.object({altText:z.string().optional()}).passthrough()});
const metadataSchema=z.object({namedRanges:z.array(z.object({namedRangeId:z.string(),name:z.string(),range:gridSchema})).default([]),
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
  return [cell(market.title),cell(line.station),cell(line.program),price(p.original),price(p.negotiated),price(line.rate),
    cell(line.quantity),price(line.total),cell(p.quotedHours),cell(p.agreedHours),cell(p.sourceLabel,p.source),
    cell(p.file,p.locator),price(p.prior,p.priorLabel,p.priorSource),price(p.target,p.targetLabel)];
}
function rankedRow(slot:RegionsOffers['ranked'][number],useSlotIds:boolean):Cell[] {
  return [cell(rankLabel(slot)+(slot.needsNegotiation?'\nNeeds negotiation':'')),cell(slot.station),cell(slot.program||slot.slot),cell(slot.audience??'—'),
    price(slot.priorRate,!slot.slotId&&useSlotIds?'Review slot link':'',slot.priorRateSource),price(slot.rate),
    {},
    price(slot.quote),cell(slot.slot||'—'),cell(rankedSource(slot),slot.locator)];
}
function totals(label:string,rows:RegionsLine[]):Cell[] {
  const spots=rows.reduce((sum,line)=>sum+(line.quantity??0),0);
  const total=rows.reduce((sum,line)=>sum+(line.total??0),0);
  return [cell(label),{},{},{},{},{},cell(rows.some(line=>line.quantity==null)?spots+' + TBD':spots),price(total)];
}
function publishedRationaleRows(metadata:Metadata,market:string):Cell[] {
  const published=metadata.namedRanges.find(item=>item.name===rationaleName(market));
  const original=metadata.sheets.find(item=>item.properties.sheetId===published?.range.sheetId);
  if(!published||!original)return [];
  const name="'"+original.properties.title.replaceAll("'","''")+"'";
  const length=published.range.endRowIndex-published.range.startRowIndex-1;
  return Array.from({length:Math.min(length,maxChartRows)},(_,index)=>{
    const row=published.range.startRowIndex+index+2;
    return {userEnteredValue:{formulaValue:'=TEXTJOIN(" · ",TRUE,'+name+'!A'+row+':E'+row+')'}};
  });
}

function mirroredCharts(metadata:Metadata,tab:number,area:GridRange,market:string,charts:Chart[]) {
  return charts.flatMap<Request>(chart=>{
    const type=chart.spec.altText==='Final Fore '+market+' performance chart'?'performance':
      chart.spec.altText==='Final Fore '+market+' spots chart'?'spots':null;
    if(!type)return [];
    const description='Final Fore order grid '+tab+' '+market+' '+type;
    const chartId=createHash('sha256').update(description).digest().readUInt32BE(0)%2_000_000_000+1;
    const owning=metadata.sheets.find(sheet=>sheet.charts.some(entry=>entry.chartId===chartId));
    if(owning&&(owning.properties.sheetId!==tab||owning.charts.find(entry=>entry.chartId===chartId)?.spec.altText!==description))
      throw new InputError('An existing chart uses a reserved order-grid ID.');
    const spec={...chart.spec,altText:description};
    const position={overlayPosition:{anchorCell:{sheetId:tab,rowIndex:area.startRowIndex+(type==='spots'?9:0),
      columnIndex:area.endColumnIndex-1},widthPixels:590,heightPixels:325}};
    return owning?[{updateChartSpec:{chartId,spec}},
      {updateEmbeddedObjectPosition:{objectId:chartId,newPosition:position,fields:'anchorCell,widthPixels,heightPixels'}}]:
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

export function regionalOrderGridBatch(raw:unknown,name:string,region:string,year:number,markets:RegionalMarketOffers[]) {
  const metadata=metadataSchema.parse(raw);
  return modes.flatMap(mode=>{
    const {id,title}=orderTabs[mode];
    const tab=metadata.sheets.find(sheet=>sheet.properties.sheetId===id);
    if(metadata.sheets.some(sheet=>sheet.properties.title===title&&sheet.properties.sheetId!==id)||
       tab&&tab.properties.title!==title)throw new InputError('A Google Sheet tab already uses a reserved order-grid name or ID.');
    const blocks=markets.map(({market,offers})=>{
      const order=mode==='current'?market.current:market.proposed;
      const {tv,radio}=rankedPanels(offers);
      const rationale=publishedRationaleRows(metadata,market.id);
      const count=Math.max(maxChartRows,order.length+1,tv.length,radio.length);
      const rows=Array.from({length:count},(_,index)=>{
        const row=order[index];
        const isSubtotal=order.length>0&&index===order.length;
        const message=mode==='proposed'&&!market.proposalRevision?'No saved Frankie proposal.':
          !market.orderId?'No saved market order.':market.digital?'No broadcast placements.':'No saved broadcast placements.';
        const left=row?orderRow(market,row,mode,offers):isSubtotal?totals(market.title+' broadcast total',order):
          index===0?[cell(market.title),cell(message)]:[];
        const panels=([['TV',tv],['Radio',radio]] as const).flatMap(([medium,picks])=>{
          const slot=picks[index];
          const panel=slot?rankedRow(slot,!!offers?.slotCatalogRevision):
            index===0?[cell(!offers||offers.unavailable.includes(medium)?medium+' research unavailable.':'No ranked '+medium+' slots with estimated impressions.')]:[];
          return Array.from({length:rankedColumns.length},(_,i)=>panel[i]??{});
        });
        return [...Array.from({length:orderColumns.length},(_,i)=>left[i]??{}),...panels,
          rationale[index]??(index===0?cell('No rationale published.'):{}),{}];
      });
      return {market:market.id,rows,order,tv,radio};
    });
    const rows:Cell[][]=[
      [{},cell(name+' / '+region+' broadcast rates · '+modeLabel[mode])],
      [{},cell('Original and negotiated rates come from the rep. Order rates and quantities reflect the saved order.')],
      [{},cell(rankDescription+' Prior year paid rates are from '+(year-1)+'.')],
      headings.map(label=>cell(label)),...blocks.flatMap(block=>block.rows),
      totals('All active buys',blocks.flatMap(block=>block.order)),
    ];
    const dataRows=Math.max(rows.length,tab?.properties.gridProperties.rowCount??0);
    const gridProperties={rowCount:dataRows,columnCount:Math.max(totalColumns,tab?.properties.gridProperties.columnCount??0),
      frozenRowCount:4,frozenColumnCount:1,hideGridlines:true};
    const requests:Request[]=[
      tab?{updateSheetProperties:{properties:{sheetId:id,gridProperties},
        fields:'gridProperties(rowCount,columnCount,frozenRowCount,frozenColumnCount,hideGridlines)'}}:
        {addSheet:{properties:{sheetId:id,title,gridProperties}}},
      values(id,0,rows),
      ...(dataRows>rows.length?[{updateCells:{range:range(id,rows.length,dataRows,0,totalColumns),
        rows:[],fields:'userEnteredValue,note'}}]:[]),
      size(id,'ROWS',0,4,39),
      size(id,'ROWS',4,rows.length,52),
      ...sheetWidths.map((width,index)=>size(id,'COLUMNS',index,index+1,width)),
      format(range(id,4,rows.length,0,totalColumns),{backgroundColor:white,wrapStrategy:'WRAP',verticalAlignment:'MIDDLE',
        textFormat:{fontFamily:'Arial',fontSize:10,foregroundColor:textColor}}),
      ...[3,4,5,7,12,13,...[tvStart,radioStart].flatMap(start=>[4,5,7].map(index=>start+index))]
        .map(col=>format(range(id,4,rows.length,col,col+1),{numberFormat:currency})),
      format(range(id,0,1,0,totalColumns),{backgroundColor:navy,textFormat:{fontFamily:'Arial',fontSize:14,bold:true,foregroundColor:white}}),
      format(range(id,1,3,0,totalColumns),{backgroundColor:pale,textFormat:{fontFamily:'Arial',fontSize:10,foregroundColor:textColor}}),
      format(range(id,3,4,0,totalColumns),{backgroundColor:navy,wrapStrategy:'WRAP',
        textFormat:{fontFamily:'Arial',fontSize:10,bold:true,foregroundColor:white}}),
      format(range(id,3,4,4,5),{backgroundColor:green}),
      format(range(id,4,rows.length,5,6),{backgroundColor:pale}),
      format(range(id,4,rows.length,rationaleStart,totalColumns),{backgroundColor:stripe,verticalAlignment:'TOP'}),
    ];
    if(!tab)for(let row=0;row<3;row++)requests.push({mergeCells:{range:range(id,row,row+1,1,totalColumns),mergeType:'MERGE_ALL'}});
    let next=4;
    for(const block of blocks){
      const area=range(id,next,next+block.rows.length,0,totalColumns);
      const rangeName=marketName(mode,block.market);
      const old=metadata.namedRanges.find(item=>item.name===rangeName);
      if(old&&old.range.sheetId!==id)throw new InputError('A reserved market range belongs to a different tab.');
      requests.push(old?{updateNamedRange:{namedRange:{namedRangeId:old.namedRangeId,name:rangeName,range:area},fields:'range'}}:
        {addNamedRange:{namedRange:{name:rangeName,range:area}}});
      requests.push(format(range(id,next,next+1,0,1),{backgroundColor:pale,
        textFormat:{fontFamily:'Arial',fontSize:10,bold:true,foregroundColor:textColor}}));
      if(block.order.length)requests.push(format(range(id,next+block.order.length,next+block.order.length+1,0,tvStart),{backgroundColor:pale}));
      for(const [offset,row] of block.rows.entries()) {
        for(const [column,color] of [[4,greenFill],[13,amber]] as const)
          if(row[column]?.userEnteredValue?.numberValue!=null)
            requests.push(format(range(id,next+offset,next+offset+1,column,column+1),{backgroundColor:color}));
        for(const [start,slot] of [[tvStart,block.tv[offset]],[radioStart,block.radio[offset]]] as const)
          if(slot?.needsNegotiation)
            requests.push(format(range(id,next+offset,next+offset+1,start,start+rankedColumns.length),{backgroundColor:orange}));
      }
      const originals=metadata.sheets.flatMap(sheet=>sheet.charts);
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
    cell(market.title),cell(slot.medium),cell(slot.rank),cell(slot.station),cell(slot.program||slot.slot),cell(slot.slot),
    cell(slot.audience),price(slot.priorRate,'',slot.priorRateSource),price(slot.rate),price(rateIncrease(slot)),
    cell(rankedSource(slot),slot.locator),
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
      format(range(id,2,rows.length,7,10),{numberFormat:currency})]:[]),
  ];
}
