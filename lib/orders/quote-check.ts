import {marketQuoteLoader} from '../broadcast/store';
import type {Directory} from '../domain/directory';
import {check} from '../domain/types';
import {broadcastOrderResearch,type ResearchQuery} from './sources';
import type {OrderRuntime} from './runtime';
import type {OrderDocument,OrderLine} from './store';
import {orderTime} from './order-time';
import {quoteScheduleWindow} from './quote-flight';
import {verifiedInputs,type BuyingPolicy,type OrderInputScope} from './verified-inputs';

export async function publishedBroadcastQuotes(
  member:OrderRuntime['supabase'],directory:Directory,scope:OrderInputScope,media:'TV'|'Radio',rowId:string,campaignFlight?:ResearchQuery['campaignFlight'],
) {
  const load=marketQuoteLoader(member,AbortSignal.timeout(20_000),rowId);
  const page=await broadcastOrderResearch(directory,{
    ...scope,campaignFlight,workflow:'broadcast',sheet:media==='TV'?'tv':'radio',page:1,q:'',
  },load,undefined,true);
  return page.rows.filter(row=>row.id===rowId).flatMap(row=>row.periods?.map(period=>period.line)??(row.line?[row.line]:[]));
}

export function publishedSpotRate(line:OrderLine) {
  const periodUnit=line.source?.facts?.find(fact=>fact.label==='Quote rate unit');
  const unit=periodUnit?periodUnit.value:line.source?.facts?.find(fact=>fact.label==='Spot rate')?.unit;
  return line.rate!==null&&line.rate>0&&line.start&&line.end&&
    typeof unit==='string'&&/^USD(?:\s*(?:\/|per)\s*spot)?$/i.test(unit) ? line.rate : null;
}

export function checkBuyingPolicy(policy:BuyingPolicy|undefined,line:OrderLine,weekly?:number[]) {
  check(!policy?.allowedMedia || policy.allowedMedia.includes(line.media),'The app buying policy excludes this medium.');
  if(line.media!=='Radio'||line.quantity==null||line.quantity<=0)return;
  const schedule=line.source?.facts?.find(fact=>fact.label==='Schedule'||fact.label==='Daypart')?.value;
  if(policy?.minimumRadioMinutes){
    const {start,end}=orderTime(line.days,typeof schedule==='string'?schedule:'',line.program);
    check(start!==null&&end!==null&&end-start>=policy.minimumRadioMinutes,
      'The verified radio window must meet the app minimum duration.');
  }
  if(policy?.minimumRadioSpotsPerWeek){
    const counts=weekly??(line.spotsPerWeek==null?[]:[line.spotsPerWeek]);
    check(counts.length>0&&counts.every(count=>count>=policy.minimumRadioSpotsPerWeek!),
      'Use a verified weekly schedule that meets the app buying policy.');
  }
}

const placementFields=['marketId','media','station','program','format','days','start','end','rate','amount','quantity',
  'impressions','audience','weeks','spotsPerDay','spotsPerWeek','feeBasisPoints','feeBasis','inclusiveCapCents','noCharge'] as const;
const identityFields=['marketId','media','station','program','format','days'] as const;
function hasCommercialTerms(line:OrderLine) {
  return line.rate!=null||line.amount!=null||line.impressions!=null||line.feeBasisPoints!=null||
    line.quantity!=null||line.audience!=null||line.noCharge||!!line.spotAssignments;
}

