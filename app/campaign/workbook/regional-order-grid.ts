import {createHash} from 'node:crypto';
import {z} from 'zod/v4';
import {InputError} from '@/lib/domain/types';
import {rationaleMetricOrder} from '@/lib/order-assistant/order-rationale';
import {columns,documentedNegotiatedRate,midOrderHeadings,midOrderPriceNote,midOrderWidths,midRankedHeadings,midRankedWidths,modeLabel,negotiationColumns,
  negotiationImpressionColumns,negotiationOrange,negotiationRadioHeadings,negotiationWidths,orderColumns,paidRateNote,placementPricing,rankDescription,rankLabel,rankedAgreements,
  rankedHours,rankedPanels,rankedProgram,rankedQuote,rankedCpms,type RegionsMode,type RegionsTab} from './regions-grid';
import {negotiationLabel,negotiationRows,negotiationReason,rateIncrease,type RegionalMarketOffers,type RegionsLine,type RegionsMarket,type RegionsOffers} from './regions-data';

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
const tvStart=orderColumns.length;
const tvColumnCount=midRankedWidths[0].length+1;
const radioColumnCount=midRankedWidths[1].length+1;
const radioStart=tvStart+tvColumnCount;
const rationaleStart=radioStart+radioColumnCount;
const chartColumn=rationaleStart+rationaleWidth;
const totalColumns=chartColumn+2;
const firstChartLayoutColumns=38;
const tvCpmLayoutColumns=40;
const rankedPriceOffsets=[4,5,6,7,8,9];
const chartWidth=650;
const sheetWidths=[...midOrderWidths,112,112,...midRankedWidths.flatMap(panel=>[
  ...panel.slice(0,-1),83,panel.at(-1)!,
]),218,138,145,124,chartWidth+24,128];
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
const paidRate=(value:number|null|undefined,source:string|undefined,unlinked:boolean)=>
  price(value,'',paidRateNote(value,source,unlinked));

