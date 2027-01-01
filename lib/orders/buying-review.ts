import type {ClientSettings} from '../instruction-library/model';
import type {OrderDocument} from './store';
import {airingReview} from './airing-review';
import {budgetOption,radioOption} from './buyer-options';
import {orderLineCharges,withBroadcastDelivery} from './metrics';
import {weeklyAssignmentCounts} from './spot-assignments';
import {clientBroadcast} from './client-broadcast';
import {withRadioGenre} from './radio-display';
import {isLiveEvent} from './live-event';
import {broadcastCallsign} from './broadcast-radio-evidence';

type Scope={clientId:string;marketId:string;year:number};
type Buy=Pick<OrderDocument,'start'|'end'|'lines'>;
const dollars=(n:number)=>(n/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const call=(name:string)=>(broadcastCallsign(name)||name.trim().toUpperCase());
function sameCall(name:string,code:string){
  const id=call(code);
  return id===call(name)||(!/-(AM|FM)$/.test(id)&&id===call(name).replace(/-(AM|FM)$/,''));
}

// Internal only. Separate impossible schedules and confirmed commitments from buyer judgement.
export function buyingReview(doc:Buy,scope:Scope,settings?:ClientSettings,budget?:number|null){
  const lines=doc.lines.filter(l=>l.marketId===scope.marketId).map(withBroadcastDelivery);
  const {errors,notes}=airingReview({...doc,lines});
  const intelligence=(settings?.intelligence??[]).filter(n=>n.marketId===scope.marketId&&(n.year===null||n.year===scope.year));
  let media=0,fee=0,due=0,impressions=0,unknown=0;
  const channels={TV:0,Radio:0,Digital:0};
  const stations=new Map<string,number>();
  const programs=[];
  const alternatives:string[]=[];
  for(const l of lines){
    const amount=orderLineCharges(l);
    const label=[l.station,l.program].filter(Boolean).join(' · ')||'Unnamed placement';
    if(amount.due==null)errors.push(label+' needs a price or a no-charge designation.');
    media+=amount.media??0;fee+=amount.fee??0;due+=amount.due??0;channels[l.media]+=amount.media??0;
    if(l.impressions&&l.impressions>0)impressions+=l.impressions;
    else if(!l.noCharge){unknown++;notes.push(label+' has no supported delivery estimate. Check the original submission.');}
    if(l.media==='Digital')continue;
    if(!l.station.trim()||!l.program.trim())notes.push(label+' is missing a station or program.');
    const station=call(l.station);
    stations.set(station,(stations.get(station)??0)+(l.quantity??0));
    const event=isLiveEvent(l.program);
    const schedule=clientBroadcast(withRadioGenre(l),doc);
    const assigned=l.spotAssignments?weeklyAssignmentCounts(l.spotAssignments):null;
    const active=assigned?Object.values(assigned).filter(n=>n>0).length:
      l.workbook?.weekly?.trim().match(/^\d+(?:\s+\d+)*$/)?l.workbook.weekly.trim().split(/\s+/).filter(n=>+n>0).length:l.weeks??null;
    programs.push({station,program:l.program,active,assigned,event,spots:l.quantity,spend:amount.media,
      cpm:l.impressions&&amount.media!=null?Math.round(1000*amount.media/l.impressions):null});
    if(event){
      notes.push(label+' uses event inventory. Match the actual broadcasts, rate and spacing before booking.');
    }else if(l.media==='Radio'){
      if(!schedule.genre)notes.push(label+' has no station format on the client copy.');
      if(!schedule.daily&&(l.quantity??0)>1)notes.push(label+' needs a daily rotation or an explicit schedule.');
      const dated=Object.values(l.spotAssignments?.dated??{});
      const overWeek=assigned&&Object.values(assigned).some(count=>count>10)&&schedule.run==='M-F';
      if((l.spotsPerDay??0)>2||dated.some(count=>count>2)||overWeek||
        (/\b(?:[3-9]|\d{2,})\/day/.test(schedule.daily)&&!/^2–3\/day M\/W\/F$/.test(schedule.daily))){
        notes.push(label+' exceeds the two per day preference.');
        alternatives.push(radioOption(doc,lines,l));
      }
    }else if(active===1)notes.push(label+' runs in just one week. Compare extending an existing program at the same cost.');
  }
  for(const [station,quantity] of stations)if(quantity===1)
    notes.push(station+' has only one spot. Document the value of adding this station or reallocate the spend.');
  const packages=(settings?.packages??[]).filter(p=>p.marketId===scope.marketId&&p.year===scope.year).map(p=>{
    const stations=[...new Set(p.stations.toUpperCase().split(/[ ,]+/))];
    const included=lines.filter(l=>l.media===p.medium&&stations.some(s=>sameCall(l.station,s)));
    const spend=included.reduce((sum,l)=>sum+(orderLineCharges(l).media??0),0);
    const difference=p.prior===null?null:spend-p.prior;
    if(p.minimum!==null&&spend<p.minimum&&included.length)
      errors.push(p.group+' is '+dollars(p.minimum-spend)+' below the confirmed '+dollars(p.minimum)+' minimum. Adjust the package or use verified standalone rates.');
    if(p.minimum===null&&included.length)notes.push(p.group+' has no confirmed minimum on file. Check package terms before relying on a discount.');
    return {...p,stations,spend,difference,placements:included.length};
  });
  if(media+fee!==due||channels.TV+channels.Radio+channels.Digital!==media)errors.push('Media and fees do not reconcile to the amount due.');
  const remaining=budget==null||lines.some(l=>orderLineCharges(l).due==null)?null:budget-due;
  if(remaining!=null&&remaining!==0){
    notes.push('Order is '+dollars(Math.abs(remaining))+(remaining<0?' above':' below')+' the available budget.');
    if(lines.length)alternatives.push(budgetOption(lines,remaining));
  }
  return {errors:[...new Set(errors)],notes:[...new Set(notes)],intelligence,packages,programs,remaining,alternatives,
    totals:{media,fee,due,channels,impressions,unknown,budget:budget??null}};
}
