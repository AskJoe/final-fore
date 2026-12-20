import type {PrintOrder} from './print-markup';
import {orderLineCharges} from './metrics';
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
const row=(a:(number|string)[],cls='')=>'<tr class="'+cls+'">'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
function table(widths:number[],headers:string[],body:string,cls=''){
 return '<table class="'+cls+'"><colgroup>'+widths.map(w=>'<col style="width:'+w+'%">').join('')+'</colgroup>'+
 (headers.length?'<thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+body+'</tbody></table>';
}
const subtotal=(a:Line[],cols:number,title:string)=>'<tr class="subtotal"><td colspan="'+(cols-2)+'">'+title+'</td><td>'+money(sum(a))+'</td><td>'+imp(a)+'</td></tr>';
function ratings(lines:Line[]){
 const entries=lines.map(l=>{
  const t=l.workbook?.terms||'';
  const book=/Comscore/i.test(t)?'CS':/Nielsen/i.test(t)?'NS':'';
  const period=/Mar(?:ch)?\s*[’']?(?:20)?26\b/i.test(t)?'Mar ’26':l.media==='Radio'&&/Spring\s*[’']?(?:20)?26\b/i.test(t)?'Spring ’26 (provisional)':'';
  return [l.station.split('-')[0],[period,book,period?'':'month unverified',book?'':'source unverified'].filter(Boolean).join(' ')];
 });
 const labels=new Set(entries.map(e=>e[1]));
 return esc((labels.size===1?entries[0][1]:[...new Set(entries.map(e=>e.join(' ')))].join('  /  '))+'  ·  A35–64');
}
function program(l:Line){
 const title=l.source?.facts?.find(f=>/^(?:show|program)(?: name| title)?$/i.test(f.label))?.value;
 const day=l.program;
 if(title&&typeof title==='string'&&!day.includes(title))return publicText(title+' · '+day);
 if(l.media==='Radio'&&/^M-F\s+\d/i.test(day)){
  const hour=Number(day.match(/\d+/)?.[0]);
  if(!/^(?:M-F) (?:[1-9]|1[0-2])(?:[ap]|[–-]|\s)/i.test(day))return publicText(day);
  return '<strong>'+(hour>=6&&hour<10?'Morning drive':hour>=10?'Midday':'Afternoon drive')+'</strong><br>'+publicText(day);
 }
 return publicText(day);
}
const css=`@page{size:letter;margin:30pt 35pt}*{box-sizing:border-box}body{font:8.4pt/1.28 Arial,sans-serif;color:#17151a;margin:0}img{width:161pt;display:block;margin:0 auto}h1{font-size:18pt;color:#b17400;margin:8pt 0}h1 small{font-size:9pt;color:#555}header{display:grid;grid-template-columns:15% 19% 17% 19% 30%;font-size:8pt;border-bottom:1px solid #aaa;padding-bottom:8pt}header div{padding-right:4pt}aside{border:1px solid;padding:3pt;font-size:7pt;margin-top:8pt}.accent,a{color:#a10076;font-weight:bold}h2{font-size:12pt;color:#985d00;margin:13pt 0 4pt;break-after:avoid}h2 span{float:right;font-size:8pt;color:#463a32;margin-top:4pt}h3{font-size:9pt;margin:9pt 0 4pt;break-after:avoid}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:7.8pt}thead{display:table-header-group}tr{break-inside:avoid}td,th{text-align:right;padding:4pt 2pt;vertical-align:top;overflow-wrap:anywhere}th{vertical-align:bottom;border-bottom:1px solid #222}td:first-child,th:first-child,.buy tr:not(.subtotal)>:nth-child(2){text-align:left}.buy tr:not(.subtotal)>:nth-child(n+3):nth-child(-n+5),.air tr:not(.subtotal)>:nth-child(6){text-align:center}tbody tr+tr{border-top:1px solid #ddd}.subtotal{color:#945c00;font-weight:bold;break-before:avoid;border-top:1pt solid #222}.subtotal td{text-align:right}.air{font-size:7.4pt}.air tr:not(.subtotal)>:nth-child(3){text-align:right}.air td{padding:3pt 1pt}.summary{width:77%;margin:12pt 0 0 auto;border:1px solid}.summary td,.split td{padding:3pt}.due{margin:4pt 0 12pt auto;width:77%;font-weight:bold;background:#e4b234;padding:5pt;print-color-adjust:exact}.due span{float:right}.lower{display:grid;grid-template-columns:55% 45%;align-items:center}.split{border:1px solid}.sign{display:flex;gap:20pt;margin-top:24pt}.sign div{flex:1;text-align:center;border-top:1px solid;padding:4pt}footer{break-inside:avoid}p{margin:10pt 0 0}.next{break-before:page}.next td{padding:6pt 2pt}.cont{padding:0 0 6pt;border-bottom:1px solid #aaa}.cont span{float:right}small{font-size:7pt;color:#484449}`;
export function topcoPrint(doc:PrintOrder,logo:string,market:string,draft:boolean,draftLabel?:string){
 const a=doc.lines, tv=a.filter(l=>l.media==='TV'),radio=a.filter(l=>l.media==='Radio'),digital=a.filter(l=>l.media==='Digital');
 const net=digital.filter(l=>l.feeBasisPoints!=null),gross=a.filter(l=>!net.includes(l));
 const total=sum(a), name=publicText(market), review=draft?esc(draftLabel??'Draft for client review'):'Media placement';
 const flight=(l:Line)=>date(l.start||doc.start)+'<br>'+date(l.end||doc.end);
 const today=new Date().toLocaleDateString('en-US',{timeZone:'America/New_York',year:'2-digit',month:'2-digit',day:'2-digit'});
 let html='<html><head><meta charset="utf-8"><style>'+css+'</style></head><body><img alt="Final Fore Media" src="'+esc(logo)+'"><h1>Media Order &nbsp; <small>'+review+'</small></h1>'+
 '<header><div><b>'+(draft?'Review':'Order')+' Date</b><br>'+(draft?today:date(doc.date))+'<aside>Rates are based on availability and are subject to change.</aside></div>'+
 '<div><b>Order No.</b><br>'+esc(doc.number||'Unassigned')+'<br><br><b>Terms</b><br>'+esc(doc.terms)+'</div>'+
 '<div><b>Total Due</b><br><b class="accent">'+money(total)+'</b><br><br><b>Impressions</b><br>'+imp(a)+'</div>'+
 '<div><b>Client</b><br>Topco Weed Man<br><br><b>Market</b><br>'+name+'</div>'+
 '<div><b>Final Fore Media</b><br><b>Broadcast – Sarah Silva</b><br>Sarah@finalforemedia.com<br><br><b>Digital – Nicole Dotson</b><br>Nicole@finalforemedia.com</div></header>';
 for(const lines of [radio,tv]){
  if(!lines.length)continue;
  const isTV=lines===tv,kind=isTV?'TV':'Radio';
  html+='<h2><span>'+ratings(lines)+'</span>Broadcast '+kind+'</h2>';
  const widths=isTV?[10,18,8,6,6,6,10,5,7,6,9,9]:[12,21,8,6,7,6,10,6,6,9,9];
  html+=table(widths,['Station','Program / time',':30 rate','Run<br>days','Spots<br>/ wk','Sched.<br>wks','Start / end','Spots',...(isTV?['CPM']:[]),'Aud.<br>(000s)','Total $','IMPs'],lines.map(l=>{
   const weekly=l.workbook?.weekly?.split(' ').filter(Boolean)||[];
   const varying=new Set(weekly).size>1;
   const mixed=l.workbook?.approved?.schedule?.match(/1\/week × (\d+) at \$(\d+(?:\.\d+)?)\b/g);
   const rates=mixed?.map(x=>x.split(' at $')).map(([q,p])=>[Number(q.split('× ')[1]),Number(p)]);
   const split=rates&&rates.length>1&&rates.reduce((n,[q,p])=>n+q*p*100,0)===sum([l])&&rates.reduce((n,[q])=>n+q,0)===l.quantity;
   return row([publicText(l.station.split(' ')[0]),program(l)+(varying?'<br><small>Weekly '+esc(weekly.join(' / '))+'</small>':''),
    split?rates.map(([q,p])=>q+' × '+money(p*100)).join('<br>'):money(l.rate),esc(l.days.startsWith('Sun ')?'Su':l.days),
    split?1:varying?'Var.':l.spotsPerWeek??weekly[0]??'',l.weeks??(split?l.quantity!:''),
    flight(l),l.quantity??'',...(isTV?[l.impressions?money(sum([l])*1000/l.impressions):'TBD']:[]),
    l.audience?String(l.audience/1000):l.quantity&&l.impressions?String(+(l.impressions/l.quantity/1000).toFixed(3)):'',money(sum([l])),count(l.impressions)]);
  }).join('')+subtotal(lines,widths.length,kind.toUpperCase()+' TOTAL'),'air buy');
 }
 const next=!!(radio.length+tv.length)&&digital.length>0;
 if(next)html+='<section class="next"><div class="cont"><span>'+review+' · '+esc(doc.number)+'</span><b>Topco Weed Man &nbsp; / &nbsp; '+name+'</b></div>';
 if(digital.length)html+='<h2>Digital buys</h2>';
 for(const lines of [digital.filter(l=>gross.includes(l)),net]){
  if(!lines.length)continue;
  const charged=lines===net,label=charged?'Net':'Gross';
  html+='<h3>'+label+' digital</h3>'+table([19,18,8,5,12,10,9,10,9],['Placement','Format','Run days','Wks','Start / end',charged?'Media':'',charged?'Fee':'','Total $','IMPs'],lines.map(l=>{
   const product=clientOrderPlacement(l.program,l.station);
   const display=/^Display$/i.test(product);
   const weeks=Math.ceil(((Date.parse(l.end||doc.end)-Date.parse(l.start||doc.start))/86400000+1)/7);
   const c=orderLineCharges(l);
   return row(['<strong>'+publicText(product)+'</strong>',publicText(l.format.replace(' (confirm)',' (proposed)'))+(display?'<br>Prospecting 80%, Retargeting 20%':''),esc(l.days),l.days==='Event dates'||!weeks?'—':weeks,flight(l),charged?money(c.media):'',charged?money(c.fee)+'<br><small>'+((l.feeBasisPoints??0)/100)+'%</small>':'',money(c.due),count(l.impressions)]);
  }).join('')+subtotal(lines,9,label.toUpperCase()+' DIGITAL TOTAL'),'buy');
 }
 html+='<footer>'+table([30,17,16,18,19],['Summary','Media','Mgmt fee','Total','IMPs'],[gross,net,a].map((b,i)=>row([['Gross total','Net total','Combined total'][i],money(sum(b,'media')),money(sum(b,'fee')),money(sum(b)),imp(b)],i===2?'accent':'')).join(''),'summary')+
 '<div class="due"><span>'+money(total)+'</span>TOPCO TOTAL DUE</div><div class="lower"><div><a href="'+zip+'">Verify the 2027 ZIP codes for '+name+'</a><p>I confirm the service ZIP codes for this market are correct.</p>Initials ______________</div>'+
 table([45,32,23],[],[tv,radio,digital,a].map((b,i)=>row([['TV','Radio','Digital','Media incl. fees'][i],money(sum(b)),(total?100*sum(b)/total:0).toFixed(2)+'%'],i===3?'accent':'')).join(''),'split')+
 '</div>'+(draft?'<p>Please review the proposed placements and budget. Final Fore Media will provide the final order for signature after review.</p>':'')+
 '<div class="sign"><div>'+(draft?'Signature on final order':'Signature')+'</div><div>Date</div></div></footer>';
 return html+(next?'</section>':'')+'</body></html>';
}