function orderGridHeadings(year:number) {
  const ranked=(medium:'TV'|'Radio')=>{
    const headings=midRankedHeadings(year,medium);
    return [...headings.slice(0,-1),'Quote source rate',headings.at(-1)!];
  };
  return [...midOrderHeadings(year),'Planning rate (hidden)','Previous comparison (hidden)',...ranked('TV'),...ranked('Radio'),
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
    paidRate(p.prior,p.priorSource,!!p.priorLabel),price(documentedNegotiatedRate(line)),
    cell(line.quantity),price(line.total),cell(p.quotedHours),cell(p.agreedHours),cell(p.sourceLabel,p.source),
    cell(p.file,p.locator),price(line.rate),price(p.target,p.targetLabel)];
}
type RankedSlot=RegionsOffers['ranked'][number];
function rankedRow(slot:RankedSlot,useSlotIds:boolean,negotiatedRate?:number):Cell[] {
  const submitted=rankedQuote(slot);
  const cpms=rankedCpms(slot);
  return [cell(rankLabel(slot)+(slot.needsNegotiation?'\nNeeds negotiation':''),slot.needsNegotiation?negotiationReason(slot):undefined),cell(slot.station),cell(rankedProgram(slot)),cell(slot.audience??'—'),
    price(submitted.rate,'',submitted.note),price(cpms.submitted,'',cpms.submittedNote),
    paidRate(slot.priorRate,slot.priorRateSource,!slot.slotId&&useSlotIds),price(cpms.prior,'',cpms.priorNote),
    price(negotiatedRate),
    price(slot.quote),cell(rankedHours(slot))];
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

const hasDedicatedChartColumn=(area:GridRange)=>[firstChartLayoutColumns,tvCpmLayoutColumns,totalColumns].includes(area.endColumnIndex);

function chartPlacement(area:GridRange,type:'performance'|'spots') {
  const offset=type==='spots'?(hasDedicatedChartColumn(area)?7:11):0;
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
      columnIndex:area.endColumnIndex-(hasDedicatedChartColumn(area)?2:1)},
      offsetXPixels:8,offsetYPixels:8,widthPixels:hasDedicatedChartColumn(area)?chartWidth:590,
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
          return Array.from({length:medium==='TV'?tvColumnCount:radioColumnCount},(_,i)=>panel[i]??{});
        });
        const report=rationale[index]?.cells??(index===0&&!rationale.length?[cell('No rationale published.')]:[]);
        return [...Array.from({length:orderColumns.length},(_,i)=>left[i]??{}),...panels,
          ...Array.from({length:rationaleWidth},(_,i)=>report[i]??{}),{},index===0?reportLink:{}];
      });
      return {market:market.id,rows,order,tv,radio,rationale:rationale.slice(0,count),savedRationale:market.rationale};
    });
    const rows:Cell[][]=[
      [{},cell(name+' / '+region+' broadcast rates · '+modeLabel[mode])],
      [{},cell(midOrderPriceNote(year))],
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
      ...(tab?[
        {unmergeCells:{range:range(id,0,3,1,totalColumns)}},
        {unmergeCells:{range:range(id,4,dataRows,firstChartLayoutColumns-rationaleWidth-2,chartColumn)}},
      ]:[]),
      ...(tab?[{updateDimensionProperties:{range:{sheetId:id,dimension:'ROWS',startIndex:4,endIndex:rows.length},
        properties:{hiddenByUser:false},fields:'hiddenByUser'}}]:[]),
      values(id,0,rows),
      ...(dataRows>rows.length?[{updateCells:{range:range(id,rows.length,dataRows,0,totalColumns),
        rows:[],fields:'userEnteredValue,note,userEnteredFormat'}}]:[]),
      size(id,'ROWS',0,4,39),
      size(id,'ROWS',4,rows.length,orderRowHeight),
      ...sheetWidths.map((width,index)=>size(id,'COLUMNS',index,index+1,width)),
      ...[[12,14,true],[tvStart+5,tvStart+9,false],[tvStart+9,tvStart+10,true],
        [radioStart+5,radioStart+9,false],[radioStart+9,radioStart+10,true]].map(([startIndex,endIndex,hiddenByUser])=>({updateDimensionProperties:{
        range:{sheetId:id,dimension:'COLUMNS',startIndex,endIndex},properties:{hiddenByUser},fields:'hiddenByUser',
      }})),
      format(range(id,4,rows.length,0,totalColumns),{backgroundColor:white,wrapStrategy:'WRAP',verticalAlignment:'MIDDLE',
        textFormat:{fontFamily:'Arial',fontSize:10,foregroundColor:textColor}}),
      ...[3,4,5,7,12,13,...[tvStart,radioStart].flatMap(start=>rankedPriceOffsets.map(index=>start+index))]
        .map(col=>format(range(id,4,rows.length,col,col+1),{numberFormat:currency})),
      format(range(id,0,1,0,totalColumns),{backgroundColor:navy,textFormat:{fontFamily:'Arial',fontSize:14,bold:true,foregroundColor:white}}),
      format(range(id,1,3,0,totalColumns),{backgroundColor:pale,textFormat:{fontFamily:'Arial',fontSize:10,foregroundColor:textColor}}),
      format(range(id,3,4,0,totalColumns),{backgroundColor:navy,wrapStrategy:'WRAP',
        textFormat:{fontFamily:'Arial',fontSize:10,bold:true,foregroundColor:white}}),
      format(range(id,3,4,5,6),{backgroundColor:green}),
      format(range(id,4,rows.length,rationaleStart,totalColumns),{backgroundColor:stripe,verticalAlignment:'TOP',horizontalAlignment:'LEFT'}),
    ];
    for(let row=0;row<3;row++)requests.push({mergeCells:{range:range(id,row,row+1,1,totalColumns),mergeType:'MERGE_ALL'}});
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
        for(const [start,length,slot] of [[tvStart,tvColumnCount,block.tv[offset]],[radioStart,radioColumnCount,block.radio[offset]]] as const)
          if(slot?.needsNegotiation)
            requests.push(format(range(id,next+offset,next+offset+1,start,start+length),{backgroundColor:orange}));
      }
      requests.push(...mirroredCharts(metadata,id,area,block.market,originals));
      next+=block.rows.length;
    }
    requests.push(format(range(id,rows.length-1,rows.length,0,totalColumns),{backgroundColor:pale}));
    return requests;
  });
}