/** Check a buyer's changes without revalidating or rewriting unrelated saved lines. */
export async function verifyChangedOrderInputs(
  db:OrderRuntime['admin'],member:OrderRuntime['supabase'],directory:Directory,
  scope:{clientId:string;year:number},document:OrderDocument,previous?:OrderDocument,
  readPolicy=(scope:OrderInputScope)=>verifiedInputs(db,scope,'buying-policy').then(result=>result.records[0]?.payload),
  campaignFlight?:ResearchQuery['campaignFlight'],
  editedFlights?:ReadonlyMap<string,{start:string;end:string}>,
) {
  const originals=new Map(previous?.lines.map(line=>[line.id,line]));
  const policies=new Map<string,BuyingPolicy|undefined>();
  for(const line of document.lines){
    const prior=originals.get(line.id);
    check(!line.rateApproval||line.rateApproval.recordId===prior?.rateApproval?.recordId&&
      line.rateApproval.originalRate===prior.rateApproval.originalRate&&line.rateApproval.rate===prior.rateApproval.rate,
      'Approve a negotiated price from its saved line in the workbook.');
    if(prior&&placementFields.every(key=>line[key]===prior[key])&&
       JSON.stringify(line.spotAssignments)===JSON.stringify(prior.spotAssignments))continue;
    if(!hasCommercialTerms(line))continue;
    const market={...scope,marketId:line.marketId};
    const name=line.program||line.station||line.media;
    const missing='No verified database terms match '+name+'. Choose a current quote in Research.';
    if(!policies.has(line.marketId))policies.set(line.marketId,await readPolicy(market));
    const policy=policies.get(line.marketId);
    if(line.media==='Digital'){
      const id=line.source?.id.match(/^verified-digital:([\da-f-]{36})$/i)?.[1];
      check(id,missing);
      const {records}=await verifiedInputs(db,market,'digital-quote');
      const quote=records.find(record=>record.id===id)?.payload;
      check(quote&&line.program===quote.product&&line.format===quote.format&&
        line.start===quote.start&&line.end===quote.end&&line.amount===quote.amount&&
        line.feeBasisPoints===quote.feeBasisPoints&&line.impressions===quote.impressions&&
        (!quote.replacesLineId||prior?.id===quote.replacesLineId&&line.station===quote.vendor)&&
        line.rate===null&&line.quantity===null&&!line.noCharge&&line.inclusiveCapCents==null,missing);
      checkBuyingPolicy(policy,line);
      continue;
    }
    if(prior && identityFields.every(key=>line[key]===prior[key])&&line.start===prior.start&&line.end===prior.end&&
       prior.rate!=null&&!prior.noCharge&&(prior.amount==null||prior.amount===prior.rate*(prior.quantity??0))&&
       line.rate===prior.rate&&line.audience===prior.audience&&
       line.feeBasisPoints===prior.feeBasisPoints&&line.noCharge===prior.noCharge&&
       (line.amount==null||line.amount===line.rate*(line.quantity??0))&&
       line.impressions===(line.quantity===prior.quantity?prior.impressions:line.audience==null||line.quantity==null?null:line.audience*line.quantity)){
      checkBuyingPolicy(policy,line,line.workbook?.weekly?line.workbook.weekly.split(' ').map(Number).filter(Boolean):undefined);
      continue;
    }
    const source=line.source?.kind==='broadcast'&&line.source.researchRowId;
    check(source,missing);
    const quotes=await publishedBroadcastQuotes(member,directory,market,line.media,source,campaignFlight);
    const quote=quotes.find(item=>{
      const tieredQuote=item.source?.facts?.some(f=>f.label==='Selected period start');
      const window=campaignFlight
        ? quoteScheduleWindow(editedFlights?.get(line.id)??campaignFlight,{quoteStart:item.start,quoteEnd:item.end,tieredQuote})
        : item;
      return identityFields.every(key=>item[key]===line[key])&&item.source?.id===line.source?.id&&
        item.source?.locator===line.source?.locator&&publishedSpotRate(item)===line.rate&&line.rate!==null&&
        line.start&&line.end&&window.start<=line.start&&window.end>=line.end;
    });
    check(quote&&line.audience===quote.audience&&(!line.noCharge)&&line.feeBasisPoints==null&&
      (line.amount==null||line.amount===line.rate!*(line.quantity??0)||
        line.amount===quote.amount&&line.quantity===quote.quantity&&line.start===quote.start&&line.end===quote.end)&&
      (line.impressions==null||line.impressions===quote.impressions&&line.quantity===quote.quantity||
        line.impressions===(line.audience==null||line.quantity==null?null:line.audience*line.quantity)),missing);
    checkBuyingPolicy(policy,line);
  }
}
