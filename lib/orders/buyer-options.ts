import {flightError,flightSlots,pricePeriod} from '../../app/campaign/region/flight-edit';
import {orderTime} from './order-time';
import {distinctRanges} from './airing-review';
import {broadcastCallsign} from './broadcast-radio-evidence';
import type {OrderLine,OrderDocument} from './store';
import {isLiveEvent} from './live-event';
import {orderLineCharges} from './metrics';

const money=(n:number)=>(n/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
type BudgetMarket={override?:unknown;sharedBudgetMarketId?:unknown;channels?:{r3?:unknown}};
export function spendable(m:BudgetMarket){
  const allocation=m.override,reserve=m.channels?.r3;
  return !m.sharedBudgetMarketId&&typeof allocation==='number'&&Number.isSafeInteger(allocation)&&
    typeof reserve==='number'&&Number.isSafeInteger(reserve)&&reserve>=0?allocation-reserve:null;
}

export function marketBudget(plans:{payload:Record<string,unknown>}[],scope:{clientId:string;year:number;marketId:string}){
  const rows=plans.flatMap(({payload:p})=>p.workflow==='broadcast'&&p.year===scope.year&&
    (p.clientId==='weed-man'?'epic3':p.clientId)===scope.clientId&&Array.isArray(p.markets)?
    p.markets.filter(m=>m?.marketId===scope.marketId):[]);
  return rows.length===1?spendable(rows[0]):null;
}

// Existing exceptions remain reviewable. Never increase an overage in a new Frankie proposal.
export function proposalBudgetError(before:{due:number},after:{due:number;budget:number|null}){
  return after.budget!=null&&after.due>after.budget&&after.due>before.due?
    'This proposal exceeds the available budget by '+money(after.due-after.budget)+'. Rebalance the proposed spend before approval.':'';
}

// Buyer options are comparisons only. Never write to a saved line or assume inventory.
export function budgetOption(lines:OrderLine[],delta:number){
  const candidates=lines.filter(l=>l.media==='Digital'&&l.station==='iHeart'&&l.program==='Core Display'&&
    l.marketId.startsWith('epic3-')&&!l.noCharge&&!l.rateApproval&&!l.feeBasisPoints&&l.inclusiveCapCents==null&&
    l.rate==null&&l.quantity==null&&l.amount&&l.amount+delta>0&&l.workbook?.fixedCPM&&
    l.workbook.fixedCPM>0&&/gross.*estimated/i.test(l.workbook.terms));
  const rates=lines.flatMap(l=>l.media!=='Digital'&&l.rate&&l.rate>0&&!l.noCharge?[l.rate]:[]);
  if(candidates.length!==1||!rates.length||delta>=Math.min(...rates))
    return delta<0?'Reduce the proposed spend by '+money(-delta)+' or obtain a budget exception.':
      'Compare additional coverage within '+money(delta)+' at confirmed rates or document the unspent balance.';
  const line=candidates[0],before=line.amount!,after=before+delta,cpm=Math.round(line.workbook!.fixedCPM!*100);
  if(!cpm||!Number.isSafeInteger(after*1000)||Math.round(before*1000/cpm)!==line.impressions)
    return 'Check the current estimate and terms before reallocating '+money(Math.abs(delta))+'.';
  return 'If the buyer confirms flexible spend, change estimated iHeart Core Display from '+money(before)+' to '+
    money(after)+' at '+money(cpm)+' CPM ('+Math.round(after*1000/cpm).toLocaleString('en-US')+
    ' estimated impressions). This would match the available budget without changing fees or broadcast.';
}

const patterns=new Map([[10,'2/day M/Tu/W/Th/F'],[8,'2/day M/Tu/Th/F'],[6,'2/day M/W/F'],
  [5,'1/day M/Tu/W/Th/F'],[4,'1/day M/Tu/Th/F']]);
const friday=(monday:string)=>new Date(Date.parse(monday)+4*86400000).toISOString().slice(0,10);
export function radioOption(doc:Pick<OrderDocument,'start'|'end'>,lines:OrderLine[],line:OrderLine){
  const {station,program,quantity,rate,spotAssignments:spots}=line;
  const name=broadcastCallsign(station)||station;
  const manual=name+' · '+program+' — compare additional weeks or stronger TV at confirmed rates. Check dates, package terms and spacing first.';
  if(line.media!=='Radio'||!line.marketId.startsWith('epic3-')||isLiveEvent(program)||!quantity||!rate||
    line.noCharge||line.amount!=null||line.feeBasisPoints||line.inclusiveCapCents!=null||!spots||
    spots.pending||Object.keys(spots.dated).length||flightError(doc)||!name||
    distinctRanges(program)||distinctRanges(line.days)||program.includes('\n')||
    (line.rateApproval&&line.rateApproval.rate!==rate)||
    lines.some(l=>l!==line&&l.media==='Radio'&&(broadcastCallsign(l.station)||l.station)===name))return manual;
  const {days,start,end}=orderTime(line.days,line.days,program);
  const weekly=Object.keys(spots.weekly).sort();
  if(days.join()!=='0,1,2,3,4'||start==null||end==null||end-start<=60||end>1440||
     !weekly.length||Object.values(spots.weekly).reduce((a,b)=>a+b,0)!==quantity)return manual;
  const period=pricePeriod(line.source?.facts);
  const eligible=flightSlots(doc,line.days,program).filter(week=>week>=doc.start&&friday(week)<=doc.end&&
    !flightError({start:week,end:friday(week)},period));
  if(!weekly.every(w=>eligible.includes(w)&&w>=(line.start||doc.start)&&friday(w)<=(line.end||doc.end)))return manual;
  // Keep active weeks and favor contiguous extensions. Search whole weekly patterns only.
  const open=eligible.filter(w=>!weekly.includes(w));
  const distance=(w:string)=>Math.min(...weekly.map(d=>Math.abs(Date.parse(d)-Date.parse(w))));
  open.sort((a,b)=>distance(a)-distance(b)||b.localeCompare(a));
  let sums=new Map<number,number[]>([[0,[]]]);
  for(let n=1;n<=eligible.length;n++){
    const next=new Map<number,number[]>();
    for(const [total,counts] of sums)for(const size of patterns.keys()){
      if(total+size>quantity)continue;
      const prior=next.get(total+size);
      // Favor even exposure across active weeks for the same total.
      if(!prior||counts.reduce((sum,x)=>sum+x*x,size*size)<prior.reduce((sum,x)=>sum+x*x,0))
        next.set(total+size,[...counts,size]);
    }
    sums=next;
    const counts=sums.get(quantity);
    if(!counts||n<weekly.length)continue;
    const dates=[...weekly,...open.slice(0,n-weekly.length)];
    const groups=[...new Set(counts)].map(size=>patterns.get(size)+' in weeks starting '+
      dates.filter((_,i)=>counts[i]===size).sort().join(', '));
    return name+' · '+program+' — compare '+weekly.length+' weeks with '+n+' weeks. '+groups.join('. ')+
      '. Keep '+quantity+' spots at the saved '+money(rate)+' rate ('+money(orderLineCharges(line).due!)+
      ' total). Confirm availability, rate and package terms for these dates before booking.';
  }
  const excess=Object.values(spots.weekly).reduce((sum,q)=>sum+Math.max(0,q-10),0);
  return excess?name+' · '+program+' — capping at two per weekday would free '+excess+' spots ('+
    money(excess*rate)+'). Check stronger TV options and package terms before moving this spend.':manual;
}