const negotiationNotesTitle='Note and new price';
const negotiationKeyTitle='Final Fore placement ID';
type SheetValue=string|number|boolean|null;
type NegotiationEntry={key:string;cells:Cell[];reviewOnly?:boolean};

function existingNegotiationRows(metadata:Metadata) {
  return metadata.sheets.find(sheet=>
    sheet.properties.sheetId===negotiationTab.id&&sheet.properties.title===negotiationTab.title,
  )?.properties.gridProperties;
}

export function negotiationNotesRange(raw:unknown) {
  const grid=existingNegotiationRows(metadataSchema.parse(raw));
  if(!grid||grid.rowCount<2)return undefined;
  const managedColumns=negotiationColumns(2027,true).length+2;
  const last=String.fromCharCode(64+Math.min(grid.columnCount,managedColumns));
  return "'Negotiations'!A2:"+last+grid.rowCount;
}

// The visible fields are used only to seed IDs on an existing tab. Ambiguous
// legacy rows are kept with their notes instead of assigning them to a quote.
const legacyNegotiationKey=(row:SheetValue[])=>JSON.stringify(
  [row[0],row[1],row[3],row[4],row[5],row[8]].map(value=>value===''?null:value),
);
function moveNegotiationRows(id:number,entries:NegotiationEntry[],existing:SheetValue[][],count:number) {
  const oldCounts=new Map<string,number>();
  const newKeys=new Map<string,string[]>();
  for(const row of existing) {
    if(!row[0])continue;
    const legacy=legacyNegotiationKey(row);
    oldCounts.set(legacy,(oldCounts.get(legacy)??0)+1);
  }
  for(const entry of entries) {
    const legacy=legacyNegotiationKey(entry.cells.map(c=>c.userEnteredValue?.stringValue??c.userEnteredValue?.numberValue??null));
    newKeys.set(legacy,[...(newKeys.get(legacy)??[]),entry.key]);
  }
  const rows=existing.map(row=>{
    const saved=row[count+1];
    const legacy=legacyNegotiationKey(row);
    const matches=newKeys.get(legacy);
    const key=typeof saved==='string'&&saved?saved:oldCounts.get(legacy)===1&&matches?.length===1?matches[0]:undefined;
    return {key,notes:row[count]!=null&&row[count]!=='',empty:!row.some(value=>value!=null&&value!=='')};
  });

  const moves:Request[]=[];
  const moveTo=(source:number,destination:number)=>{
    if(source===destination)return;
    moves.push({moveDimension:{
      source:{sheetId:id,dimension:'ROWS',startIndex:source+2,endIndex:source+3},destinationIndex:destination+2,
    }});
    rows.splice(destination,0,rows.splice(source,1)[0]);
  };
  for(const [index,entry] of entries.entries()) {
    let source=rows.findIndex((row,i)=>i>=index&&row.key===entry.key);
    if(source<0)source=rows.findIndex((row,i)=>i>=index&&row.empty);
    if(source<0)source=rows.push({key:undefined,notes:false,empty:true})-1;
    moveTo(source,index);
    rows[index].empty=false;
  }
  let retainedEnd=entries.length;
  for(let i=retainedEnd;i<rows.length;i++)if(rows[i].notes)moveTo(i,retainedEnd++);
  return {moves,retainedEnd,requiredRows:rows.length+2};
}

