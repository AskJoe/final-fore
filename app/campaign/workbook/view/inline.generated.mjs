function ui(s,u,h){if(!s||u==null||h==null)return[];let O=[];for(let z of s.trim().split(/\r?\n/)){let R=z.match(/\$([\d,]+)(?:\.(\d{2}))? per spot · (\d+) spots? · by week ([\d, ]+)$/);if(!R)return[];let ue=Number(R[1].replaceAll(",",""))*100+Number(R[2]||0),i=Number(R[3]);if(R[4].split(",").reduce((P,C)=>P+Number(C),0)!==i)return[];O.push({spots:i,rate:ue})}return O.reduce((z,R)=>z+R.spots,0)===u&&O.reduce((z,R)=>z+R.spots*R.rate,0)===h?O:[]}function ro(s,u){if(!Number.isSafeInteger(s*1e4)||s<0||!Number.isInteger(s)||!Number.isInteger(u)||u<0||u>1e4)throw new RangeError("Invalid inclusive budget or fee");let h=Math.round(s*1e4/(1e4+u));return{base:h,fee:s-h}}function Ut(s){let u=s.noCharge?0:s.amount??(s.rate!=null&&s.quantity!=null?s.rate*s.quantity:null),h=!s.noCharge&&s.inclusiveCapCents!=null&&s.feeBasisPoints!=null?ro(s.inclusiveCapCents,s.feeBasisPoints):null,O=u===null?null:h&&h.base===u?h.fee:Math.round(u*(s.feeBasisPoints??0)/1e4);return{media:u,fee:O,due:u===null||O===null?null:u+O}}function lo(s){return/jellyfish|\bmntn\b/i.test(s??"")}function co(s){return String(s??"").replace(/\S+/g,u=>lo(u)?/@|https?:\/\/|www\./i.test(u)?"[media partner contact]":u.replace(/jellyfish|\bmntn\b/gi,"media partner"):u)}function hi(s){if(/\byoutube[\s-]*tv\b/i.test(s))return"YouTube TV";if(/\byoutube\b/i.test(s))return"YouTube Video"}function gi(s,u=""){if(/^(?:iheart\s*[·:-]?\s*)?core display(?:\s*[·:-]\s*20%\s*retargeting)?$/i.test(String(s).trim()))return"Display";let h=String(s??"").replace(/^\s*mntn\b[\s:·–—-]*|[\s:·–—-]+mntn\b/gi,"").trim();return hi(s)??hi(u)??co(h||s)}var po="https://docs.google.com/spreadsheets/d/1YnEXqlw9dlk9BVd3jYuBDj4lErBohmjFa_uitNLdQp4/edit?gid=0#gid=0",We=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),Ne=s=>We(s.replace(/\b(?:iheart(?:media)?|mntn|jellyfish|katz radio|nexstar|tegna|locality)\b\s*[·:–-]?\s*/gi,"")),uo=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}),Te=s=>s==null?"TBD":uo.format(s/100),ha=s=>s==null?"TBD":s.toLocaleString("en-US"),ua=s=>We(s.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1")),He=(s,u="due")=>s.reduce((h,O)=>h+(Ut(O)[u]??0),0),ga=s=>ha(s.reduce((u,h)=>u+(h.impressions??0),0))+(s.some(u=>u.impressions==null)?" + TBD":""),Pn=(s,u="")=>'<tr class="'+u+'">'+s.map(h=>"<td>"+h+"</td>").join("")+"</tr>";function Bn(s,u,h,O=""){return'<table class="'+O+'"><colgroup>'+s.map(z=>'<col style="width:'+z+'%">').join("")+"</colgroup>"+(u.length?"<thead><tr>"+u.map(z=>"<th>"+z+"</th>").join("")+"</tr></thead>":"")+"<tbody>"+h+"</tbody></table>"}var mi=(s,u,h)=>'<tr class="subtotal"><td colspan="'+(u-2)+'">'+h+"</td><td>"+Te(He(s))+"</td><td>"+ga(s)+"</td></tr>";function ho(s){let u=s.source?.facts?.find(R=>/^(?:show|program)(?: name| title)?$/i.test(R.label))?.value,h=s.program;if(u&&typeof u=="string"&&!h.includes(u))return"<strong>"+Ne(u)+"</strong><br>"+Ne(h);let[O,...z]=h.split(" \xB7 ");if(z.length)return"<strong>"+Ne(O)+"</strong><br>"+Ne(z.join(" \xB7 "));if(s.media==="Radio"&&/^M-F\s+\d/i.test(h)){let R=Number(h.match(/\d+/)?.[0]);return/^(?:M-F) (?:[1-9]|1[0-2])(?:[ap]|[–-]|\s)/i.test(h)?"<strong>"+(R>=6&&R<10?"Morning drive":R>=10?"Midday":"Afternoon drive")+"</strong><br>"+Ne(h):Ne(h)}return"<strong>"+Ne(h)+"</strong>"}var go=`
@page {size:letter;margin:21pt 32pt}
*{box-sizing:border-box}
body{--gold:#d8a62a;--magenta:#db268a;font:6.6pt/1.1 Arial,sans-serif;color:#191919;margin:0;print-color-adjust:exact}
@media print{
 .compact .buy tbody tr:not(.subtotal) td{padding-block:.35pt}
 .compact .buy:not(.air),.compact .buy+h3,.compact h2{margin-top:3pt}
 .compact footer{padding-top:5pt}
 .compact .lower,.compact .legal,.compact .due{margin-top:5pt}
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
.buy tr:not(.subtotal)>:nth-child(n+3):nth-child(-n+5),.air tr:not(.subtotal)>:nth-child(n+6):nth-child(-n+8){text-align:center}
.buy tr:not(.subtotal)>:nth-child(n+3){white-space:nowrap}
.buy tr:not(.subtotal)>:nth-child(4){white-space:normal;overflow-wrap:anywhere}
.buy:not(.air) tr:not(.subtotal)>:nth-child(4){padding-left:3.2%}
.buy:not(.air) tr:not(.subtotal)>:nth-child(3){white-space:normal;overflow-wrap:anywhere}
.buy:not(.air){margin-top:6pt}
.buy:not(.air) td:nth-child(2){font-size:6.15pt}
.buy tbody tr:first-child td{padding-top:2.5pt}
.buy:not(.air) tbody tr:first-child td,.buy tbody tr.youtube td{padding-top:4.5pt;padding-bottom:2.5pt}
.buy tbody tr+tr{border-top:.6pt solid #ddd}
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
`;function fi(s,u,h,O,z){let R=/^(?:topco\b|weed\s*man\b)/i.test((s.clientName??"").trim()),ue=R?"Topco Weed Man":We(s.clientName||"Unassigned"),i=R?"<b>Broadcast \u2013 Sarah Silva</b><br>Sarah@finalforemedia.com<br><br><b>Digital \u2013 Nicole Dotson</b><br>Nicole@finalforemedia.com":We(s.buyer)+"<br>"+We(s.buyerEmail),P=R&&s.start?.startsWith("2027")?'<a href="'+po+'">Verify the 2027 ZIP codes for '+Ne(h)+"</a>":"",C=s.lines,B=C.filter(m=>m.media==="TV"),Z=C.filter(m=>m.media==="Radio"),j=C.filter(m=>m.media==="Digital"),N=j.filter(m=>m.feeBasisPoints!=null),q=C.filter(m=>!N.includes(m)),ae=He(C),oe=Ne(h),me=O?"<small>"+We(z??"Draft for client review")+"</small>":"",ie=m=>ua(m.start||s.start)+"<br>"+ua(m.end||s.end),I=new Date().toLocaleDateString("en-US",{timeZone:"America/New_York",year:"2-digit",month:"2-digit",day:"2-digit"}),Q='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>'+ue+" | "+oe+" | Client Media Order</title><style>"+go+'</style></head><body><img alt="Final Fore Media" src="'+We(u)+'"><h1>Client Media Order'+me+"</h1><header><div><b>"+(O?"REVIEW":"ORDER")+" DATE</b><br>"+(O?I:ua(s.date)||"&nbsp;")+"<aside>Rates are based on availability and are subject to change.</aside></div><div><b>ORDER NO.</b><br>"+We(s.number||"Unassigned")+"<br><br><b>TERMS</b><br>"+We(s.terms)+'</div><div><b>TOTAL DUE</b><br><b class="accent">'+Te(ae)+"</b><br><br><b>TOTAL IMPs</b><br>"+ga(C)+"</div><div><b>CLIENT</b><br>"+ue+"<br><br><b>MARKET</b><br>"+oe+"</div><div><b>CONTACT</b><br>"+i+"</div></header>";for(let m of[Z,B]){if(!m.length)continue;let S=m===B,se=S?"TV":"Radio",D=m[0].weeks,J=!S&&D&&m.every(A=>A.weeks===D)?" \xB7 "+D+(D===1?" week":" weeks"):"";Q+='<h2 data-media="'+se+'">Broadcast '+se+J+"</h2><h3>Gross</h3>";let V=[10.6,18.4,8,4.6,6.8,4,13.6,4.4,6.2,5.1,9.5,8.8];Q+=Bn(V,[S?"Station":"Station/genre","Program / time",":30 rate","Run<br>days","Spots<br>/ wk","Sched.<br>wks","Start / end","Total<br>spots","CPM","Aud.<br>(000s)","Total $","TOTAL IMPs"],m.map(A=>{let v=A.workbook?.weekly?.split(" ").filter(Boolean)||[],G=new Set(v).size>1,ee=A.rate==null?ui(A.workbook?.approved?.schedule,A.quantity,He([A])):[],X=ee.length?ee.map(K=>K.spots+" \xD7 "+Te(K.rate)).join("<br>"):A.quantity==null&&A.rate===A.amount?"\u2014":Te(A.rate),M=A.workbook?.approved?.schedule?.match(/1\/week × (\d+) at \$(\d+(?:\.\d+)?)\b/g)?.map(K=>K.split(" at $")).map(([K,ze])=>[Number(K.split("\xD7 ")[1]),Number(ze)]),he=M&&M.length>1&&M.reduce((K,[ze,xt])=>K+ze*xt*100,0)===He([A])&&M.reduce((K,[ze])=>K+ze,0)===A.quantity,[Ye,...Ve]=A.station.trim().split(/\s+/),at=(S?Ne(Ye):"<strong>"+Ne(Ye)+"</strong>")+(!S&&Ve.length?"<br><small>"+Ne(Ve.join(" "))+"</small>":"");return Pn([at,ho(A)+(G?"<br><small>Weekly "+We(v.join(" / "))+"</small>":""),he?M.map(([K,ze])=>K+" \xD7 "+Te(ze*100)).join("<br>"):X,We(A.days.startsWith("Sun ")?"Su":A.days),he?1:G?"Var.":A.spotsPerWeek??v[0]??"",A.weeks??(he?A.quantity:""),ie(A),A.quantity??"",A.impressions?Te(He([A])*1e3/A.impressions):"TBD",A.audience?(A.audience/1e3).toFixed(1):A.quantity&&A.impressions?(A.impressions/A.quantity/1e3).toFixed(1):"",Te(He([A])),ha(A.impressions)])}).join("")+mi(m,V.length,se.toUpperCase()+" TOTAL"),"air buy")}j.length&&(Q+='<section class="next"><h2 data-media="Digital">Digital buys</h2>');for(let m of[j.filter(S=>q.includes(S)),N]){if(!m.length)continue;let S=m===N,se=S?"Net":"Gross";Q+="<h3>"+se+"</h3>"+Bn([15,19.1,10.4,8.6,12.3,8.4,7.5,9.2,9.5],["Placement","Format","Run days","Wks","Start / end","Media","Fee","Total $","TOTAL IMPs"],m.map(D=>{let J=gi(D.program,D.station),V=/^Display$/i.test(J),v=V&&/300[×x]250.*160[×x]600.*728[×x]90.*320[×x]50/.test(D.format)?"Ad Sizes: 300\xD7250, 160\xD7600,<br>728\xD790, 320\xD750":J==="YouTube Video"&&/^In-stream\s*[/,]/i.test(D.format)?"In-stream, in-feed + Shorts":Ne(D.format.replace(" (confirm)"," (proposed)")),G=Math.ceil(((Date.parse(D.end||s.end)-Date.parse(D.start||s.start))/864e5+1)/7),ee=Ut(D);return Pn(["<strong>"+Ne(J)+"</strong>",v+(V&&R?"<br>Prospecting 80%, Retargeting 20%":""),We(D.days),G||"\u2014",ie(D),Te(ee.media),S?'<span title="Management fee '+(D.feeBasisPoints??0)/100+'%">'+Te(ee.fee)+"</span>":Te(ee.fee),Te(ee.due),ha(D.impressions)],J==="YouTube TV"?"youtube":"")}).join("")+mi(m,9,se.toUpperCase()+" DIGITAL TOTAL"),"buy")}j.length&&(Q+="</section>");let x=He(C,"media");return Q+="<footer>"+Bn([30,17,16,18,19],["Summary","Media","Mgmt fee","Total","TOTAL IMPs"],[q,N,C].map((m,S)=>Pn([["Gross total","Net total","Combined total"][S],Te(He(m,"media")),Te(He(m,"fee")),Te(He(m)),ga(m)],S===2?"accent":"")).join(""),"summary")+'<div class="due"><span>'+Te(ae)+"</span>"+(R?"TOPCO TOTAL DUE":"TOTAL DUE")+'</div><div class="lower"><div>'+(P?P+"<p>I confirm the service ZIP codes for this market are correct. Initials ______________</p>":"")+"</div>"+Bn([46,31,23],[],[B,Z,j,C].map((m,S)=>Pn([["TV","Radio","Digital","Media"][S],Te(He(m,"media")),(x?100*He(m,"media")/x:0).toFixed(2)+"%"])).join(""),"split")+'</div><p class="legal">'+(O?"Please review the proposed placements and budget. Final Fore Media will provide the final order for signature after review.":"Please sign and date below. By signing the FFM Media Order, the Client's (Advertiser's) Representative is acting on behalf of the Client (Advertiser), and signifies the Client's (Advertiser's) knowledge and acceptance of the FFM Media Order. This signature authorizes the ad placements conducted by FFM with Media Vendors on behalf of the Client (Advertiser), and Client (Advertiser) agrees to payment terms of the FFM Media Order.")+'</p><div class="sign"><div>'+(O?"Signature on final order":"Signature")+"</div><div>Date</div></div></footer>",Q+"</body></html>"}function ma(s){let u=0,h=!1;for(let O of s){let{due:z}=Ut(O);u+=z??0,O.quantity&&z===null&&(h=!0)}return{amount:u,unpriced:h}}function bi(s,u,h,O,z,R=!1){let ue=fi(s,u,h,R,R?"Frankie\u2019s Proposed Order":void 0),i=new DOMParser().parseFromString(ue,"text/html");if(i.title=R?"Frankie\u2019s Proposed Order":"Client Media Order",i.body.className="",ma(s.lines).unpriced)for(let B of i.querySelectorAll("header .accent, .due > span"))B.append(" + TBD");let P=i.createElement("style");P.textContent=O,i.head.append(P);let C=[s.lines.filter(B=>B.media==="Radio"),s.lines.filter(B=>B.media==="TV")].filter(B=>B.length);return i.querySelectorAll(".air.buy").forEach((B,Z)=>{let j=!1;Array.from(B.tBodies[0].rows).slice(0,-1).forEach((q,ae)=>{let oe=C[Z][ae],me=z.get(oe.id);for(let{kind:ie,column:I,label:Q}of[{kind:"rate",column:2,label:"Edit rate"},{kind:"spots",column:5,label:"Edit scheduled weeks"},{kind:"spots",column:7,label:"Schedule spots"}]){let x=me?.[ie];if(x==null)continue;let Y=q.cells[I],m=i.createElement("button");if(m.type="button",m.className="order-edit",m.dataset.orderEdit=ie,m.dataset.orderOffer=String(x),m.setAttribute("aria-label",Q+" for "+oe.station+" \xB7 "+oe.program),m.append(...Y.childNodes),!m.textContent?.trim()){let S=i.createElement("span");S.className="order-edit-empty",S.textContent="Set",m.append(S)}if(Y.append(m),ie==="rate"&&(me?.target||me?.needsNegotiation)){let S=i.createElement("button");S.type="button",S.className="order-negotiation",S.dataset.orderEdit=ie,S.dataset.orderOffer=String(x),S.title=me?.target?"Proposed negotiated rate "+me.target+" \xB7 Pending approval":"Needs negotiation",S.setAttribute("aria-label",S.title+" for "+oe.station+" \xB7 "+oe.program+". Open rate editor."),S.textContent="\u24D8",Y.append(S)}}oe.quantity&&Ut(oe).due===null&&(q.cells[q.cells.length-2].textContent="TBD",j=!0)});let N=B.tBodies[0].rows[B.tBodies[0].rows.length-1];j&&N.cells[N.cells.length-2].append(" + TBD")}),"<!doctype html>"+i.documentElement.outerHTML}function xi(s){return JSON.stringify([s.medium,s.station,s.medium==="TV"?s.program:"",s.start,s.end,s.rotation])}function wi(s){let u=new Map;for(let h of s){if(!h.quoteStart||!h.quoteEnd||h.rate==null||h.status==="Excluded")continue;let O=xi(h);u.has(O)||u.set(O,[]),u.get(O).push(h)}return u}function fa(s,u,h,O,z){if(z||s.quoteStart<=u&&u<=s.quoteEnd&&s.days.includes(h))return s;let R=(O.get(xi(s))??[]).filter(i=>i.quoteStart<=u&&u<=i.quoteEnd&&i.days.includes(h)),ue=R[0];return ue&&R.every(i=>i.rate===ue.rate&&i.audience===ue.audience)?ue:null}function Bt(s){return s.scheduleWindow?.days??s.days}function vi(s,u,h,O,z){let R=new Map;function ue(C,B,Z,j){if(!B)return;let N=C?.id??null;R.has(N)||R.set(N,{tier:C,count:0,weekly:h.map(()=>0),dates:[],days:new Set});let q=R.get(N);q.count+=B,Z!=null&&(q.weekly[Z]+=B);for(let{date:ae,day:oe}of j)q.dates.push(ae),q.days.add(oe)}let i=Bt(s);h.forEach((C,B)=>{let Z=C.flatMap((q,ae)=>q&&i.includes(ae)?[{date:q,day:ae,tier:fa(s,q,ae,O,z)}]:[]);for(let q of Z)ue(q.tier,u[q.date],B,[q]);let j=Z[0]?.tier,N=j&&Z.every(({tier:q})=>q&&q.rate===j.rate&&q.audience===j.audience)?j:null;ue(N,u["week:"+B],B,Z)}),ue(z?s:null,u.unplaced,null,[]);let P=[...R.values()];return{lines:P,amount:P.reduce((C,B)=>C+(B.tier?.rate??0)*B.count,0),unpriced:P.reduce((C,B)=>C+(B.tier?.rate==null?B.count:0),0),impressions:P.reduce((C,B)=>C+Math.round((B.tier?.audience??s.audience??0)*B.count),0)}}var fo=new Intl.NumberFormat("en-US",{maximumFractionDigits:3}),yi=(s,u)=>s!=null&&u>0?Math.round(s*1e3/u):null,ki=(s,u)=>s!=null&&u!=null?s-u:null;function jn(s,u,h){let O=s.source==="saved",z=O?s.repRate:s.rate,R=O?s.repImpressions:s.submitted??s.quotedImpressionsPerSpot,ue=s.medium==="Radio"&&R===1?null:R,i=s.comparisonPaid?.rate??s.priorRate,P=s.comparisonPaid?.impressionsPerSpot??s.priorImpressionsPerSpot,C=s.comparisonPaid?.cpm??s.priorCpm,B=C!=null?Math.round(C):yi(i,P),Z=yi(z,ue),j=ie=>ie==null?"\u2014":h(ie,!0),N=(ie,I,Q=!1)=>"<span"+(Q?' class="increased"':"")+"><small>"+ie+"</small><strong>"+I+"</strong></span>",q=(ie,I,Q,x)=>N(ie,j(I))+N("Imps/spot",Q>0?fo.format(Q):"\u2014")+N("CPM",j(x)),ae=ki(z,i),oe=ki(Z,B),me=(ie,I,Q)=>N(ie,(I>0?"+":"")+j(I),I!=null&&Q);return'<div class="rateComparison" aria-label="Paid and submitted amounts per spot"><div class="paid">'+q(u-1+" paid",i,P,B)+'</div><div class="quoted">'+q(u+" quote",z,ue,Z)+'</div><div class="changes" title="Rep quote minus prior year paid">'+me("\u0394 / spot",ae,ae>0)+me("\u0394 CPM",oe,oe>0||ae>0)+"</div></div>"}function Dn({list:s,editor:u,year:h,offers:O,esc:z,usd:R,identity:ue,pick:i,proposedRate:P,localTarget:C,draftKey:B,afterSave:Z}){let j=u.rateDrafts??new Map,N=null,q=m=>i(m).original.id,ae=B??q,oe=m=>C(m)??m.negotiation?.target??m.approvedRate,me=m=>oe(m)==null?"":(oe(m)/100).toFixed(2);function ie(m){let S=m.trim();return S?/^\$?(?:\d+|\d{1,3}(?:,\d{3})+)?(?:\.\d{1,2})?$/.test(S)?Math.round(Number(S.replace(/[$,]/g,""))*100):NaN:null}let I=(m,S)=>m.approvedRate!=null&&ie(S)===m.approvedRate;function Q(m){let S=j.get(ae(m)),se=S?.rate??me(m),D=P(m),J=z(ue(m)),V=z(S?.note??m.negotiation?.note??""),A=D!=null?"Target "+R(D):"0.00",v=I(m,se);return'<div class="deal" role="group" aria-label="Negotiation for '+J+'"><textarea rows="1" maxlength="5000" aria-label="Negotiation note for '+J+'" placeholder="Add note" title="'+(V||"Internal negotiation note")+'">'+V+'</textarea><label class="dealRate"><span>'+h+' negotiated</span><b>$</b><input type="text" inputmode="decimal" autocomplete="off" aria-label="'+h+" negotiated rate per spot for "+J+'" placeholder="'+z(A)+'" value="'+z(se)+'"></label><button type="button" class="link draftSave" title="Save note and proposed rate without approval" '+(S?"":"disabled")+">Save</button>"+(q(m)?'<button type="button" class="confirmRate" data-approved="'+v+'" title="Approve a verified rate for this placement and flight" '+(v||!se?"disabled":"")+">"+(v?"Approved":"Approve")+"</button>":"")+'<div class="dealMessage" role="alert" hidden><span></span><button type="button" aria-label="Dismiss message">\xD7</button></div></div>'}let x=m=>O[Number(m.closest("[data-id]").dataset.id)];function Y(m){let S=x(m),se=ae(S),D=m.querySelector("input").value,J=m.querySelector("textarea").value,V=D!==me(S)||J!==(S.negotiation?.note??"");m.querySelector("textarea").title=J||"Internal negotiation note",V?j.set(se,{rate:D,note:J}):j.delete(se),u.onEditing(j.size>0),m.querySelector(".draftSave").disabled=!V;let A=m.querySelector(".confirmRate"),v=I(S,D);m.querySelector(".dealMessage").hidden=!0,A&&(A.disabled=v||!D.trim(),A.dataset.approved=String(v),A.textContent=v?"Approved":"Approve")}return s.addEventListener("input",m=>{let S=m.target.closest(".deal");S&&Y(S)}),s.addEventListener("keydown",m=>{let S=m.target.closest(".deal");if(!S||m.key!=="Escape"||N)return;m.stopPropagation();let se=x(S);S.querySelector("input").value=me(se),S.querySelector("textarea").value=se.negotiation?.note??"",Y(S)}),s.addEventListener("click",async m=>{let S=m.target.closest(".deal button");if(!S||N)return;let se=S.closest(".deal"),D=se.querySelector(".dealMessage");if(D.contains(S)){D.hidden=!0;return}let J=he=>{D.querySelector("span").textContent=he,D.hidden=!1},V=x(se),A=ae(V),v=se.querySelector("input").value.trim(),G=se.querySelector("textarea").value,ee=S.classList.contains("confirmRate"),X=ie(v);if((v||ee)&&(!X||X>1e8))return J("Enter a positive dollar rate up to $1,000,000 with at most two decimal places.");let _=ee?{kind:"rate",lineId:q(V),rate:X,note:G}:{kind:"negotiation",lineId:q(V),target:I(V,v)?null:X,note:G};N=A,u.onEditing(!0),s.inert=!0;let M=S.textContent;S.textContent=ee?"Checking\u2026":"Saving\u2026",D.hidden=!0;try{let he=await u.saveBroadcast(_,V);if(he){J(he);return}j.delete(A),Z?.(V)}catch{J("Could not save this placement. Check the order and try again.")}finally{N=null,s.inert=!1,S.textContent=M,u.onEditing(j.size>0)}}),Q}var xa=(s,u,h)=>"ff-workbook-"+s+"-order-windows-v3-"+u+"-"+h,ba=s=>s?.pending!==!1&&Number.isSafeInteger(s?.proposed)&&s.proposed>0?s.proposed:null,Si=s=>"ff-workbook-offer-rates-"+s,Ci=s=>JSON.stringify([s.id,s.source,s.station,s.program,s.quoteStart,s.quoteEnd,s.rate]);function dn(s){try{return JSON.parse(localStorage.getItem(Si(s)))??{}}catch{return{}}}function En(s,u){let h=s[u.id];return h?.quote===Ci(u)?h:null}function wa(s,u,h,O){let z=dn(s);z[u.id]={quote:Ci(u),proposed:h,note:O??En(z,u)?.note??""},localStorage.setItem(Si(s),JSON.stringify(z))}function bo(s){if(Object.values(dn(s.order)).some(ba))return!0;let u="ff-workbook-"+s.id+"-order-windows-v3-";try{return Object.keys(localStorage).some(h=>{if(!h.startsWith(u)||!h.endsWith("-"+s.revision))return!1;let O=JSON.parse(localStorage.getItem(h))?.state?.negotiations;return Object.values(O??{}).some(ba)})}catch{return!1}}function xo(s){try{return JSON.parse(localStorage.getItem(s))?.state}catch{return null}}function Mi({$:s,editor:u,data:h,esc:O,num:z,usd:R,windowOf:ue,programName:i,signal:P,onLocal:C}){let B=u.regional,Z=s("#ratesTab"),j=s("#regionalRates");if(!B||u.savedOnly)return;let{state:N}=B,q=s("#ratesList"),ae=s("#ratesGroup"),oe=s("#ratesNotice"),me=s("#refreshRates"),ie=[],I=0,Q=!1;Z.hidden=!1,ae.value=N.group;let x=v=>{oe.textContent=v,oe.hidden=!v},Y=v=>JSON.stringify([v.marketId,v.id]),m=v=>v.market+" \xB7 "+v.station+" \xB7 "+i(v),S=Dn({list:q,year:h.year,offers:ie,esc:O,usd:R,identity:m,draftKey:Y,pick:v=>({original:{id:v.lineId}}),proposedRate:()=>null,localTarget:v=>v.local,editor:{rateDrafts:N.drafts,onEditing:u.onEditing,async saveBroadcast(v,G){if(N.scroll=window.scrollY,!G.lineId){if(v.kind!=="negotiation")return"Add this offer to an order before approving a rate.";try{return wa(G.order,G,v.target,v.note),G.marketId===h.marketId&&C(G.id,v.target),null}catch{return"This browser could not save the proposal."}}Q=!0,ae.disabled=me.disabled=!0;try{return await B.save(G.marketId,G.revision,v)}finally{Q=!1,ae.disabled=me.disabled=!1}}},afterSave:()=>J()});function se(v){let G=v.station+" \xB7 "+i(v).replace(/ · (?:M-F|SA|SU|SAT|SUN|M-SU) \d[^·]*$/i,""),ee=[v.market,v.medium,v.rep||"Rep unknown",v.firm||"Firm unknown"].map(O).join(" \xB7 "),X='<span class="rateStars" aria-label="Quality '+v.quality+' out of 3" title="Buyer quality">'+"\u2605".repeat(v.quality)+"<span>"+"\u2605".repeat(3-v.quality)+"</span></span>",_=v.fixed?"<strong>Negotiated "+R(v.local??v.negotiation?.target??v.approvedRate,!0)+"</strong>":S(v);return'<article class="regionalRow" data-id="'+v.position+'"><div class="rateMeta"><a href="/campaign/workbook?market='+encodeURIComponent(v.marketId)+'" title="Open market order">'+ee+"</a><span>"+(v.local?"This browser":v.approvedRate!=null&&v.negotiation?.target==null?"Approved":"Saved")+'</span></div><div class="rateMain"><div><b title="'+O(G)+'">'+O(G)+"</b><small>"+O(ue(v))+"</small></div><div><small>Audience</small>"+z(v.audience)+"</div><div><small>Rate</small>"+R(v.rate)+"</div><div><small>CPM</small>"+(v.cpm==null?"\u2014":R(v.cpm,!0))+"</div>"+X+"</div>"+jn(v,h.year,R)+'<div class="offerTools">'+_+"</div></article>"}function D(){let v=new Map;for(let G of ie){let ee=G[N.group]||"Unknown "+(N.group==="firm"?"rep firm":"rep");v.has(ee)||v.set(ee,[]),v.get(ee).push(G)}q.innerHTML=[...v].sort(([G],[ee])=>G.localeCompare(ee)).map(([G,ee])=>"<section><h3>"+O(G)+" <span>"+ee.length+"</span></h3>"+ee.map(se).join("")+"</section>").join("")}async function J(){let v=++I,G=()=>P.aborted||v!==I;me.disabled=ae.disabled=!0,q.replaceChildren(),ie.length=0,x("");let ee=s("#ratesSummary");ee.textContent="Checking saved rates across the region\u2026";try{let{region:X,markets:_}=await B.index();if(G())return;s("#ratesTitle").textContent=X+" region \xB7 Negotiated rates";let M=_.map(K=>({...K,browser:bo(K)})).filter(K=>K.saved||K.browser),he=[],Ye=[],Ve=new Map;async function at(){for(;M.length&&!G();){let K=M.shift();try{let ze=await B.load(K.id,K.order,K.revision,K.browser);if(G())return;let xt=xo(xa(K.id,ze.source,K.revision));ze.unavailable.length&&Ye.push(K.title);let In=dn(K.order),cn=ze.cards.flatMap(Ke=>{let ye=Ke.lineId?null:En(In,Ke),H=ba(ye??xt?.negotiations?.[Ke.id]);if(!H&&Ke.negotiation?.target==null&&Ke.approvedRate==null)return[];let it=xt?.ratings?.[Ke.index];return[{...Ke,market:K.title,marketId:K.id,order:K.order,revision:K.revision,local:H,negotiation:ye?{note:ye.note,target:H}:Ke.negotiation,quality:[1,2,3].includes(it)?it:2}]});Ve.set(K.id,cn)}catch{he.push(K.title)}}}if(await Promise.all([at(),at(),at()]),G())return;for(let K of _)for(let ze of Ve.get(K.id)??[])ie.push({...ze,position:ie.length});ee.textContent=ie.length+" saved "+(ie.length===1?"rate":"rates")+" \xB7 "+(_.length-he.length)+" of "+_.length+" markets checked",x([he.length?"Could not load "+he.join(", ")+". Refresh to retry.":"",Ye.length?"Some quotes are unavailable in "+Ye.join(", ")+".":""].filter(Boolean).join(" ")),D(),N.scroll&&window.scrollTo(0,N.scroll),!ie.length&&!he.length&&!Ye.length&&(q.innerHTML='<div class="ratesEmpty"><strong>No negotiated rates saved yet</strong><p>Enter a rate on an order row and select Save. Rates from every market in this region will appear here.</p></div>')}catch{G()||(ee.textContent="",x("Unable to check this region. Refresh to try again."))}finally{G()||(me.disabled=ae.disabled=!1)}}ae.onchange=()=>{N.group=ae.value,D()},me.onclick=()=>{if(N.drafts.size)return x("Save your edits or press Escape in each edited row before refreshing.");J()};function V(){if(s("#inlinePlacement form")){s("#inlinePlacement form input, #inlinePlacement form textarea")?.focus();return}if(u.rateDrafts?.size){s("#list .deal .draftSave:not(:disabled)")?.closest(".deal")?.querySelector("input")?.focus();let v=s("#list .deal .draftSave:not(:disabled)")?.closest(".deal")?.querySelector(".dealMessage");v&&(v.querySelector("span").textContent="Save your edits or press Escape before viewing regional rates.",v.hidden=!1);return}N.active=!0,j.hidden=!1,s(".space").hidden=s("#shows").hidden=!0;for(let v of s("#views").querySelectorAll("[data-view]"))v.setAttribute("aria-pressed","false");for(let v of s("#medium").querySelectorAll("button"))v.setAttribute("aria-pressed","false");Z.setAttribute("aria-pressed","true"),window.scrollTo(0,0),J()}Z.onclick=()=>{N.active||(N.scroll=0,V())},N.active&&V();let A={active:()=>N.active,close(){return N.active?Q||N.drafts.size?(x("Save your edits or press Escape in each edited row before changing views."),!1):(I++,N.active=!1,j.hidden=!0,Z.setAttribute("aria-pressed","false"),!0):!0}};return s("#medium").addEventListener("click",v=>{v.target.closest("button")&&!A.close()&&v.stopImmediatePropagation()},!0),A}function Eo(s,u,h){let O=new AbortController,{signal:z}=O,R={template:`<div class="heat-map">
<p id="researchAvailability" role="status" hidden></p>
 <div class="heat-map-header">
  <div class="heat-map-identity"><slot name="workbook-menu"></slot><h1>Austin heat map</h1></div>
  <div class="view-links" id="medium" aria-label="Medium" role="group">
   <button type="button" data-med="TV">TV<span class="media-pick-count" data-media-count="TV" aria-hidden="true" hidden></span></button>
   <button type="button" data-med="Radio">Radio<span class="media-pick-count" data-media-count="Radio" aria-hidden="true" hidden></span></button>
   <button type="button" data-med="Both" aria-label="Both broadcast media">Both<span class="media-pick-count" data-media-count="Both" aria-hidden="true" hidden></span></button>
   <button type="button" id="digitalMode" aria-controls="digitalPicker" aria-pressed="false">Digital<span class="media-pick-count" data-media-count="Digital" aria-hidden="true" hidden></span></button>
  </div>
  <div class="view-links regionalLink"><button type="button" id="ratesTab" aria-controls="regionalRates" aria-pressed="false" hidden>Negotiated rates</button></div>
  <div class="view-links" id="views" aria-label="Workbook view" role="group">
   <button type="button" data-view="map">Availability</button>
   <button type="button" data-view="shows">Shows by time</button>
   <button type="button" data-view="campaign" id="flightName">Campaign</button>
   <button type="button" data-view="order" aria-controls="orderPane">Order</button>
   <slot name="workbook-proposed-tab"></slot>
  </div>
  <slot name="workbook-market-actions"></slot>
 </div>
 <section id="regionalRates" aria-labelledby="ratesTitle" hidden>
  <div class="ratesToolbar">
   <div><h2 id="ratesTitle">Negotiated rates</h2><p id="ratesSummary" role="status"></p></div>
   <label>Group by <select id="ratesGroup">
    <option value="market">Market</option><option value="rep">Rep</option><option value="firm">Rep firm</option>
    <option value="medium">Channel</option><option value="station">Station</option>
   </select></label>
   <button type="button" class="link" id="refreshRates">Refresh</button>
  </div>
  <p id="ratesNotice" role="alert" hidden></p>
  <div id="ratesList"></div>
 </section>
 <section id="shows" aria-label="Shows by time" hidden>
  <aside class="weekIndex">
   <div class="indexHead"><h2>Weekly heat</h2><select id="showHeat" aria-label="Heat measure">
    <option value="Audience">Audience</option><option value="CPM">Low CPM</option><option value="Rate">Low rate</option><option value="Blend">Blend</option><option value="Quality">Quality</option>
   </select></div>
   <div class="indexScale"><span id="heatCaption"></span><span class="indexGradient"></span><span id="heatPeak"></span></div>
   <div id="showIndex" role="group" aria-label="Jump to a day and time"></div>
   <div class="indexFoot" id="indexFoot"></div>
  </aside>
  <div class="showBoard">
   <div class="showTools">
    <div class="showToolbar">
     <div id="highlights" role="group" aria-label="Highlight within each time block"></div>
     <select id="showFilter" aria-label="Offers to compare"><option value="all">All offers</option><option value="eligible">Eligible only</option><option value="picks">My picks</option></select>
    </div>
    <div class="showToolbar">
     <div class="showContext"><strong id="showsSelected"></strong><span id="showHint"></span></div>
     <div class="showControls"><button class="link" id="fullDay" hidden>All times</button><button id="showOrder" aria-pressed="true">Austin order <span class="track" aria-hidden="true"></span></button></div>
    </div>
   </div>
   <div class="showDays"><b>Weekdays</b><b>Saturday</b><b>Sunday</b></div>
   <div id="showBlocks" role="region" aria-label="Programs by day and time" tabindex="0"></div>
  </div>
 </section>
 <div class="space">
  <section id="picker" aria-label="Available placements">
   <div id="inlinePlacement"></div>
   <div id="broadcastPicker">
   <div class="phead">
    <div class="bar"><h2 id="pickerName">TV programs</h2><div class="inline small"><select id="screen" aria-label="Buying status"><option value="">All offers</option><option>Eligible</option><option>Negotiate</option><option>Review</option><option>Hold</option><option>Excluded</option><option>Scheduled</option></select><button class="link" id="pending"></button></div></div>
    <div id="focusBar" hidden class="bar"><div id="focusName"></div><button class="link" id="unfocus">Show all times <i data-icon="x"></i></button></div>
    <div class="bar mini"><span id="visible"></span><div class="inline small"><button class="link" id="all">Select all</button><button class="link" id="top">Top 15</button><button class="link" id="none">Clear</button></div></div>
   </div>
   <div id="sort" class="lrow" role="group" aria-label="Sort and filter placements">
    <form id="columnFilter" aria-labelledby="columnFilterTitle" hidden>
     <strong id="columnFilterTitle"></strong>
     <label id="columnSearchField" hidden>Show or station<input id="columnQuery" type="search" autocomplete="off"></label>
     <div class="columnBounds">
      <label><span id="columnMinLabel">Min</span><input id="columnMin" placeholder="Any"></label>
      <label><span id="columnMaxLabel">Max</span><input id="columnMax" placeholder="Any"></label>
     </div>
     <div class="columnFilterActions">
      <button type="button" id="clearColumnFilter" class="link">Clear filter</button>
      <button type="submit" class="primary">Apply</button>
     </div>
    </form>
   </div>
   <div id="list"></div>
   <div id="foot"></div>
   </div>
   <section id="digitalPicker" aria-labelledby="digitalPickerTitle" hidden>
    <div class="digitalToolbar">
     <div>
      <h2 id="digitalPickerTitle">Digital placements</h2>
      <p id="digitalSelection"></p>
     </div>
     <div class="inline small">
      <button type="button" id="selectDigital" class="link">Select all</button>
      <button type="button" id="clearDigital" class="link">Clear</button>
     </div>
    </div>
    <div id="digitalList"></div>
   </section>
  </section>
  <div id="paneDivider" role="separator" aria-label="Resize offer and preview panes" aria-orientation="vertical"
       aria-controls="picker previewPane" aria-valuemin="0" aria-valuemax="100" aria-valuenow="47" tabindex="0"></div>
  <section id="previewPane" aria-label="Right pane">
   <div id="orderHeader" class="orderHeader" hidden>
    <div id="orderZoom" class="orderZoom" role="group" aria-label="Order zoom">
     <button id="zoomOut" type="button" aria-label="Zoom out">\u2212</button>
     <button id="zoomReset" type="button" title="Reset to 100%">100%</button>
     <button id="zoomIn" type="button" aria-label="Zoom in">+</button>
     <button id="zoomFit" type="button" aria-pressed="false">Fit</button>
    </div>
    <slot name="workbook-order-costs"></slot>
    <slot name="workbook-order-link"></slot>
   </div>
   <section id="week" aria-label="Weekly heat map">
   <div class="bar head"><h2 id="panelName">Weekly heat map</h2>
   <div class="switch" id="layers" role="group" aria-label="Heat measure">
    <button data-layer="Audience">Audience</button><button data-layer="Blend">Blend</button><button data-layer="CPM">Low CPM</button><button data-layer="Rate">Low rate</button><button data-layer="Quality">Quality</button>
   </div></div>
   <div id="layerScope" class="bar">
    <div class="switch" role="group" aria-label="Offers counted on the map">
     <button data-scope="all">All offers <span id="allCount"></span></button>
     <button data-scope="selected">Checked only <span id="choiceCount"></span></button>
    </div>
    <button id="heatSwitch" type="button" aria-pressed="true">Heat colors<span class="track" aria-hidden="true"></span></button>
   </div>
   <div class="metrics" id="metrics" aria-live="polite"></div>
   <div class="bar guide">
    <div class="inline small">
     <button id="krista" type="button" aria-pressed="false" title="Overlay the saved Austin order windows">Austin order <span class="track" aria-hidden="true"></span></button>
     <button class="link" id="pickedList" hidden></button>
    </div>
    <div class="inline small">Lower <div id="scale"></div> Higher</div>
   </div>
   <div id="campaign" hidden></div>
   <div class="bar" id="jump" hidden><button class="link" id="returnWeeks">All weeks</button><select id="weekSelect" aria-label="Scheduled week"></select></div>
   <div id="grid" role="group" aria-label="Recurring time windows"></div>
   <div id="readout"></div>
   <div id="source"></div>
   </section>
   <section id="orderPane" aria-label="Order preview" hidden>
    <div id="orderScroller" aria-label="Client media order">
     <p id="orderEmpty" hidden>Check an offer to add it to the order preview.</p>
     <div id="orderDocument" aria-label="Client Media Order" hidden></div>
    </div>
   </section>
  </section>
 </div>
</div>
<dialog id="dialog" aria-labelledby="title"><div class="bar"><h2 id="title"></h2><button id="close" class="plain" aria-label="Close"><i data-icon="x"></i></button></div><section id="inside"></section><footer id="actions"></footer></dialog>
<div id="live" role="status" class="sr"></div>
<div id="tip" role="group" aria-labelledby="tipTitle" hidden></div>
`,style:`*{box-sizing:border-box}
:host{display:block;container:heat-map / inline-size;--ink:#211e26;--sub:#635f69;--line:#e2dfe6;--action:#ae1260;--ff:#db268a;--gold:#d8a62a;--wash:#fcf0f6;--soft:#f7f6f9;--font: -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}
#heat-map-surface{background:white;color:var(--ink);font:14px/1.36 var(--font);font-variant-numeric:tabular-nums}
[hidden]{display:none!important}
button,input,select{font:inherit;color:inherit}
button{background:none;border:0;cursor:pointer;font-weight:600;padding:0;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
button:disabled{opacity:.4;cursor:default}
button:not(:disabled):hover{color:var(--action)}
button:focus-visible,input:focus-visible{outline:3px solid #177ab5;outline-offset:2px}
svg{display:block;flex:none}
h1,h2,h3,p{margin:0}
header,.bar,.inline,.brand,.metrics,.stars,.guide,#scale{display:flex;align-items:center}
header,.bar,.guide{justify-content:space-between}
header{height:55px;background:#0d0c10;color:white;padding:0 max(2.2vw,calc((100vw - 1660px)/2))}
header img{width:141px;height:auto;display:block}
.brand span{padding-left:21px;margin-left:22px;border-left:1px solid #4c4953;font-size:13px;font-weight:500;color:#f2f0f5}
.brand span b{margin:0 9px;color:#a6a2ab;font-weight:400}
.local{color:#c6c2cc;font-size:12px;margin-right:6px}
header button{font-size:13px}
header button:hover:not(:disabled){color:#ffacd6}
.heat-map{width:95.6%;max-width:1660px;margin:0 auto 16px}
.inline{gap:15px}
.inline.small{gap:11px}
h1{font-size:clamp(23px,2vw,30px);letter-spacing:-.04em;margin-right:8px;font-weight:710}
h2{font-size:18px;letter-spacing:-.023em;line-height:1.2}
.switch{border:1px solid #e0dde5;padding:3px;border-radius:8px;background:#efedf2;display:flex;align-items:center;gap:2px}
.switch button{min-height:27px;color:#5b5563;font-size:13px;min-width:60px;padding:3px 12px;border-radius:5px}
.switch [aria-pressed=true]{background:white;color:var(--action);box-shadow:0 1px 3px #1a16251c}
.primary,.secondary{border-radius:7px;padding:0 16px;min-height:37px;font-size:13px}
.secondary{border:1px solid #d7d3db;background:white}
.primary{background:var(--action);color:#fff;gap:9px}
.primary:not(:disabled):hover{background:#8e104f;color:white}
.plain{font-size:13px;padding:5px 2px}
.space{display:grid;grid-template-columns:minmax(500px,.98fr) minmax(524px,1.08fr);gap:18px;height:calc(100vh - 150px);min-height:661px}
.space>section{min-width:0;display:flex;flex-direction:column;border:1px solid #dddbe3;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px #16082504}
.phead{padding:17px 18px 0}
.link{color:var(--action);font-size:12px;font-weight:650}
.link:not(:disabled):hover{text-decoration:underline}
#pending{color:var(--sub);font-weight:500;border-bottom:1px dotted #918696}
input::placeholder{opacity:1;color:#797481}
#focusBar{background:var(--wash);margin:12px -6px 0;padding:7px 9px;border-radius:6px;font-size:12px}
#focusName b{color:#8f0c4f}
.mini{min-height:42px;color:var(--sub);font-size:12px}
#visible strong{color:var(--ink)}
#list{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#d6d1d9 transparent}
.lrow{display:grid;grid-template-columns:26px minmax(142px,1fr) 15.8% 11.8% 14.6% 15%;align-items:center;padding:0 16px;position:relative}
#sort{border-bottom:1px solid var(--line);border-top:1px solid var(--line);background:var(--soft);min-height:32px}
.sortColumn{display:flex;align-items:center;justify-content:end;gap:2px;min-width:0}
.sortColumn:first-child{grid-column:2;justify-content:start}
.sortColumn:nth-child(5){justify-content:center}
.sortColumn button{min-width:0;min-height:25px;font-size:11.5px;gap:2px;color:var(--sub)}
.sortColumn [data-sort] span{min-width:0;overflow:hidden;text-overflow:ellipsis}
.sortColumn [data-sort].active{color:var(--action)}
.sortColumn [data-sort].active:after{content:'';flex:none;border:3px solid transparent;border-bottom-width:0;border-top-color:currentColor}
.sortColumn [data-sort].ascending:after{transform:rotate(180deg)}
.sortColumn [data-filter]{flex:none;width:18px;border-radius:4px}
.sortColumn [data-filter]:is(:hover,.filtered,[aria-expanded=true]){color:var(--action);background:var(--wash)}
.sortColumn [data-filter].filtered svg{fill:currentColor}
#columnFilter{position:absolute;z-index:7;top:calc(100% + 3px);width:min(242px,calc(100% - 12px));display:grid;gap:8px;padding:10px;border:1px solid #d5d1db;border-radius:8px;background:white;box-shadow:0 4px 15px #211e2624;font-size:12px;text-align:left}
#columnFilter.above{top:auto;bottom:calc(100% + 3px)}
#columnFilter label{display:grid;min-width:0;gap:3px;color:var(--sub)}
#columnFilter input{width:100%;min-width:0;padding:4px 6px;border:1px solid #d5d1db;border-radius:5px;background:white;color:var(--ink)}
.columnBounds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.columnFilterActions{display:flex;justify-content:space-between;gap:8px}
.columnFilterActions .primary{min-height:28px;padding:0 10px;font-size:12px}
.row{min-height:63px;border-bottom:1px solid #eeecf1;font-size:13px;padding-top:8px;padding-bottom:8px}
.row.off{background:#faf9fb;color:#6b6772}
.row:hover,.row.glow{background:#fdf2f8}
.row.negotiating{background:#edf3ff;box-shadow:inset 3px 0 #385ca8}
.status.Negotiate{background:#dbe7ff;color:#214583}
.editRate{max-width:100%;text-decoration:underline;text-underline-offset:2px;font-variant-numeric:tabular-nums}
#rateNegotiation{display:grid;justify-items:end;gap:5px}
.rateInput,.rateActions{display:flex;align-items:center;justify-content:end;gap:5px;flex-wrap:wrap}
.rateInput input{width:9em;max-width:100%;min-width:0;padding:4px 6px;border:1px solid var(--line);border-radius:5px;text-align:right;font:inherit}
.rateActions button{padding-inline:8px;min-height:27px;font-size:11px}
#negotiationStatus{font-weight:500;text-align:right}
#approveRate{background:#14644e}
#approveRate:not(:disabled):hover{background:#0b4e3b}
.row.glow{box-shadow:inset 3px 0 var(--ff)}
.row input{accent-color:var(--action);width:16px;height:16px;margin:0;cursor:pointer}
.program{display:flex;align-items:start;flex-direction:column;text-align:left;min-width:0;width:100%;gap:2px;font-size:13px}
.program b,.program small{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.program b{font-weight:650;letter-spacing:-.012em;white-space:normal;overflow-wrap:anywhere}
small{font-size:11.5px;color:var(--sub);font-weight:430}
.num{text-align:right;font-size:13px}
.num b{font-weight:600}
.rate small{display:block;font-size:10.5px;color:var(--action)}
.stars{margin-left:9px;justify-content:center;gap:1px}
.star{color:#d5d1da;min-height:30px;padding:0 1px}
.star svg{width:18px;height:18px}
.star.on{color:var(--gold)}
.star:hover:not(:disabled),.stars:has(.star:hover) .star:has(~.star:hover){color:#b37700}
#foot,#source{font-size:11.5px;color:var(--sub)}
#foot{border-top:1px solid var(--line);padding:11px 16px}
#week{padding:0 20px 12px}
#week .head{padding:14px 0 13px}
#layers{border:none;background:#f2f0f4}
#layers button{padding:3px 10px;min-height:25px;font-size:12px}
.metrics{padding:11px 0 12px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);justify-content:space-between;gap:5px}
.metric{flex:1;min-width:0}
.metric+.metric{border-left:1px solid var(--line);padding-left:4%}
.metric b{display:block;font-size:clamp(19px,1.5vw,24px);line-height:1.3;letter-spacing:-.03em;font-weight:670}
.metric span{font-size:12px;color:var(--sub);white-space:nowrap}
.metric small{font-size:12px;font-weight:500;letter-spacing:0}
.guide{height:41px;font-size:11.5px;color:var(--sub);flex:none}
.guide .small{gap:7px}
#scale{height:10px;width:116px;background:linear-gradient(90deg,#f6eefb,#d3b6ef,#9255bb,#b11387,#e51a66,#ff7e41,#ffcd40,#fffa9c);border-radius:3px}
.whatif{margin:20px 17px;padding-top:2px}
.whatif h3{font-size:15px;letter-spacing:-.02em}
.whatif p{font-size:12px;color:var(--sub);line-height:1.55;margin:6px 0 12px}
.whatif table{font-size:12px}
.whatif td,.whatif th{padding:8px 5px}
.whatif .secondary{min-height:28px;font-size:12px;padding:0 9px;color:var(--action)}
#grid{display:grid;gap:3px 4px;grid-template-columns:61px repeat(5,1fr) 4px repeat(2,1fr);flex:1;min-height:0;align-items:stretch}
.day,.time,.break{display:flex;align-items:center;color:var(--sub);font-size:11.5px}
.day{justify-content:center;color:#36313f;font-weight:650;font-size:12px}
.day.end{color:var(--action)}
.time{justify-content:flex-end;padding-right:7px;white-space:nowrap;font-weight:510}
.time.home,.day.home{color:var(--action);font-weight:700}
.break{grid-column:2/-1;justify-content:center;gap:12px;color:#817a88;font-size:10.5px}
.break:before,.break:after{content:'';height:1px;background:#eeebef;flex:1}
.cell,.void{background:#f3f2f6;border-radius:4px;display:flex;font-size:12px;min-height:0;position:relative}
.cell:not(:disabled):hover,.cell.marked,.cell[aria-pressed=true]{outline:2px solid #21152d;outline-offset:-1px;box-shadow:inset 0 0 0 2px white;z-index:2;color:var(--fg)}
.cell{color:var(--fg);background:var(--heat);font-variant-numeric:tabular-nums}
.cell:focus-visible{z-index:3}
.cell.empty{background:white;box-shadow:inset 0 0 0 1px #d2cbd9;color:#83788c}
#krista{border-radius:6px;border:1px solid #cfcbd6;padding:3px 8px;color:var(--ink);font-size:12px;gap:6px}
#krista:hover,#krista[aria-pressed=true]{color:var(--action);border-color:#dc8fb7;background:#fff4fa}
.track{width:24px;height:14px;border-radius:8px;display:block;background:#a39da8;padding:2px;margin-left:3px}
.track:before{content:'';display:block;background:white;border-radius:50%;height:10px;width:10px}
#krista[aria-pressed=true] .track{background:var(--action)}
#krista[aria-pressed=true] .track:before{margin-left:10px}
.orderLabel,.cell.picked:before{display:inline-flex;justify-content:center;align-items:center;background:#000;color:white;box-shadow:inset 0 0 0 1px white;border-radius:4px;min-width:16px;height:16px;font-size:10px;line-height:1;font-weight:750;vertical-align:middle;letter-spacing:0}
.cell.picked:before{position:absolute;left:3px;top:50%;transform:translateY(-50%);height:min(16px,90%);min-width:14px;padding:0 2px;content:attr(data-order-count);pointer-events:none}
.cell.picked:after{content:'';position:absolute;inset:1px;border:1px solid white;border-radius:3px;box-shadow:0 0 0 1px #20153290;pointer-events:none}
.cell.picked:focus-visible{outline:2px solid #12659b;outline-offset:1px}
.program .orderLabel{margin-right:5px;padding:0 5px;vertical-align:1px;height:16px}
#tip .pace{color:#fff0fa;font-weight:600;font-size:11.5px;margin-top:4px}
#tip .bar>span{min-width:0;overflow-wrap:anywhere}
#tip .bar em{flex:none}
#week .guide{min-height:35px}
@media(max-width:1250px){.cell.picked:before{font-size:9px;min-width:12px;left:2px}.guide #scale{width:88px}}
#readout{margin-top:12px;padding:10px 12px;border-radius:6px;font-size:12px;background:#f7f5f9;color:#554b60}
#readout strong{color:var(--ink)}
#source{margin-top:9px;display:flex;justify-content:space-between;gap:5px;align-items:center}
/* The padding joins the panel to its time block so the mouse never crosses a gap. */
#tip{position:fixed;z-index:5;width:312px;padding-right:9px;color:white;font-size:12px}
#tip.right{padding:0 0 0 9px}
#tip .tipBody{display:flex;flex-direction:column;max-height:min(640px,calc(100vh - 16px));background:#231b30;padding:12px 7px 7px;border-radius:9px;box-shadow:0 4px 20px #15152336}
#tip .tipHead{padding:0 7px 9px}
#tip .tipHead b{font-size:13px}
#tip .tipRows{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#92839f transparent}
#tip button{width:100%;white-space:normal;border-top:1px solid #ffffff32;padding:8px 7px;gap:8px}
#tip .bar{text-align:left;font-weight:550}
#tip .more{color:#ffc0e0;min-height:34px}
#tip button:is(:hover,:focus-visible){background:#493855;color:white;border-radius:5px}
#tip button:focus-visible{outline:2px solid #ffbfdf;outline-offset:-2px}
#tip .bar:is(:hover,:focus-visible) .tipName{text-decoration:underline;text-underline-offset:2px}
#tip small{color:#e5d6ec;display:block}
#tip em{font-style:normal;color:#ffca44}
.blank{text-align:center;padding:32px 10px;line-height:1.7;color:var(--sub)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
dialog{padding:0;color:var(--ink);border:1px solid var(--line);border-radius:13px;max-height:86vh;width:min(760px,88vw);box-shadow:0 20px 70px #1a0c2740}
dialog::backdrop{background:rgba(27,20,35,.45)}
dialog[open]{display:flex;flex-direction:column}
dialog>.bar,dialog footer{padding:16px 23px;border-bottom:1px solid var(--line);gap:12px}
dialog footer{border:0;border-top:1px solid var(--line);display:flex;justify-content:flex-end;align-items:center}
#inside{padding:19px 23px 24px;overflow:auto}
#inside p+p,#inside h3,#inside table,#inside ul{margin-top:14px}
#inside h3{font-size:15px;margin-bottom:5px}
#inside p{line-height:1.55;color:#4c4656}
#inside li{margin:8px 0}
#inside .note{padding:12px 15px;background:#faf3e3;border-radius:6px;color:#644c0e}
table{width:100%;border-collapse:collapse;font-size:13px}th,td{padding:9px 7px;text-align:right;border-bottom:1px solid var(--line)}td:first-child,th:first-child,td.desc{text-align:left}
th{background:#f6f4f8;color:#544e5c;font-weight:600}
td small{display:block}td.desc{max-width:310px}
dl{display:grid;grid-template-columns:1fr 1fr;margin:15px 0 0}
dt,dd{margin:0;border-bottom:1px solid var(--line);padding:9px 0}
dt{color:var(--sub)}dd{text-align:right;font-weight:600;overflow-wrap:anywhere}
@media(max-width:1250px){.lrow{padding-left:10px;padding-right:10px}.space{gap:12px}#week{padding-left:13px;padding-right:13px}.star svg{width:16px}.num,.program{font-size:12px}.metric+.metric{padding-left:2.5%}.phead{padding-left:12px;padding-right:12px}.switch button{min-width:50px}#layers button{padding:3px 7px}}
@media(max-height:840px){header{height:48px}.space{height:calc(100vh - 122px);min-height:616px}#week .head{padding:8px 0}.metrics{padding:7px 0}.guide{height:28px}#readout{padding:7px 10px;margin-top:7px}.row{min-height:56px}.phead{padding-top:12px}}

select,.rFilters input,.applyLine input{border:1px solid #d7d3db;border-radius:6px;background:#fff;font-size:12px;padding:6px 8px;min-width:0}
#pending{color:var(--action);font-weight:600;border:0}
.ident{min-width:0}.ident .inline{margin-top:4px;gap:7px;flex-wrap:wrap}
.status{font-size:10px;font-weight:600;color:#8b5310;background:#fff2d7;padding:1px 5px;border-radius:4px}
.status.Eligible{background:#e4f5ed;color:#236249}.status.Excluded{background:#eeeaf0;color:#635764}
.offerActions{display:flex;flex-direction:column;min-width:0;gap:3px}
.offerActions .plan{align-self:flex-end;max-width:100%;font-size:11px;white-space:normal;text-align:right;line-height:1.2;padding:3px 0}
.num small{display:block;font-size:10px}
#source{font-size:11px;color:var(--sub)}
#grid{overflow:auto;scrollbar-width:thin;padding-bottom:3px;scroll-padding-top:24px}
#grid>:nth-child(-n+9){position:sticky;top:0;z-index:4;background:white;box-shadow:0 -4px white,0 2px white}
#jump,.calendarHead,#rCounts{padding:5px 0 9px;font-size:12px}
#campaign{min-height:0;flex:1;display:flex;flex-direction:column}
.weekMatrix,.programMatrix{display:grid;gap:4px;font-size:12px;grid-template-rows:22px;grid-auto-rows:minmax(24px,auto);text-align:center;align-items:stretch}
.weekMatrix{grid-template-columns:minmax(65px,86px) repeat(7,minmax(24px,1fr)) 34px 34px;overflow:auto;flex:1}
.weekMatrix.withK{grid-template-columns:minmax(65px,86px) repeat(7,minmax(24px,1fr)) 34px 34px 32px}
.programScroll{overflow:auto;flex:1;scrollbar-width:thin}
.programMatrix{height:100%;grid-template-rows:minmax(64px,auto)}
.programMatrix.emptySchedule{grid-template-rows:22px;grid-auto-rows:minmax(26px,auto)}
.emptySchedule .weekTotal{background:var(--soft);border-radius:4px}
.colName{flex-direction:column;gap:1px;border-radius:4px;overflow:hidden;min-width:0;font-size:11px;background:var(--soft)}
.colName{padding:4px;text-align:center;white-space:normal;overflow-wrap:anywhere}
.colName small{display:block;max-width:100%;font-size:10px}
.colName .scheduleTitle{color:var(--ink)}
.weekMatrix b,.programMatrix>b{align-self:center}
.weekKey{justify-content:space-between;padding:0 7px 0 4px;border-radius:4px;font-weight:450;color:var(--sub)}
.weekKey strong{font-size:11px}
.base{color:var(--action)}
.weekKey.base{background:var(--wash)}
.weekKey:hover,.weekTotal:hover,.colName:hover{box-shadow:inset 0 0 0 1px var(--action)}
.slot{border-radius:5px;background:#f5f4f7;position:relative}
.slot small{position:absolute;color:inherit;opacity:.75;font-size:9px;left:4px;top:2px}
.slot.booked{color:var(--fg);background:var(--heat)}
.slot.outlined{box-shadow:inset 0 0 0 1px #55405e,inset 0 0 0 2px white}
.slot:hover{outline:2px solid #351930;outline-offset:-2px;color:var(--fg)!important}
.compareK{color:#413352;font-weight:650}
#dialog:has(.editMatrix){width:min(820px,90vw);max-height:95vh}
#dialog:has(#rList){width:min(1020px,92vw);max-height:93vh}
#inside:has(.editMatrix){padding:12px 24px}
.applyLine,.rFilters{display:flex;gap:10px;margin:14px 0;align-items:end}
.applyLine label{display:grid;gap:4px;color:var(--sub);font-size:12px}
.applyLine input{width:96px}.applyLine select{color:var(--ink)}.applyLine .secondary{min-height:31px}
.applyLine label,.rFilters>*{flex:1}.rFilters input{flex:1.3}
.scheduleQuote{display:grid;gap:4px;margin:8px 0;color:var(--sub);font-size:12px;font-weight:600}
.scheduleQuote select{width:100%;color:var(--ink)}
.scheduledDate{display:grid;gap:1px;min-width:0;align-content:start}
.dateRate{font-size:9px;color:#935911;line-height:1.1}
.rFilters{margin-bottom:6px}
#rList{height:52vh;overflow:auto}
#rList th{position:sticky;top:0}
.refHour{margin-right:14px}
.editMatrix{display:grid;grid-template-columns:125px repeat(7,1fr) 45px;gap:4px;font-size:12px;margin:12px 0;text-align:center;align-items:center}
.editMatrix.withK{grid-template-columns:125px repeat(7,1fr) 45px 28px}
.editMatrix strong{text-align:left;padding:4px}
.editMatrix input{min-width:0;width:100%;text-align:center;border:1px solid #d9d4dc;border-radius:5px;padding:4px 1px;appearance:textfield}
.editMatrix input::-webkit-inner-spin-button{appearance:none}
.editMatrix input:not(:placeholder-shown){background:var(--wash);font-weight:650;color:var(--action)}
.editMatrix .target{outline:2px solid #b11b60;border-radius:4px}
.na{color:#b9b5be;background:#f7f6f9;border-radius:5px;padding:4px}
#estimate{display:flex;justify-content:space-between;padding:10px 12px;background:#27232f;color:white;border-radius:6px;font-size:12px}
#inside #timing,.attention{color:#935911;font-size:12px;margin:7px 0 2px}
@media(max-width:1450px){#layers button{min-width:0;padding:3px 7px;font-size:11px}#panelName{font-size:16px}#week{padding-left:13px;padding-right:13px}.metric b{font-size:18px}.metric+.metric{padding-left:2%}.programMatrix,.weekMatrix{gap:3px}.switch button{padding-left:8px;padding-right:8px}}
@media(max-width:1200px){#layers button{padding:3px 5px}.metric b{font-size:16px}.primary{padding:0 10px}.programMatrix{gap:2px}.phead select{max-width:95px}.slot small{font-size:8px}}
@media(max-height:850px){.editMatrix{gap:3px}.editMatrix input,.na{padding:3px 0}#dialog:has(.editMatrix)>.bar,#dialog:has(.editMatrix) footer{padding:10px 20px}.applyLine{margin:8px 0}.editMatrix{margin:8px 0}.programMatrix,.weekMatrix{gap:2px}}

#layerScope{padding:0 0 10px;gap:8px}
#layerScope .switch button{font-size:12px;padding:3px 9px;min-height:23px}
#layerScope span{font-size:11px;background:#e1dde6;color:#574e60;border-radius:4px;padding:0 5px}
#layerScope [aria-pressed=true] span{color:var(--action);background:var(--wash)}
#week .metric:nth-child(3){flex:1.24}
.metric b small{line-height:1.2;display:inline-block;letter-spacing:-.015em}
#grid .cell{font-size:clamp(10px,.81vw,12px);font-weight:650}
#grid .cell.picked{padding-left:16px}
#grid .cell.picked:before{left:2px;font-size:9px;min-width:12px;padding:0 1px}
#grid .cell.radioBlock{padding:0;font-size:11px;line-height:1.35}
#grid .cell.radioBlock.picked:before{top:3px;transform:none;height:12px}
#grid .cell.empty:hover{color:var(--sub)}
.program .frequency{font-weight:600;color:#8a1051;font-size:11px}
.weekMatrix{grid-template-columns:79px repeat(7,1fr) 64px 40px;grid-template-rows:minmax(28px,auto)}
.weekMatrix.withK{grid-template-columns:79px repeat(7,1fr) 64px 40px 42px}
.openSpots{background:#f3eff9;color:#684494;border-radius:4px}
.editMatrix{grid-template-columns:115px repeat(8,1fr) 40px}
.editMatrix.withK{grid-template-columns:115px repeat(8,1fr) 40px 42px}
.editMatrix input[data-date^="week:"]:not(:placeholder-shown){background:#eee8f9;color:#573b81}
@media(max-width:1250px){.metric b small{font-size:10px}#layerScope small{font-size:11px}#grid .cell.picked{padding-left:14px;font-size:9px}.program .frequency{font-size:10px}}

.wkUnit{font-size:10px;font-weight:500;margin-left:-4px}

/* The narrow strip and each of its time intervals reuse the grid's exact colors. */
.whenHeat{display:flex;align-items:center;justify-content:space-between;gap:7px;width:100%}
.whenHeat>small{flex:none}
.timeBands{display:grid;gap:2px;flex:0 1 clamp(50px,4.9vw,85px);min-width:16px;overflow:hidden}
.heatTrack{display:flex;width:100%;height:10px;border-radius:3px;overflow:hidden;position:relative}
.heatTrack:after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px #29153114}
.heatPart{background-color:var(--heat);min-width:2px}
.heatPart+.heatPart{box-shadow:inset 1px 0 #ffffff80}
.timeBands:has(.heatTrack+.heatTrack) .heatTrack{height:6px}
.row:focus-within,.row:hover{box-shadow:inset 3px 0 var(--action)}
.row:hover .heatTrack:after,.row:focus-within .heatTrack:after{box-shadow:inset 0 0 0 1px #281b39}
#heatSwitch{font-size:12px;color:var(--sub);gap:7px;min-height:28px}
#heatSwitch[aria-pressed=true]{color:var(--action)}
#layerScope #heatSwitch .track{padding:0;background:#a39da8;border-radius:8px}
#layerScope #heatSwitch[aria-pressed=true] .track{background:var(--action)}
#heatSwitch[aria-pressed=true] .track:before{transform:translateX(10px)}
#week.availability #grid .cell.hasChecks{padding-right:19px}
#week.availability #grid .cell.picked.hasChecks{padding-left:19px}
#week.availability #grid .cell.empty{background-color:color-mix(in srgb,var(--heat) 23%,transparent);color:#4c4259;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--heat) 45%,transparent)}
#week.faded #grid .cell{background-color:color-mix(in srgb,var(--heat) 18%,transparent);color:#2b2331;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--heat) 60%,transparent)}
#week.faded #grid .cell.hasChecks{background-color:color-mix(in srgb,var(--heat) 34%,transparent)}
#week.faded #grid .cell.empty{background-color:color-mix(in srgb,var(--heat) 11%,transparent)}
#grid .cell .checkedCount{display:inline-flex;align-items:center;justify-content:center;position:absolute;right:3px;top:50%;transform:translateY(-50%);height:14px;min-width:14px;padding:0 2px;background:white;color:#241730;font-size:10px;line-height:1;border-radius:7px;font-weight:750;box-shadow:0 0 0 1px #29133125;z-index:1}
#grid .cell>*{pointer-events:none}
#week.availability #grid .topTime.noChecks .mapValue{border-bottom:1.5px dashed currentColor}
#week #grid.tracking .cell:not(.marked){opacity:.36}
#week #grid .cell.marked,#week #grid .cell[aria-expanded=true],#week #grid .cell[aria-pressed=true],#week #grid .cell:focus-visible{outline:2px solid #241631;outline-offset:-1px;box-shadow:inset 0 0 0 2px #fff;z-index:3}
#week #grid .cell.marked{background-color:var(--heat);color:var(--fg)}
#grid .rowMatch{font-weight:750;color:var(--action)}
#campaign .rowMatch{outline:2px solid #241631;outline-offset:-1px}
#grid .cell{transition:opacity 80ms ease}
@media(max-width:1480px){
 #grid .cell .checkedCount{padding:0 2px;font-size:9px;height:13px;min-width:14px;right:2px}
 #week.availability #grid .cell.hasChecks{padding-right:17px}
 #week.availability #grid .cell.picked.hasChecks{padding-left:16px}
 #week.availability #grid .cell.hasChecks .mapValue{font-size:10px}
}
@media(max-width:1310px){
 #week.availability #grid .cell.hasChecks{padding-right:15px}
 #week.availability #grid .cell.picked.hasChecks{padding-left:14px}
 #week.availability #grid .cell.hasChecks .mapValue{font-size:9px;letter-spacing:-.025em}
 #grid .cell .checkedCount{height:12px;min-width:12px;font-size:8px}
 #week #grid .cell.picked:before{font-size:8px;left:2px;min-width:10px}
 #source{font-size:10px}
 .whenHeat{gap:4px}
 .whenHeat>small{font-size:10.5px}
}
@media(prefers-reduced-motion:reduce){#grid .cell{transition:none}}

.openKey{border-bottom:1.5px dashed currentColor}

.space {
  grid-template-columns:clamp(420px,var(--picker-width,47%),calc(100% - 478px)) 18px minmax(460px,1fr);
  gap:0;
}
#paneDivider {
  display:grid;
  place-items:center;
  cursor:col-resize;
  min-height:0;
  touch-action:none;
}
#paneDivider::before {
  content:"";
  width:2px;
  height:calc(100% - 24px);
  border-radius:2px;
  background:#c6c0ce;
}
#paneDivider:hover::before,#paneDivider:focus-visible::before,.space.resizing #paneDivider::before {
  width:3px;
  background:var(--action);
}
#paneDivider:focus-visible {outline:2px solid #177ab5;outline-offset:-4px}
.space.resizing {cursor:col-resize;user-select:none}
#picker,#previewPane {container-type:inline-size}
#week,#orderPane {display:flex;flex:1;flex-direction:column;min-height:0}
#orderScroller {min-width:0;overflow-x:auto;overflow-y:hidden;background:white}
#orderDocument {display:block;width:816px;margin:0 auto;background:white}
.saved-order-first .space{display:block}
.saved-order-first #picker,.saved-order-first #paneDivider,.saved-order-first #medium,.saved-order-first #views{display:none}
#orderEmpty {padding:20px;text-align:center;color:var(--sub)}
@container (max-width:540px) {
  #week .head,#week .guide,#week #source {flex-wrap:wrap;gap:5px}
  #week .metric span {white-space:normal}
  #week .metric b {font-size:16px}
  #week #grid {grid-template-columns:45px repeat(5,minmax(51px,1fr)) 4px repeat(2,minmax(51px,1fr))}
  .lrow {grid-template-columns:23px minmax(112px,1fr) 14% 11% 15% 15%;padding-inline:10px}
  .star svg {width:14px}
  .stars {margin-left:2px}
}

.orderHeader {display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:8px 10px;border-bottom:1px solid var(--line)}
.orderZoom {display:flex;align-items:center;gap:2px;flex:none}
.orderZoom button {min-width:30px;min-height:29px;border-radius:5px;font-size:12px;padding:2px 7px}
#zoomOut,#zoomIn {border:1px solid var(--line);font-size:17px;line-height:1}
#zoomReset {min-width:46px;font-variant-numeric:tabular-nums}
#zoomFit {margin-left:3px}
#zoomFit[aria-pressed=true] {background:var(--wash);color:var(--action)}

#broadcastPicker,#digitalPicker {display:flex;flex:1;flex-direction:column;min-height:0}
.digitalToolbar {display:flex;justify-content:space-between;align-items:center;gap:12px;padding:17px 18px;border-bottom:1px solid var(--line)}
#digitalSelection {font-size:12px;color:var(--sub);margin-top:5px}
#digitalList {overflow:auto;overscroll-behavior:contain}
.digitalGroup h3 {background:var(--soft);padding:7px 18px;font-size:12px;color:var(--sub);border-bottom:1px solid var(--line)}
.digitalLine {display:grid;grid-template-columns:18px minmax(0,1fr) auto;align-items:center;gap:12px;padding:13px 18px;border-bottom:1px solid var(--line);cursor:pointer}
.digitalLine:hover {background:var(--wash)}
.digitalLine input {accent-color:var(--action);width:16px;height:16px;margin:0}
.digitalLine small {display:block;line-height:1.5;overflow-wrap:anywhere}
.digitalAmount {text-align:right}

/* The workbook controls the page scroll; the map and order size to their content. */
.heat-map {width:100%;max-width:none;margin:0;padding:0 1px 6px}
.heat-map-header {position:sticky;top:0;z-index:8;display:flex;align-items:end;flex-wrap:wrap;gap:4px 10px;padding:3px 0 0;border-bottom:1px solid var(--line);background:white}
.heat-map-identity {display:flex;min-width:0;align-items:center;gap:6px}
.heat-map-header h1 {margin:0;font-size:clamp(18px,1.55vw,24px)}
.view-links {display:flex;flex-wrap:wrap;align-items:center;gap:3px}
#views {margin-inline-start:auto;justify-content:end}
#views ::slotted(.wb-proposed-tab) {white-space:nowrap}
.view-links button {min-height:27px;padding:3px 5px;border:1px solid #dad6df;border-bottom:0;border-radius:5px 5px 0 0;color:var(--sub);font-size:12px}
.view-links button:is(:hover,:focus-visible) {background:var(--soft);color:var(--action)}
.view-links button[aria-pressed=true] {border-color:#c887a8;background:var(--wash);color:var(--action);box-shadow:inset 0 -2px var(--action)}
#medium button {gap:3px}
.media-pick-count {display:inline-grid;place-items:center;min-width:16px;height:16px;padding-inline:4px;border-radius:99px;background:#ad371c;color:white;font-size:10px;font-weight:700;line-height:1;text-decoration:none}
#researchAvailability {font-size:12px;color:var(--sub);padding:5px 8px;background:var(--soft)}
.space {height:auto;min-height:0;align-items:start}
#paneDivider {align-self:stretch}
.space>section {overflow:visible}
#picker,#previewPane,#list,#digitalList,#grid {height:auto;max-height:none;overflow:visible;overscroll-behavior:auto}
#list,#grid,#week,#orderPane,#digitalPicker,#broadcastPicker {flex:none}
#grid>:nth-child(-n+9){top:0}
.wb-inline-placement {display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:7px;padding:8px;border-top:1px solid var(--line);width:100%;font-size:12px}
.wb-inline-placement label {display:grid;gap:3px;align-content:start}
.wb-inline-placement input,.wb-inline-placement textarea {width:100%;min-width:0;border:1px solid #d5d1db;border-radius:5px;padding:5px;font:inherit}
.wb-inline-placement .inline {flex-wrap:wrap;grid-column:1/-1;gap:8px}
.wb-inline-placement [role=status]{color:var(--action)}
.digitalLine .digitalChoice {display:flex;align-items:center;gap:10px;min-width:0;grid-column:1/3}
.digitalLine .wb-inline-placement,.lrow .wb-inline-placement {grid-column:1/-1}
@container heat-map (max-width:920px) {
 .space {display:flex;flex-direction:column;align-items:stretch;gap:8px}
 #paneDivider {display:none}
 #grid {grid-template-columns:45px repeat(5,minmax(0,1fr)) 4px repeat(2,minmax(0,1fr))}
}

.proposal-research .space {display:block}
.proposal-research #views,.proposal-research #paneDivider,.proposal-research #previewPane {display:none}

.proposal-current .heat-map-header {display:none}

/* Keep the current order metrics aligned with the sort controls. */
#list .compactOffer{padding-block:5px;row-gap:4px;font-size:12px;color:var(--ink)}
.compactOffer .program{gap:0;line-height:16px}
.compactOffer .program b,.compactOffer .whenHeat small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.compactOffer .whenHeat small{flex:0 1 auto;font-size:11px}
.compactOffer .timeBands{max-height:14px}
.compactOffer .star{min-height:24px}
.compactOffer .num{font-size:12px}
.rateComparison,.offerTools{grid-column:1/-1;min-width:0}
.rateComparison{display:grid;grid-template-columns:3fr 3fr 2fr;line-height:16px;color:#1f324a}
.rateComparison>div{display:grid;grid-template-columns:1.1fr 1fr .9fr;padding:3px 5px;gap:3px;min-width:0}
.rateComparison .paid{background:#e7f1fb;border-radius:5px 0 0 5px}
.rateComparison .quoted{background:#e4f4e9;color:#163e30}
.rateComparison .changes{grid-template-columns:repeat(2,1fr);background:#f0f1f4;border-radius:0 5px 5px 0}
.rateComparison span{text-align:right;white-space:nowrap;min-width:0}
.rateComparison small,.rateComparison strong{display:block;color:inherit}
.rateComparison small{font-size:10.5px;font-weight:500;line-height:13px}
.rateComparison strong{font-size:12px;font-weight:620}
.offerTools,.deal,.dealRate{display:flex;align-items:center;gap:7px;min-width:0}
.offerTools .link{font-size:11.5px}
.offerTools .frequency{font-size:11px}
.deal{flex:1}
.deal textarea,.dealRate{height:27px;border:1px solid #c5c5cf;border-radius:5px;background:white}
.deal textarea{flex:1;min-width:0;resize:none;color:var(--ink);font:12px/17px var(--font);padding:4px 6px;white-space:pre;overflow:hidden}
.deal textarea:focus{height:67px;margin-top:-40px;position:relative;z-index:1;overflow:auto;white-space:pre-wrap;outline:2px solid #177ab5}
.dealRate{position:relative;gap:3px;padding:0 5px;color:var(--sub);white-space:nowrap;font-size:11px}
.dealRate b{font-weight:600;color:var(--ink)}
.dealRate:focus-within{outline:2px solid #177ab5}
.dealRate input{font-weight:600;outline:none;color:var(--ink);border:0;cursor:text;width:72px;font-size:12px;text-align:right;padding:0}
.dealRate input::placeholder{font-size:10px;font-weight:450}
.deal button{height:27px;font-size:11.5px}
.deal .confirmRate[data-approved=true]{opacity:1;color:#145640;background:#d8f1e5}
.dealRate:has(input:placeholder-shown:not([placeholder="0.00"])) b{display:none}
.deal .confirmRate{min-width:70px;padding:0 8px;color:white;background:#14644e;border-radius:5px}
.deal .confirmRate:hover:not(:disabled){color:white;background:#0b4e3b}
.dealMessage{display:flex;align-items:center;justify-content:space-between;position:absolute;inset:auto 8px 36px;min-height:36px;background:#ffede7;color:#832f13;font-size:12px;line-height:15px;padding:3px 8px;z-index:2}
.dealMessage button{width:24px;font-size:18px}
@container (max-width:550px){
 .rateComparison>div{padding-inline:3px;gap:1px}
 .rateComparison small{font-size:10px}
 .rateComparison strong{font-size:11px}
 .offerTools,.deal{gap:5px}
 .dealRate span{font-size:0}
 .dealRate span::after{content:"Rate";font-size:11px}
 .dealRate input{width:60px}
 .deal .confirmRate{min-width:60px;padding-inline:5px}
}
@container (max-width:455px){
 #list .compactOffer{padding-inline:6px}
 .rateComparison{grid-template-columns:1fr;line-height:14px}
 .rateComparison>div,.rateComparison .changes{grid-template-columns:1.15fr 1.1fr .9fr;border-radius:0;padding:0 4px;gap:5px}
 .rateComparison span{display:flex;align-items:baseline;justify-content:end;gap:4px}
 .rateComparison span:first-child{justify-content:space-between}
 .rateComparison span:not(:first-child) small{order:2}
 .rateComparison .changes span:last-child{grid-column:3}
 .rateComparison small{font-size:10px;line-height:14px}
 .rateComparison strong{font-size:11px}
 #list .compactOffer{row-gap:3px;padding-block:4px}
 .sortColumn button{font-size:10px}
 .sortColumn [data-sort="audience"] span{font-size:0}
 .sortColumn [data-sort="audience"] span::after{content:"Imps";font-size:10px}
 .sortColumn [data-filter]{width:13px}
 #sort,.compactOffer{grid-template-columns:20px minmax(0,1fr) 17% 13% 15% 16%;padding-inline:6px}
 .compactOffer .num{font-size:11px}
 .compactOffer .star svg{width:12px}
 .offerTools .plan{font-size:0}
 .offerTools .plan::after{content:"Spots";font-size:11px}
 .dealRate{padding-inline:3px}
 .dealRate input{width:54px}
 .offerTools,.deal{gap:4px}
 .offerTools .link:not(.plan),.deal button{font-size:11px}
}

.regionalLink:has([hidden]){display:none}
.rateComparison .changes .increased strong{color:#b31725;font-weight:750}
#regionalRates{max-width:1060px;margin:0 auto;container:rates / inline-size;font-size:12px}
.ratesToolbar,.rateMeta,#ratesList h3{display:flex;align-items:center;gap:10px}
.ratesToolbar{padding:14px 4px 12px;flex-wrap:wrap}
.ratesToolbar>div{margin-right:auto}
.ratesToolbar p,.rateMain small{color:var(--sub);font-weight:450}
.ratesToolbar p{margin-top:3px}
.ratesToolbar label{font-weight:600;white-space:nowrap}
.ratesToolbar select{margin-left:4px;padding:5px 7px;border:1px solid #d3d0db;border-radius:5px;background:white}
#ratesNotice{color:#832f13;background:#ffede7;padding:6px 10px}
#ratesList section{border:1px solid var(--line);border-radius:6px;margin-bottom:12px}
#ratesList h3{font-size:14px;padding:7px 10px;background:var(--soft);border-radius:6px 6px 0 0}
#ratesList h3 span{font-size:11px;color:var(--sub);font-weight:550}
.regionalRow{position:relative;padding:3px 10px 4px;display:grid;gap:2px;line-height:14px;grid-template-columns:minmax(0,1fr);border-top:1px solid var(--line)}
.regionalRow:focus-within{box-shadow:inset 3px 0 var(--action)}
.rateMeta{line-height:13px;justify-content:space-between;color:var(--sub);font-size:11.5px}
.rateMeta a{color:inherit;text-decoration:none}
.rateMeta a:hover{color:var(--action);text-decoration:underline}
.rateMeta span{color:#14644e;font-weight:650;white-space:nowrap}
.rateMain{display:grid;grid-template-columns:minmax(0,1fr) 15% 13% 14% 12%;align-items:center;text-align:right;font-weight:620}
.rateMain>div:first-child{text-align:left}
.rateMain small,.rateMain b{display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.rateMain small{font-size:11px}
.rateStars{color:#d29c24;font-size:16px}
.rateStars span{color:#cecedb}
.ratesEmpty{text-align:center;padding:36px 15px;background:var(--soft);border-radius:6px}
.ratesEmpty strong{font-size:15px}
.ratesEmpty p{max-width:390px;color:var(--sub);margin:6px auto 0;line-height:1.5}
@container rates (max-width:500px){
 .regionalRow{padding:2px 6px;gap:1px}
 .rateStars{font-size:12px}
 .rateMain{font-size:11px;grid-template-columns:minmax(0,1fr) 17% 14% 15% 13%}
 .rateMain small{font-size:10px}
}

/* The time index and comparison cards grow with the workbook page. */
#shows{display:grid;grid-template-columns:clamp(218px,16.8vw,282px) minmax(0,1fr);align-items:start;gap:15px;--edge:#dddbe3}
.weekIndex,.showBoard{display:flex;flex-direction:column;min-width:0;border:1px solid var(--edge);border-radius:12px;background:white}
@container heat-map (max-width:920px){
 #shows{grid-template-columns:minmax(0,1fr)}
 .showToolbar,#highlights{flex-wrap:wrap}
}
.weekIndex{padding:16px 13px 12px}
.indexHead,.indexScale,.showToolbar,.showControls,.showContext,#highlights{display:flex;align-items:center;gap:9px}
.indexHead,.indexScale,.showToolbar{justify-content:space-between}
.indexHead h2{font-size:16px;letter-spacing:-.035em}
#shows select{color:#372f41;border:1px solid #d8d4dd;background-color:#fff;border-radius:6px;font-size:12px;font-weight:560;padding:5px 6px;cursor:pointer;height:32px}
#shows #showHeat{height:28px;font-size:11px}
#shows select:focus-visible,#shows button:focus-visible{outline:2px solid #1568a4;outline-offset:1px;z-index:3}
.indexScale{font-size:11.5px;color:var(--sub);margin:10px 0 13px}
.indexGradient{flex:1;min-width:42px;height:7px;border-radius:2px;background:linear-gradient(90deg,#f6eefb,#d3b6ef,#9255bb,#b11387,#e51a66,#ff7e41,#ffcd40,#fffa9c)}
#showIndex{display:flex;flex-direction:column;flex:1;gap:3px;min-height:0;user-select:none}
.indexLine{flex:1;display:grid;white-space:nowrap;grid-template-columns:57px repeat(7,minmax(0,1fr));align-items:stretch;gap:3px;position:relative}
.indexLine span:first-child,.indexLine>b{align-self:center;color:var(--sub);font-size:10.5px;line-height:1.05;text-align:right;padding-right:3px}
.indexLine>b{padding:0;text-align:center;color:#3e3749}
.indexLine>b.end{color:var(--action)}
.indexLine button,.indexVoid{background:var(--heat,#f4f2f6);color:var(--fg);border-radius:3px;font-size:10px;line-height:1;font-weight:730;min-width:0;cursor:pointer}
.indexVoid{cursor:auto}
.indexLine.current{outline:2px solid #2d2337;outline-offset:0;border-radius:3px}
.indexLine.inRange{background:#ae126012;box-shadow:-3px 0 var(--action);outline:none}
.indexLine.current span:first-child,.indexLine.inRange span:first-child{color:var(--action);font-weight:730}
.indexLine.outside{opacity:.42}
.indexLine.outside:hover{opacity:1}
#showIndex button:is(:hover,.trace,:focus-visible){color:var(--fg);box-shadow:inset 0 0 0 1px white,0 0 0 1.5px #241c31}
.indexFoot{font-size:11.5px;color:var(--sub);margin-top:12px;line-height:1.5;min-height:34px}
.indexFoot b{display:block;color:var(--action)}
.showTools{padding:15px 16px 12px;border-bottom:1px solid var(--line)}
.showToolbar+.showToolbar{margin-top:12px}
#highlights{gap:6px;font-size:12px;white-space:nowrap}
#highlights b{margin-right:5px;font-size:13px}
#shows .aud{--accent:#204e9d;--accentBG:#dceaff;--lineColor:#99bbfa}
#shows .low{--accent:#006345;--accentBG:#d1f4e7;--lineColor:#70cea9}
#shows .high{--accent:#9b3d0e;--accentBG:#ffe5d6;--lineColor:#efa171}
#shows .tie{--accent:#554472;--accentBG:#ece5ff}
#highlights button:not(.link){height:32px;background:white;border-radius:6px;border:1px solid #d8d4dd;color:#514959;padding:0 10px;font-weight:570}
#highlights button:not(.link):hover{color:var(--accent);border-color:var(--lineColor)}
#highlights button[aria-pressed=true]{background:var(--accentBG);border-color:var(--lineColor);color:var(--accent);font-weight:650}
#highlights .link{margin-left:4px}
.showContext{font-size:12px;color:var(--sub);gap:12px}
.showContext strong{font-size:13px;color:var(--ink);padding-right:12px;border-right:1px solid var(--line)}
#showOrder{font-size:12px;height:20px;color:#42374c}
#showOrder[aria-pressed=true] .track{background:var(--action)}
#showOrder[aria-pressed=true] .track:before{margin-left:10px}
.showDays,.showTimeline{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.showDays{padding:12px 13px 8px;font-size:14px;letter-spacing:-.015em}
.showDays>b{padding-left:6px}
.showDays>b:nth-child(n+2){color:var(--action)}
#showBlocks{padding:4px 12px 12px;outline:none}
.showTimeline{grid-auto-rows:minmax(52px,auto)}
.showPoint{grid-column:1;pointer-events:none}
.showColumn{min-width:0}
.showStack{display:flex;flex-direction:column;gap:9px}
.showTile{border:1px solid color-mix(in srgb,var(--heat,#ccc) 38%,#dad7de);border-radius:8px;background:color-mix(in srgb,var(--heat,#ccc) 5%,white);min-width:0;overflow:hidden;container-type:inline-size;--pickSpace:36px}
.showTile.current{box-shadow:0 0 0 1.5px #34283d}
.showTile.vacant{background:#faf9fb;border:1px dashed #dedbe3;color:#7d7686;display:flex;align-items:center;justify-content:space-between;padding:9px 12px;font-size:12px}
.tileTitle{display:flex;align-items:center;justify-content:space-between;padding:8px 11px;background:var(--heat);color:var(--fg);font-size:14px;font-weight:690;letter-spacing:-.015em;min-height:34px}
.tileTitle>span{white-space:nowrap}
.statName{font-size:11px;letter-spacing:0;font-weight:520;margin-right:2px}
.showLine{display:flex;align-items:stretch;background:white;border-top:1px solid #ebe9ee;position:relative}
.showLine.chosen{box-shadow:inset 3px 0 var(--action);background:#fff5fa}
.showLine.trace{background:#f2eff8}
.showLine.chosen.trace{background:#fbe6f0}
#shows .chooseShow{width:21px;height:21px;border:1px solid #cdc7d5;border-radius:5px;align-self:center;margin:0 7px 0 8px;font-size:18px;font-weight:450;color:#645b6f;line-height:1;flex:none;background:white}
#shows .chooseShow:hover{background:var(--wash);border-color:var(--action);color:var(--action)}
#shows .chooseShow[aria-pressed=true]{background:var(--action);color:white;border-color:var(--action)}
.chooseShow svg{width:15px;height:15px;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;fill:none}
.tileHeading,.showDetails{display:grid;grid-template-columns:minmax(0,1fr) 18% 17% 16%;text-align:right;gap:0;align-items:center;padding-right:6px}
.tileHeading{padding-left:var(--pickSpace);min-height:25px;font-size:10.5px;font-weight:600;color:#665f6e}
.tileHeading span{padding-right:4px}
.tileHeading span:first-child{text-align:left}
.showDetails{font-size:12px;min-width:0;white-space:normal;flex:1;padding-top:7px;padding-bottom:7px;font-weight:540;min-height:49px}
#shows .showDetails:hover{color:var(--ink)}
#shows .showDetails:focus-visible{outline-offset:-2px}
.showDetails:hover strong{color:var(--action);text-decoration:underline;text-underline-offset:2px}
.showName{display:block;min-width:0;text-align:left;line-height:1.28}
.showName strong{display:block;font-weight:650;letter-spacing:-.012em;overflow-wrap:anywhere}
.showWhen{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:3px;font-size:10.5px;color:var(--sub);font-weight:440}
.onOrder,.showStatus{font-size:9.5px;font-weight:590;line-height:1.35}
.onOrder{background:#15121a;color:white;padding:1px 4px;border-radius:3px}
.showStatus{color:#8b5c0c}
.showStatus.Excluded{color:#ad3646}
.showValue>span{display:inline-block;padding:3px 4px;white-space:nowrap}
.showValue>span:not([class=""]){border-radius:4px;background:var(--accentBG);color:var(--accent);font-weight:700}
#shows .moreShows{width:100%;min-height:29px;color:var(--action);border-top:1px solid #25142a16;font-size:11.5px}
#shows .moreShows:hover{background:white;text-decoration:underline}
.noPrograms{padding:18px;font-size:12px;color:var(--sub);text-align:center}
@container (max-width:390px){
 .tileHeading,.showDetails{grid-template-columns:minmax(0,1fr) max(19%,53px) max(18.5%,56px) max(17%,46px);padding-right:3px}
 .tileHeading{font-size:10px;padding-left:32px}
 #shows .chooseShow{height:19px;width:19px;margin:0 6px 0 7px}
 .showDetails{font-size:11.5px}
 .showWhen{font-size:10px}
 .showValue>span,.tileHeading span{padding-right:3px}
}
@container (max-width:328px){
 .tileHeading,.showDetails{grid-template-columns:minmax(0,1fr) max(20%,49px) max(20%,54px) max(17%,44px)}
 .showDetails{font-size:11px}
 .showValue>span{padding:3px 2px}
 .tileHeading{font-size:9.5px}
}
@media(max-width:1440px){
 #shows{gap:10px}
 .weekIndex{padding:13px 9px 12px}
 .indexHead h2{font-size:14px}
 .indexLine{gap:2px;grid-template-columns:54px repeat(7,minmax(0,1fr))}
 .indexLine span:first-child{font-size:10px}
 .indexFoot{font-size:10.5px}
 .showTools{padding:13px 11px 10px}
 #highlights{gap:5px}
 #highlights button:not(.link){padding:0 7px;font-size:11.5px}
 .showDays,.showTimeline{gap:9px}
 #showBlocks{padding-left:9px;padding-right:9px}
}
@media(max-width:1250px){
 .showToolbar,#highlights{gap:4px}
 #highlights button:not(.link){padding:0 5px;font-size:11px}
 #highlights b{margin-right:2px;font-size:12px}
 #shows select{font-size:11px;padding:4px}
 .showContext{font-size:11px}
}
@media(max-height:840px){
 #showIndex{gap:2px}
 .indexScale{margin:5px 0 7px}
 .indexFoot{margin-top:8px}
}
#showIndex:has(.indexLine:nth-child(37)){gap:2px;padding:3px}
#showIndex:has(.indexLine:nth-child(37)) .indexLine{min-height:13px}
.programMatrix:has(.openWeeks){grid-template-rows:minmax(72px,auto) 29px}
.programMatrix .openWeeks{background:#fff3d6;color:#744300;border-radius:4px;padding:6px 0;font-weight:650;font-size:11px}
.programMatrix button.openWeeks:hover{box-shadow:inset 0 0 0 1.5px #b41160}
.pendingEdit{display:flex;align-items:center;gap:16px;padding:9px 12px;margin-block:10px;background:#fff5dd;border-radius:6px;font-size:12px;color:#694008}
.pendingEdit label{font-weight:650}
.pendingEdit input{background:white;color:inherit;border:1px solid #cbb788;border-radius:4px;width:60px;padding:5px 6px;margin-left:6px}
@media(max-width:1400px){.heat-map>.bar h1{font-size:21px;margin-right:0}.heat-map>.bar .inline{gap:7px}.heat-map>.bar .primary{padding-inline:10px;font-size:12px}}
@media(max-width:1230px){.heat-map>.bar h1{max-width:155px;font-size:19px;line-height:1.05}.heat-map>.bar .plain{font-size:11px}.heat-map>.bar .switch button{min-width:0;padding-inline:6px;font-size:11px}}
.tiered .programMatrix{gap:3px;font-size:10.5px}
.tiered .programMatrix .weekKey{padding-inline:3px}
.tiered .programMatrix .colName{font-size:10px;gap:2px}
.tiered .programMatrix .colName small{font-size:10px}
.tiered .space:has(.programMatrix):has(#campaign:not([hidden])) .lrow{padding-inline:10px;grid-template-columns:24px minmax(140px,1fr) 15% 12% 14% 14%;font-size:12px}
.tiered .space:has(.programMatrix) .star svg{width:15px}
.tiered .space:has(.programMatrix) .whenHeat small{font-size:10.5px}
.tiered .space:has(.programMatrix) .phead{padding-inline:12px}
.tiered .space:has(.programMatrix) .phead h2{font-size:15px}
.tiered .space:has(.programMatrix) .program{font-size:12px}
.tiered .space:has(.programMatrix) .phead select{max-width:100px}
.tiered #showIndex:has(.indexLine:nth-child(45)){gap:1px}
.tiered #showIndex:has(.indexLine:nth-child(45)) .indexLine{min-height:10px}
.tiered #showIndex:has(.indexLine:nth-child(45)) .indexLine span:first-child{font-size:9.5px}
.tiered #showIndex:has(.indexLine:nth-child(45)) button{font-size:9px}
@media(max-width:1450px){.tiered .heat-map>.bar h1{font-size:22px;margin-right:0}.tiered .programMatrix{gap:2px}}
@media(max-width:1320px){.tiered .programMatrix{gap:1px}.tiered .heat-map>.bar h1{font-size:19px}.tiered .heat-map>.bar .switch button{min-width:0;padding-inline:6px;font-size:11px}}
`},ue=String(u.market).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");s.innerHTML="<style>"+R.style+'</style><div id="heat-map-surface">'+R.template.replace(/\bAustin\b/g,()=>ue)+"</div>";let i=e=>s.querySelector(e),P=e=>Array.from(s.querySelectorAll(e));i("#heat-map-surface").classList.toggle("saved-order-first",!!(h.savedOnly||h.orderOnly)),i("#heat-map-surface").classList.toggle("proposal-current",!!h.orderOnly),i("#heat-map-surface").classList.toggle("proposal-draft",!!h.proposal),i("#heat-map-surface").classList.toggle("proposal-research",!!h.researchOnly),h.researchOnly&&(i(".heat-map-identity h1").textContent=String(u.market)+" offers");let C=u.cards,B=C,Z=u.market,j=Object.values(u.krista.picks).some(e=>e.pending),N=e=>Ae(e,"unplaced"),q=e=>new Set(e.map(t=>M(t).row)).size,ae=e=>new Set(e.map(t=>M(t)?"line:"+M(t).row:t.id)).size;j&&i("#heat-map-surface").classList.add("tiered");let oe=e=>M(e)?.timing||e.band||(e.tieredQuote&&e.quoteStart&&e.quoteEnd?ye(e.quoteStart)+"\u2013"+ye(e.quoteEnd):""),me=e=>oe(e)?'<small class="frequency">'+x(oe(e))+"</small>":"",ie=(e,t)=>Math.round(t*e.audience),I=e=>C.indexOf(e),Q=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],x=e=>String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),Y=e=>e==null?"N/A":Math.round(e).toLocaleString("en-US"),m=(e,t=!1)=>e==null?"Unknown":(e/100).toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:t||e%100?2:0,maximumFractionDigits:2}),S=(e,t)=>t?(e===t?"100":(100*e/t).toFixed(1).replace(/\.0$/,""))+"%":"0%",se=e=>Math.floor(e/60)+"h"+(e%60?" "+e%60+"m":""),D=e=>(Math.floor(e/60)%12||12)+(e%60?":"+String(e%60).padStart(2,"0"):"")+(e%1440>=720?" PM":" AM"),J=(e,t)=>D(e).replace(Math.floor(e/720)===Math.floor(t/720)?/ [AP]M$/:/^$/,"")+"\u2013"+D(t);function V(e){let t=Bt(e);if(!t.length)return"Time window unavailable";let n=t.join(",")==="0,1,2,3,4"?"Mon\u2013Fri":t.length===7?"Daily":t.map(o=>Q[o]).join(", ");if(e.days.length)return n+" "+J(e.start,e.end);let a=e.scheduleWindow.start;return n+(a==null?" \xB7 Time unavailable":" "+D(a)+" \xB7 End time unknown")}let A=e=>e.toLowerCase().replace(/\b[a-z]/g,t=>t.toUpperCase()).replace(/\b(nbc|abc|gma|kvue|kxan)\b/gi,t=>t.toUpperCase());function v(e){return e.medium==="Radio"?e.genre||"Radio":A(e.program.replace(/^(KXAN|KVUE|KFOR|KOCO) +/,"").replace(/\b(?:SUN(?:DAY)?|SAT(?:URDAY)?|M-F)\b/g,"").replace(/\b(?:AT )?\d{1,4}(?:A|P)M?\b/g,"").replace(/\s*-\s*$/,"").replace(/\s+/g," ").trim()).replace("Today Shw","Today Show").replace(/ At [0-9]+$/,"")||e.program}function G(e){return M(e)?.station||e.station}function ee(e){if(e.medium==="Radio"){let n=e.program.trim();return n&&n!==e.slot.trim()?n:e.genre||"Radio"}let t=e.program.trim();return t&&t===t.toUpperCase()?A(t).replace(/\b(KFOR|KWTV|KOCO|KOKH|NWTV|KTBC|KBVO|KNVA|KEYE|KXAN|KVUE|CBS|NBC|ABC|PBS|FOX)\b/gi,n=>n.toUpperCase()):t||e.station}let X=e=>G(e)+" \xB7 "+ee(e),_=!0,M=e=>u.krista.picks[e.id],he=e=>_&&!!M(e),Ye=e=>e.medium==="Radio"?e.station+" \xB7 "+e.genre:X(e),Ve=e=>e.medium==="Radio"&&M(e)?.original.spotsPerDay===1&&e.days.length===5,at=e=>M(e).timing?M(e).spots+" spots \xB7 "+M(e).timing:M(e).spots+" spots \xB7 "+M(e).weekly.join(" / ")+" by week",K=e=>Z+" order \xB7 "+Ye(e)+" \xB7 "+V(e)+" \xB7 "+at(e),ze={filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>'},xt=(e,t=16)=>'<svg aria-hidden="true" width="'+t+'" height="'+t+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+ze[e]+"</svg>";for(let e of P("i[data-icon]"))e.outerHTML=xt(e.dataset.icon);let In='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.6 15.3 8l7.2 1.1-5.2 5.1 1.3 7.2-6.6-3.3-6.6 3.3 1.3-7.2L1.5 9.1 8.7 8z"/></svg>',cn=e=>new Date(Date.parse(u.campaign.start)+864e5*e).toISOString().slice(0,10),Ke=(Date.parse(u.campaign.end)-Date.parse(u.campaign.start))/864e5+1,ye=e=>Number(e.slice(5,7))+"/"+Number(e.slice(8)),H=Array.from({length:Math.ceil(Ke/7)},(e,t)=>Q.map((n,a)=>t*7+a<Ke?cn(t*7+a):null)),it=e=>"W"+(e+1)+" \xB7 "+ye(H[e][0])+"\u2013"+ye(H[e].filter(Boolean).at(-1)),Qt=H.map((e,t)=>Object.values(u.krista.picks).some(n=>!n.pending&&e[0]>=n.start&&e[0]<=n.end)?t:-1).filter(e=>e>=0),va=ye(H[0][0])+"\u2013"+ye(H.at(-1).filter(Boolean).at(-1))+" \xB7 "+u.year,wt=e=>ne.dates[e.id]||{},Ae=(e,t)=>wt(e)[t]||0,ot=e=>"week:"+e,Gt=(e,t)=>Ae(e,ot(t)),pn=(e,t)=>Gt(e,t)+F(H[t],n=>Ae(e,n)),un=e=>F(Object.values(wt(e)),t=>t),hn=()=>C.filter(e=>Hn(e)&&un(e)),ya=wi(C),jt=(e,t=wt(e))=>vi(e,t,H,ya,!!M(e)),_t=(e,t)=>t?e?m(e,!0)+" + TBD":"TBD":m(e,!0),Ue="map",Se=null,$=()=>Ue==="campaign",st=(e,t)=>M(e)?.weekly[(Date.parse(H[t][0])-Date.parse(M(e)?.start))/6048e5]||0;function ka(){let e={};for(let t of C.filter(M)){e[t.id]={};let n=M(t).assignments;if(n){Object.assign(e[t.id],n.dated);for(let[a,o]of H.entries()){let c=n.weekly[o[0]];c&&(e[t.id][ot(a)]=c)}n.pending&&(e[t.id].unplaced=n.pending);continue}if(M(t).pending){e[t.id].unplaced=M(t).spots;continue}H.forEach((a,o)=>{let c=st(t,o);if(c)if(Ve(t))for(let d of t.days)e[t.id][a[d]]=1;else t.days.length===1?e[t.id][a[t.days[0]]]=c:e[t.id][ot(o)]=c})}return e}let Dt=!1;function Ti(e){let t=Math.max(1,...e.flatMap(a=>H.map((o,c)=>pn(a,c)*Qe(a)))),n=e.map(a=>jt(a).lines);return'<div class="programScroll"><div class="programMatrix'+(e.length?"":" emptySchedule")+'" role="group" aria-label="Weekly spot counts"><b>Week of</b>'+e.map(a=>'<button class="colName" data-line="'+I(a)+'" title="'+x(X(a)+" \xB7 "+V(a)+" \xB7 "+m(a.rate))+'"><strong>'+x(G(a))+'</strong><small class="scheduleTitle">'+x(ee(a))+"</small><small>"+x(V(a))+"</small>"+(j?"<small>"+m(a.rate)+"</small>":"")+"</button>").join("")+"<b>Spots</b>"+(_?'<b title="Original weekly spot totals">Order</b>':"")+(e.some(N)||_&&ke.some(a=>M(a)?.pending)?'<b class="openWeeks">Week TBD</b>'+e.map(a=>'<button class="slot openWeeks" data-line="'+I(a)+'" title="Assign weeks for '+x(X(a))+'">'+(N(a)||"\xB7")+"</button>").join("")+'<b class="openWeeks">'+F(e,N)+"</b>"+(_?'<b class="compareK">'+F(ke,a=>M(a)?.pending?M(a).spots:0)+"</b>":""):"")+H.map((a,o)=>{let c=e.map(d=>pn(d,o));return'<button class="weekKey '+(Qt.includes(o)?"base":"")+'" data-week="'+o+'"><strong>W'+(o+1)+"</strong> "+ye(a[0])+"</button>"+e.map((d,g)=>{let p=c[g],r=st(d,o),l=F(n[g],b=>(b.tier?.rate??0)*b.weekly[o]),f=F(n[g],b=>b.tier?.rate==null?b.weekly[o]:0);return'<button data-line="'+I(d)+'" data-period="'+o+'" class="slot '+(p?"booked":"")+(_&&r?" outlined":"")+'" title="'+x(X(d)+" \xB7 "+it(o)+" \xB7 "+p+" spots this week \xB7 "+_t(l,f)+(_?" \xB7 Original "+r:""))+'" style="'+xn(p*Qe(d)*2/t)+'">'+(p?p+'<span class="wkUnit">/wk</span>':"")+"</button>"}).join("")+'<button class="weekTotal" data-week="'+o+'">'+F(c,d=>d)+"</button>"+(_?'<b class="compareK">'+(F(ke,d=>st(d,o))||"\xB7")+"</b>":"")}).join("")+"</div></div>"}function $t(e,t=null){if(Ct(),nt=!1,e!=="shows"&&(At="heat"),e==="shows"&&Ue==="map"&&Ee){let n=Le.find(a=>a.key===Ee);n&&(oa=ce,ve=null,zt=n.start,Vt=n.day)}Ue=e,Se=t,Ee=null,i("#list").scrollTop=0,i("#grid").scrollTop=0,Oe()}i("#flightName").textContent="Campaign \xB7 "+H.length+" weeks",i("#views").onclick=e=>{let t=e.target.closest("[data-view]")?.dataset.view;!t||yn&&!yn.close()||(t==="order"?(Ue==="shows"&&(Ue="map"),At="order",Oe()):$t(t),t!=="shows"&&getComputedStyle(i("#paneDivider")).display==="none"?Sa(i("#previewPane")):window.scrollTo({top:0,behavior:"instant"}))};function Sa(e){let t=i(".heat-map-header"),n=parseFloat(getComputedStyle(t).top)+t.getBoundingClientRect().height+8;window.scrollBy({top:e.getBoundingClientRect().top-n,behavior:"instant"})}i("#returnWeeks").onclick=()=>$t("campaign"),i("#weekSelect").innerHTML=H.map((e,t)=>'<option value="'+t+'">'+it(t)+"</option>").join(""),i("#weekSelect").onchange=e=>$t("campaign",+e.target.value),i("#screen").onchange=()=>{nn(),Oe()};function Ca(){let e=hn().sort((b,k)=>(M(b)?.row??99)-(M(k)?.row??99)),t=ke.filter(he),n=H.map((b,k)=>b.map((T,y)=>{let E=e.filter(pe=>Ae(pe,T)),te=F(E,pe=>Ae(pe,T)),W=F(E,pe=>Ae(pe,T)*Qe(pe));return{date:T,n:te,score:W,rows:E,i:k,j:y}})),a=Math.max(2,...n.flat().map(b=>b.score)),o=H.map((b,k)=>F(e,T=>pn(T,k))),c=e.map(b=>jt(b)),d=_t(F(c,b=>b.amount),F(c,b=>b.unpriced)),g=F(c,b=>b.impressions),p=F(e,N),r=e.filter(b=>b.status!=="Eligible"),l=[[j?"Dated weeks":"Active weeks",o.filter(Boolean).length+" <small>of "+H.length+"</small>"],["Spots",Y(F(o,b=>b)+p)],["Est. impressions",Y(g)+(e.some(b=>!b.audience)?"<small> known only</small>":"")],["Broadcast cost",d]];i("#metrics").innerHTML=l.map(([b,k])=>'<div class="metric"><span>'+b+"</span><b>"+k+"</b></div>").join(""),i("#campaign").innerHTML='<div class="bar calendarHead"><div class="switch"><button data-mode="program" aria-pressed="'+!Dt+'">By program</button><button data-mode="day" aria-pressed="'+Dt+'">By day</button></div><button id="manage" class="link">Scheduled lines ('+e.length+")</button></div>"+(Dt?'<div class="weekMatrix '+(_?"withK":"")+'"><b>Week of</b>'+Q.map(b=>"<b>"+b+"</b>").join("")+'<b title="Weekly spots without assigned weekdays">Not scheduled</b><b>Spots</b>'+(_?'<b title="Order spots per week">Order</b>':"")+n.map((b,k)=>{let T=F(t,y=>st(y,k));return'<button class="weekKey '+(Qt.includes(k)?"base":"")+'" data-week="'+k+'" title="Open '+it(k)+'"><strong>W'+(k+1)+"</strong> "+ye(b[0].date)+"</button>"+b.map(y=>{if(!y.date)return'<span aria-hidden="true"></span>';let E=Q[y.j]+" "+ye(y.date)+" \xB7 "+y.n+" spots"+y.rows.map(te=>" \xB7 "+X(te)+" \xD7 "+Ae(te,y.date)).join("");return'<button class="slot '+(y.n?"booked":"")+'" data-viewday="'+y.j+'" data-week="'+k+'" style="'+xn(y.score*2/a)+'" title="'+x(E)+'" aria-label="'+x(E)+'"><small>'+Number(y.date.slice(8))+"</small><b>"+(y.n||"")+"</b></button>"}).join("")+'<button class="openSpots" data-openweek="'+k+'">'+(F(e,y=>Gt(y,k))||"\xB7")+'</button><button class="weekTotal" data-week="'+k+'">'+o[k]+"</button>"+(_?'<b class="compareK">'+(T||"\xB7")+"</b>":"")}).join("")+"</div>":Ti(e));let f=i(".programMatrix");if(f){let b=e.length?[j?"65px":"83px","repeat("+e.length+", minmax(124px,1fr))",j?"34px":"46px"]:["minmax(88px,1fr)","minmax(50px,1fr)"];_&&b.push(e.length?"42px":"minmax(50px,1fr)"),f.style.gridTemplateColumns=b.join(" ")}i("#manage").onclick=()=>Fn(e),i("#readout").innerHTML=p?"<strong>"+p+" spots need weeks</strong> \xB7 Included in totals. "+(Dt?"Choose Scheduled lines to assign weeks.":"Click a Week TBD count to assign dates."):e.length?(Dt?"<strong>Daily spots</strong> \xB7 Not scheduled spots count toward the week without a day assigned. Select a date to edit it.":"<strong>Spots per week</strong> \xB7 Click a count to edit or a week to see the hourly map. Empty weeks have no broadcast.")+(r.length?" "+r.length+" need review.":""):"<strong>No "+(ce==="Both"?"broadcast":x(ce))+" spots scheduled.</strong> Choose Schedule spots on an offer.",i("#source").innerHTML=j?"<span>Pink marks dated order weeks. Not scheduled spots still count toward their week.</span><span>Local draft \xB7 "+ce+"</span>":"<span>Pink marks the original broadcast weeks."+(_?" Order shows the original weekly totals.":"")+"</span><span>Local draft \xB7 "+ce+"</span>"}i("#campaign").onclick=e=>{if(e.target.dataset.openweek!=null){Fn(hn().filter(c=>Gt(c,+e.target.dataset.openweek)));return}let t=e.target.closest("[data-mode]");if(t){Dt=t.dataset.mode==="day",Ca();return}let n=e.target.closest("[data-line]");if(n){vt(C[+n.dataset.line],{period:n.dataset.period==null?null:+n.dataset.period});return}let a=e.target.closest("[data-week]");if(!a)return;let o=Number(a.dataset.week);a.dataset.viewday==null?$t("campaign",o):zi(o,+a.dataset.viewday)};function Fn(e){et("Scheduled lines \xB7 "+ce,e.length?"<p>Choose a program to edit its dates. Research filters do not remove scheduled spots.</p><table><tr><th>Program</th><th>Weekly spots</th><th>Spots</th><th>Cost</th></tr>"+e.map(t=>{let{amount:n,unpriced:a}=jt(t);return'<tr><td><button class="link" data-edit="'+I(t)+'">'+x(X(t))+"</button><small>"+V(t)+" \xB7 "+x(t.status)+"</small></td><td>"+(N(t)?N(t)+" need weeks \xB7 ":"")+H.map((o,c)=>pn(t,c)).join(" / ")+"</td><td>"+un(t)+"</td><td>"+_t(n,a)+"</td></tr>"}).join("")+"</table>":"<p>Choose Schedule spots on an offer or click a calendar date.</p>",[["Close",Ce]]);for(let t of P("[data-edit]"))t.onclick=()=>vt(C[+t.dataset.edit])}function zi(e,t){let n=H[e][t],a=ke.filter(o=>Bt(o).includes(t)&&o.status!=="Excluded"&&(Ae(o,n)||Yt.includes(o))).sort((o,c)=>Ae(c,n)-Ae(o,n)||o.start-c.start||c.audience-o.audience);et(Q[t]+" "+ye(n)+" \xB7 Week "+(e+1),"<p>Scheduled lines first, then checked offers that air on this weekday. Choose one to review the date and quantity.</p>"+(a.length?"<table><tr><th>Program</th><th>Time</th><th>Rate</th><th>Spots</th><th></th></tr>"+a.map(o=>"<tr><td>"+x(X(o))+"<small>"+x(o.status)+"</small></td><td>"+V(o)+"</td><td>"+m(o.rate)+"</td><td>"+Ae(o,n)+'</td><td><button class="link" data-daily="'+I(o)+'">'+(Ae(o,n)?"Edit":"+ Add")+"</button></td></tr>").join("")+"</table>":"<p>No checked, schedulable programs. Check your filters or select a different day.</p>"),[["Back",Ce],["See week",()=>{Ce(),$t("campaign",e)},!0]]);for(let o of P("[data-daily]"))o.onclick=()=>vt(C[+o.dataset.daily],{preferred:n})}function vt(e,{preferred:t,period:n=null,session:a=new Map}={}){if(e.fixed){et("Saved placement","<p>Use Edit order above the heat map to change this placement.</p>",[["Close",Ce]]);return}if(e.fixed||e.status==="Excluded")return Pe(e);let o=M(e),c=!o&&!!(e.quoteStart&&e.quoteEnd&&e.rate!=null),d=o?.original.start||(c?e.quoteStart:u.campaign.start),g=o?.original.end||(c?e.quoteEnd:u.campaign.end),p=a.get(e)??{...wt(e)};a.set(e,p);let r=()=>[...a].flatMap(([w,L])=>{let U=Object.fromEntries(Object.entries(L).filter(([,we])=>we>0)),re=wt(w),le=Object.keys(U);return le.length!==Object.keys(re).length||le.some(we=>U[we]!==re[we])||w===e&&le.length&&!be(w)?[{offer:w,dates:U}]:[]});if(t&&t>=d&&t<=g&&Bt(e).includes(H.find(w=>w.includes(t))?.indexOf(t))&&!p[t]){p[t]=1;let w=ot(H.findIndex(L=>L.includes(t)));p[w]?p[w]--:p.unplaced&&p.unplaced--}let l=Bt(e),f=l.length>0,b=w=>w.filter((L,U)=>L&&L>=d&&L<=g&&l.includes(U)),k=H.map((w,L)=>'<option value="'+L+'">'+it(L)+"</option>").join(""),T=o?[e]:C.filter(w=>w===e||w.station===e.station&&w.medium===e.medium&&(e.medium==="Radio"||w.program===e.program)&&!M(w)&&!w.fixed&&w.status!=="Excluded"&&w.days.length),y=T.map(w=>'<option value="'+I(w)+'" '+(w===e?"selected":"")+">"+x(V(w)+" \xB7 "+m(w.rate,!0)+" \xB7 "+(w.flight||"Dates unconfirmed"))+"</option>").join(""),E=H.map((w,L)=>'<strong class="'+(L===n?"target ":"")+((j?st(e,L)>0:Qt.includes(L))?"base":"")+'">'+it(L)+"</strong>"+w.map((U,re)=>{if(!b(w).includes(U))return'<span class="na">\xB7</span>';let le=Q[re]+" "+ye(U)+" spots",De=fa(e,U,re,ya,!!o),we=De?m(De.rate,!0):"Rate TBD";return'<label class="scheduledDate"><input type="number" min="0" step="1" placeholder="0" data-date="'+U+'" title="'+le+" \xB7 "+we+' per spot" aria-label="'+le+'" class="'+(U===t?"target":"")+'">'+(De?.rate===e.rate?"":'<small class="dateRate">'+we+"</small>")+"</label>"}).join("")+(f&&b(w).length?'<input type="number" min="0" step="1" placeholder="0" data-date="'+ot(L)+'" aria-label="Not scheduled spots for week '+(L+1)+'">':'<span class="na">\xB7</span>')+'<b id="sum'+L+'"></b>'+(o?'<small class="compareK">'+(st(e,L)||"\xB7")+"</small>":"")).join("");et("Schedule \xB7 "+X(e),"<p>"+x(V(e))+(Ve(e)?" \xB7 <b>1 each weekday \xB7 5 per week</b>":"")+" \xB7 "+m(e.rate,!0)+" per spot \xB7 Submitted flight "+x(e.flight||"Dates unconfirmed")+"</p>"+(T.length>1?'<label class="scheduleQuote">Station quote <select id="scheduleQuote">'+y+"</select></label>":"")+(h.proposal?'<p class="note">Proposed placement</p>':e.status==="Eligible"?"":'<p class="note">Research draft only \xB7 '+x(e.status)+" \xB7 "+x(e.why.join(". "))+"</p>")+(o?.pending?'<div class="pendingEdit"><label>Week TBD <input type="number" min="0" step="1" data-date="unplaced" placeholder="0"></label><span>Order \xB7 '+o.timing+"<br>Adding spots to weeks draws from this count first.</span></div>":"")+'<div class="applyLine"><label>Spots / week<input type="number" min="0" step="1" id="pace" value="'+(o?.weekly.find(Boolean)||1)+'"></label><label>From<select id="fromW">'+k+'</select></label><label>Through<select id="toW">'+k+'</select></label><label>Repeat<select id="skip"><option value="1">Weekly</option><option value="2">Every other week</option></select></label><button class="secondary" id="fill">Fill weeks</button></div><div class="bar"><small>Not scheduled spots count toward the weekly total. Enter a number under a day to assign them.</small><div class="inline">'+(o?'<button class="link" id="matchK">Use order counts</button>':"")+'<button class="link" id="zero">Clear dates</button></div></div><div class="editMatrix '+(o?"withK":"")+'"><b>Week</b>'+Q.map(w=>"<b>"+w+"</b>").join("")+'<b title="Spots without a specified weekday">Not scheduled</b><b>Total</b>'+(o?'<b title="Order spots per week">Order</b>':"")+E+'</div><div id="estimate"></div><p id="timing"></p><p id="scheduleSaveStatus" role="status"></p>'+(o||c?"<small>"+(h.proposal?"Saving updates the proposed order.":"Saving updates the market order.")+"</small>":"<small>The database is missing a verified rate or flight for this quote. You can preview the schedule here.</small>"),[["Cancel",Ce],[o?"Save schedule":c?"Add to order":"Preview schedule",rn,!0]]);let te=P("[data-date]"),W=i("#actions .primary"),pe=!0,je=!1;if(i("#toW").value=String(Qt.at(-1)??H.length-1),o?.pending)for(let w of[i("#fromW"),i("#toW")])w.insertBefore(new Option("Choose week",""),w.firstChild),w.value="";else o&&j&&(i("#fromW").value=String(H.findIndex((w,L)=>st(e,L))),i("#toW").value=String(H.findLastIndex((w,L)=>st(e,L))));if(t||Se!=null||n!=null){let w=t?H.findIndex(L=>L.includes(t)):n??Se;i("#fromW").value=i("#toW").value=String(w)}function Me(){let w=te.every(ge=>ge.validity.valid&&(ge.value===""||Number.isSafeInteger(ge.valueAsNumber))),L=H.map((ge,Kt)=>{let pi=F(ge,so=>p[so]||0)+(p[ot(Kt)]||0),oo=i("#sum"+Kt);return oo.textContent=pi,pi}),U=F(L,ge=>ge)+(p.unplaced||0),re=jt(e,p),le=new Map(r().map(({offer:ge,dates:Kt})=>[ge,Kt])),De=C.filter(ge=>Hn(ge)&&(be(ge)||le.has(ge))).map(ge=>jt(ge,le.get(ge)??wt(ge))),we=_t(re.amount,re.unpriced),ln=_t(F(De,ge=>ge.amount),F(De,ge=>ge.unpriced));pe=w&&Number.isSafeInteger(U)&&Number.isSafeInteger(re.amount),W.disabled=je||!pe||c&&(!U||re.unpriced>0)||!o&&!be(e)&&!le.size;let ci=L.filter(Boolean).length;i("#estimate").innerHTML="<b>"+Y(U)+" "+(U===1?"spot":"spots")+" \xB7 "+ci+" "+(ci===1?"week":"weeks")+(p.unplaced?" assigned \xB7 "+p.unplaced+" TBD":"")+"</b><span>"+Y(re.impressions)+" est. impressions</span><b>"+we+" line</b><span>"+ln+" "+(ce==="Both"?"broadcast":ce)+" draft</span>";let Pt=[];(!w||!Number.isSafeInteger(U)||!Number.isSafeInteger(re.amount))&&Pt.push("Enter whole, nonnegative spot counts within range."),!j&&L.some((ge,Kt)=>ge>0&&!Qt.includes(Kt))&&Pt.push("Extends beyond the original broadcast weeks."),p.unplaced&&Pt.push(p.unplaced+" spots still need a week."),o?.pending&&U!==o.spots&&Pt.push("Draft quantity changed from "+o.spots+" to "+U+" spots."),re.unpriced&&Pt.push(Y(re.unpriced)+(re.unpriced===1?" spot needs":" spots need")+" a confirmed rate."),e.audience||Pt.push("No usable audience estimate."),i("#timing").textContent=Pt.join(" ")||"Confirm inventory and rate validity before buying."}let dt=i("#scheduleQuote");dt&&(dt.onchange=()=>{if(!pe){dt.value=String(I(e));return}let w=C[Number(dt.value)];Ce(),vt(w,{session:a})});function ct(){for(let w of te)w.value=p[w.dataset.date]||"";Me()}function pt(w,L){let U=b(H[w]);U.forEach(re=>p[re]=0),p[ot(w)]=0,U.length===1?p[U[0]]=L:U.length>1&&(p[ot(w)]=L)}i("#fill").onclick=()=>{let w=+i("#fromW").value,L=+i("#toW").value,U=i("#pace");if(!i("#fromW").value||!i("#toW").value||w>L||!U.value||!U.validity.valid||!Number.isSafeInteger(U.valueAsNumber)){i("#timing").textContent="Check your week range and spots per week.";return}let re=F(Object.values(p),le=>le);for(let le=w;le<=L;le++)pt(le,(le-w)%Number(i("#skip").value)===0?U.valueAsNumber:0);p.unplaced&&(p.unplaced=Math.max(0,p.unplaced-Math.max(0,F(Object.values(p),le=>le)-re))),ct()},i("#zero").onclick=()=>{let w=F(Object.values(p),L=>L);H.forEach((L,U)=>pt(U,0)),delete p.unplaced,o?.pending&&(p.unplaced=w),ct()},o&&(i("#matchK").onclick=()=>{H.forEach((w,L)=>pt(L,0)),delete p.unplaced,Object.assign(p,ka()[e.id]),ct()});for(let w of te)w.oninput=()=>{let L=w.dataset.date,U=w.valueAsNumber||0,re=U-(p[L]||0),le=ot(H.findIndex(we=>we.includes(L))),De=Math.max(0,Math.min(p[le]||0,re));p[le]&&re>0&&(p[le]=Math.max(0,p[le]-re),te.find(we=>we.dataset.date===le).value=p[le]||""),L!=="unplaced"&&re>De&&p.unplaced&&(p.unplaced=Math.max(0,p.unplaced-re+De),te.find(we=>we.dataset.date==="unplaced").value=p.unplaced||""),p[L]=U,Me()};async function rn(){if(o||c){if(je||W.disabled)return;je=!0,ft(!0),h.onEditing(!0);let w=i("#scheduleSaveStatus");w.textContent="Saving schedule\u2026";let L={},U={};for(let[we,ln]of Object.entries(p))ln<=0||we==="unplaced"||(we.startsWith("week:")?U[H[Number(we.slice(5))][0]]=ln:L[we]=ln);let re={dated:L,weekly:U,pending:p.unplaced||void 0},le=o?{kind:"schedule",lineId:o.original.id,spots:re}:{kind:"add",media:e.medium,rowId:e.record.slice(e.medium.length+1),start:e.quoteStart,end:e.quoteEnd,rate:e.rate,spots:re},De=await h.saveBroadcast(le);if(h.onEditing(!1),ft(!1),je=!1,De){w.textContent=De,Me();return}Ce();return}Ce(),Re(()=>{for(let{offer:w,dates:L}of r())Object.keys(L).length?(ne.dates[w.id]=L,Je([w],!0)):delete ne.dates[w.id]},"Schedule updated")}ct(),t&&te.find(w=>w.dataset.date===t)?.focus()}let Ma=ka(),Ta=["TV","Radio","Both"],Li=()=>({on:C.filter(M).map(I),digitalOn:u.digital.map(e=>e.id),dates:structuredClone(Ma),ratings:{},negotiations:h.proposal?Object.fromEntries(C.flatMap(e=>{let t=M(e)?.original.id,n=t&&Object.hasOwn(h.negotiations??{},t)?h.negotiations[t]:null;return n?[[e.id,{proposed:n.target,active:n.active}]]:[]})):{},filters:{TV:{},Radio:{},Both:{}}});function Oi(e){if(!Array.isArray(e))return e??{};let[t,n]=e;return{...t?{audience:{min:t}}:{},...n?{cpm:{max:n}}:{}}}let gn=e=>Number.isSafeInteger(e)&&e>0?e:null;function Ai(e){return Object.fromEntries(Object.entries(e??{}).map(([t,n])=>[t,{proposed:n?.pending===!1?null:gn(n?.proposed)}]))}let ne=Li(),ce="Both",de="Audience",rt="audience",mn=-1,Ee=null,Le=[],Ie=[],ke=[],Yt=[],wo={},fn=!1,qn=xa(u.marketId,u.source,u.krista.revision)+(h.researchOnly?"-proposal-research":h.orderOnly?"-proposal-current":"");try{let e=h.savedOnly||h.orderOnly?null:JSON.parse(localStorage.getItem(qn));e?.state?.dates&&Array.isArray(e.state.on)&&e.state.on.every(t=>B.includes(C[t]))&&Object.values(e.state.ratings).every(t=>[1,2,3].includes(t))&&(ne={...e.state,digitalOn:Array.isArray(e.state.digitalOn)?u.digital.filter(t=>e.state.digitalOn.includes(t.id)).map(t=>t.id):ne.digitalOn,negotiations:Ai(e.state.negotiations),filters:Object.fromEntries(Ta.map(t=>[t,Oi(e.state.filters?.[t])]))},ce=Ta.includes(e.med)?e.med:"TV"),fn=!0}catch{}if(h.regional&&!h.savedOnly){let e=dn(u.orderId);for(let t of C){if(M(t))continue;let n=En(e,t);n&&(ne.negotiations[t.id]={proposed:gn(n.proposed)})}}let Xt=e=>ne.negotiations[e.id],Et=e=>!h.researchOnly&&!e.fixed&&e.status!=="Excluded",za=e=>e.quote??e.rate,Zt=e=>Et(e)?Xt(e)?Xt(e).proposed:e.negotiation?.target??gn(e.negotiationTarget):null,Xe=e=>Xt(e)?.active||Zt(e)!=null?"Negotiate":e.status;function Jt(){try{localStorage.setItem(qn,JSON.stringify({state:ne,med:ce})),fn=!0}catch{fn=!1}}function Re(e,t){e(),si(),h.proposal||Jt(),Oe(),t&&(i("#live").textContent=t)}let Hn=e=>ce==="Both"||e.medium===ce,ut=e=>ne.ratings[I(e)]||2,La=e=>[0,.6,1,1.4][ut(e)],Qe=(e,t=de)=>{let n=e.components.audience/50,a=e.components.efficiency/50;return t==="Rate"?e.components.price/50:t==="Audience"?n:t==="CPM"?a:t==="Quality"?La(e):La(e)*(n+a)/2},yt=e=>{let t=i("#screen").value;if(t&&(t==="Scheduled"?!un(e):Xe(e)!==t))return!1;let n=ne.filters[ce];return bn(e.audience,n.audience)&&bn(e.rate,n.rate,100)&&bn(e.cpm==null?null:Math.round(e.cpm),n.cpm,100)&&bn(ut(e),n.stars)};function bn(e,t,n=1){return!t?.min&&!t?.max?!0:e!=null&&(!t.min||e>=Math.round(Number(t.min)*n))&&(!t.max||e<=Math.round(Number(t.max)*n))}let be=e=>ne.on.includes(I(e)),F=(e,t)=>e.reduce((n,a)=>n+t(a),0),Oa=e=>Math.max(0,...e.map(t=>Qe(t,"Blend"))),Wn=[[0,[246,238,251]],[.42,[211,182,239]],[.67,[146,85,187]],[.87,[177,19,135]],[1,[229,26,102]],[1.27,[255,126,65]],[1.7,[255,205,64]],[4,[255,250,156]]];function xn(e){let t=Math.min(4,Math.max(0,e)),n=Math.max(1,Wn.findIndex(r=>r[0]>=t)),[a,o]=Wn[n-1],[c,d]=Wn[n],g=o.map((r,l)=>Math.round(r+(d[l]-r)*(t-a)/(c-a))),p=g.map(r=>r/255).reduce((r,l,f)=>r+[.2126,.7152,.0722][f]*(l<.04045?l/12.92:((l+.055)/1.055)**2.4),0);return"--heat:rgb("+g.join(",")+");--fg:"+(p>.182?"#100817":"white")}function wn(e,t,n){let a=Se*7+t-+(n>=0&&e.start>n);return a>=0?Ae(e,cn(a)):0}function Aa(e){let t=e.filter(r=>!r.rotation),n=e.filter(r=>r.rotation),a=t.filter(r=>r.end>1440),o=a.length?0:Math.min(...t.map(r=>r.start)),c=a.length?1440:Math.max(...t.map(r=>r.end)),d=new Set(t.flatMap(r=>r.end>1440?[0,r.end-1440,r.start,1440]:[r.start,r.end]));for(let r=60*Math.ceil(o/60);r<c;r+=60)d.add(r);let g=[...d].sort((r,l)=>r-l),p=[];for(let r=0;r<g.length-1;r++){let l=g[r],f=g[r+1],b=t.filter(T=>T.start<=l&&T.end>=f||T.end>=1440+f);if(!b.length&&p.at(-1)?.empty){p.at(-1).end=f;continue}let k=Q.map((T,y)=>{let E=b.filter(W=>W.days.includes(W.start>l?(y+6)%7:y)),te=E.filter(W=>$()?wn(W,y,l)>0:Vn().includes(W));return{key:y+"-"+l,day:y,start:l,end:f,opts:E,on:te,score:F(te,W=>Qe(W)*($()?wn(W,y,l):1)),duration:f-l,name:T+" "+J(l,f)}});p.push({start:l,end:f,cells:k,empty:!b.length})}return n.length&&p.push({rotation:!0,start:-1,cells:Q.map((r,l)=>{let f=n.filter(k=>k.days.includes(l)),b=f.filter(k=>$()?Ae(k,H[Se][l])>0:Vn().includes(k));return{key:l+"-ros",day:l,start:-1,opts:f,on:b,score:F(b,k=>Qe(k)),duration:0,name:r+" \xB7 Run of schedule, time unspecified"}})}),p}function Ri(e){let t=e.filter(p=>p.opts.length),n=F(t,p=>p.duration),a=F(t,p=>p.on.length?p.duration:0),o=F(t,p=>p.on.length>1?p.duration:0),c=F(t,p=>p.duration*Oa(p.on)),d=F(t,p=>p.duration*Oa(p.opts)),g=F(t,p=>p.duration*+(F(p.on,r=>Qe(r,"Blend"))>=1));return{minutes:n,covered:a,overlap:o,hot:g,retained:S(c,d)}}let Ge=!1,Vn=()=>Ge?Yt:ke,It=e=>de==="Audience"?e.audience:de==="Rate"?e.rate:de==="CPM"?e.cpm:de==="Quality"?ut(e):Qe(e),kt=()=>de==="Rate"||de==="CPM";function Kn(e){return e.slice().sort((n,a)=>+(It(n)==null)-+(It(a)==null)||(kt()?1:-1)*(It(n)-It(a))||a.audience-n.audience)}function Ni(e){let t=new Map;for(let n of e){let a=n.medium+"|"+n.station,o=t.get(a);(!o||n.audience>0&&(!o.audience||n.end-n.start<o.end-o.start||n.end-n.start===o.end-o.start&&n.audience>o.audience))&&t.set(a,n)}return Array.from(t.values())}let Pi=e=>e>=1e3?+(e/1e3).toFixed(1)+"k":Y(e);function vn(e){return e.length?de==="Audience"?e.some(t=>t.audience>0)?F(Ni(e),t=>t.audience):null:kt()?Kn(e).map(It).find(t=>t>0)??null:F(e,It):null}function Un(e){let t=vn(e);return t==null?0:kt()?1/t:t}function lt(e,t=!1){return e==null?"\u2013":de==="Audience"?t?Pi(e):Y(e):kt()?m(e):Number(e.toFixed(1))+(de==="Quality"?" \u2605":" pts")}let ht={Audience:"Audience",CPM:"Lowest CPM",Rate:"Lowest rate",Quality:"Quality",Blend:"Blend"},Qn={Audience:j?"One estimate per station. Uses the narrowest measured window and the higher audience for tied windows. Audiences can overlap.":"Estimated audience per spot, counted once per station. People may overlap.",CPM:"Lowest known CPM per window. Warmer colors mean lower cost.",Rate:"Lowest available spot price per window, using negotiated rates when available.",Quality:"Total quality stars across programs in each window.",Blend:"Audience and CPM efficiency weighted by your stars. Overlapping programs add heat."},Gn=e=>e.opts.filter(t=>he(t)&&(!$()||st(t,Se)>0&&(t.days.length===1||Ve(t)))),en=!0,Ft=new Map,Ze={total:0,covered:0};function Bi(e,t,n){Ft=new Map,Ze={total:0,covered:0};for(let a of e){a.checks=Ge?a.on:a.opts.filter(be),a.top=a.duration>0&&a.marketScore>0&&a.marketScore>=n*.8,a.top&&(Ze.total+=a.duration,a.checks.length&&(Ze.covered+=a.duration)),a.tint=t(a.marketScore);for(let o of a.opts){Ft.has(o)||Ft.set(o,new Map);let c=Ft.get(o);c.has(a.day)||c.set(a.day,[]);let d=c.get(a.day),g=d.at(-1);g&&g.end===a.start&&g.tint===a.tint&&g.value===a.marketValue?(g.end=a.end,g.duration+=a.duration):d.push({start:a.start,end:a.end,duration:a.duration||1,tint:a.tint,value:a.marketValue})}}}function ji(e){if($()||!Ft.has(e))return"";let t=new Map;for(let[o,c]of Ft.get(e)){let d=c.map(g=>[g.tint,g.duration,g.value].join("|")).join("/");t.has(d)||t.set(d,{parts:c,days:[]}),t.get(d).days.push(Q[o])}let n=Array.from(t.values()),a=n.map(o=>o.days.join(", ")+" \xB7 "+o.parts.map(c=>(e.rotation?"ROS":J(c.start,c.end))+" "+lt(c.value)).join(" / ")).join(`
`);return'<span class="timeBands" title="'+x(ht[de]+" for all offers \xB7 "+a)+'" aria-hidden="true">'+n.map(o=>'<span class="heatTrack">'+o.parts.map(c=>'<span class="heatPart" style="'+c.tint+";flex:"+c.duration+'"></span>').join("")+"</span>").join("")+"</span>"}function Ra(){let e=i("#heatSwitch");e.setAttribute("aria-pressed",String(en)),e.setAttribute("title",en?"Fade heat colors to see checked windows":"Restore full heat colors"),i("#week").classList.toggle("faded",!$()&&!en),i("#week").classList.toggle("availability",!$())}i("#heatSwitch").onclick=()=>{en=!en,Ra()};function Di(e){return $()||!e.checks.length?"":'<span class="checkedCount" aria-hidden="true">'+ae(e.checks)+"</span>"}function Na(){return se(Ze.covered)+" of "+se(Ze.total)+" with a checked show. Top times score at least 80% of the market peak on this layer. This measures program windows, not booked spots."}function Ei(e){let t=Vn(),a=e.filter(c=>c.duration&&c.on.length&&c.value!=null).reduce((c,d)=>!c||d.score>c.score?d:c,null),o=[[Ge?"Checked on map":"All offers",t.length,"TV and radio windows in this view"],[de==="Audience"?"Peak audience":kt()?ht[de]:"Peak "+de.toLowerCase(),a?lt(a.value):"\u2013",Qn[de]],["Top window",a?"<small>"+a.name+"</small>":"\u2013","First occurrence if several windows tie"],["Top time covered",Ze.total?S(Ze.covered,Ze.total):"\u2013",Na()]];i("#metrics").innerHTML=o.map(([c,d,g])=>'<div class="metric" title="'+x(g)+'"><span>'+c+"</span><b>"+d+"</b></div>").join("")}function Ii(){let e=Aa(ke);if(Le=e.filter(l=>!l.empty).flatMap(l=>l.cells),!$())for(let l of Le)l.marketValue=vn(l.opts),l.marketScore=Un(l.opts),l.value=Ge?vn(l.on):l.marketValue,l.score=Ge?Un(l.on):l.marketScore;let t=Math.max(1e-9,...Le.filter(l=>l.duration).map(l=>$()?l.score:l.marketScore)),n=l=>xn(Math.min(2.5,2.5*Math.pow(l/t,.75)));$()||(Bi(Le,n,t),Ei(Le));let a=new Map,o=new Set;if($())for(let l=0;l<7;l++){let f=null;for(let b of e){let k=b.cells[l];if(!k?.on.length||b.rotation||b.empty){f=null;continue}if(f&&f.on.length===k.on.length&&f.on.every((T,y)=>k.on[y]===T)){let T=a.get(f.key);T.height++,T.end=k.end;for(let y of k.opts)f.opts.includes(y)||f.opts.push(y);o.add(k.key)}else f=k,a.set(k.key,{height:1,end:k.end})}}i("#krista").setAttribute("aria-pressed",String(_)),i("#pickedList").hidden=!_;let c=ke.filter(he).length;i("#pickedList").textContent="View "+c+(j?" rate rows":c===1?" pick":" picks");let d=_&&!$()&&Le.every(l=>{let f=Gn(l);return f.length===l.checks.length&&f.every(b=>l.checks.includes(b))}),g=["21px"],p='<div class="time" title="Central time">CT</div>'+Q.map((l,f)=>(f===5?"<div></div>":"")+'<div class="day '+(f>=5?"end ":"")+'" data-day="'+f+'">'+l+"</div>").join("");for(let l of e){if(l.empty){g.push("14px"),p+='<div></div><div class="break">'+J(l.start,l.end)+"</div>";continue}g.push("minmax(19px,1fr)"),p+='<div class="time" data-time="'+l.start+'" title="'+(l.rotation?"Run of schedule":J(l.start,l.end))+'">'+(l.rotation?"ROS":D(l.start))+"</div>";for(let f of l.cells){if(f.day===5&&(p+="<div></div>"),!f.opts.length){p+='<div class="void" aria-hidden="true"></div>';continue}if(o.has(f.key))continue;let b=a.get(f.key);b&&(f.name=Q[f.day]+" "+J(f.start,b.end));let k=Gn(f),T=$()?F(f.on,pe=>wn(pe,f.day,f.start)):0,y=$()?T?T+(T===1?" spot":" spots"):"":lt(f.value,!0),E=[f.name,$()?y||"No assigned spots":ht[de]+" "+lt(f.value),f.on.length+" of "+f.opts.length+" offers",...$()?[]:[f.checks.length+" checked",f.top?"top time":""].filter(Boolean),...k.length?[q(k)+" on order",...k.map(K)]:[]].join(", "),te=b?"grid-row:span "+b.height+";":"",W=$()?"":(f.checks.length?" hasChecks":" noChecks")+(f.top?" topTime":"");p+='<button class="cell '+(f.on.length?"":"empty")+(k.length?" picked":"")+W+'" data-order-count="'+q(k)+'" data-cell="'+f.key+'" aria-pressed="'+(Ee===f.key)+'" aria-label="'+x(E)+'" style="'+te+($()?n(f.score):f.tint)+'">'+($()?y:'<span class="mapValue">'+y+"</span>"+(d?"":Di(f)))+"</button>"}}i("#grid").style.gridTemplateRows=g.join(" "),i("#grid").innerHTML=p;let r=Le.find(l=>l.key===Ee);if($()){let l=F(hn(),f=>Gt(f,Se));i("#readout").innerHTML="<b>"+it(Se)+"</b> \xB7 "+(Le.some(f=>f.on.length)?"One block spans the full program window.":"No spots assigned to a day this week.")+(l?' <button class="link" id="seeOpen">'+l+" spots have no assigned weekday</button>":""),l&&(i("#seeOpen").onclick=()=>Fn(hn().filter(f=>Gt(f,Se)))),i("#source").innerHTML="<span>Only spots assigned to a day are shown here.</span><span>Central time</span>"}else{i("#readout").innerHTML=r?"<strong>"+r.name+" \xB7 "+lt(r.value)+"</strong> \xB7 "+r.on.length+" offers \xB7 "+r.checks.length+" checked. Compare programs on the left.":"<strong>"+ht[de]+"</strong> \xB7 "+Qn[de]+(Ge?" Values show checked offers. Colors show all offers.":" Select a time to compare shows.");let l=_?d?"Black = order and picks":"Black = order \xB7 White = your picks":"White = your picks";i("#source").innerHTML="<span>"+l+'</span><span title="'+x(Na())+'">Top time \u2265 80% of peak \xB7 '+se(Ze.covered)+" of "+se(Ze.total)+'</span><span class="openKey">Top time gap</span>'}}let Pa;function tn(e,t=!1){clearTimeout(Pa);let n=e==null?null:C[e],a=i("#grid"),o=new Set,c=new Set,d=new Set,g=[];if(n&&!a.hidden)for(let p of Le)p.opts.includes(n)&&(o.add(p.key),c.add(p.day),d.add(p.start));for(let p of P("#grid .cell")){let r=o.has(p.dataset.cell);p.classList.toggle("marked",r),r&&g.push(p)}for(let p of P("#grid [data-time]"))p.classList.toggle("rowMatch",d.has(+p.dataset.time));for(let p of P("#grid [data-day]"))p.classList.toggle("rowMatch",c.has(+p.dataset.day));a.classList.toggle("tracking",g.length>0);for(let p of P("#campaign [data-line]"))p.classList.toggle("rowMatch",n!=null&&+p.dataset.line===e);!t||!g.length||(Pa=setTimeout(()=>{if(!g[0].isConnected||!g[0].classList.contains("marked"))return;let p=a.getBoundingClientRect(),r=p.top+25,l=p.bottom-4,f=g[0].getBoundingClientRect().top,b=g.at(-1).getBoundingClientRect().bottom;f<r||b-f>l-r?a.scrollTop+=f-r:b>l&&(a.scrollTop+=b-l)},140))}function Ba(e){let t=e.target.closest(".row[data-id]");t&&t.contains(e.relatedTarget)||tn(t?+t.dataset.id:null,!0)}function Fi(e){let t=e.opts.filter(yt);return t.length<2?"":'<div class="whatif"><h3>What if you keep just one?</h3><p>Compare the effect on the whole week. Higher blend points favor audience, low CPM and your star rating.</p><table><thead><tr><th>Option</th><th>Blend pts</th><th>Time covered</th><th>Value kept</th><th></th></tr></thead><tbody>'+t.slice().sort((o,c)=>Qe(c,"Blend")-Qe(o,"Blend")).map(o=>{let c=new Set(Yt.filter(p=>!t.includes(p)).concat(o)),d=Ri(Le.map(p=>({...p,on:p.opts.filter(r=>c.has(r))}))),g=t.filter(be).length===1&&be(o);return"<tr><td><b>"+x(o.station)+"</b><small>"+V(o)+"</small></td><td>"+Math.round(Qe(o,"Blend")*100)+"</td><td>"+S(d.covered,d.minutes)+"</td><td>"+d.retained+'</td><td><button class="secondary" data-keep="'+I(o)+'" '+(g?"disabled":"")+' aria-label="Keep only '+x(X(o))+' for this window">'+(g?"Kept":"Keep only")+"</button></td></tr>"}).join("")+"</tbody></table><p>Keep only removes the other options above across their full airtimes.</p></div>"}let qi=Dn({list:i("#list"),editor:h,year:u.year,offers:C,esc:x,usd:m,identity:X,pick:M,proposedRate:Zt,localTarget:e=>Xt(e)?.proposed});function ja(){let e=Le.find(r=>r.key===Ee),t=e?e.opts:ke,n=ne.filters[ce].program,a=n?.query?.toLowerCase()||"",o=Hi(n),c=r=>(!a||[r.station,r.program,r.slot,r.genre,v(r),V(r)].join(" ").toLowerCase().includes(a))&&(!o||!r.rotation&&r.days.length&&[-1440,0,1440].some(l=>r.start<o[1]+l&&r.end>o[0]+l)),d=r=>rt==="program"?X(r):rt==="stars"?ut(r):r[rt];Ie=t.filter(r=>c(r)&&(yt(r)||$()&&e&&e.on.includes(r))).sort((r,l)=>(rt==="cpm"?+(r.cpm==null)-+(l.cpm==null):0)||mn*(rt==="program"?d(r).localeCompare(d(l)):d(r)-d(l))||r.cpm-l.cpm||r.id.localeCompare(l.id)),i("#focusBar").hidden=!e,e&&(i("#focusName").innerHTML="<b>"+e.name+"</b> \xB7 "+e.opts.length+" offers \xB7 "+e.opts.filter(be).length+" checked");let g=Ie.filter(be).length;i("#visible").innerHTML="<strong>"+g+" of "+Ie.length+"</strong> selected"+(Ie.length<t.length?" \xB7 "+(t.length-Ie.length)+" filtered":""),i("#all").disabled=g===Ie.length,i("#none").disabled=g===0,i("#top").hidden=!!e||!!n||ce==="Radio";for(let r of P("#sort [data-sort]")){let l=rt===r.dataset.sort;r.classList.toggle("active",l),r.classList.toggle("ascending",mn>0),r.setAttribute("aria-pressed",String(l)),r.title="Sort by "+r.textContent}for(let r of P("#sort [data-filter]")){let l=r.dataset.filter,f=!!ne.filters[ce][l];r.classList.toggle("filtered",f),r.setAttribute("aria-label","Filter "+$n[l].label+(f?" (active)":""))}i("#pickerName").textContent=ce==="TV"?"TV programs":ce==="Radio"?"Radio windows":"Broadcast options",i("#pending").textContent=Mn==null?"All data":"All data \xB7 "+Y(Mn),!e&&!n&&!i("#screen").value&&rt==="audience"&&!_n&&Ie.sort((r,l)=>(M(r)?.row??99)-(M(l)?.row??99));let p=Ie.map(r=>{let l=I(r),f=x(X(r)),b=V(r),k=be(r),T=Xe(r),y=T==="Negotiate",E=Zt(r),te=Et(r)?'<button type="button" class="editRate" data-edit-rate="'+l+'" aria-label="Edit rate for '+f+" "+x(b)+'">'+m(r.rate)+"</button>":m(r.rate),W=E!=null?"Target "+m(E,!0):r.approvedRate!=null||r.negotiated!=null?"Quoted "+m(za(r),!0):"",pe=un(r),je=h.researchOnly||r.fixed||r.status==="Excluded"?"":'<button type="button" class="link plan" data-plan="'+l+'"'+(pe?' aria-description="'+Y(pe)+" scheduled "+(pe===1?"spot":"spots")+'"':"")+">Schedule spots</button>",Me=!!M(r),dt=Me&&Et(r)&&!h.proposal,ct=Me&&r.days.length?X(r).replace(/ · (?:M-F|SA|SU|SAT|SUN|M-SU) \d[^·]*$/i,""):X(r),pt=Me?"":me(r),rn=di(ao(r),X(r))+je;return'<div class="lrow row compactOffer '+(k?"":"off")+(y?" negotiating":"")+'" data-id="'+l+'"><input type="checkbox" aria-label="'+f+" "+x(b)+'" '+(k?"checked":"")+'><button class="program" title="'+f+" \xB7 "+x(b)+' \xB7 View source and pricing"><b>'+x(ct)+'</b><span class="whenHeat"><small>'+x(b)+(Ve(r)?" \xB7 1/day":"")+"</small>"+ji(r)+'</span></button><span class="num"><b>'+Y(r.audience)+'</b></span><span class="num rate">'+te+(!dt&&W?"<small>"+W+"</small>":"")+'</span><span class="num">'+(r.cpm==null?"\u2014":m(r.cpm,!0))+'</span><div class="stars" role="group" aria-label="Buyer quality">'+[1,2,3].map(w=>'<button class="star '+(w<=ut(r)?"on":"")+'" data-stars="'+w+'" title="'+["","Lower priority","Standard","High priority"][w]+'" aria-pressed="'+(w===ut(r))+'" aria-label="'+f+" "+b+", "+w+" star"+(w>1?"s":"")+'">'+In+"</button>").join("")+"</div>"+jn(r,u.year,m)+'<div class="offerTools">'+(Me?"":'<span class="status '+T+'">'+x(T)+"</span>")+pt+rn+(dt?qi(r):"")+"</div></div>"}).join("");i("#list").innerHTML=(p||'<div class="blank">No options match this view.<br><button class="link" id="removeFilters">Clear filters</button></div>')+(Ge&&!$()&&e&&!n?Fi(e):""),i("#foot").textContent=(fn?"Saved in this browser. ":"Local session only. ")+($()?"Checks filter availability. Use Schedule spots to change spots.":Ge?"Checks and filters control this view.":"Check programs to save your picks. The map still shows every offer.")}let yn;function Oe(){if(yn?.active())return;if(h.savedOnly||h.orderOnly){ri();return}let e=s.activeElement,t=e?.closest(".row")?.dataset.id,n=e?.dataset.cell;gt(),ke=B.filter(Hn),Yt=ke.filter(o=>yt(o)&&be(o));for(let o of P("[data-med]"))o.setAttribute("aria-pressed",String(!nt&&o.dataset.med===ce));io();for(let o of P("[data-layer]"))o.setAttribute("aria-pressed",String(o.dataset.layer===de));i("#layerScope").hidden=$(),Ra();for(let o of P("[data-scope]"))o.setAttribute("aria-pressed",String(Ge===(o.dataset.scope==="selected")));i("#allCount").textContent=ke.length,i("#choiceCount").textContent=Yt.length;let a=Ue!=="shows"&&At==="order"?"order":Ue;for(let o of P("#views [data-view]"))o.setAttribute("aria-pressed",String(o.dataset.view===a));if(i("#shows").hidden=Ue!=="shows",i(".space").hidden=Ue==="shows",Ue==="shows"){bt();return}i("#campaign").hidden=!$()||Se!=null,i("#grid").hidden=$()&&Se==null,i("#jump").hidden=!$()||Se==null,i("#weekSelect").value=String(Se),i("#panelName").textContent=$()?Se!=null?"Week "+(Se+1):"Schedule \xB7 "+va:"Weekly heat map",i("#krista").setAttribute("aria-pressed",String(_)),i("#pickedList").hidden=!_,i("#pickedList").textContent="View "+ke.filter(he).length+(j?" rate rows":" picks"),$()&&(Ca(),Le=[]),!i("#grid").hidden&&At==="heat"&&Ii(),nt||ja(),ri(),t!=null&&s.querySelector('.row[data-id="'+t+'"] '+(e.dataset.stars?'[data-stars="'+e.dataset.stars+'"]':e.matches("input")?"input":".program"))?.focus({preventScroll:!0}),t!=null&&tn(+t),n&&s.querySelector('[data-cell="'+n+'"]')?.focus({preventScroll:!0})}function Hi(e){if(!e?.min&&!e?.max)return null;let t=o=>Number(o.slice(0,2))*60+Number(o.slice(3,5)),n=e.min?t(e.min):0,a=e.max?t(e.max):1440;return[n,a<n?a+1440:a===n?a+1:a]}function nn(){Ct(),Ee=null,i("#list").scrollTop=0}function Je(e,t){let n=new Set(ne.on);for(let a of e)t?n.add(I(a)):n.delete(I(a));ne.on=[...n].sort((a,o)=>a-o)}i("#medium").onclick=e=>{let t=e.target.closest("[data-med]");t&&(nt=!1,ce=t.dataset.med,nn(),Jt(),Oe())},i("#layerScope").onclick=e=>{let t=e.target.closest("[data-scope]");t&&(Ge=t.dataset.scope==="selected",Oe())};function Da(e){de=e,Ge=!1,Oe()}i("#layers").onclick=e=>{let t=e.target.closest("[data-layer]");t&&Da(t.dataset.layer)};let _n=!1;i("#sort").onclick=e=>{let t=e.target.closest("[data-filter]");if(t){Wi(t);return}let n=e.target.closest("[data-sort]")?.dataset.sort;n&&(Ct(),_n=!0,mn=n===rt?-mn:["program","rate","cpm"].includes(n)?1:-1,rt=n,i("#list").scrollTop=0,ja())};let $n={program:{label:"Station & time",timed:!0},audience:{label:"Audience"},rate:{label:"Rate",currency:!0},cpm:{label:"CPM",currency:!0},stars:{label:"Quality",min:1,max:3}},_e=i("#columnFilter"),qt=i("#columnMin"),St=i("#columnMax"),Yn=i("#columnQuery");_e.insertAdjacentHTML("beforebegin",Object.entries($n).map(([e,{label:t}])=>'<div class="sortColumn"><button type="button" data-sort="'+e+'"><span>'+x(t)+'</span></button><button type="button" data-filter="'+e+'" aria-controls="columnFilter" aria-expanded="false" title="Filter '+x(t)+'">'+xt("filter",13)+"</button></div>").join(""));let $e=null;function Ct(e=!1){$e&&(_e.hidden=!0,$e.setAttribute("aria-expanded","false"),e&&$e.focus({preventScroll:!0}),$e=null)}function Wi(e){let t=e===$e;if(Ct(t),t)return;$e=e;let n=e.dataset.filter,{label:a,timed:o,currency:c,min:d=0,max:g}=$n[n],p=ne.filters[ce][n]??{};i("#columnFilterTitle").textContent=a,i("#columnSearchField").hidden=!o,Yn.value=p.query??"",i("#columnMinLabel").textContent=o?"From time":c?"Min ($)":"Min",i("#columnMaxLabel").textContent=o?"To time":c?"Max ($)":"Max";for(let[f,b]of[["min",qt],["max",St]])b.type=o?"time":"number",b.min=o?"":String(d),b.max=g==null?"":String(g),b.step=o?"60":c?"0.01":"1",b.value=p[f]??"",b.setCustomValidity("");_e.hidden=!1,e.setAttribute("aria-expanded","true");let r=i("#sort").getBoundingClientRect(),l=e.getBoundingClientRect();_e.style.left=Math.max(6,Math.min(l.left-r.left,r.width-_e.offsetWidth-6))+"px",_e.classList.toggle("above",r.bottom+_e.offsetHeight>innerHeight&&r.top>_e.offsetHeight),(o?Yn:qt).focus({preventScroll:!0})}function Ea(e){let t=$e.dataset.filter;Ct(!0),Object.values(e).some(Boolean)?ne.filters[ce][t]=e:delete ne.filters[ce][t],Jt(),Oe()}_e.oninput=()=>St.setCustomValidity(""),_e.onsubmit=e=>{if(e.preventDefault(),!!$e){if(qt.type==="number"&&qt.value&&St.value&&qt.valueAsNumber>St.valueAsNumber){St.setCustomValidity("Max must be at least Min."),St.reportValidity();return}Ea({min:qt.value,max:St.value,query:Yn.value.trim()})}},i("#clearColumnFilter").onclick=()=>Ea({}),document.addEventListener("click",e=>{!$e||e.composedPath().some(t=>t===_e||t===$e)||(e.preventDefault(),e.stopPropagation(),Ct(!0))},{capture:!0,signal:z}),i("#all").onclick=()=>Re(()=>Je(Ie,!0),"Visible options added"),i("#top").onclick=()=>Re(()=>{Je(Ie,!1),Je(Ie.filter(e=>e.shortlist),!0)},"Applied the app\u2019s top 15 audiences including ties within each medium"),i("#top").title="Select only programs in the top 15 audiences per medium, including ties, among the rows shown",i("#none").onclick=()=>Re(()=>Je(Ie,!1),"Visible options cleared"),i("#list").onchange=e=>{let t=e.target;if(!t.matches("input[type=checkbox]"))return;let n=C[+t.closest(".row").dataset.id];Re(()=>Je([n],t.checked),X(n)+(t.checked?" added":" removed"))},i("#list").onclick=e=>{let t=e.target.closest("[data-edit-rate]");if(t){Pe(C[Number(t.dataset.editRate)],!0);return}if(e.target.dataset.plan!=null){vt(C[+e.target.dataset.plan]);return}if(e.target.dataset.keep){let c=C[+e.target.dataset.keep],d=Le.find(g=>g.key===Ee);d?.opts.includes(c)&&yt(c)&&Re(()=>{Je(d.opts.filter(yt),!1),Je([c],!0)},"Kept "+X(c)+" for this window");return}if(e.target.id==="removeFilters"){i("#screen").value="",ne.filters[ce]={},Jt(),Oe();return}let n=e.target.closest("[data-id]");if(!n)return;let a=+n.dataset.id,o=e.target.closest("[data-stars]");if(o){Re(()=>ne.ratings[a]=+o.dataset.stars,X(C[a])+" rated "+o.dataset.stars);return}e.target.closest(".program")&&Pe(C[a])},i("#list").onmouseover=Ba,i("#list").onfocusin=Ba,i("#list").onfocusout=e=>{e.target.closest(".row")?.contains(e.relatedTarget)||tn(null)},i("#list").onmouseleave=()=>tn(null),i("#list").onscroll=()=>{let e=i("#list .row:hover");tn(e?+e.dataset.id:null)},i("#krista").onclick=()=>{let e=i("#list").scrollTop;_=!_,Oe(),i("#list").scrollTop=e,i("#live").textContent=_?Z+" order windows are outlined. Your selections are unchanged.":Z+" order overlay hidden."},i("#grid").onclick=e=>{let t=e.target.closest("[data-cell]");t&&(Ee=Ee===t.dataset.cell?null:t.dataset.cell,_n=!1,i("#list").scrollTop=0,Oe())},i("#unfocus").onclick=()=>{nn(),Oe()};let xe=i("#tip"),Ht=i("#grid"),Fe=null,Ia,Xn,Zn;function kn(){clearTimeout(Ia),Xn=void 0}function gt(){if(kn(),!!Fe){Fe.setAttribute("aria-expanded","false"),Fe=null,xe.hidden=!0;for(let e of P(".glow,.home"))e.classList.remove("glow","home")}}function Fa(){let e=Fe.getBoundingClientRect(),t=e.left<xe.offsetWidth+8;xe.classList.toggle("right",t),xe.style.left=(t?e.right:e.left-xe.offsetWidth)+"px",xe.style.top=Math.max(8,Math.min(innerHeight-xe.offsetHeight-8,e.top+e.height/2-xe.offsetHeight/2))+"px"}function Jn(e){if(kn(),e===Fe||(gt(),!e))return;let t=Le.find(d=>d.key===e.dataset.cell);if(!t)return;Fe=e,e.setAttribute("aria-expanded","true"),e.setAttribute("aria-controls","tip");for(let d of t.opts)s.querySelector('.row[data-id="'+I(d)+'"]')?.classList.add("glow");for(let d of P('[data-day="'+t.day+'"],[data-time="'+t.start+'"]'))d.classList.add("home");let n=Gn(t),a=$()?F(t.on,d=>wn(d,t.day,t.start)):0,o=$()?a+(a===1?" spot":" spots")+" in this window":ht[de]+" \xB7 "+lt(t.value),c=Kn(t.opts).sort((d,g)=>Number(n.includes(g))-Number(n.includes(d))||Number(t.on.includes(g))-Number(t.on.includes(d)));xe.innerHTML='<div class="tipBody"><div class="tipHead"><b id="tipTitle">'+t.name+"</b><small>"+o+" \xB7 "+t.on.length+" of "+t.opts.length+" offers"+($()?"":" \xB7 "+t.checks.length+" checked"+(t.top?" \xB7 Top time":""))+'</small></div><div class="tipRows">'+c.map((d,g)=>'<button type="button" class="bar" data-offer="'+I(d)+'" aria-haspopup="dialog"'+(g>=5?" hidden":"")+'><span><span class="sr">Open details for </span><span class="tipName">'+x(X(d))+"</span><small>"+(n.includes(d)?"<b>On order</b> \xB7 ":"")+x(V(d)+(oe(d)?" \xB7 "+oe(d):""))+"</small><small>"+Y(d.audience)+" per spot \xB7 "+m(d.cpm,!0)+" CPM</small>"+(n.includes(d)?'<small class="pace">'+at(d)+"</small>":"")+"</span><em>"+(t.on.includes(d)?(be(d)?"\u2713 ":"")+"\u2605".repeat(ut(d)):$()?"":yt(d)?"Off":"Filtered")+"</em></button>").join("")+"</div>"+(c.length>5?'<button type="button" class="more">View all '+c.length+" offers</button>":"")+"</div>",xe.hidden=!1,Fa()}function qa(e,t){kn(),e!==Fe&&(Xn=e,Ia=setTimeout(()=>Jn(e),t))}Ht.onmousemove=e=>{let t=e.target.closest("[data-cell]"),n=Fe&&(xe.classList.contains("right")?e.clientX>Zn:e.clientX<Zn);Zn=e.clientX,!(t===Xn&&!n)&&qa(t,n?300:t?85:170)};function Vi(e){xe.contains(e.relatedTarget)||Fe?.contains(e.relatedTarget)||qa(null,180)}Ht.onmouseleave=xe.onmouseleave=Vi,xe.onmouseenter=xe.onfocusin=kn,Ht.onscroll=gt,Ht.onfocusin=e=>{e.target.matches("[data-cell]:focus-visible")&&Jn(e.target)},Ht.onfocusout=xe.onfocusout=e=>{!xe.contains(e.relatedTarget)&&e.relatedTarget!==Fe&&gt()},Ht.onkeydown=e=>{e.key==="ArrowDown"&&e.target.matches("[data-cell]")&&(e.preventDefault(),Jn(e.target),xe.querySelector("[data-offer]").focus())},xe.onclick=e=>{let t=e.target.closest("button");if(!t)return;if(t.classList.contains("more")){let a=P("#tip [data-offer][hidden]");for(let o of a)o.hidden=!1;a[0].focus({preventScroll:!0}),t.hidden=!0,Fa(),a[0].scrollIntoView({block:"nearest"});return}let n=C[t.dataset.offer];n&&Pe(n)},window.addEventListener("scroll",gt,{signal:z}),window.addEventListener("resize",gt,{signal:z});let mt=i("#dialog"),Sn=0,an=[];function ft(e){if(e){an=[...mt.querySelectorAll("button,input,select")].filter(t=>!t.disabled);for(let t of an)t.disabled=!0}else{for(let t of an)t.disabled=!1;an=[]}}mt.addEventListener("cancel",e=>{an.length&&e.preventDefault()},{signal:z}),mt.addEventListener("close",()=>h.onModalChange?.(!1),{signal:z});function et(e,t,n=[]){Sn++,gt(),i("#title").textContent=e,i("#inside").innerHTML=t,i("#actions").replaceChildren();for(let[a,o,c]of n){let d=document.createElement("button");d.className=c?"primary":"secondary",d.textContent=a,d.onclick=o,i("#actions").append(d)}i("#actions").hidden=!n.length,mt.showModal(),h.onModalChange?.(!0),i("#inside").scrollTop=0}let Ce=()=>mt.close();i("#close").onclick=Ce,i("#pickedList").onclick=()=>{let e=ke.filter(he).sort((t,n)=>t.days[0]-n.days[0]||t.start-n.start||t.station.localeCompare(n.station));et(Z+" broadcast order","<p>"+(j?q(e)+" order lines \xB7 "+e.length+" rate rows":e.length+" "+(e.length===1?"selection":"selections"))+" \xB7 "+F(e,t=>M(t).spots)+" spots \xB7 "+va+"</p><table><thead><tr><th>Program window</th><th>Spots by week</th><th>Total</th><th>Your map</th></tr></thead><tbody>"+e.map(t=>"<tr><td><b>"+x(Ye(t))+"</b><small>"+V(t)+(M(t).timing?" \xB7 "+M(t).timing+" \xB7 "+m(t.rate):Ve(t)?" \xB7 1 each weekday \xB7 5 per week":"")+"</small></td><td>"+M(t).weekly.join(" / ")+"</td><td>"+M(t).spots+"</td><td>"+(yt(t)?be(t)?"Included":"Unchecked":"Filtered")+"</td></tr>").join("")+"</tbody></table><p>Each outline covers a recurring program window. The black number counts order programs in each window. This reference stays visible even when you uncheck or filter out a show.</p><p><small>Source \xB7 Saved "+Z+" order, revision "+u.krista.revision+".</small></p>",[["Back to map",Ce]])},s.addEventListener("keydown",e=>{if(!(mt.open||e.key!=="Escape")){if($e){Ct(!0);return}Fe?(xe.contains(s.activeElement)&&Fe.focus({preventScroll:!0}),gt()):Ee&&(nn(),Oe())}},{signal:z});let ea=new Map(u.research.records.map(e=>[e.id,e])),ta=(e,t)=>t.sources[e.source]?.name||"Broadcast research";function Ha(e){return e==null||e===""?"":typeof e!="object"?String(e):(e.value??e.raw??"")+" "+(e.unit||"")+(e.raw!=null&&String(e.value)!==e.raw?" (raw "+e.raw+")":"")}function Ki(e){let{records:t,columns:n}=e;return t.map(a=>{let o=a.med==="TV",c=a.c,d=T=>c[n[a.med].indexOf(T)],g=d("Station"),p=o?d("Program"):"",r=d(o?"Book":"Period")||"Unknown",l=d(o?"Schedule":"Daypart"),f=d(o?"Audience count":"AQH (people)"),b=d("Spot rate")?.value,k=typeof f=="number"?f:f?.value;return{x:a,station:g,period:r,slot:l,program:p,aud:k,price:b,text:[a.kind,a.loc,ta(a,e),...c.map(Ha)].join(" ").toLowerCase()}})}let qe={kind:"",station:"",period:"",query:"",page:0},na,Cn=new Map;function Wa(e,t,n,a,o){et(e,'<p role="status">Loading research\u2026</p>',[["Back",o]]);let c=Sn;t.then(d=>{!z.aborted&&mt.open&&c===Sn&&n(d)}).catch(()=>{!z.aborted&&mt.open&&c===Sn&&et(e,'<p role="status">Research is unavailable. Try again or reload if the order changed.</p>',[["Back",o],["Retry",a,!0]])})}function Va(){na??=h.loadResearch().then(e=>({research:e,rows:Ki(e)})).catch(e=>{throw na=void 0,e}),Wa(Z+" research",na,({research:e,rows:t})=>aa(e,t),Va,Ce)}let Mn;function aa(e,t){let{records:n,sources:a}=e;Mn=n.length,i("#pending").textContent="All data \xB7 "+Y(Mn);let o=[["kind","Source types",g=>g.x.kind],["station","Stations",g=>g.station],["period","Books and periods",g=>g.period]],c=([g,p,r])=>'<select aria-label="'+p+'" data-ref="'+g+'"><option value="">All '+p.toLowerCase()+"</option>"+[...new Set(t.map(r))].sort().map(l=>"<option "+(qe[g]===l?"selected":"")+">"+x(l)+"</option>").join("")+"</select>";et(Z+" research \xB7 "+Y(n.length)+" records",(e.unavailable.length?'<p class="note">'+x(e.unavailable.join(" and "))+" research is unavailable.</p>":"")+"<p>"+["TV","Radio"].map(g=>Y(n.filter(p=>p.med===g).length)+" "+g+" records \xB7 "+C.filter(p=>p.medium===g).length+" offers").join(" / ")+" across "+Object.keys(a).length+' files.</p><div class="rFilters"><input id="lookup" type="search" aria-label="Search all records" placeholder="Program, time or file" value="'+x(qe.query)+'">'+o.map(c).join("")+'</div><div id="rCounts" class="bar"></div><div id="rList"></div>',[["Back to map",Ce]]);function d(){let g=qe.query.trim().toLowerCase(),p=t.filter(l=>(!g||l.text.includes(g))&&o.every(([f,,b])=>!qe[f]||qe[f]===b(l))),r=qe.page*50;i("#rCounts").innerHTML="<strong>"+(p.length?Y(r+1)+"\u2013"+Y(Math.min(p.length,r+50))+" of ":"")+Y(p.length)+' records</strong><div class="inline"><button class="link" data-resetref>Reset filters</button><button class="link" data-page="-1" '+(r===0?"disabled":"")+'>Previous</button><button class="link" data-page="1" '+(r+50>=p.length?"disabled":"")+">Next</button></div>",i("#rList").innerHTML='<table><thead><tr><th>Station / source type</th><th class="desc">Program / time</th><th>Book / period</th><th>Audience</th><th>Submitted</th></tr></thead><tbody>'+p.slice(r,r+50).map(({x:l,station:f,period:b,slot:k,program:T,aud:y,price:E})=>'<tr><td><button class="link" data-record="'+x(l.id)+'">'+x(f)+"</button><small>"+x(l.kind)+'</small></td><td class="desc">'+x(T)+"<small>"+x(k)+"</small></td><td>"+x(b)+"</td><td>"+(y==null?"":Y(y))+"</td><td>"+(E==null?"":m(Math.round(E*100)))+"</td></tr>").join("")+"</tbody></table>",i("#rList").scrollTop=0}i("#lookup").oninput=g=>{qe.query=g.target.value,qe.page=0,d()};for(let g of P("[data-ref]"))g.onchange=()=>{qe[g.dataset.ref]=g.value,qe.page=0,d()};i("#rCounts").onclick=g=>{g.target.hasAttribute("data-resetref")?(Object.assign(qe,{kind:"",station:"",period:"",query:"",page:0}),aa(e,t)):g.target.dataset.page&&(qe.page+=+g.target.dataset.page,d())},i("#rList").onclick=g=>{let p=n.find(r=>r.id===g.target.dataset.record);if(p){let r=i("#rList").scrollTop;ia(p,e,()=>{aa(e,t),i("#rList").scrollTop=r})}},d()}function Tn(e,t){let n=ea.get(e);if(n){ia(n,u.research,t);return}Cn.has(e)||Cn.set(e,h.loadResearch(e).catch(a=>{throw Cn.delete(e),a})),Wa("Source row",Cn.get(e),a=>ia(a.records[0],a,t),()=>Tn(e,t),t)}function ia(e,t,n){let a=e.card&&C.find(c=>c.id===e.card),o=[["Back",n]];a&&o.push(["View offer",()=>Pe(a),!0]),et(e.kind,"<p>"+x(ta(e,t))+" \xB7 "+x(e.loc)+" \xB7 "+x(e.market)+"</p><dl>"+e.c.map((c,d)=>c==null||c===""?"":"<dt>"+x(t.columns[e.med][d])+"<small> "+x(c.locator)+"</small></dt><dd>"+x(Ha(c))+"</dd>").join("")+"</dl>",o)}function Pe(e,t=!1,n=!1){let a=ea.get(e.record),o=Xt(e),c=Zt(e),d=c??e.negotiated,g=d==null?"None recorded":m(d,!0),p=[a?ta(a,u.research):e.sourceName,a?.loc||e.locator].filter(Boolean).join(" \xB7 "),r=e.priorRate==null?[]:[[u.year-1+" order rate",m(e.priorRate,!0)]],l=[["Status",Xe(e)],["Submitted time",e.originalSlot||e.slot],...e.originalSlot&&e.originalSlot!==e.slot?[["Negotiated time",e.slot]]:[],["Submitted audience",Y(e.submitted)],["Map audience per spot",Y(e.audience)],["Audience source",e.basis+" \xB7 "+e.demo],["Original price per spot",m(za(e),!0)],...r,["Negotiated rate",g],["Price used for the order",m(e.rate,!0)],["Gross CPM",m(e.cpm,!0)],["Signal coverage",e.coverage==null?"Unverified":e.coverage+"%"+(e.mapping?" \xB7 "+e.mapping:"")],["Submitted flight",e.flight||"Unknown"],["Buyer quality",ut(e)+" / 3"],["Source",p||"Broadcast research"]],f=n?'<form id="rateNegotiation" aria-label="Edit negotiated rate"><label class="rateInput"><span aria-hidden="true">$</span><input id="negotiatedRate" type="number" aria-label="Negotiated rate per spot" aria-describedby="negotiationStatus" min="0" max="1000000" step="0.01" value="'+(c==null?"":(c/100).toFixed(2))+'"></label><div class="rateActions"><button type="button" class="secondary" id="cancelRateEdit">Cancel</button><button type="submit" class="primary">Save</button></div>'+(h.proposal?'<label><input id="needsNegotiation" type="checkbox" '+(Xe(e)==="Negotiate"?"checked":"")+"> Needs negotiation</label>":"")+'<small id="negotiationStatus">'+(h.proposal?"Leave the rate blank to flag a placement without a target.":"Save a blank or zero to clear the proposal.")+'</small><small id="negotiationSaveStatus" role="status"></small></form>':'<div id="rateNegotiation"><div class="rateActions"><span>'+x(g)+'</span><button type="button" class="secondary" id="editNegotiatedRate" aria-label="Edit negotiated rate">Edit</button>'+(M(e)?'<button type="button" class="primary" id="approveRate" '+(c==null?"disabled":"")+">"+(h.proposal?"Use rate in draft":"Approve rate")+"</button>":"")+"</div>"+(Xe(e)==="Negotiate"?'<small id="negotiationStatus">'+(!o&&e.negotiation?.target==null&&c!=null?"Suggested from the "+(u.year-1)+" order \xB7 ":"")+(h.proposal?"Needs negotiation":"Pending approval")+"</small>":"")+'<small id="rateSaveStatus" role="status"></small></div>';M(e)&&l.unshift([Z+" order",at(e)]);let b=e.why.map(y=>y==="Audience missing"?e.audience?"No comparable March hourly audience. The proposal value is shown for research.":"No measured audience supplied.":y);et(X(e),"<p>"+x(e.program)+" \xB7 "+V(e)+"</p>"+(b.length?'<p class="note">'+x(b.join(" \xB7 "))+"</p>":"")+"<dl>"+l.map(([y,E])=>"<dt>"+x(y)+"</dt><dd>"+(y==="Negotiated rate"&&Et(e)?f:y==="Status"&&E==="Negotiate"?'<span class="status Negotiate">Negotiate</span>':x(E))+"</dd>").join("")+"</dl>"+(e.ratingRefs.length?"<h3>March hourly audience</h3>"+e.ratingRefs.map(y=>{let E=ea.get(y);return'<button class="link refHour" data-hour="'+x(y)+'">'+x(E.c[3])+" \xB7 "+Y(E.c[5].value)+"</button>"}).join(""):""),h.proposal?[["Source row",()=>Tn(e.record,()=>Pe(e))],["Close",Ce,!0]]:[["Source row",()=>Tn(e.record,()=>Pe(e))],[be(e)?"Uncheck":"Check on map",()=>{Ce(),Re(()=>Je([e],!be(e)))}],...h.researchOnly||e.fixed||e.status==="Excluded"?[]:[["Add to order",()=>vt(e),!0]]]);for(let y of P("[data-hour]"))y.onclick=()=>Tn(y.dataset.hour,()=>Pe(e));if(!Et(e))return;if(n){let y=i("#negotiatedRate");i("#cancelRateEdit").onclick=()=>Pe(e,!0),h.proposal&&(y.oninput=()=>{y.valueAsNumber>0&&(i("#needsNegotiation").checked=!0)}),i("#rateNegotiation").onsubmit=async E=>{E.preventDefault();let te=gn(Math.round(y.valueAsNumber*100));if(h.proposal){let W=i("#needsNegotiation").checked,pe=W?te:null,je=i("#negotiationSaveStatus");ft(!0),je.textContent="Saving negotiation\u2026";let Me=await h.onNegotiation(M(e).original.id,{target:pe,active:W});if(ft(!1),Me){je.textContent=Me;return}Re(()=>{ne.negotiations[e.id]={proposed:pe,active:W}},"Draft negotiation saved")}else if(h.regional&&M(e)){ft(!0);let W=await h.saveBroadcast({kind:"negotiation",lineId:M(e).original.id,target:te,note:e.negotiation?.note??""});if(ft(!1),W){i("#negotiationSaveStatus").textContent=W;return}Ce();return}else if(te!==c||!o&&h.regional){if(h.regional)try{wa(u.orderId,e,te)}catch{i("#negotiationSaveStatus").textContent="This browser could not save the proposal.";return}Re(()=>{ne.negotiations[e.id]={proposed:te}},te==null?"Negotiation proposal cleared":"Negotiation proposal saved")}Pe(e,!0)},y.focus();return}let k=i("#editNegotiatedRate"),T=i("#approveRate");k.onclick=()=>Pe(e,!0,!0),T&&(T.onclick=async()=>{if(c==null)return;ft(!0),h.onEditing(!0);let y=i("#rateSaveStatus");y.textContent=h.proposal?"Updating draft rate\u2026":"Checking verified rate\u2026";let E=await h.saveBroadcast({kind:"rate",lineId:M(e).original.id,rate:c});if(h.onEditing(!1),ft(!1),E){y.textContent=E;return}Ce()}),t&&k.focus()}i("#pending").onclick=Va;let Ka=[{key:"audience",field:"audience",high:!0,label:"Largest audience",tone:"aud"},{key:"lowCPM",field:"cpm",high:!1,label:"Lowest CPM",tone:"low"},{key:"highCPM",field:"cpm",high:!0,label:"Highest CPM",tone:"high"},{key:"lowRate",field:"rate",high:!1,label:"Lowest rate",tone:"low"},{key:"highRate",field:"rate",high:!0,label:"Highest rate",tone:"high"}],Mt=new Set(["audience","lowCPM"]),Wt=new Set,zn=i("#showIndex"),Tt=i("#showBlocks"),fe=[],ve=null,Vt=0,zt=null,oa=null,tt=null;function vo(){ve=null,zt=null,Vt=0,Wt.clear(),i("#showFilter").value="all"}function Ui(e){let t=i("#showFilter").value;return t==="picks"?be(e):t==="eligible"?Xe(e)==="Eligible":!0}let Qi=e=>e.rotation?"Flexible":J(e.start,e.end),Gi=(e,t)=>t==="audience"?e.audience>0?Y(e.audience):"N/A":e[t]>0?m(e[t],t==="cpm"):"N/A";function _i(e){let t=new Map(e.map(n=>[n,[]]));for(let n of Ka){if(!Mt.has(n.key))continue;let a=d=>n.field==="cpm"?Math.round(d.cpm):Math.round(d[n.field]),o=e.filter(d=>Number.isFinite(d[n.field])&&d[n.field]>0);if(!o.length)continue;let c=(n.high?Math.max:Math.min)(...o.map(a));for(let d of o)a(d)===c&&t.get(d).push(n)}return t}function $i(e,t){let n=I(e),a=be(e),o=x(X(e).replace(/\bCbs\b/g,"CBS").replace(/\bGma\b/g,"GMA").replace(/:$/,"")),c=x(V(e)),d=["audience","cpm","rate"].map(g=>{let p=t.filter(f=>f.field===g),r=p.map(f=>f.label).join(" and ");return'<span class="showValue"><span class="'+(p.length>1?"tie":p[0]?.tone||"")+'"'+(r?' title="'+r+'"':"")+">"+(r?'<span class="sr">'+r+" </span>":"")+Gi(e,g)+"</span></span>"}).join("");return'<div class="showLine'+(a?" chosen":"")+'" data-program="'+n+'"><button type="button" class="chooseShow" data-choose="'+n+'" aria-pressed="'+a+'" aria-label="Pick '+o+" "+c+'" title="'+(a?"Remove from picks":"Add to picks")+'">'+(a?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>':"+")+'</button><button type="button" class="showDetails" data-details="'+n+'" title="'+o+" \xB7 "+c+' \xB7 View details" aria-haspopup="dialog"><span class="showName"><strong>'+o+'</strong><span class="showWhen">'+(e.days.length?e.rotation?"Flexible":J(e.start,e.end):"Time window unavailable")+(oe(e)?"<span>"+x(oe(e))+"</span>":"")+(he(e)?'<span class="onOrder">Order</span>':"")+(Xe(e)!=="Eligible"?'<span class="showStatus '+Xe(e)+'">'+x(Xe(e))+"</span>":"")+"</span></span>"+d+"</button></div>"}function Yi(e,t,n){let{cell:a,days:o}=t,c=a.opts.filter(Ui),d=a.key,g=o.length===5?"Mon\u2013Fri":o.map(W=>Q[W]).join(", "),p=Qi(e),r=Wt.has(d),l=(o[0]<5&&o.length!==5?g+" \xB7 ":"")+p;if(!a.opts.length)return'<div class="showTile vacant"><b>'+l+"</b><span>No offers</span></div>";let f=_i(c),b=Kn(c).sort((W,pe)=>f.get(pe).length-f.get(W).length||Number(he(pe))-Number(he(W))),k=Math.max(n>1?8:4,b.filter(W=>f.get(W).length).length),T=r?b:b.slice(0,k),y=g+" "+p,E=ht[de]+" "+lt(a.value),te=de==="Audience"?"Est. audience":ht[de];return'<section class="showTile" data-window="'+d+'" data-days="'+o.join("")+'" aria-label="'+y+'" style="'+a.tint+'"><div class="tileTitle"><b>'+l+'</b><span title="'+E+" for all offers. "+x(Qn[de])+'"><span class="statName">'+te+" </span>"+lt(a.value)+"</span></div>"+(T.length?'<div class="tileHeading"><span>Show</span><span>Audience</span><span>CPM</span><span>Rate</span></div>'+T.map(W=>$i(W,f.get(W))).join(""):'<div class="noPrograms">'+(i("#showFilter").value==="picks"?"No picks":"No eligible offers")+"</div>")+(c.length>k?'<button type="button" class="moreShows" data-expand="'+d+'" aria-expanded="'+r+'">'+(r?"Show fewer":"View all "+c.length+" offers")+"</button>":"")+"</section>"}function Xi(){let[e,t]=ve||[0,fe.length-1],n='<div class="showTimeline">';for(let a=e;a<=t;a++)n+='<div class="showPoint" data-band="'+a+'" style="grid-row:'+(a-e+1)+'" aria-hidden="true"></div>';for(let[a,o]of[[0,1,2,3,4],[5],[6]].entries()){let c=d=>o.map(g=>d.cells[g].opts.map(I).join(",")).join("|");for(let d=e;d<=t;){let g=fe[d],p=c(g),r=d+1;for(;r<=t&&fe[r-1].end===fe[r].start&&!fe[r].rotation&&c(fe[r])===p;)r++;let l=new Map;for(let b of o){let k=g.cells[b],T=k.opts.map(I).join(",");l.has(T)||l.set(T,{cell:k,days:[]}),l.get(T).days.push(b)}let f={...g,end:fe[r-1].end};n+='<div class="showColumn" data-first="'+d+'" data-last="'+(r-1)+'" style="grid-column:'+(a+1)+";grid-row:"+(d-e+1)+" / span "+(r-d)+'"><div class="showStack">'+Array.from(l.values(),b=>Yi(f,b,r-d)).join("")+"</div></div>",d=r}}return n+"</div>"}function Zi(){return'<div class="indexLine indexDays">'+("<span>CT</span>"+["M","T","W","T","F","S","S"].map((t,n)=>'<b class="'+(n>=5?"end":"")+'">'+t+"</b>").join(""))+"</div>"+fe.map((t,n)=>{let a=t.rotation?"Flex":D(t.start);return'<div class="indexLine" data-period-row="'+n+'"><span>'+a+"</span>"+t.cells.map(o=>{if(!o.opts.length)return'<span class="indexVoid"></span>';let c=ae(o.opts.filter(be)),d=x(o.name+" \xB7 "+ht[de]+" "+lt(o.value)+" \xB7 "+c+" picked");return'<button data-period-index="'+n+'" data-weekday="'+o.day+'" data-key="'+o.key+'" aria-label="'+d+'" title="'+d+'" style="'+o.tint+'">'+(c||"")+"</button>"}).join("")+"</div>"}).join("")}function Ln(e,t){if(!fe[e])return;zt=fe[e].start,Vt=t;for(let a of P("#showIndex [data-period-row]"))a.classList.toggle("current",+a.dataset.periodRow===e);for(let a of P("#showBlocks .current"))a.classList.remove("current");let n=P('#showBlocks [data-days*="'+t+'"]').find(a=>{let o=a.closest(".showColumn");return+o.dataset.first<=e&&+o.dataset.last>=e});return n&&n.classList.add("current"),n}function sa(e,t){let n=i('#showBlocks [data-band="'+e+'"]');n&&Sa(Ln(e,t)??n)}function bt(){oa!==ce&&(oa=ce,zt=null,ve=null,Wt.clear());let t=s.activeElement?.closest("[data-window]")?.dataset.window,n=s.activeElement?.dataset,a=n?.choose!=null?'[data-choose="'+n.choose+'"]':n?.expand?"[data-expand]":null,o=n?.highlight;fe=Aa(ke).filter(l=>!l.empty&&l.cells.some(f=>f.opts.length));let c=fe.flatMap(l=>l.cells);for(let l of c)l.value=vn(l.opts),l.score=Un(l.opts);let g=c.filter(l=>l.duration&&l.opts.length).reduce((l,f)=>!l||f.score>l.score?f:l,null);for(let l of c)l.tint=xn(Math.min(2.5,2.5*Math.pow(l.score/Math.max(1e-9,g?.score||0),.75)));i("#showHeat").value=de,i("#heatCaption").textContent=kt()?"Higher":"Lower",i("#heatPeak").textContent=kt()?"Lower":"Higher",i("#showOrder").setAttribute("aria-pressed",String(_)),i("#highlights").innerHTML="<b>Highlight</b>"+Ka.map(l=>'<button data-highlight="'+l.key+'" class="'+l.tone+'" aria-pressed="'+Mt.has(l.key)+'">'+l.label+"</button>").join("")+'<button class="link" data-highlight="clear" '+(Mt.size?"":"disabled")+">Clear</button>";let p=ke.filter(be).length;i("#showsSelected").textContent=p+" of "+ke.length+" picked",i("#showHint").textContent=i("#showFilter").value==="all"?"Use + to pick a show. Click its name for details.":"Heat shows all offers. Highlights compare only the offers in your filter.",i("#fullDay").hidden=!ve,zn.innerHTML=Zi(),i("#indexFoot").innerHTML=ve?"<b>"+D(fe[ve[0]].start)+" to "+D(fe[ve[1]].end)+"</b><span>Click a block to jump.</span>":"Click a time to jump. Drag for a range.<br>Numbers show your picks.",On(ve),Tt.innerHTML=Xi();let r=t&&i('#showBlocks [data-window="'+t+'"]');zt===null?fe.length&&Ln(Math.max(0,fe.findIndex(l=>l.start===g?.start)),g?.day||0):r?(Ln(Math.max(0,fe.findIndex(l=>l.start===zt)),Vt),a&&r.querySelector(a)?.focus({preventScroll:!0})):fe.length&&Ln(Math.max(0,fe.findIndex(l=>l.start===zt)),Vt),o&&i('#highlights [data-highlight="'+o+'"]')?.focus({preventScroll:!0})}function On(e){for(let t of P("#showIndex [data-period-row]")){let n=+t.dataset.periodRow;t.classList.toggle("inRange",!!e&&n>=e[0]&&n<=e[1]),t.classList.toggle("outside",!!e&&(n<e[0]||n>e[1]))}}function Ji(e,t){ve&&(e<ve[0]||e>ve[1])&&(ve=null,bt()),sa(e,t)}zn.onpointerdown=e=>{let t=e.target.closest("[data-period-index]");if(!t||e.button!==0)return;let n=+t.dataset.periodIndex;tt={from:n,to:n,day:+t.dataset.weekday}},zn.onpointerover=e=>{if(!tt)return;let t=e.target.closest("[data-period-row]");if(!t)return;let n=+t.dataset.periodRow;fe[n].rotation||fe[tt.from].rotation||(tt.to=n,On([Math.min(n,tt.from),Math.max(n,tt.from)]))},window.addEventListener("pointerup",()=>{if(!tt)return;let{from:e,to:t,day:n}=tt;if(tt=null,e===t){On(ve);return}ve=[Math.min(e,t),Math.max(e,t)],bt(),sa(ve[0],n)},{signal:z}),window.addEventListener("pointercancel",()=>{tt=null,On(ve)},{signal:z}),zn.onclick=e=>{let t=e.target.closest("[data-period-index]");if(!t)return;let n=+t.dataset.periodIndex,a=+t.dataset.weekday;Ji(n,a),i('#showIndex [data-key="'+t.dataset.key+'"]')?.focus({preventScroll:!0})},i("#fullDay").onclick=()=>{let e=ve[0];ve=null,bt(),sa(e,Vt)},i("#highlights").onclick=e=>{let t=e.target.closest("[data-highlight]")?.dataset.highlight;t&&(t==="clear"?Mt.clear():Mt.has(t)?Mt.delete(t):Mt.add(t),bt())},i("#showHeat").onchange=e=>Da(e.target.value),i("#showOrder").onclick=()=>{_=!_,bt()},i("#showFilter").onchange=bt,Tt.onclick=e=>{let t=e.target.closest("button");if(!t)return;let{expand:n,choose:a,details:o}=t.dataset;if(n)Wt.has(n)?Wt.delete(n):Wt.add(n),bt();else if(o!=null)Pe(C[+o]);else if(a!=null){let c=C[+a],d=!be(c);Re(()=>Je([c],d),X(c)+(d?" picked":" removed"))}};function ra(e){let t=C[e];for(let n of P("#showIndex .trace,#showBlocks .trace"))n.classList.remove("trace");if(t){for(let n of P('#showBlocks [data-program="'+e+'"]'))n.classList.add("trace");for(let n of P("#showIndex [data-period-index]"))fe[+n.dataset.periodIndex].cells[+n.dataset.weekday].opts.includes(t)&&n.classList.add("trace")}}function eo(e){let t=e.target.closest("[data-program]");t&&t.contains(e.relatedTarget)||ra(t?.dataset.program)}Tt.onmouseover=Tt.onfocusin=eo,Tt.onmouseleave=()=>ra(),Tt.onfocusout=e=>{Tt.contains(e.relatedTarget)||ra()};let Lt=i(".space"),Be=i("#paneDivider"),Ua=qn+"-pane-width",la=420,Qa=460,An=.47,Ot=null;try{let e=Number(localStorage.getItem(Ua));e>0&&e<1&&(An=e)}catch{}function Ga(){let e=Lt.clientWidth;if(!e||!Be.offsetWidth)return;let t=e-Be.offsetWidth-Qa,n=Math.max(la,Math.min(t,Math.round(e*An)));Lt.style.setProperty("--picker-width",n+"px");let a=o=>Math.round(o*100/e);Be.setAttribute("aria-valuemin",a(la)),Be.setAttribute("aria-valuemax",a(t)),Be.setAttribute("aria-valuenow",a(n)),Be.setAttribute("aria-valuetext",a(n)+"% for offers")}function _a(e){let t=Lt.clientWidth,n=t-Be.offsetWidth-Qa;An=Math.max(la,Math.min(n,e))/t,Ga()}function $a(){try{localStorage.setItem(Ua,String(An))}catch{}}Be.addEventListener("pointerdown",e=>{if(e.button!==0||Ot)return;let t=i("#picker").getBoundingClientRect().width;Ot={id:e.pointerId,startX:e.clientX,startWidth:t},Be.setPointerCapture(e.pointerId),Be.focus({preventScroll:!0}),Lt.classList.add("resizing"),e.preventDefault()}),Be.addEventListener("pointermove",e=>{Ot?.id===e.pointerId&&_a(Ot.startWidth+e.clientX-Ot.startX)}),Be.addEventListener("lostpointercapture",e=>{Ot?.id===e.pointerId&&(Ot=null,Lt.classList.remove("resizing"),$a())}),Be.addEventListener("keydown",e=>{let t=i("#picker").offsetWidth,n={ArrowLeft:t-24,ArrowRight:t+24,Home:0,End:Lt.clientWidth};Object.hasOwn(n,e.key)&&(e.preventDefault(),_a(n[e.key]),$a())});let Ya=new ResizeObserver(Ga);Ya.observe(Lt),z.addEventListener("abort",()=>Ya.disconnect(),{once:!0});let Rn=i("#orderDocument"),Xa=Rn.attachShadow({mode:"open"}),Za=i("#orderScroller"),Ja={logo:"/brand/media-order-logo.png",style:`/* The client document owns the layout and colors. Only enlarge type and add controls on screen. */
html{padding:28px 42.6667px}
body{font-size:8.25pt;line-height:1.2;zoom:.95}
h1{font-size:17pt}
aside,small{font-size:7.2pt}
h2{font-size:11pt}
h3{font-size:8.25pt}
table.buy{font-size:8pt;line-height:1.16}
.buy th,.summary th{font-size:7pt}
.buy:not(.air) td:nth-child(2),.buy tr.subtotal td{font-size:7.75pt}
.summary,.split,.lower{font-size:7.8pt}
.due{font-size:9.5pt}
.legal{font-size:7.4pt}
.sign div:before{height:23pt}
.order-edit{appearance:none;background:none;border:0;color:#0759b2;cursor:pointer;font:inherit;padding:0;text-decoration:underline;text-underline-offset:2px}
.order-negotiation{appearance:none;background:none;border:0;color:#214583;cursor:pointer;font:700 1.1em/1 Arial,sans-serif;margin-inline-start:3px;padding:0;vertical-align:middle}
.order-edit:focus-visible,.order-negotiation:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@media print{
 .order-edit{color:inherit;text-decoration:none}
 .order-edit-empty,.order-negotiation{display:none}
}
`},At="order",nt=!1,Rt=h.zoom?.mode??"fit",ei=25,ti=250,Nn=25,ni="",Nt=[],da=new Map;function ai(e,t,n){let a=n?Zt(n):null;return{line:e,actions:{rate:!h.savedOnly&&n&&Et(n)?I(n):null,target:a==null?null:m(a,!0),needsNegotiation:h.proposal&&Xe(t)==="Negotiate",spots:h.savedOnly||t.fixed||t.status==="Excluded"?null:I(t)}}}function to(e){let t=M(e),n=Ma[e.id]??{},a=wt(e);if(t?.original&&Object.keys(n).length===Object.keys(a).length&&Object.keys(n).every(d=>n[d]===a[d])){let d=t.original,g=d.rate===e.rate?d:{...d,rate:e.rate,amount:d.amount==null?null:e.rate*(d.quantity??0)};return[ai(g,e,e)]}let o=jt(e,a).lines;return(o.length?o:[{tier:e,count:null,weekly:[],dates:[],days:new Set}]).map(({tier:d,count:g,weekly:p,dates:r,days:l},f)=>{let b=p.findIndex(Boolean),k=p.findLastIndex(Boolean),T=p.filter(Boolean),y=r.slice().sort(),te=(l.size?[...l].sort((w,L)=>w-L):Bt(e)).map(w=>["M","Tu","W","Th","F","Sa","Su"][w]).join("/"),W=te==="M/Tu/W/Th/F"?"M-F":te==="M/Tu/W/Th/F/Sa/Su"?"M-Su":te,pe=w=>D(w).replace(" AM","A").replace(" PM","P"),je=e.days.length?W+" "+pe(e.start)+"\u2013"+pe(e.end):"",Me=ee(e),dt=e.start<600?"Morning drive":e.start<900?"Midday":"Afternoon drive",ct=e.medium==="Radio",pt=d?.audience??e.audience,rn={id:e.id+":schedule:"+f,marketId:u.marketId,media:e.medium,station:t?.station||e.station,program:je?ct?(e.genre||"Radio")+" \xB7 "+(Me===(e.genre||"Radio")?dt:Me)+" \xB7 "+je:Me+" \xB7 "+je:t?.original.program||Me,days:W,start:y[0]||"TBD",end:y.at(-1)||"TBD",quantity:g,rate:d?.rate??null,audience:pt||null,impressions:g!=null&&pt>0?Math.round(pt*g):null,spotsPerWeek:T.length&&T.every(w=>w===T[0])?T[0]:null,weeks:T.length||null,workbook:b>=0?{weekly:p.slice(b,k+1).join(" ")}:void 0,plan:ct&&e.genre?{genre:e.genre}:void 0,noCharge:!1,amount:null,format:"",notes:""};return ai(rn,e,d)})}function on(){let e=Za.clientWidth,t=e>0?Math.min(100,Math.floor(e/816*100)):100,n=Rt==="fit"?t:Rt;h.zoom&&(h.zoom.mode=Rt),Rn.style.zoom=n/100,i("#zoomReset").textContent=n+"%",i("#zoomReset").setAttribute("aria-label",n+"% zoom, reset to 100%"),i("#zoomFit").setAttribute("aria-pressed",String(Rt==="fit")),i("#zoomOut").disabled=n<=ei,i("#zoomIn").disabled=n>=ti}function ii(e){let t=parseFloat(Rn.style.zoom)*100,n=(e>0?Math.floor(t/Nn):Math.ceil(t/Nn))*Nn+e*Nn;Rt=Math.max(ei,Math.min(ti,n)),on()}i("#zoomOut").onclick=()=>ii(-1),i("#zoomIn").onclick=()=>ii(1),i("#zoomReset").onclick=()=>{Rt=100,on()},i("#zoomFit").onclick=()=>{Rt="fit",on()};let oi=new ResizeObserver(on);oi.observe(Za),z.addEventListener("abort",()=>oi.disconnect(),{once:!0});function si(){let e=C.filter(be).sort((c,d)=>(M(c)?.row??1/0)-(M(d)?.row??1/0)||c.station.localeCompare(d.station)||c.start-d.start),t=u.digital.filter(c=>ne.digitalOn.includes(c.id)),n={TV:0,Radio:0,Both:e.length,Digital:t.length};for(let c of e)n[c.medium]++;for(let c of P("[data-media-count]")){let d=n[c.dataset.mediaCount];c.hidden=d===0,c.textContent=String(d),c.parentElement.setAttribute("aria-description",d+" checked "+(d===1?"placement":"placements"))}let a=e.flatMap(to);da=new Map(a.map(({line:c,actions:d})=>[c.id,d])),Nt=[...a.map(({line:c})=>c),...t.map(c=>({...c,marketId:u.marketId}))];let o=ma(Nt);h.onSelectionTotal(o.amount,o.unpriced)}function no(){i("#orderEmpty").hidden=Nt.length!==0,Rn.hidden=Nt.length===0;let e=JSON.stringify([Nt,[...da]]);if(e===ni||(ni=e,!Nt.length))return;let t={...u.order,start:u.order.start||u.campaign.start,end:u.order.end||u.campaign.end,lines:Nt},n=new DOMParser().parseFromString(bi(t,Ja.logo,Z,Ja.style,da,h.proposal),"text/html"),a=document.createElement("style");a.textContent=Array.from(n.head.querySelectorAll("style"),c=>c.textContent).join(`
`).replace(/\b(?:html|body)\b/g,".order-sheet");let o=document.createElement("div");o.className="order-sheet",o.append(...n.body.childNodes),Xa.replaceChildren(a,o)}Xa.addEventListener("click",e=>{let t=e.target.closest("[data-order-edit]");if(!t)return;let n=C[Number(t.dataset.orderOffer)];t.dataset.orderEdit==="rate"?Pe(n,!0):vt(n)});function ri(){let e=At==="order";i("#week").hidden=e,i("#orderPane").hidden=!e,i("#orderHeader").hidden=!e,e&&(no(),on())}let li=new Map(h.lines.map(e=>[e.id,e]));function ao(e){return M(e)?.original?.id}function di(e,t){return li.has(e)?'<button type="button" class="link" data-edit-saved="'+x(e)+'" aria-label="Edit '+x(t)+'">Edit</button>':""}let ca=i("#digitalList");for(let e of[!0,!1]){let t=u.digital.filter(a=>a.feeBasisPoints==null===e);if(!t.length)continue;let n=e?"Gross":"Net";ca.insertAdjacentHTML("beforeend",'<section class="digitalGroup" aria-label="'+n+' digital placements"><h3>'+n+"</h3>"+t.map(a=>{let o=a.program==="Core Display"?"Display":a.program,c="digital-check-"+u.digital.indexOf(a);return'<div class="digitalLine"><label class="digitalChoice" for="'+c+'"><input id="'+c+'" type="checkbox" data-digital-id="'+x(a.id)+'"><span><strong>'+x(o)+"</strong><small>"+x(a.format)+"</small><small>"+ye(a.start)+"\u2013"+ye(a.end)+" \xB7 "+x(a.days)+'</small></span></label><span class="digitalAmount"><strong>'+m(a.cost,!0)+"</strong><small>"+(a.fee?m(a.fee,!0)+" fee included":"Gross media")+"</small>"+di(a.id,o)+"</span></div>"}).join("")+"</section>")}function io(){if(i("#broadcastPicker").hidden=nt,i("#digitalPicker").hidden=!nt,i("#digitalMode").setAttribute("aria-pressed",String(nt)),!nt)return;let e=u.digital.filter(t=>ne.digitalOn.includes(t.id));i("#digitalSelection").textContent=u.digital.length?e.length+" of "+u.digital.length+" checked \xB7 "+m(F(e,t=>t.cost),!0):"No saved digital placements";for(let t of ca.querySelectorAll("input"))t.checked=ne.digitalOn.includes(t.dataset.digitalId);i("#selectDigital").disabled=e.length===u.digital.length,i("#clearDigital").disabled=e.length===0}i("#digitalMode").onclick=()=>{nt=!0,At="order",Ue="map",Ee=null,Se=null,Oe()},ca.addEventListener("change",e=>{let t=e.target,n=t.dataset.digitalId;n&&Re(()=>{ne.digitalOn=u.digital.filter(a=>a.id===n?t.checked:ne.digitalOn.includes(a.id)).map(a=>a.id)},t.checked?"Digital line added to the order preview":"Digital line removed from the order preview")}),i("#selectDigital").onclick=()=>Re(()=>{ne.digitalOn=u.digital.map(e=>e.id)}),i("#clearDigital").onclick=()=>Re(()=>{ne.digitalOn=[]});let sn=i("#inlinePlacement"),pa=null;if(i("#picker").addEventListener("click",e=>{let t=e.target.closest("[data-edit-saved]");if(!t)return;if(pa){sn.querySelector('[role="status"]').textContent="Save or cancel this placement before editing another.",sn.querySelector("input,textarea")?.focus();return}let n=li.get(t.dataset.editSaved);if(!n)return;pa=n.id,h.onEditing(!0);let a=n.price?"amount":n.simple?"rate":null,c=a?"<label>"+(a==="amount"?"Order total":"Rate per spot")+' ($)<input type="number" name="'+a+'" required min="0.01" max="1000000" step="0.01" value="'+(n[a]/100).toFixed(2)+'"></label>':"",d=n.weeks?'<label>Spots by week<input name="weeks" required value="'+x(n.weeks)+'"></label>':"";sn.innerHTML='<form class="wb-inline-placement" aria-label="Edit placement"><strong>'+x(n.placement)+"</strong>"+c+d+'<label>Notes<textarea name="notes" rows="2" maxlength="5000">'+x(n.notes||"")+'</textarea></label><div class="inline"><button class="primary" type="submit">Save placement</button><button class="link" type="button">Cancel</button><span role="status"></span></div></form>';let g=sn.querySelector("form"),p=g.querySelector('[type="button"]'),r=g.querySelector('[type="submit"]'),l=g.querySelector('[role="status"]');g.querySelector("input,textarea")?.focus();let f=()=>{pa=null,sn.replaceChildren(),h.onEditing(!1),t.isConnected&&t.focus({preventScroll:!0})};p.onclick=f,g.onsubmit=async b=>{b.preventDefault();let k=new FormData(g),T={};if(a){let E=Math.round(Number(k.get(a))*100);E!==n[a]&&(T[a]=E)}if(n.weeks){let E=String(k.get("weeks")).trim().replace(/\s+/g," ");E!==n.weeks&&(T.weeks=E)}let y=String(k.get("notes"));if(y!==(n.notes||"")&&(T.notes=y),!Object.keys(T).length){f();return}r.disabled=p.disabled=!0,l.textContent="Saving placement\u2026";try{let E=await h.save(n.id,T);if(E){l.textContent=E;return}f()}catch{l.textContent="Unable to save this placement."}finally{r.disabled=p.disabled=!1}}}),u.research.unavailable.length){let e=i("#researchAvailability");e.textContent=u.research.unavailable.join(" and ")+" research is unavailable. Saved placements are still shown.",e.hidden=!1}return!Object.keys(u.krista.picks).length&&u.digital.length&&(nt=!0,At="order"),si(),nn(),Oe(),yn=Mi({$:i,editor:h,data:u,esc:x,num:Y,usd:m,windowOf:V,programName:ee,signal:z,onLocal:(e,t)=>{ne.negotiations[e]={proposed:t},Jt()}}),()=>{O.abort(),s.replaceChildren()}}export{Eo as mountHeatMap};
