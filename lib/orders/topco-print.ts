import {programRates} from './program-rates';
import {clientBroadcast} from './client-broadcast';
import type {PrintOrder} from './print-markup';
import {orderLineCharges} from './metrics';
import {youtubeLiveSports2027} from './dates';
import {clientOrderPlacement} from '../../epic3/web/client-order-labels.js';

type Line=PrintOrder['lines'][number];
const zip='https://docs.google.com/spreadsheets/d/1YnEXqlw9dlk9BVd3jYuBDj4lErBohmjFa_uitNLdQp4/edit?gid=0#gid=0';
const esc=(s:unknown)=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const publicText=(s:string)=>esc(s.replace(/\b(?:iheart(?:media)?|mntn|jellyfish|katz radio|nexstar|tegna|locality)\b\s*[·:–-]?\s*/gi,''));
const fmt=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const money=(c:number|null)=>c==null?'TBD':fmt.format(c/100);
const count=(n:number|null)=>n==null?'TBD':n.toLocaleString('en-US');
const date=(s:string)=>esc(s.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,'$2/$3/$1'));
const sum=(a:Line[],k:'media'|'fee'|'due'='due')=>a.reduce((n,l)=>n+(orderLineCharges(l)[k]??0),0);
const imp=(a:Line[])=>count(a.reduce((n,l)=>n+(l.impressions??0),0))+(a.some(l=>l.impressions==null)?' + TBD':'');
const row=(a:(number|string)[],cls='',origin?:number)=>'<tr class="'+cls+'"'+(origin==null?'':' data-source-index="'+origin+'"')+'>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
// Keep a single editable placement and a single set of totals for a TV package.
// Match the approved rate order by time slot, retaining the saved client titles.
function packageShows(line:Line,doc:PrintOrder,rates:ReturnType<typeof programRates>){
 if(line.media!=='TV'||rates.length<2)return [];
 const titles=line.program.trim().split(/\r?\n/);
 const rows=line.workbook!.approved!.schedule.trim().split(/\r?\n/);
 if(titles.length!==rates.length)return [];
 const shows=[];
 for(const row of rows){
  const label=row.split(' · $')[0];
  const slot=label.split(' · ').at(-1)!;
  const matches=titles.filter(title=>title.endsWith(' · '+slot));
  const program=titles.includes(label)?label:matches.length===1?matches[0]:null;
  if(!program)return [];
  titles.splice(titles.indexOf(program),1);
  // The weekly pattern describes the entire package and is printed once below.
  shows.push(clientBroadcast({...line,program,days:slot,workbook:undefined,pendingSpots:0},doc));
 }
 return shows;
}
// Printed once after the placements. This is never a schedule line or an editable note.
export function broadcastComment(columns:number){
 return '<tr class="broadcastComment"><td></td><td><em>COMMENTS:</em></td><td colspan="'+
  (columns-2)+'">All ads must have 1 hour separation.</td></tr>';
}
function table(widths:number[],headers:string[],body:string,cls=''){
 return '<table class="'+cls+'"><colgroup>'+widths.map(w=>'<col style="width:'+w+'%">').join('')+'</colgroup>'+
 (headers.length?'<thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+body+'</tbody></table>';
}
const subtotal=(a:Line[],cols:number,title:string)=>'<tr class="subtotal"><td colspan="'+(cols-2)+'">'+title+'</td><td>'+money(sum(a))+'</td><td>'+imp(a)+'</td></tr>';
const clientNames:Record<string,string>={'epic3-hill-houston':'Houston North','epic3-hill-tampa':'Tampa East','epic3-hill-san-antonio':'San Antonio','epic3-arkansas-nwa':'Northwest Arkansas','epic3-dallas-fort-worth-weatherford':'Dallas, Fort Worth & Weatherford'};
export const clientMarketName=(id:string,title:string)=>clientNames[id]??title;
/* The workbook and PDF use the same Austin client order. The editor only adds controls. */
const css=`
@page {size:letter;margin:21pt 32pt}
@page longOrder {size:letter;margin:10pt 24pt}
*{box-sizing:border-box}
body{--gold:#d8a62a;--magenta:#db268a;font:6.6pt/1.1 Arial,sans-serif;color:#191919;margin:0;print-color-adjust:exact}
@media print{
 body.longOrder{page:longOrder}
 /* Only when the smaller margins are insufficient, use the space left of the centered logo. */
 .sharedHeading h1{width:39%;margin-top:-1.1em}
}
img{display:block;width:103pt;margin:0 auto}
h1,h2,.subtotal{color:var(--gold)}
h1{font-size:14pt;margin:4pt 0 5.75pt}
h1 small{font-size:7pt;color:#414141;margin-left:6pt}
header{display:grid;grid-template-columns:15% 19% 16% 19% 31%;border-bottom:3pt solid var(--magenta);padding-bottom:5.5pt;margin-bottom:10pt}
header div{padding-right:3pt;overflow-wrap:anywhere}
aside{font-size:5.8pt;padding:2pt;border:.7pt solid #222;margin-top:4pt}
.accent,a{color:var(--magenta);font-weight:bold}
h2,h3,thead{break-after:avoid}
h2,h3,th,.summary td:first-child{text-transform:uppercase}
h2{font-size:8.9pt;margin:5pt 0 1pt}
h3{font-size:6.6pt;margin:0 0 1pt}
.buy+h3{margin-top:5pt}
th:last-child{text-transform:none}
table{border-collapse:collapse;width:100%;table-layout:fixed;font:6.25pt/1.1 Arial,sans-serif}
thead{display:table-header-group}
tr{break-inside:avoid}
td,th{text-align:right;padding:.85pt .65pt;vertical-align:middle}
th{font-size:5.7pt;vertical-align:bottom;padding:0 .65pt 1pt;border-bottom:.7pt solid #222}
td:first-child,th:first-child,.buy tr:not(.subtotal)>:nth-child(2){text-align:left;overflow-wrap:anywhere}
.buy tr:not(.subtotal,.broadcastComment)>:nth-child(n+3):nth-child(-n+5),.air tr:not(.subtotal)>:nth-child(n+6):nth-child(-n+8){text-align:center}
.buy tr:not(.subtotal)>:nth-child(n+3){white-space:nowrap}
.buy tr:not(.subtotal)>:nth-child(4){white-space:normal;overflow-wrap:anywhere}
.air tr:not(.subtotal)>:nth-child(5){white-space:normal;overflow-wrap:anywhere}
.buy:not(.air) tr:not(.subtotal)>:nth-child(3){white-space:normal;overflow-wrap:anywhere}
.buy:not(.air){margin-top:6pt}
.buy:not(.air) td:nth-child(2){font-size:6.15pt}
.buy tbody tr:first-child td{padding-top:2.5pt}
.buy:not(.air) tbody tr:first-child td,.buy tbody tr.youtube td{padding-top:4.5pt;padding-bottom:2.5pt}
.buy tbody tr+tr{border-top:.6pt solid #ddd}
.air .package td:nth-child(n+2):nth-child(-n+4){vertical-align:top}
.air .show{display:flex;flex-direction:column;justify-content:center;min-height:2.5em}
.air .show+.show{border-top:.4pt solid #ddd}
.buy tbody tr.broadcastComment{break-before:avoid;break-after:avoid}
.buy tbody tr.broadcastComment td:last-child{text-align:left}
.buy tr.subtotal{font-weight:bold;break-before:avoid;border-top:.85pt solid #222}
.buy tr.subtotal td{text-align:right;padding-top:1.7pt;font-size:6.1pt;white-space:nowrap}
small{font-size:5.9pt;color:#414141}
footer{break-inside:avoid;padding-top:10pt}
.summary{margin:0 2.5% 0 auto;width:48%;font-size:6.15pt}
.summary th{font-weight:normal}
.summary td,.summary th,.split td{padding:1pt 1.8pt;border:.65pt solid #222;white-space:nowrap}
.due{width:40.32%;margin:8pt 10.18% 0 auto;font:bold 7.6pt Arial;padding:2.5pt 2pt;background:#f2f2f2;border:.6pt solid #d3d3d3;color:#383838}
.due span{float:right}
.lower{display:grid;align-items:center;width:89.82%;margin:10pt 10.18% 0 0;grid-template-columns:73% 27%;font-size:6.15pt}
.split{font-size:6.15pt}
.split tr:last-child,.summary .accent{font-style:italic}
p{margin:9pt 0 0}
.legal{font:5.95pt/1.12 Arial;margin-top:12pt;width:92%}
.sign{display:flex;margin:5pt 10.18% 0 0;gap:27pt;width:89.82%}
.sign div{flex:1;text-align:center}
.sign div:before{display:block;content:"";border:.8pt solid #222;height:21pt;margin-bottom:2.75pt}
`;
export function topcoPrint(doc:PrintOrder,logo:string,market:string,draft:boolean,draftLabel?:string){
 const topco=/^(?:topco\b|weed\s*man\b)/i.test((doc.clientName??"").trim());
 const client=topco?'Topco Weed Man':esc(doc.clientName||'Unassigned');
 const contacts=topco?'<b>Broadcast – Sarah Silva</b><br>Sarah@finalforemedia.com<br><br><b>Digital – Nicole Dotson</b><br>Nicole@finalforemedia.com':esc(doc.buyer)+'<br>'+esc(doc.buyerEmail);
 const zipCheck=topco&&doc.start?.startsWith('2027')?'<a href="'+zip+'">Verify the 2027 ZIP codes for '+publicText(market)+'</a>':'';
 const a=doc.lines, tv=a.filter(l=>l.media==='TV'),radio=a.filter(l=>l.media==='Radio'),digital=a.filter(l=>l.media==='Digital');
 const net=digital.filter(l=>l.feeBasisPoints!=null),gross=a.filter(l=>!net.includes(l));
 const total=sum(a), name=publicText(market), review=draft&&draftLabel?'<small>'+esc(draftLabel)+'</small>':'';
 const flight=(l:Line)=>date(l.start||doc.start)+'<br>'+date(l.end||doc.end);
 const today=new Date().toLocaleDateString('en-US',{timeZone:'America/New_York',year:'2-digit',month:'2-digit',day:'2-digit'});
 let html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>'+client+' | '+name+' | Client Media Order</title><style>'+css+'</style></head><body><img alt="Final Fore Media" src="'+esc(logo)+'"><h1>Client Media Order'+review+'</h1>'+
 '<header><div><b>'+(draft?'REVIEW':'ORDER')+' DATE</b><br>'+(draft?today:(date(doc.date)||'&nbsp;'))+'<aside>Rates are based on availability and are subject to change.</aside></div>'+
 '<div><b>ORDER NO.</b><br>'+esc(doc.number||'Unassigned')+'<br><br><b>TERMS</b><br>'+esc(doc.terms)+'</div>'+
 '<div><b>TOTAL DUE</b><br><b class="accent">'+money(total)+'</b><br><br><b>TOTAL IMPs</b><br>'+imp(a)+'</div>'+
 '<div><b>CLIENT</b><br>'+client+'<br><br><b>MARKET</b><br>'+name+'</div>'+
 '<div><b>CONTACT</b><br>'+contacts+'</div></header>';
 for(const lines of [radio,tv]){
  if(!lines.length)continue;
  const isTV=lines===tv,kind=isTV?'TV':'Radio';
  html+='<h2 data-media="'+kind+'">Broadcast '+kind+'</h2><h3>Gross</h3>';
  const widths=[10.6,19.6,6.8,4.6,6.8,4,13.6,4.4,6.2,5.1,9.5,8.8];
  const placements=lines.map((l,origin)=>{
   const item=clientBroadcast(l,doc);
   return {l,item,origin,stationKey:JSON.stringify([l.marketId,item.station,isTV?'':item.genre])};
  });
  // Later additions can be interleaved. Keep first appearance and program order within each station.
  if(isTV){
   const stationOrder=new Map<string,number>();
   for(const {stationKey} of placements)if(!stationOrder.has(stationKey))stationOrder.set(stationKey,stationOrder.size);
   placements.sort((a,b)=>stationOrder.get(a.stationKey)!-stationOrder.get(b.stationKey)!);
  }
  let previousStation='';
  html+=table(widths,[isTV?'Station':'Station/genre','Program / time',':30 rate','Run<br>days','Spots<br>/ wk','Sched.<br>wks','Start / end','Total<br>spots','CPM','Aud.<br>(000s)','Total $','TOTAL IMPs'],placements.map(({l,item,stationKey,origin},printedIndex)=>{
   const repeat=stationKey===previousStation;
   previousStation=stationKey;
   const programs=l.rate==null?programRates(l.workbook?.approved?.schedule,l.quantity,sum([l])):[];
   const shows=packageShows(l,doc,programs);
   const stack=(items:string[])=>items.map(s=>'<span class="show">'+s+'</span>').join('');
   const prices=programs.map(p=>p.spots+' × '+money(p.rate));
   const spotPrice=shows.length?stack(prices):prices.length?prices.join('<br>'):
    l.quantity==null&&l.rate===l.amount?'—':money(l.rate);
   const mixed=l.workbook?.approved?.schedule?.match(/1\/week × (\d+) at \$(\d+(?:\.\d+)?)\b/g);
   const rates=mixed?.map(x=>x.split(' at $')).map(([q,p])=>[Number(q.split('× ')[1]),Number(p)]);
   const split=rates&&rates.length>1&&rates.reduce((n,[q,p])=>n+q*p*100,0)===sum([l])&&rates.reduce((n,[q])=>n+q,0)===l.quantity;
   const stationLabel=repeat?'':isTV?publicText(item.station):'<strong>'+publicText(item.station)+'</strong>'+
    (item.genre?'<br><small>'+publicText(item.genre)+'</small>':'');
   const program=shows.length?stack(shows.map(show=>'<strong>'+publicText(show.title)+'</strong><small>'+publicText(show.detail)+'</small>'))+
    (item.note?'<small>Combined · '+publicText(item.note)+'</small>':''):
    '<strong>'+publicText(item.title)+'</strong>'+(item.detail?'<br><small>'+publicText(item.detail)+'</small>':'');
   return row([stationLabel,program,
    split?rates.map(([q,p])=>q+' × '+money(p*100)).join('<br>'):spotPrice,shows.length?stack(shows.map(s=>esc(s.run))):esc(item.run),
    split?1:item.frequency,item.weeks!==''?item.weeks:split?l.quantity!:'',
    date(item.start)+'<br>'+date(item.end),l.quantity??'',l.impressions?money(sum([l])*1000/l.impressions):'TBD',
    l.audience?(l.audience/1000).toFixed(1):l.quantity&&l.impressions?(l.impressions/l.quantity/1000).toFixed(1):'',money(sum([l])),count(l.impressions)],shows.length?'package':'',isTV&&origin!==printedIndex?origin:undefined);
  }).join('')+broadcastComment(widths.length)+subtotal(lines,widths.length,kind.toUpperCase()+' TOTAL'),'air buy');
 }
 if(digital.length)html+='<section class="next"><h2 data-media="Digital">Digital buys</h2>';
 for(const lines of [digital.filter(l=>gross.includes(l)),net]){
  if(!lines.length)continue;
  const charged=lines===net,label=charged?'Net':'Gross';
  html+='<h3>'+label+'</h3>'+table([15,19.1,13.6,5.4,12.3,8.4,7.5,9.2,9.5],['Placement','Format','Run days','Wks','Start / end','Media','Fee','Total $','TOTAL IMPs'],lines.map(l=>{
   const product=clientOrderPlacement(l.program,l.station);
   const start=l.start||doc.start,end=l.end||doc.end;
   let runDays=esc(l.days);
   if(product.startsWith('YouTube TV')&&/^event dates$/i.test(l.days.trim())){
    // Older orders can cover the whole campaign, even for a three-week event.
    const event=youtubeLiveSports2027;
    if(start&&start<=event.start&&end>=event.end)runDays=date(event.start)+' - '+date(event.end);
    else if(start&&end)runDays=date(start)+' - '+date(end);
   }
   const display=/^Display$/i.test(product);
   const sizes=display&&/300[×x]250.*160[×x]600.*728[×x]90.*320[×x]50/.test(l.format);
   const format=sizes?'Ad Sizes: 300×250, 160×600,<br>728×90, 320×50':
    product==='YouTube Video'&&/^In-stream\s*[/,]/i.test(l.format)?'In-stream, in-feed + Shorts':publicText(l.format.replace(' (confirm)',' (proposed)'));
   const weeks=Math.ceil(((Date.parse(end)-Date.parse(start))/86400000+1)/7);
   const c=orderLineCharges(l);
   return row(['<strong>'+publicText(product)+'</strong>',format+(display&&topco?'<br>Prospecting 80%, Retargeting 20%':''),runDays,!weeks?'—':weeks,flight(l),money(c.media),charged?'<span title="Management fee '+((l.feeBasisPoints??0)/100)+'%">'+money(c.fee)+'</span>':money(c.fee),money(c.due),count(l.impressions)],product.startsWith('YouTube TV')?'youtube':'');
  }).join('')+subtotal(lines,9,label.toUpperCase()+' DIGITAL TOTAL'),'buy');
 }
 if(digital.length)html+='</section>';
 const mediaTotal=sum(a,'media');
 const allocation=[tv,radio,digital,a].map((lines,i)=>{
  const media=sum(lines,'media');
  return row([['TV','Radio','Digital','MEDIA:'][i],money(media),(mediaTotal?100*media/mediaTotal:0).toFixed(2)+'%']);
 }).join('');
 const terms="Please sign and date below. By signing the FFM Media Order, the Client's (Advertiser's) Representative is acting on behalf of the Client (Advertiser), and signifies the Client's (Advertiser's) knowledge and acceptance of the FFM Media Order. This signature authorizes the ad placements conducted by FFM with Media Vendors on behalf of the Client (Advertiser), and Client (Advertiser) agrees to payment terms of the FFM Media Order.";
 html+='<footer>'+table([30,17,16,18,19],['Summary','Media','Mgmt fee','Total','TOTAL IMPs'],[gross,net,a].map((b,i)=>row([['Gross total','Net total','Combined total'][i],money(sum(b,'media')),money(sum(b,'fee')),money(sum(b)),imp(b)],i===2?'accent':'')).join(''),'summary')+
 '<div class="due"><span>'+money(total)+'</span>'+(topco?'TOPCO TOTAL DUE':'TOTAL DUE')+'</div><div class="lower"><div>'+
 (zipCheck?zipCheck+'<p>I confirm the service ZIP codes for this market are correct. Initials ______________</p>':'')+'</div>'+
 table([46,31,23],[],allocation,'split')+
 '</div><p class="legal">'+(draft&&draftLabel?'Please review the proposed placements and budget. Final Fore Media will provide the final order for signature after review.':terms)+'</p>'+
 '<div class="sign"><div>'+(draft?'Signature on final order':'Signature')+'</div><div>Date</div></div></footer>';
 return html+'</body></html>';
}