export function negotiationGridBatch(raw:unknown,region:string,year:number,markets:RegionalMarketOffers[],current:SheetValue[][]=[]):Request[] {
  const {id,title}=negotiationTab;
  const metadata=metadataSchema.parse(raw);
  const tab=metadata.sheets.find(sheet=>sheet.properties.sheetId===id);
  if(metadata.sheets.some(sheet=>sheet.properties.title===title&&sheet.properties.sheetId!==id)||
     tab&&tab.properties.title!==title)throw new InputError('A Google Sheet tab already uses the reserved Negotiations name or ID.');
  const showCpms=region==='Mid';
  const headers=negotiationColumns(year,showCpms);
  const count=headers.length;
  const quoteColumnCount=showCpms?negotiationRadioHeadings.length:0;
  const repStart=count-quoteColumnCount-3;
  const entries=markets.flatMap(({market,offers})=>negotiationRows(offers,showCpms).map(slot=>{
    const cpms=rankedCpms(slot);
    return {key:JSON.stringify(slot.reviewOnly?[market.id,'radio-quote',slot.id]:[market.id,slot.slotId??slot.id]),reviewOnly:slot.reviewOnly||slot.renewal,cells:[
      cell(market.title),cell(slot.medium),cell(negotiationLabel(slot),negotiationReason(slot)),cell(slot.station),cell(rankedProgram(slot)),cell(slot.slot),
      cell(slot.audience,slot.radioRankingBasis),price(slot.priorRate,'',slot.priorRateSource),price(slot.rate),price(slot.reviewOnly?null:rateIncrease(slot)),
      ...(showCpms?[
        cell(cpms.submittedImpressions),price(cpms.submitted,'',cpms.submittedNote),
        cell(cpms.priorImpressions),price(cpms.prior,'',cpms.priorNote),price(slot.reviewOnly?null:cpms.increase),
      ]:[]),
      cell(slot.repContact?.firm),cell(slot.repContact?.name),cell(slot.repContact?.email),
      ...(showCpms?[cell(slot.radioQuoteDates),cell(slot.radioQuoteStatus)]:[]),
    ]};
  }));
  const [previousHeaders,...existing]=current;
  const previousHeadings=headers.slice(0,count-quoteColumnCount);
  const oldHeaders=previousHeadings.filter((_,index)=>!negotiationImpressionColumns.some(column=>column===index));
  const matches=(headings:string[])=>headings.every((heading,index)=>previousHeaders?.[index]===heading);
  const insertImpressions=!!(tab&&showCpms&&matches(oldHeaders));
  const insertQuoteStatus=!!(tab&&showCpms&&(insertImpressions||matches(previousHeadings)&&!matches(headers)));
  const previousCount=insertImpressions?oldHeaders.length:insertQuoteStatus?previousHeadings.length:count;
  if(!insertQuoteStatus&&previousHeaders?.length&&!matches(headers))
    throw new InputError('The generated Negotiations headers have changed. Check the column layout before refreshing.');
  if(previousHeaders?.[previousCount+1]&&previousHeaders[previousCount+1]!==negotiationKeyTitle||
    !previousHeaders?.[previousCount+1]&&existing.some(row=>row[previousCount+1]!=null&&row[previousCount+1]!==''))
    throw new InputError('The placement ID column is occupied. Move that custom column to the right before refreshing.');
  const rows=[[cell(region+' broadcast negotiations')],headers.map(label=>cell(label)),...entries.map(entry=>entry.cells)];
  const {moves,retainedEnd,requiredRows}=moveNegotiationRows(id,entries,existing,previousCount);
  const rowCount=Math.max(2,rows.length,requiredRows,tab?.properties.gridProperties.rowCount??0);
  // Insert right to left in the old layout. Sheets moves the live Notes cells and IDs with their columns.
  const existingColumns=tab?.properties.gridProperties.columnCount??0;
  const insertedColumns=[
    ...(insertQuoteStatus&&existingColumns>previousCount?negotiationRadioHeadings.map(()=>previousCount):[]),
    ...(insertImpressions?negotiationImpressionColumns.map((column,index)=>column-index).reverse():[]),
  ];
  const columnCount=Math.max(count+2,(tab?.properties.gridProperties.columnCount??0)+insertedColumns.length);
  const gridProperties={rowCount,columnCount,frozenRowCount:2,
    frozenColumnCount:1,hideGridlines:true};
  const rowVisibility=(startIndex:number,endIndex:number,hiddenByUser:boolean)=>({
    updateDimensionProperties:{range:{sheetId:id,dimension:'ROWS',startIndex,endIndex},properties:{hiddenByUser},fields:'hiddenByUser'},
  });
  return [
    ...insertedColumns.map(startIndex=>({insertDimension:{
      range:{sheetId:id,dimension:'COLUMNS',startIndex,endIndex:startIndex+1},inheritFromBefore:true,
    }})),
    tab?{updateSheetProperties:{properties:{sheetId:id,gridProperties},
      fields:'gridProperties(rowCount,columnCount,frozenRowCount,frozenColumnCount,hideGridlines)'}}:
      {addSheet:{properties:{sheetId:id,title,gridProperties}}},
    ...moves,
    values(id,0,rows,count),
    ...(!previousHeaders?.[previousCount]?[{updateCells:{
      start:{sheetId:id,rowIndex:1,columnIndex:count},rows:[{values:[cell(negotiationNotesTitle)]}],fields:'userEnteredValue',
    }},size(id,'COLUMNS',count,count+1,292)]:[]),
    {updateCells:{
      start:{sheetId:id,rowIndex:1,columnIndex:count+1},
      rows:[negotiationKeyTitle,...entries.map(entry=>entry.key)].map(value=>({values:[cell(value)]})),
      fields:'userEnteredValue',
    }},
    {updateDimensionProperties:{
      range:{sheetId:id,dimension:'COLUMNS',startIndex:count+1,endIndex:count+2},properties:{hiddenByUser:true},fields:'hiddenByUser',
    }},
    ...(showCpms?[true,false].map((hiddenByUser,index)=>({
      updateDimensionProperties:{
        range:{sheetId:id,dimension:'COLUMNS',startIndex:negotiationImpressionColumns[1]+index,endIndex:negotiationImpressionColumns[1]+index+1},
        properties:{hiddenByUser},fields:'hiddenByUser',
      },
    })):[]),
    ...(retainedEnd>entries.length?[{updateCells:{
      start:{sheetId:id,rowIndex:rows.length,columnIndex:2},fields:'userEnteredValue',
      rows:Array.from({length:retainedEnd-entries.length},()=>({values:[cell('Off list')]})),
    }}]:[]),
    ...(retainedEnd?[rowVisibility(2,retainedEnd+2,false)]:[]),
    ...(rowCount>retainedEnd+2?[rowVisibility(retainedEnd+2,rowCount,true)]:[]),
    ...negotiationWidths(showCpms).map((width,index)=>size(id,'COLUMNS',index,index+1,width)),
    format(range(id,0,2,0,count+1),{backgroundColor:navy,wrapStrategy:'WRAP',
      textFormat:{fontFamily:'Arial',fontSize:10,bold:true,foregroundColor:white}}),
    ...(rowCount>2?[format(range(id,2,rowCount,0,count),{backgroundColor:white,wrapStrategy:'WRAP',
      textFormat:{fontFamily:'Arial',fontSize:10,foregroundColor:textColor}})]:[]),
    ...(entries.length?[format(range(id,2,rows.length,0,count),{backgroundColor:orange}),
      ...entries.flatMap((entry,index)=>entry.reviewOnly?[format(range(id,index+2,index+3,0,count),{backgroundColor:pale})]:[]),
      format(range(id,2,rows.length,7,repStart),{numberFormat:currency}),
      ...(showCpms?negotiationImpressionColumns.map(index=>{
        const fractional=entries.some(entry=>{
          const value=entry.cells[index].userEnteredValue?.numberValue;
          return typeof value==='number'&&Math.round(value*1000)!==Math.round(value)*1000;
        });
        return format(range(id,2,rows.length,index,index+1),{
          numberFormat:{type:'NUMBER',pattern:fractional?'#,##0.000':'#,##0'},
        });
      }):[]),
      format(range(id,2,rows.length,repStart,count),{numberFormat:{type:'TEXT'}})]:[]),
  ];
}
