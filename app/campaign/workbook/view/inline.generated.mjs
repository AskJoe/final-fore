function Qa(u,m){if(!Number.isSafeInteger(u*1e4)||u<0||!Number.isInteger(u)||!Number.isInteger(m)||m<0||m>1e4)throw new RangeError("Invalid inclusive budget or fee");let x=Math.round(u*1e4/(1e4+m));return{base:x,fee:u-x}}function Nt(u){let m=u.noCharge?0:u.amount??(u.rate!=null&&u.quantity!=null?u.rate*u.quantity:null),x=!u.noCharge&&u.inclusiveCapCents!=null&&u.feeBasisPoints!=null?Qa(u.inclusiveCapCents,u.feeBasisPoints):null,M=m===null?null:x&&x.base===m?x.fee:Math.round(m*(u.feeBasisPoints??0)/1e4);return{media:m,fee:M,due:m===null||M===null?null:m+M}}function Ga(u){return/jellyfish|\bmntn\b/i.test(u??"")}function _a(u){return String(u??"").replace(/\S+/g,m=>Ga(m)?/@|https?:\/\/|www\./i.test(m)?"[media partner contact]":m.replace(/jellyfish|\bmntn\b/gi,"media partner"):m)}function ta(u){if(/\byoutube[\s-]*tv\b/i.test(u))return"YouTube TV";if(/\byoutube\b/i.test(u))return"YouTube Video"}function na(u,m=""){if(/^(?:iheart\s*[·:-]?\s*)?core display(?:\s*[·:-]\s*20%\s*retargeting)?$/i.test(String(u).trim()))return"Display";let x=String(u??"").replace(/^\s*mntn\b[\s:·–—-]*|[\s:·–—-]+mntn\b/gi,"").trim();return ta(u)??ta(m)??_a(x||u)}var Ya="https://docs.google.com/spreadsheets/d/1YnEXqlw9dlk9BVd3jYuBDj4lErBohmjFa_uitNLdQp4/edit?gid=0#gid=0",$e=u=>String(u??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),tt=u=>$e(u.replace(/\b(?:iheart(?:media)?|mntn|jellyfish|katz radio|nexstar|tegna|locality)\b\s*[·:–-]?\s*/gi,"")),Xa=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}),ve=u=>u==null?"TBD":Xa.format(u/100),Jn=u=>u==null?"TBD":u.toLocaleString("en-US"),Zn=u=>$e(u.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1")),Ue=(u,m="due")=>u.reduce((x,M)=>x+(Nt(M)[m]??0),0),ei=u=>Jn(u.reduce((m,x)=>m+(x.impressions??0),0))+(u.some(m=>m.impressions==null)?" + TBD":""),xn=(u,m="")=>'<tr class="'+m+'">'+u.map(x=>"<td>"+x+"</td>").join("")+"</tr>";function wn(u,m,x,M=""){return'<table class="'+M+'"><colgroup>'+u.map(A=>'<col style="width:'+A+'%">').join("")+"</colgroup>"+(m.length?"<thead><tr>"+m.map(A=>"<th>"+A+"</th>").join("")+"</tr></thead>":"")+"<tbody>"+x+"</tbody></table>"}var ia=(u,m,x)=>'<tr class="subtotal"><td colspan="'+(m-2)+'">'+x+"</td><td>"+ve(Ue(u))+"</td><td>"+ei(u)+"</td></tr>";function Za(u){let m=u.map(M=>{let A=M.workbook?.terms||"",oe=/Comscore/i.test(A)?"CS":/Nielsen/i.test(A)?"NS":"",R=/Mar(?:ch)?\s*[’']?(?:20)?26\b/i.test(A)?"Mar \u201926":M.media==="Radio"&&/Spring\s*[’']?(?:20)?26\b/i.test(A)?"Spring \u201926 (provisional)":"";return[M.station.split("-")[0],[R,oe,R?"":"month unverified",oe?"":"source unverified"].filter(Boolean).join(" ")]}),x=new Set(m.map(M=>M[1]));return $e((x.size===1?m[0][1]:[...new Set(m.map(M=>M.join(" ")))].join("  /  "))+"  \xB7  A35\u201364")}function Ja(u){let m=u.source?.facts?.find(M=>/^(?:show|program)(?: name| title)?$/i.test(M.label))?.value,x=u.program;if(m&&typeof m=="string"&&!x.includes(m))return tt(m+" \xB7 "+x);if(u.media==="Radio"&&/^M-F\s+\d/i.test(x)){let M=Number(x.match(/\d+/)?.[0]);return/^(?:M-F) (?:[1-9]|1[0-2])(?:[ap]|[–-]|\s)/i.test(x)?"<strong>"+(M>=6&&M<10?"Morning drive":M>=10?"Midday":"Afternoon drive")+"</strong><br>"+tt(x):tt(x)}return tt(x)}var eo="@page{size:letter;margin:30pt 35pt}*{box-sizing:border-box}body{font:8.4pt/1.28 Arial,sans-serif;color:#17151a;margin:0}img{width:161pt;display:block;margin:0 auto}h1{font-size:18pt;color:#b17400;margin:8pt 0}h1 small{font-size:9pt;color:#555}header{display:grid;grid-template-columns:15% 19% 17% 19% 30%;font-size:8pt;border-bottom:1px solid #aaa;padding-bottom:8pt}header div{padding-right:4pt}aside{border:1px solid;padding:3pt;font-size:7pt;margin-top:8pt}.accent,a{color:#a10076;font-weight:bold}h2{font-size:12pt;color:#985d00;margin:13pt 0 4pt;break-after:avoid}h2 span{float:right;font-size:8pt;color:#463a32;margin-top:4pt}h3{font-size:9pt;margin:9pt 0 4pt;break-after:avoid}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:7.8pt}thead{display:table-header-group}tr{break-inside:avoid}td,th{text-align:right;padding:4pt 2pt;vertical-align:top;overflow-wrap:anywhere}th{vertical-align:bottom;border-bottom:1px solid #222}td:first-child,th:first-child,.buy tr:not(.subtotal)>:nth-child(2){text-align:left}.buy tr:not(.subtotal)>:nth-child(n+3):nth-child(-n+5),.air tr:not(.subtotal)>:nth-child(6){text-align:center}tbody tr+tr{border-top:1px solid #ddd}.subtotal{color:#945c00;font-weight:bold;break-before:avoid;border-top:1pt solid #222}.subtotal td{text-align:right}.air{font-size:7.4pt}.air tr:not(.subtotal)>:nth-child(3){text-align:right}.air td{padding:3pt 1pt}.summary{width:77%;margin:12pt 0 0 auto;border:1px solid}.summary td,.split td{padding:3pt}.due{margin:4pt 0 12pt auto;width:77%;font-weight:bold;background:#e4b234;padding:5pt;print-color-adjust:exact}.due span{float:right}.lower{display:grid;grid-template-columns:55% 45%;align-items:center}.split{border:1px solid}.sign{display:flex;gap:20pt;margin-top:24pt}.sign div{flex:1;text-align:center;border-top:1px solid;padding:4pt}footer{break-inside:avoid}p{margin:10pt 0 0}.next{break-before:page}.next td{padding:6pt 2pt}.cont{padding:0 0 6pt;border-bottom:1px solid #aaa}.cont span{float:right}small{font-size:7pt;color:#484449}";function aa(u,m,x,M){let A=u.lines,oe=A.filter(N=>N.media==="TV"),R=A.filter(N=>N.media==="Radio"),o=A.filter(N=>N.media==="Digital"),O=o.filter(N=>N.feeBasisPoints!=null),S=A.filter(N=>!O.includes(N)),C=Ue(A),V=tt(x),E=M?"Draft for client review":"Media placement",Z=N=>Zn(N.start||u.start)+"<br>"+Zn(N.end||u.end),Q=new Date().toLocaleDateString("en-US",{timeZone:"America/New_York",year:"2-digit",month:"2-digit",day:"2-digit"}),ue='<html><head><meta charset="utf-8"><style>'+eo+'</style></head><body><img alt="Final Fore Media" src="'+$e(m)+'"><h1>Media Order &nbsp; <small>'+E+"</small></h1><header><div><b>"+(M?"Review":"Order")+" Date</b><br>"+(M?Q:Zn(u.date))+"<aside>Rates are based on availability and are subject to change.</aside></div><div><b>Order No.</b><br>"+$e(u.number||"Unassigned")+"<br><br><b>Terms</b><br>"+$e(u.terms)+'</div><div><b>Total Due</b><br><b class="accent">'+ve(C)+"</b><br><br><b>Impressions</b><br>"+ei(A)+"</div><div><b>Client</b><br>Topco Weed Man<br><br><b>Market</b><br>"+V+"</div><div><b>Final Fore Media</b><br><b>Broadcast \u2013 Sarah Silva</b><br>Sarah@finalforemedia.com<br><br><b>Digital \u2013 Nicole Dotson</b><br>Nicole@finalforemedia.com</div></header>";for(let N of[R,oe]){if(!N.length)continue;let ie=N===oe,H=ie?"TV":"Radio";ue+="<h2><span>"+Za(N)+"</span>Broadcast "+H+"</h2>";let F=ie?[10,18,8,6,6,6,10,5,7,6,9,9]:[12,21,8,6,7,6,10,6,6,9,9];ue+=wn(F,["Station","Program / time",":30 rate","Run<br>days","Spots<br>/ wk","Sched.<br>wks","Start / end","Spots",...ie?["CPM"]:[],"Aud.<br>(000s)","Total $","IMPs"],N.map(g=>{let W=g.workbook?.weekly?.split(" ").filter(Boolean)||[],P=new Set(W).size>1,be=g.workbook?.approved?.schedule?.match(/1\/week × (\d+) at \$(\d+(?:\.\d+)?)\b/g)?.map(I=>I.split(" at $")).map(([I,te])=>[Number(I.split("\xD7 ")[1]),Number(te)]),ee=be&&be.length>1&&be.reduce((I,[te,Qt])=>I+te*Qt*100,0)===Ue([g])&&be.reduce((I,[te])=>I+te,0)===g.quantity;return xn([tt(g.station.split(" ")[0]),Ja(g)+(P?"<br><small>Weekly "+$e(W.join(" / "))+"</small>":""),ee?be.map(([I,te])=>I+" \xD7 "+ve(te*100)).join("<br>"):ve(g.rate),$e(g.days.startsWith("Sun ")?"Su":g.days),ee?1:P?"Var.":g.spotsPerWeek??W[0]??"",g.weeks??(ee?g.quantity:""),Z(g),g.quantity??"",...ie?[g.impressions?ve(Ue([g])*1e3/g.impressions):"TBD"]:[],g.audience?String(g.audience/1e3):g.quantity&&g.impressions?String(+(g.impressions/g.quantity/1e3).toFixed(3)):"",ve(Ue([g])),Jn(g.impressions)])}).join("")+ia(N,F.length,H.toUpperCase()+" TOTAL"),"air buy")}let se=!!(R.length+oe.length)&&o.length>0;se&&(ue+='<section class="next"><div class="cont"><span>'+E+" \xB7 "+$e(u.number)+"</span><b>Topco Weed Man &nbsp; / &nbsp; "+V+"</b></div>"),o.length&&(ue+="<h2>Digital buys</h2>");for(let N of[o.filter(ie=>S.includes(ie)),O]){if(!N.length)continue;let ie=N===O,H=ie?"Net":"Gross";ue+="<h3>"+H+" digital</h3>"+wn([19,18,8,5,12,10,9,10,9],["Placement","Format","Run days","Wks","Start / end",ie?"Media":"",ie?"Fee":"","Total $","IMPs"],N.map(F=>{let g=na(F.program,F.station),W=/^Display$/i.test(g),P=Math.ceil(((Date.parse(F.end||u.end)-Date.parse(F.start||u.start))/864e5+1)/7),Te=Nt(F);return xn(["<strong>"+tt(g)+"</strong>",tt(F.format.replace(" (confirm)"," (proposed)"))+(W?"<br>Prospecting 80%, Retargeting 20%":""),$e(F.days),F.days==="Event dates"||!P?"\u2014":P,Z(F),ie?ve(Te.media):"",ie?ve(Te.fee)+"<br><small>"+(F.feeBasisPoints??0)/100+"%</small>":"",ve(Te.due),Jn(F.impressions)])}).join("")+ia(N,9,H.toUpperCase()+" DIGITAL TOTAL"),"buy")}return ue+="<footer>"+wn([30,17,16,18,19],["Summary","Media","Mgmt fee","Total","IMPs"],[S,O,A].map((N,ie)=>xn([["Gross total","Net total","Combined total"][ie],ve(Ue(N,"media")),ve(Ue(N,"fee")),ve(Ue(N)),ei(N)],ie===2?"accent":"")).join(""),"summary")+'<div class="due"><span>'+ve(C)+'</span>TOPCO TOTAL DUE</div><div class="lower"><div><a href="'+Ya+'">Verify the 2027 ZIP codes for '+V+"</a><p>I confirm the service ZIP codes for this market are correct.</p>Initials ______________</div>"+wn([45,32,23],[],[oe,R,o,A].map((N,ie)=>xn([["TV","Radio","Digital","Media incl. fees"][ie],ve(Ue(N)),(C?100*Ue(N)/C:0).toFixed(2)+"%"],ie===3?"accent":"")).join(""),"split")+"</div>"+(M?"<p>Please review the proposed placements and budget. Final Fore Media will provide the final order for signature after review.</p>":"")+'<div class="sign"><div>'+(M?"Signature on final order":"Signature")+"</div><div>Date</div></div></footer>",ue+(se?"</section>":"")+"</body></html>"}function ti(u){let m=0,x=!1;for(let M of u){let{due:A}=Nt(M);m+=A??0,M.quantity&&A===null&&(x=!0)}return{amount:m,unpriced:x}}function oa(u,m,x,M,A){let oe=aa(u,m,x,!1),R=new DOMParser().parseFromString(oe,"text/html");if(R.title="Client Media Order",R.body.className="",ti(u.lines).unpriced)for(let C of R.querySelectorAll("header .accent, .due > span"))C.append(" + TBD");let o=R.createElement("style");o.textContent=M,R.head.append(o);for(let C of R.querySelectorAll("header div:nth-child(3) b:last-of-type, .summary th:last-child, .buy th:last-child"))C.textContent="TOTAL IMPs";let O=[u.lines.filter(C=>C.media==="Radio"),u.lines.filter(C=>C.media==="TV")].filter(C=>C.length);R.querySelectorAll(".air.buy").forEach((C,V)=>{C.tHead.rows[0].cells[6].textContent="START / END";let E=!1;Array.from(C.tBodies[0].rows).slice(0,-1).forEach((Q,ue)=>{let se=O[V][ue],{start:N,end:ie}=se,H=g=>g.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1");Q.cells[6].replaceChildren(H(N),R.createElement("br"),H(ie));let F=A.get(se.id);for(let{kind:g,column:W,label:P}of[{kind:"rate",column:2,label:"Edit rate"},{kind:"spots",column:5,label:"Edit scheduled weeks"},{kind:"spots",column:7,label:"Schedule spots"}]){let Te=F?.[g];if(Te==null)continue;let be=Q.cells[W],ee=R.createElement("button");if(ee.type="button",ee.className="order-edit",ee.dataset.orderEdit=g,ee.dataset.orderOffer=String(Te),ee.setAttribute("aria-label",P+" for "+se.station+" \xB7 "+se.program),ee.append(...be.childNodes),!ee.textContent?.trim()){let I=R.createElement("span");I.className="order-edit-empty",I.textContent="Set",ee.append(I)}if(be.append(ee),g==="rate"&&F?.target){let I=R.createElement("button");I.type="button",I.className="order-negotiation",I.dataset.orderEdit=g,I.dataset.orderOffer=String(Te),I.title="Proposed negotiated rate "+F.target+" \xB7 Pending approval",I.setAttribute("aria-label",I.title+" for "+se.station+" \xB7 "+se.program+". Open rate editor."),I.textContent="\u24D8",be.append(I)}}se.quantity&&Nt(se).due===null&&(Q.cells[Q.cells.length-2].textContent="TBD",E=!0)});let Z=C.tBodies[0].rows[C.tBodies[0].rows.length-1];E&&Z.cells[Z.cells.length-2].append(" + TBD")});let S=[15,19.1,10.4,8.6,12.3,8.4,7.5,9.2,9.5];for(let C of R.querySelectorAll("table.buy:not(.air)")){C.querySelectorAll("col").forEach((V,E)=>{V.style.width=S[E]+"%"});for(let V of C.tBodies[0].rows){if(V.classList.contains("subtotal"))continue;let[E,Z]=V.cells;E.textContent==="YouTube TV"&&V.classList.add("youtube"),E.textContent==="YouTube Video"&&/^In-stream\s*[/,]/i.test(Z.textContent??"")&&(Z.textContent="In-stream, in-feed + Shorts"),E.textContent==="Display"&&/300[×x]250.*160[×x]600.*728[×x]90.*320[×x]50/.test(Z.textContent??"")&&Z.replaceChildren("Ad Sizes: 300\xD7250, 160\xD7600,",R.createElement("br"),"728\xD790, 320\xD750",R.createElement("br"),"Prospecting 80%, Retargeting 20%")}}return"<!doctype html>"+R.documentElement.outerHTML}function sa(u){return JSON.stringify([u.medium,u.station,u.medium==="TV"?u.program:"",u.start,u.end,u.rotation])}function ra(u){let m=new Map;for(let x of u){if(!x.quoteStart||!x.quoteEnd||x.rate==null||x.status==="Excluded")continue;let M=sa(x);m.has(M)||m.set(M,[]),m.get(M).push(x)}return m}function ni(u,m,x,M,A){if(A||u.quoteStart<=m&&m<=u.quoteEnd&&u.days.includes(x))return u;let oe=(M.get(sa(u))??[]).filter(o=>o.quoteStart<=m&&m<=o.quoteEnd&&o.days.includes(x)),R=oe[0];return R&&oe.every(o=>o.rate===R.rate&&o.audience===R.audience)?R:null}function vt(u){return u.scheduleWindow?.days??u.days}function la(u,m,x,M,A){let oe=new Map;function R(S,C,V,E){if(!C)return;let Z=S?.id??null;oe.has(Z)||oe.set(Z,{tier:S,count:0,weekly:x.map(()=>0),dates:[],days:new Set});let Q=oe.get(Z);Q.count+=C,V!=null&&(Q.weekly[V]+=C);for(let{date:ue,day:se}of E)Q.dates.push(ue),Q.days.add(se)}let o=vt(u);x.forEach((S,C)=>{let V=S.flatMap((Q,ue)=>Q&&o.includes(ue)?[{date:Q,day:ue,tier:ni(u,Q,ue,M,A)}]:[]);for(let Q of V)R(Q.tier,m[Q.date],C,[Q]);let E=V[0]?.tier,Z=E&&V.every(({tier:Q})=>Q&&Q.rate===E.rate&&Q.audience===E.audience)?E:null;R(Z,m["week:"+C],C,V)}),R(A?u:null,m.unplaced,null,[]);let O=[...oe.values()];return{lines:O,amount:O.reduce((S,C)=>S+(C.tier?.rate??0)*C.count,0),unpriced:O.reduce((S,C)=>S+(C.tier?.rate==null?C.count:0),0),impressions:O.reduce((S,C)=>S+Math.round((C.tier?.audience??u.audience??0)*C.count),0)}}function go(u,m,x){let M=new AbortController,{signal:A}=M,oe={template:`<div class="heat-map">
<p id="researchAvailability" role="status" hidden></p>
 <div class="heat-map-header">
  <div class="heat-map-identity"><slot name="workbook-menu"></slot><h1>Austin heat map</h1></div>
  <div class="view-links" id="medium" aria-label="Medium" role="group">
   <button type="button" data-med="TV">TV<span class="media-pick-count" data-media-count="TV" aria-hidden="true" hidden></span></button>
   <button type="button" data-med="Radio">Radio<span class="media-pick-count" data-media-count="Radio" aria-hidden="true" hidden></span></button>
   <button type="button" data-med="Both" aria-label="Both broadcast media">Both<span class="media-pick-count" data-media-count="Both" aria-hidden="true" hidden></span></button>
   <button type="button" id="digitalMode" aria-controls="digitalPicker" aria-pressed="false">Digital<span class="media-pick-count" data-media-count="Digital" aria-hidden="true" hidden></span></button>
  </div>
  <div class="view-links" id="views" aria-label="Workbook view" role="group">
   <button type="button" data-view="map">Availability</button>
   <button type="button" data-view="shows">Shows by time</button>
   <button type="button" data-view="campaign" id="flightName">Campaign</button>
   <button type="button" data-view="order" aria-controls="orderPane">Order</button>
  </div>
  <slot name="workbook-market-actions"></slot>
 </div>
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
`},R=String(m.market).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");u.innerHTML="<style>"+oe.style+'</style><div id="heat-map-surface">'+oe.template.replace(/\bAustin\b/g,()=>R)+"</div>";let o=e=>u.querySelector(e),O=e=>Array.from(u.querySelectorAll(e));o("#heat-map-surface").classList.toggle("saved-order-first",!!x.savedOnly);let S=m.cards,C=S,V=m.market,E=Object.values(m.krista.picks).some(e=>e.pending),Z=e=>xe(e,"unplaced"),Q=e=>new Set(e.map(t=>T(t).row)).size,ue=e=>new Set(e.map(t=>T(t)?"line:"+T(t).row:t.id)).size;E&&o("#heat-map-surface").classList.add("tiered");let se=e=>T(e)?.timing||e.band||(e.tieredQuote&&e.quoteStart&&e.quoteEnd?ye(e.quoteStart)+"\u2013"+ye(e.quoteEnd):""),N=e=>se(e)?'<small class="frequency">'+g(se(e))+"</small>":"",ie=(e,t)=>Math.round(t*e.audience),H=e=>S.indexOf(e),F=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],g=e=>String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),W=e=>e==null?"N/A":Math.round(e).toLocaleString("en-US"),P=(e,t=!1)=>e==null?"Unknown":(e/100).toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:t||e%100?2:0,maximumFractionDigits:2}),Te=(e,t)=>t?(e===t?"100":(100*e/t).toFixed(1).replace(/\.0$/,""))+"%":"0%",be=e=>Math.floor(e/60)+"h"+(e%60?" "+e%60+"m":""),ee=e=>(Math.floor(e/60)%12||12)+(e%60?":"+String(e%60).padStart(2,"0"):"")+(e%1440>=720?" PM":" AM"),I=(e,t)=>ee(e).replace(Math.floor(e/720)===Math.floor(t/720)?/ [AP]M$/:/^$/,"")+"\u2013"+ee(t);function te(e){let t=vt(e);if(!t.length)return"Time window unavailable";let n=t.join(",")==="0,1,2,3,4"?"Mon\u2013Fri":t.length===7?"Daily":t.map(a=>F[a]).join(", ");if(e.days.length)return n+" "+I(e.start,e.end);let i=e.scheduleWindow.start;return n+(i==null?" \xB7 Time unavailable":" "+ee(i)+" \xB7 End time unknown")}let Qt=e=>e.toLowerCase().replace(/\b[a-z]/g,t=>t.toUpperCase()).replace(/\b(nbc|abc|gma|kvue|kxan)\b/gi,t=>t.toUpperCase());function da(e){return e.medium==="Radio"?e.genre||"Radio":Qt(e.program.replace(/^(KXAN|KVUE|KFOR|KOCO) +/,"").replace(/\b(?:SUN(?:DAY)?|SAT(?:URDAY)?|M-F)\b/g,"").replace(/\b(?:AT )?\d{1,4}(?:A|P)M?\b/g,"").replace(/\s*-\s*$/,"").replace(/\s+/g," ").trim()).replace("Today Shw","Today Show").replace(/ At [0-9]+$/,"")||e.program}function ii(e){return T(e)?.station||e.station}function vn(e){if(e.medium==="Radio"){let n=e.program.trim();return n&&n!==e.slot.trim()?n:e.genre||"Radio"}let t=e.program.trim();return t&&t===t.toUpperCase()?Qt(t).replace(/\b(KFOR|KWTV|KOCO|KOKH|NWTV|KTBC|KBVO|KNVA|KEYE|KXAN|KVUE|CBS|NBC|ABC|PBS|FOX)\b/gi,n=>n.toUpperCase()):t||e.station}let ce=e=>ii(e)+" \xB7 "+vn(e),X=!0,T=e=>m.krista.picks[e.id],Fe=e=>X&&!!T(e),ca='<span class="orderLabel">Order</span>',ai=e=>e.medium==="Radio"?e.station+" \xB7 "+e.genre:ce(e),Pt=e=>e.medium==="Radio"&&T(e)?.original.spotsPerDay===1&&e.days.length===5,yn=e=>T(e).timing?T(e).spots+" spots \xB7 "+T(e).timing:T(e).spots+" spots \xB7 "+T(e).weekly.join(" / ")+" by week",oi=e=>V+" order \xB7 "+ai(e)+" \xB7 "+te(e)+" \xB7 "+yn(e),pa={filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>'},si=(e,t=16)=>'<svg aria-hidden="true" width="'+t+'" height="'+t+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+pa[e]+"</svg>";for(let e of O("i[data-icon]"))e.outerHTML=si(e.dataset.icon);let ua='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.6 15.3 8l7.2 1.1-5.2 5.1 1.3 7.2-6.6-3.3-6.6 3.3 1.3-7.2L1.5 9.1 8.7 8z"/></svg>',ri=e=>new Date(Date.parse(m.campaign.start)+864e5*e).toISOString().slice(0,10),li=(Date.parse(m.campaign.end)-Date.parse(m.campaign.start))/864e5+1,ye=e=>Number(e.slice(5,7))+"/"+Number(e.slice(8)),j=Array.from({length:Math.ceil(li/7)},(e,t)=>F.map((n,i)=>t*7+i<li?ri(t*7+i):null)),yt=e=>"W"+(e+1)+" \xB7 "+ye(j[e][0])+"\u2013"+ye(j[e].filter(Boolean).at(-1)),jt=j.map((e,t)=>Object.values(m.krista.picks).some(n=>!n.pending&&e[0]>=n.start&&e[0]<=n.end)?t:-1).filter(e=>e>=0),di=ye(j[0][0])+"\u2013"+ye(j.at(-1).filter(Boolean).at(-1))+" \xB7 "+m.year,nt=e=>G.dates[e.id]||{},xe=(e,t)=>nt(e)[t]||0,Qe=e=>"week:"+e,Dt=(e,t)=>xe(e,Qe(t)),Gt=(e,t)=>Dt(e,t)+z(j[t],n=>xe(e,n)),_t=e=>z(Object.values(nt(e)),t=>t),Yt=()=>S.filter(e=>Cn(e)&&_t(e)),ci=ra(S),kt=(e,t=nt(e))=>la(e,t,j,ci,!!T(e)),Rt=(e,t)=>t?e?P(e,!0)+" + TBD":"TBD":P(e,!0),Pe="map",ge=null,D=()=>Pe==="campaign",Ge=(e,t)=>T(e)?.weekly[(Date.parse(j[t][0])-Date.parse(T(e)?.start))/6048e5]||0;function pi(){let e={};for(let t of S.filter(T)){e[t.id]={};let n=T(t).assignments;if(n){Object.assign(e[t.id],n.dated);for(let[i,a]of j.entries()){let d=n.weekly[a[0]];d&&(e[t.id][Qe(i)]=d)}n.pending&&(e[t.id].unplaced=n.pending);continue}if(T(t).pending){e[t.id].unplaced=T(t).spots;continue}j.forEach((i,a)=>{let d=Ge(t,a);if(d)if(Pt(t))for(let l of t.days)e[t.id][i[l]]=1;else t.days.length===1?e[t.id][i[t.days[0]]]=d:e[t.id][Qe(a)]=d})}return e}let St=!1;function ha(e){let t=Math.max(1,...e.flatMap(i=>j.map((a,d)=>Gt(i,d)*je(i)))),n=e.map(i=>kt(i).lines);return'<div class="programScroll"><div class="programMatrix'+(e.length?"":" emptySchedule")+'" role="group" aria-label="Weekly spot counts"><b>Week of</b>'+e.map(i=>'<button class="colName" data-line="'+H(i)+'" title="'+g(ce(i)+" \xB7 "+te(i)+" \xB7 "+P(i.rate))+'"><strong>'+g(ii(i))+'</strong><small class="scheduleTitle">'+g(vn(i))+"</small><small>"+g(te(i))+"</small>"+(E?"<small>"+P(i.rate)+"</small>":"")+"</button>").join("")+"<b>Spots</b>"+(X?'<b title="Original weekly spot totals">Order</b>':"")+(e.some(Z)||X&&he.some(i=>T(i)?.pending)?'<b class="openWeeks">Week TBD</b>'+e.map(i=>'<button class="slot openWeeks" data-line="'+H(i)+'" title="Assign weeks for '+g(ce(i))+'">'+(Z(i)||"\xB7")+"</button>").join("")+'<b class="openWeeks">'+z(e,Z)+"</b>"+(X?'<b class="compareK">'+z(he,i=>T(i)?.pending?T(i).spots:0)+"</b>":""):"")+j.map((i,a)=>{let d=e.map(l=>Gt(l,a));return'<button class="weekKey '+(jt.includes(a)?"base":"")+'" data-week="'+a+'"><strong>W'+(a+1)+"</strong> "+ye(i[0])+"</button>"+e.map((l,p)=>{let c=d[p],s=Ge(l,a),r=z(n[p],f=>(f.tier?.rate??0)*f.weekly[a]),h=z(n[p],f=>f.tier?.rate==null?f.weekly[a]:0);return'<button data-line="'+H(l)+'" data-period="'+a+'" class="slot '+(c?"booked":"")+(X&&s?" outlined":"")+'" title="'+g(ce(l)+" \xB7 "+yt(a)+" \xB7 "+c+" spots this week \xB7 "+Rt(r,h)+(X?" \xB7 Original "+s:""))+'" style="'+an(c*je(l)*2/t)+'">'+(c?c+'<span class="wkUnit">/wk</span>':"")+"</button>"}).join("")+'<button class="weekTotal" data-week="'+a+'">'+z(d,l=>l)+"</button>"+(X?'<b class="compareK">'+(z(he,l=>Ge(l,a))||"\xB7")+"</b>":"")}).join("")+"</div></div>"}function Et(e,t=null){if(lt(),Ve=!1,e!=="shows"&&(mt="heat"),e==="shows"&&Pe==="map"&&ze){let n=me.find(i=>i.key===ze);n&&(Kn=Y,pe=null,ut=n.start,At=n.day)}Pe=e,ge=t,ze=null,o("#list").scrollTop=0,o("#grid").scrollTop=0,fe()}o("#flightName").textContent="Campaign \xB7 "+j.length+" weeks",o("#views").onclick=e=>{let t=e.target.closest("[data-view]")?.dataset.view;t&&(t==="order"?(Pe==="shows"&&(Pe="map"),mt="order",fe()):Et(t),t!=="shows"&&getComputedStyle(o("#paneDivider")).display==="none"?ui(o("#previewPane")):window.scrollTo({top:0,behavior:"instant"}))};function ui(e){let t=o(".heat-map-header"),n=parseFloat(getComputedStyle(t).top)+t.getBoundingClientRect().height+8;window.scrollBy({top:e.getBoundingClientRect().top-n,behavior:"instant"})}o("#returnWeeks").onclick=()=>Et("campaign"),o("#weekSelect").innerHTML=j.map((e,t)=>'<option value="'+t+'">'+yt(t)+"</option>").join(""),o("#weekSelect").onchange=e=>Et("campaign",+e.target.value),o("#screen").onchange=()=>{qt(),fe()};function hi(){let e=Yt().sort((f,w)=>(T(f)?.row??99)-(T(w)?.row??99)),t=he.filter(Fe),n=j.map((f,w)=>f.map((y,v)=>{let L=e.filter(ae=>xe(ae,y)),K=z(L,ae=>xe(ae,y)),q=z(L,ae=>xe(ae,y)*je(ae));return{date:y,n:K,score:q,rows:L,i:w,j:v}})),i=Math.max(2,...n.flat().map(f=>f.score)),a=j.map((f,w)=>z(e,y=>Gt(y,w))),d=e.map(f=>kt(f)),l=Rt(z(d,f=>f.amount),z(d,f=>f.unpriced)),p=z(d,f=>f.impressions),c=z(e,Z),s=e.filter(f=>f.status!=="Eligible"),r=[[E?"Dated weeks":"Active weeks",a.filter(Boolean).length+" <small>of "+j.length+"</small>"],["Spots",W(z(a,f=>f)+c)],["Est. impressions",W(p)+(e.some(f=>!f.audience)?"<small> known only</small>":"")],["Broadcast cost",l]];o("#metrics").innerHTML=r.map(([f,w])=>'<div class="metric"><span>'+f+"</span><b>"+w+"</b></div>").join(""),o("#campaign").innerHTML='<div class="bar calendarHead"><div class="switch"><button data-mode="program" aria-pressed="'+!St+'">By program</button><button data-mode="day" aria-pressed="'+St+'">By day</button></div><button id="manage" class="link">Scheduled lines ('+e.length+")</button></div>"+(St?'<div class="weekMatrix '+(X?"withK":"")+'"><b>Week of</b>'+F.map(f=>"<b>"+f+"</b>").join("")+'<b title="Weekly spots without assigned weekdays">Not scheduled</b><b>Spots</b>'+(X?'<b title="Order spots per week">Order</b>':"")+n.map((f,w)=>{let y=z(t,v=>Ge(v,w));return'<button class="weekKey '+(jt.includes(w)?"base":"")+'" data-week="'+w+'" title="Open '+yt(w)+'"><strong>W'+(w+1)+"</strong> "+ye(f[0].date)+"</button>"+f.map(v=>{if(!v.date)return'<span aria-hidden="true"></span>';let L=F[v.j]+" "+ye(v.date)+" \xB7 "+v.n+" spots"+v.rows.map(K=>" \xB7 "+ce(K)+" \xD7 "+xe(K,v.date)).join("");return'<button class="slot '+(v.n?"booked":"")+'" data-viewday="'+v.j+'" data-week="'+w+'" style="'+an(v.score*2/i)+'" title="'+g(L)+'" aria-label="'+g(L)+'"><small>'+Number(v.date.slice(8))+"</small><b>"+(v.n||"")+"</b></button>"}).join("")+'<button class="openSpots" data-openweek="'+w+'">'+(z(e,v=>Dt(v,w))||"\xB7")+'</button><button class="weekTotal" data-week="'+w+'">'+a[w]+"</button>"+(X?'<b class="compareK">'+(y||"\xB7")+"</b>":"")}).join("")+"</div>":ha(e));let h=o(".programMatrix");if(h){let f=e.length?[E?"65px":"83px","repeat("+e.length+", minmax(124px,1fr))",E?"34px":"46px"]:["minmax(88px,1fr)","minmax(50px,1fr)"];X&&f.push(e.length?"42px":"minmax(50px,1fr)"),h.style.gridTemplateColumns=f.join(" ")}o("#manage").onclick=()=>kn(e),o("#readout").innerHTML=c?"<strong>"+c+" spots need weeks</strong> \xB7 Included in totals. "+(St?"Choose Scheduled lines to assign weeks.":"Click a Week TBD count to assign dates."):e.length?(St?"<strong>Daily spots</strong> \xB7 Not scheduled spots count toward the week without a day assigned. Select a date to edit it.":"<strong>Spots per week</strong> \xB7 Click a count to edit or a week to see the hourly map. Empty weeks have no broadcast.")+(s.length?" "+s.length+" need review.":""):"<strong>No "+(Y==="Both"?"broadcast":g(Y))+" spots scheduled.</strong> Choose Schedule spots on an offer.",o("#source").innerHTML=E?"<span>Pink marks dated order weeks. Not scheduled spots still count toward their week.</span><span>Local draft \xB7 "+Y+"</span>":"<span>Pink marks the original broadcast weeks."+(X?" Order shows the original weekly totals.":"")+"</span><span>Local draft \xB7 "+Y+"</span>"}o("#campaign").onclick=e=>{if(e.target.dataset.openweek!=null){kn(Yt().filter(d=>Dt(d,+e.target.dataset.openweek)));return}let t=e.target.closest("[data-mode]");if(t){St=t.dataset.mode==="day",hi();return}let n=e.target.closest("[data-line]");if(n){it(S[+n.dataset.line],{period:n.dataset.period==null?null:+n.dataset.period});return}let i=e.target.closest("[data-week]");if(!i)return;let a=Number(i.dataset.week);i.dataset.viewday==null?Et("campaign",a):ga(a,+i.dataset.viewday)};function kn(e){We("Scheduled lines \xB7 "+Y,e.length?"<p>Choose a program to edit its dates. Research filters do not remove scheduled spots.</p><table><tr><th>Program</th><th>Weekly spots</th><th>Spots</th><th>Cost</th></tr>"+e.map(t=>{let{amount:n,unpriced:i}=kt(t);return'<tr><td><button class="link" data-edit="'+H(t)+'">'+g(ce(t))+"</button><small>"+te(t)+" \xB7 "+g(t.status)+"</small></td><td>"+(Z(t)?Z(t)+" need weeks \xB7 ":"")+j.map((a,d)=>Gt(t,d)).join(" / ")+"</td><td>"+_t(t)+"</td><td>"+Rt(n,i)+"</td></tr>"}).join("")+"</table>":"<p>Choose Schedule spots on an offer or click a calendar date.</p>",[["Close",we]]);for(let t of O("[data-edit]"))t.onclick=()=>it(S[+t.dataset.edit])}function ga(e,t){let n=j[e][t],i=he.filter(a=>vt(a).includes(t)&&a.status!=="Excluded"&&(xe(a,n)||Ft.includes(a))).sort((a,d)=>xe(d,n)-xe(a,n)||a.start-d.start||d.audience-a.audience);We(F[t]+" "+ye(n)+" \xB7 Week "+(e+1),"<p>Scheduled lines first, then checked offers that air on this weekday. Choose one to review the date and quantity.</p>"+(i.length?"<table><tr><th>Program</th><th>Time</th><th>Rate</th><th>Spots</th><th></th></tr>"+i.map(a=>"<tr><td>"+g(ce(a))+"<small>"+g(a.status)+"</small></td><td>"+te(a)+"</td><td>"+P(a.rate)+"</td><td>"+xe(a,n)+'</td><td><button class="link" data-daily="'+H(a)+'">'+(xe(a,n)?"Edit":"+ Add")+"</button></td></tr>").join("")+"</table>":"<p>No checked, schedulable programs. Check your filters or select a different day.</p>"),[["Back",we],["See week",()=>{we(),Et("campaign",e)},!0]]);for(let a of O("[data-daily]"))a.onclick=()=>it(S[+a.dataset.daily],{preferred:n})}function it(e,{preferred:t,period:n=null,session:i=new Map}={}){if(e.fixed){We("Saved placement","<p>Use Edit order above the heat map to change this placement.</p>",[["Close",we]]);return}if(e.fixed||e.status==="Excluded")return Be(e);let a=T(e),d=!a&&!!(e.quoteStart&&e.quoteEnd&&e.rate!=null),l=a?.original.start||(d?e.quoteStart:m.campaign.start),p=a?.original.end||(d?e.quoteEnd:m.campaign.end),c=i.get(e)??{...nt(e)};i.set(e,c);let s=()=>[...i].flatMap(([b,k])=>{let B=Object.fromEntries(Object.entries(k).filter(([,de])=>de>0)),U=nt(b),$=Object.keys(B);return $.length!==Object.keys(U).length||$.some(de=>B[de]!==U[de])||b===e&&$.length&&!re(b)?[{offer:b,dates:B}]:[]});if(t&&t>=l&&t<=p&&vt(e).includes(j.find(b=>b.includes(t))?.indexOf(t))&&!c[t]){c[t]=1;let b=Qe(j.findIndex(k=>k.includes(t)));c[b]?c[b]--:c.unplaced&&c.unplaced--}let r=vt(e),h=r.length>0,f=b=>b.filter((k,B)=>k&&k>=l&&k<=p&&r.includes(B)),w=j.map((b,k)=>'<option value="'+k+'">'+yt(k)+"</option>").join(""),y=a?[e]:S.filter(b=>b===e||b.station===e.station&&b.medium===e.medium&&(e.medium==="Radio"||b.program===e.program)&&!T(b)&&!b.fixed&&b.status!=="Excluded"&&b.days.length),v=y.map(b=>'<option value="'+H(b)+'" '+(b===e?"selected":"")+">"+g(te(b)+" \xB7 "+P(b.rate,!0)+" \xB7 "+(b.flight||"Dates unconfirmed"))+"</option>").join(""),L=j.map((b,k)=>'<strong class="'+(k===n?"target ":"")+((E?Ge(e,k)>0:jt.includes(k))?"base":"")+'">'+yt(k)+"</strong>"+b.map((B,U)=>{if(!f(b).includes(B))return'<span class="na">\xB7</span>';let $=F[U]+" "+ye(B)+" spots",Ce=ni(e,B,U,ci,!!a),de=Ce?P(Ce.rate,!0):"Rate TBD";return'<label class="scheduledDate"><input type="number" min="0" step="1" placeholder="0" data-date="'+B+'" title="'+$+" \xB7 "+de+' per spot" aria-label="'+$+'" class="'+(B===t?"target":"")+'">'+(Ce?.rate===e.rate?"":'<small class="dateRate">'+de+"</small>")+"</label>"}).join("")+(h&&f(b).length?'<input type="number" min="0" step="1" placeholder="0" data-date="'+Qe(k)+'" aria-label="Not scheduled spots for week '+(k+1)+'">':'<span class="na">\xB7</span>')+'<b id="sum'+k+'"></b>'+(a?'<small class="compareK">'+(Ge(e,k)||"\xB7")+"</small>":"")).join("");We("Schedule \xB7 "+ce(e),"<p>"+g(te(e))+(Pt(e)?" \xB7 <b>1 each weekday \xB7 5 per week</b>":"")+" \xB7 "+P(e.rate,!0)+" per spot \xB7 Submitted flight "+g(e.flight||"Dates unconfirmed")+"</p>"+(y.length>1?'<label class="scheduleQuote">Station quote <select id="scheduleQuote">'+v+"</select></label>":"")+(e.status==="Eligible"?"":'<p class="note">Research draft only \xB7 '+g(e.status)+" \xB7 "+g(e.why.join(". "))+"</p>")+(a?.pending?'<div class="pendingEdit"><label>Week TBD <input type="number" min="0" step="1" data-date="unplaced" placeholder="0"></label><span>Order \xB7 '+a.timing+"<br>Adding spots to weeks draws from this count first.</span></div>":"")+'<div class="applyLine"><label>Spots / week<input type="number" min="0" step="1" id="pace" value="'+(a?.weekly.find(Boolean)||1)+'"></label><label>From<select id="fromW">'+w+'</select></label><label>Through<select id="toW">'+w+'</select></label><label>Repeat<select id="skip"><option value="1">Weekly</option><option value="2">Every other week</option></select></label><button class="secondary" id="fill">Fill weeks</button></div><div class="bar"><small>Not scheduled spots count toward the weekly total. Enter a number under a day to assign them.</small><div class="inline">'+(a?'<button class="link" id="matchK">Use order counts</button>':"")+'<button class="link" id="zero">Clear dates</button></div></div><div class="editMatrix '+(a?"withK":"")+'"><b>Week</b>'+F.map(b=>"<b>"+b+"</b>").join("")+'<b title="Spots without a specified weekday">Not scheduled</b><b>Total</b>'+(a?'<b title="Order spots per week">Order</b>':"")+L+'</div><div id="estimate"></div><p id="timing"></p><p id="scheduleSaveStatus" role="status"></p>'+(a||d?"<small>Saving updates the market order.</small>":"<small>The database is missing a verified rate or flight for this quote. You can preview the schedule here.</small>"),[["Cancel",we],[a?"Save schedule":d?"Add to order":"Preview schedule",Xn,!0]]);let K=O("[data-date]"),q=o("#actions .primary"),ae=!0,Ne=!1;if(o("#toW").value=String(jt.at(-1)??j.length-1),a?.pending)for(let b of[o("#fromW"),o("#toW")])b.insertBefore(new Option("Choose week",""),b.firstChild),b.value="";else a&&E&&(o("#fromW").value=String(j.findIndex((b,k)=>Ge(e,k))),o("#toW").value=String(j.findLastIndex((b,k)=>Ge(e,k))));if(t||ge!=null||n!=null){let b=t?j.findIndex(k=>k.includes(t)):n??ge;o("#fromW").value=o("#toW").value=String(b)}function Ke(){let b=K.every(J=>J.validity.valid&&(J.value===""||Number.isSafeInteger(J.valueAsNumber))),k=j.map((J,Bt)=>{let ea=z(J,$a=>c[$a]||0)+(c[Qe(Bt)]||0),Ua=o("#sum"+Bt);return Ua.textContent=ea,ea}),B=z(k,J=>J)+(c.unplaced||0),U=kt(e,c),$=new Map(s().map(({offer:J,dates:Bt})=>[J,Bt])),Ce=S.filter(J=>Cn(J)&&(re(J)||$.has(J))).map(J=>kt(J,$.get(J)??nt(J))),de=Rt(U.amount,U.unpriced),$t=Rt(z(Ce,J=>J.amount),z(Ce,J=>J.unpriced));ae=b&&Number.isSafeInteger(B)&&Number.isSafeInteger(U.amount),q.disabled=Ne||!ae||d&&(!B||U.unpriced>0)||!a&&!re(e)&&!$.size;let Ji=k.filter(Boolean).length;o("#estimate").innerHTML="<b>"+W(B)+" "+(B===1?"spot":"spots")+" \xB7 "+Ji+" "+(Ji===1?"week":"weeks")+(c.unplaced?" assigned \xB7 "+c.unplaced+" TBD":"")+"</b><span>"+W(U.impressions)+" est. impressions</span><b>"+de+" line</b><span>"+$t+" "+(Y==="Both"?"broadcast":Y)+" draft</span>";let wt=[];(!b||!Number.isSafeInteger(B)||!Number.isSafeInteger(U.amount))&&wt.push("Enter whole, nonnegative spot counts within range."),!E&&k.some((J,Bt)=>J>0&&!jt.includes(Bt))&&wt.push("Extends beyond the original broadcast weeks."),c.unplaced&&wt.push(c.unplaced+" spots still need a week."),a?.pending&&B!==a.spots&&wt.push("Draft quantity changed from "+a.spots+" to "+B+" spots."),U.unpriced&&wt.push(W(U.unpriced)+(U.unpriced===1?" spot needs":" spots need")+" a confirmed rate."),e.audience||wt.push("No usable audience estimate."),o("#timing").textContent=wt.join(" ")||"Confirm inventory and rate validity before buying."}let Me=o("#scheduleQuote");Me&&(Me.onchange=()=>{if(!ae){Me.value=String(H(e));return}let b=S[Number(Me.value)];we(),it(b,{session:i})});function bt(){for(let b of K)b.value=c[b.dataset.date]||"";Ke()}function xt(b,k){let B=f(j[b]);B.forEach(U=>c[U]=0),c[Qe(b)]=0,B.length===1?c[B[0]]=k:B.length>1&&(c[Qe(b)]=k)}o("#fill").onclick=()=>{let b=+o("#fromW").value,k=+o("#toW").value,B=o("#pace");if(!o("#fromW").value||!o("#toW").value||b>k||!B.value||!B.validity.valid||!Number.isSafeInteger(B.valueAsNumber)){o("#timing").textContent="Check your week range and spots per week.";return}let U=z(Object.values(c),$=>$);for(let $=b;$<=k;$++)xt($,($-b)%Number(o("#skip").value)===0?B.valueAsNumber:0);c.unplaced&&(c.unplaced=Math.max(0,c.unplaced-Math.max(0,z(Object.values(c),$=>$)-U))),bt()},o("#zero").onclick=()=>{let b=z(Object.values(c),k=>k);j.forEach((k,B)=>xt(B,0)),delete c.unplaced,a?.pending&&(c.unplaced=b),bt()},a&&(o("#matchK").onclick=()=>{j.forEach((b,k)=>xt(k,0)),delete c.unplaced,Object.assign(c,pi()[e.id]),bt()});for(let b of K)b.oninput=()=>{let k=b.dataset.date,B=b.valueAsNumber||0,U=B-(c[k]||0),$=Qe(j.findIndex(de=>de.includes(k))),Ce=Math.max(0,Math.min(c[$]||0,U));c[$]&&U>0&&(c[$]=Math.max(0,c[$]-U),K.find(de=>de.dataset.date===$).value=c[$]||""),k!=="unplaced"&&U>Ce&&c.unplaced&&(c.unplaced=Math.max(0,c.unplaced-U+Ce),K.find(de=>de.dataset.date==="unplaced").value=c.unplaced||""),c[k]=B,Ke()};async function Xn(){if(a||d){if(Ne||q.disabled)return;Ne=!0,dn(!0),x.onEditing(!0);let b=o("#scheduleSaveStatus");b.textContent="Saving schedule\u2026";let k={},B={};for(let[de,$t]of Object.entries(c))$t<=0||de==="unplaced"||(de.startsWith("week:")?B[j[Number(de.slice(5))][0]]=$t:k[de]=$t);let U={dated:k,weekly:B,pending:c.unplaced||void 0},$=a?{kind:"schedule",lineId:a.original.id,spots:U}:{kind:"add",media:e.medium,rowId:e.record.slice(e.medium.length+1),start:e.quoteStart,end:e.quoteEnd,rate:e.rate,spots:U},Ce=await x.saveBroadcast($);if(x.onEditing(!1),dn(!1),Ne=!1,Ce){b.textContent=Ce,Ke();return}we();return}we(),ke(()=>{for(let{offer:b,dates:k}of s())Object.keys(k).length?(G.dates[b.id]=k,He([b],!0)):delete G.dates[b.id]},"Schedule updated")}bt(),t&&K.find(b=>b.dataset.date===t)?.focus()}let gi=pi(),mi=["TV","Radio","Both"],ma=()=>({on:S.filter(T).map(H),digitalOn:m.digital.map(e=>e.id),dates:structuredClone(gi),ratings:{},negotiations:{},filters:{TV:{},Radio:{},Both:{}}});function fa(e){if(!Array.isArray(e))return e??{};let[t,n]=e;return{...t?{audience:{min:t}}:{},...n?{cpm:{max:n}}:{}}}let Sn=e=>Number.isSafeInteger(e)&&e>0?e:null;function ba(e){return Object.fromEntries(Object.entries(e??{}).map(([t,n])=>[t,{proposed:n?.pending===!1?null:Sn(n?.proposed)}]))}let G=ma(),Y="Both",_="Audience",_e="audience",Xt=-1,ze=null,me=[],Le=[],he=[],Ft=[],no={},Zt=!1,Mn="ff-workbook-"+m.marketId+"-order-windows-v3-"+m.source+"-"+m.krista.revision;try{let e=x.savedOnly?null:JSON.parse(localStorage.getItem(Mn));e?.state?.dates&&Array.isArray(e.state.on)&&e.state.on.every(t=>C.includes(S[t]))&&Object.values(e.state.ratings).every(t=>[1,2,3].includes(t))&&(G={...e.state,digitalOn:Array.isArray(e.state.digitalOn)?m.digital.filter(t=>e.state.digitalOn.includes(t.id)).map(t=>t.id):G.digitalOn,negotiations:ba(e.state.negotiations),filters:Object.fromEntries(mi.map(t=>[t,fa(e.state.filters?.[t])]))},Y=mi.includes(e.med)?e.med:"TV"),Zt=!0}catch{}let Jt=e=>G.negotiations[e.id],It=e=>!e.fixed&&e.status!=="Excluded",fi=e=>e.quote??e.rate,en=e=>It(e)?Jt(e)?Jt(e).proposed:Sn(e.negotiationTarget):null,at=e=>en(e)!=null?"Negotiate":e.status;function tn(){try{localStorage.setItem(Mn,JSON.stringify({state:G,med:Y})),Zt=!0}catch{Zt=!1}}function ke(e,t){e(),_i(),tn(),fe(),t&&(o("#live").textContent=t)}let Cn=e=>Y==="Both"||e.medium===Y,Xe=e=>G.ratings[H(e)]||2,bi=e=>[0,.6,1,1.4][Xe(e)],je=(e,t=_)=>{let n=e.components.audience/50,i=e.components.efficiency/50;return t==="Rate"?e.components.price/50:t==="Audience"?n:t==="CPM"?i:t==="Quality"?bi(e):bi(e)*(n+i)/2},ot=e=>{let t=o("#screen").value;if(t&&(t==="Scheduled"?!_t(e):at(e)!==t))return!1;let n=G.filters[Y];return nn(e.audience,n.audience)&&nn(e.rate,n.rate,100)&&nn(e.cpm==null?null:Math.round(e.cpm),n.cpm,100)&&nn(Xe(e),n.stars)};function nn(e,t,n=1){return!t?.min&&!t?.max?!0:e!=null&&(!t.min||e>=Math.round(Number(t.min)*n))&&(!t.max||e<=Math.round(Number(t.max)*n))}let re=e=>G.on.includes(H(e)),z=(e,t)=>e.reduce((n,i)=>n+t(i),0),xi=e=>Math.max(0,...e.map(t=>je(t,"Blend"))),Tn=[[0,[246,238,251]],[.42,[211,182,239]],[.67,[146,85,187]],[.87,[177,19,135]],[1,[229,26,102]],[1.27,[255,126,65]],[1.7,[255,205,64]],[4,[255,250,156]]];function an(e){let t=Math.min(4,Math.max(0,e)),n=Math.max(1,Tn.findIndex(s=>s[0]>=t)),[i,a]=Tn[n-1],[d,l]=Tn[n],p=a.map((s,r)=>Math.round(s+(l[r]-s)*(t-i)/(d-i))),c=p.map(s=>s/255).reduce((s,r,h)=>s+[.2126,.7152,.0722][h]*(r<.04045?r/12.92:((r+.055)/1.055)**2.4),0);return"--heat:rgb("+p.join(",")+");--fg:"+(c>.182?"#100817":"white")}function on(e,t,n){let i=ge*7+t-+(n>=0&&e.start>n);return i>=0?xe(e,ri(i)):0}function wi(e){let t=e.filter(s=>!s.rotation),n=e.filter(s=>s.rotation),i=t.filter(s=>s.end>1440),a=i.length?0:Math.min(...t.map(s=>s.start)),d=i.length?1440:Math.max(...t.map(s=>s.end)),l=new Set(t.flatMap(s=>s.end>1440?[0,s.end-1440,s.start,1440]:[s.start,s.end]));for(let s=60*Math.ceil(a/60);s<d;s+=60)l.add(s);let p=[...l].sort((s,r)=>s-r),c=[];for(let s=0;s<p.length-1;s++){let r=p[s],h=p[s+1],f=t.filter(y=>y.start<=r&&y.end>=h||y.end>=1440+h);if(!f.length&&c.at(-1)?.empty){c.at(-1).end=h;continue}let w=F.map((y,v)=>{let L=f.filter(q=>q.days.includes(q.start>r?(v+6)%7:v)),K=L.filter(q=>D()?on(q,v,r)>0:zn().includes(q));return{key:v+"-"+r,day:v,start:r,end:h,opts:L,on:K,score:z(K,q=>je(q)*(D()?on(q,v,r):1)),duration:h-r,name:y+" "+I(r,h)}});c.push({start:r,end:h,cells:w,empty:!f.length})}return n.length&&c.push({rotation:!0,start:-1,cells:F.map((s,r)=>{let h=n.filter(w=>w.days.includes(r)),f=h.filter(w=>D()?xe(w,j[ge][r])>0:zn().includes(w));return{key:r+"-ros",day:r,start:-1,opts:h,on:f,score:z(f,w=>je(w)),duration:0,name:s+" \xB7 Run of schedule, time unspecified"}})}),c}function xa(e){let t=e.filter(c=>c.opts.length),n=z(t,c=>c.duration),i=z(t,c=>c.on.length?c.duration:0),a=z(t,c=>c.on.length>1?c.duration:0),d=z(t,c=>c.duration*xi(c.on)),l=z(t,c=>c.duration*xi(c.opts)),p=z(t,c=>c.duration*+(z(c.on,s=>je(s,"Blend"))>=1));return{minutes:n,covered:i,overlap:a,hot:p,retained:Te(d,l)}}let De=!1,zn=()=>De?Ft:he,Mt=e=>_==="Audience"?e.audience:_==="Rate"?e.rate:_==="CPM"?e.cpm:_==="Quality"?Xe(e):je(e),st=()=>_==="Rate"||_==="CPM";function Ln(e){return e.slice().sort((n,i)=>+(Mt(n)==null)-+(Mt(i)==null)||(st()?1:-1)*(Mt(n)-Mt(i))||i.audience-n.audience)}function wa(e){let t=new Map;for(let n of e){let i=n.medium+"|"+n.station,a=t.get(i);(!a||n.audience>0&&(!a.audience||n.end-n.start<a.end-a.start||n.end-n.start===a.end-a.start&&n.audience>a.audience))&&t.set(i,n)}return Array.from(t.values())}let va=e=>e>=1e3?+(e/1e3).toFixed(1)+"k":W(e);function sn(e){return e.length?_==="Audience"?e.some(t=>t.audience>0)?z(wa(e),t=>t.audience):null:st()?Ln(e).map(Mt).find(t=>t>0)??null:z(e,Mt):null}function An(e){let t=sn(e);return t==null?0:st()?1/t:t}function Ye(e,t=!1){return e==null?"\u2013":_==="Audience"?t?va(e):W(e):st()?P(e):Number(e.toFixed(1))+(_==="Quality"?" \u2605":" pts")}let Ze={Audience:"Audience",CPM:"Lowest CPM",Rate:"Lowest rate",Quality:"Quality",Blend:"Blend"},On={Audience:E?"One estimate per station. Uses the narrowest measured window and the higher audience for tied windows. Audiences can overlap.":"Estimated audience per spot, counted once per station. People may overlap.",CPM:"Lowest known CPM per window. Warmer colors mean lower cost.",Rate:"Lowest available spot price per window, using negotiated rates when available.",Quality:"Total quality stars across programs in each window.",Blend:"Audience and CPM efficiency weighted by your stars. Overlapping programs add heat."},Bn=e=>e.opts.filter(t=>Fe(t)&&(!D()||Ge(t,ge)>0&&(t.days.length===1||Pt(t)))),Ht=!0,Ct=new Map,Ie={total:0,covered:0};function ya(e,t,n){Ct=new Map,Ie={total:0,covered:0};for(let i of e){i.checks=De?i.on:i.opts.filter(re),i.top=i.duration>0&&i.marketScore>0&&i.marketScore>=n*.8,i.top&&(Ie.total+=i.duration,i.checks.length&&(Ie.covered+=i.duration)),i.tint=t(i.marketScore);for(let a of i.opts){Ct.has(a)||Ct.set(a,new Map);let d=Ct.get(a);d.has(i.day)||d.set(i.day,[]);let l=d.get(i.day),p=l.at(-1);p&&p.end===i.start&&p.tint===i.tint&&p.value===i.marketValue?(p.end=i.end,p.duration+=i.duration):l.push({start:i.start,end:i.end,duration:i.duration||1,tint:i.tint,value:i.marketValue})}}}function ka(e){if(D()||!Ct.has(e))return"";let t=new Map;for(let[a,d]of Ct.get(e)){let l=d.map(p=>[p.tint,p.duration,p.value].join("|")).join("/");t.has(l)||t.set(l,{parts:d,days:[]}),t.get(l).days.push(F[a])}let n=Array.from(t.values()),i=n.map(a=>a.days.join(", ")+" \xB7 "+a.parts.map(d=>(e.rotation?"ROS":I(d.start,d.end))+" "+Ye(d.value)).join(" / ")).join(`
`);return'<span class="timeBands" title="'+g(Ze[_]+" for all offers \xB7 "+i)+'" aria-hidden="true">'+n.map(a=>'<span class="heatTrack">'+a.parts.map(d=>'<span class="heatPart" style="'+d.tint+";flex:"+d.duration+'"></span>').join("")+"</span>").join("")+"</span>"}function vi(){let e=o("#heatSwitch");e.setAttribute("aria-pressed",String(Ht)),e.setAttribute("title",Ht?"Fade heat colors to see checked windows":"Restore full heat colors"),o("#week").classList.toggle("faded",!D()&&!Ht),o("#week").classList.toggle("availability",!D())}o("#heatSwitch").onclick=()=>{Ht=!Ht,vi()};function Sa(e){return D()||!e.checks.length?"":'<span class="checkedCount" aria-hidden="true">'+ue(e.checks)+"</span>"}function yi(){return be(Ie.covered)+" of "+be(Ie.total)+" with a checked show. Top times score at least 80% of the market peak on this layer. This measures program windows, not booked spots."}function Ma(e){let t=zn(),i=e.filter(d=>d.duration&&d.on.length&&d.value!=null).reduce((d,l)=>!d||l.score>d.score?l:d,null),a=[[De?"Checked on map":"All offers",t.length,"TV and radio windows in this view"],[_==="Audience"?"Peak audience":st()?Ze[_]:"Peak "+_.toLowerCase(),i?Ye(i.value):"\u2013",On[_]],["Top window",i?"<small>"+i.name+"</small>":"\u2013","First occurrence if several windows tie"],["Top time covered",Ie.total?Te(Ie.covered,Ie.total):"\u2013",yi()]];o("#metrics").innerHTML=a.map(([d,l,p])=>'<div class="metric" title="'+g(p)+'"><span>'+d+"</span><b>"+l+"</b></div>").join("")}function Ca(){let e=wi(he);if(me=e.filter(r=>!r.empty).flatMap(r=>r.cells),!D())for(let r of me)r.marketValue=sn(r.opts),r.marketScore=An(r.opts),r.value=De?sn(r.on):r.marketValue,r.score=De?An(r.on):r.marketScore;let t=Math.max(1e-9,...me.filter(r=>r.duration).map(r=>D()?r.score:r.marketScore)),n=r=>an(Math.min(2.5,2.5*Math.pow(r/t,.75)));D()||(ya(me,n,t),Ma(me));let i=new Map,a=new Set;if(D())for(let r=0;r<7;r++){let h=null;for(let f of e){let w=f.cells[r];if(!w?.on.length||f.rotation||f.empty){h=null;continue}if(h&&h.on.length===w.on.length&&h.on.every((y,v)=>w.on[v]===y)){let y=i.get(h.key);y.height++,y.end=w.end;for(let v of w.opts)h.opts.includes(v)||h.opts.push(v);a.add(w.key)}else h=w,i.set(w.key,{height:1,end:w.end})}}o("#krista").setAttribute("aria-pressed",String(X)),o("#pickedList").hidden=!X;let d=he.filter(Fe).length;o("#pickedList").textContent="View "+d+(E?" rate rows":d===1?" pick":" picks");let l=X&&!D()&&me.every(r=>{let h=Bn(r);return h.length===r.checks.length&&h.every(f=>r.checks.includes(f))}),p=["21px"],c='<div class="time" title="Central time">CT</div>'+F.map((r,h)=>(h===5?"<div></div>":"")+'<div class="day '+(h>=5?"end ":"")+'" data-day="'+h+'">'+r+"</div>").join("");for(let r of e){if(r.empty){p.push("14px"),c+='<div></div><div class="break">'+I(r.start,r.end)+"</div>";continue}p.push("minmax(19px,1fr)"),c+='<div class="time" data-time="'+r.start+'" title="'+(r.rotation?"Run of schedule":I(r.start,r.end))+'">'+(r.rotation?"ROS":ee(r.start))+"</div>";for(let h of r.cells){if(h.day===5&&(c+="<div></div>"),!h.opts.length){c+='<div class="void" aria-hidden="true"></div>';continue}if(a.has(h.key))continue;let f=i.get(h.key);f&&(h.name=F[h.day]+" "+I(h.start,f.end));let w=Bn(h),y=D()?z(h.on,ae=>on(ae,h.day,h.start)):0,v=D()?y?y+(y===1?" spot":" spots"):"":Ye(h.value,!0),L=[h.name,D()?v||"No assigned spots":Ze[_]+" "+Ye(h.value),h.on.length+" of "+h.opts.length+" offers",...D()?[]:[h.checks.length+" checked",h.top?"top time":""].filter(Boolean),...w.length?[Q(w)+" on order",...w.map(oi)]:[]].join(", "),K=f?"grid-row:span "+f.height+";":"",q=D()?"":(h.checks.length?" hasChecks":" noChecks")+(h.top?" topTime":"");c+='<button class="cell '+(h.on.length?"":"empty")+(w.length?" picked":"")+q+'" data-order-count="'+Q(w)+'" data-cell="'+h.key+'" aria-pressed="'+(ze===h.key)+'" aria-label="'+g(L)+'" style="'+K+(D()?n(h.score):h.tint)+'">'+(D()?v:'<span class="mapValue">'+v+"</span>"+(l?"":Sa(h)))+"</button>"}}o("#grid").style.gridTemplateRows=p.join(" "),o("#grid").innerHTML=c;let s=me.find(r=>r.key===ze);if(D()){let r=z(Yt(),h=>Dt(h,ge));o("#readout").innerHTML="<b>"+yt(ge)+"</b> \xB7 "+(me.some(h=>h.on.length)?"One block spans the full program window.":"No spots assigned to a day this week.")+(r?' <button class="link" id="seeOpen">'+r+" spots have no assigned weekday</button>":""),r&&(o("#seeOpen").onclick=()=>kn(Yt().filter(h=>Dt(h,ge)))),o("#source").innerHTML="<span>Only spots assigned to a day are shown here.</span><span>Central time</span>"}else{o("#readout").innerHTML=s?"<strong>"+s.name+" \xB7 "+Ye(s.value)+"</strong> \xB7 "+s.on.length+" offers \xB7 "+s.checks.length+" checked. Compare programs on the left.":"<strong>"+Ze[_]+"</strong> \xB7 "+On[_]+(De?" Values show checked offers. Colors show all offers.":" Select a time to compare shows.");let r=X?l?"Black = order and picks":"Black = order \xB7 White = your picks":"White = your picks";o("#source").innerHTML="<span>"+r+'</span><span title="'+g(yi())+'">Top time \u2265 80% of peak \xB7 '+be(Ie.covered)+" of "+be(Ie.total)+'</span><span class="openKey">Top time gap</span>'}}let ki;function Wt(e,t=!1){clearTimeout(ki);let n=e==null?null:S[e],i=o("#grid"),a=new Set,d=new Set,l=new Set,p=[];if(n&&!i.hidden)for(let c of me)c.opts.includes(n)&&(a.add(c.key),d.add(c.day),l.add(c.start));for(let c of O("#grid .cell")){let s=a.has(c.dataset.cell);c.classList.toggle("marked",s),s&&p.push(c)}for(let c of O("#grid [data-time]"))c.classList.toggle("rowMatch",l.has(+c.dataset.time));for(let c of O("#grid [data-day]"))c.classList.toggle("rowMatch",d.has(+c.dataset.day));i.classList.toggle("tracking",p.length>0);for(let c of O("#campaign [data-line]"))c.classList.toggle("rowMatch",n!=null&&+c.dataset.line===e);!t||!p.length||(ki=setTimeout(()=>{if(!p[0].isConnected||!p[0].classList.contains("marked"))return;let c=i.getBoundingClientRect(),s=c.top+25,r=c.bottom-4,h=p[0].getBoundingClientRect().top,f=p.at(-1).getBoundingClientRect().bottom;h<s||f-h>r-s?i.scrollTop+=h-s:f>r&&(i.scrollTop+=f-r)},140))}function Si(e){let t=e.target.closest(".row[data-id]");t&&t.contains(e.relatedTarget)||Wt(t?+t.dataset.id:null,!0)}function Ta(e){let t=e.opts.filter(ot);return t.length<2?"":'<div class="whatif"><h3>What if you keep just one?</h3><p>Compare the effect on the whole week. Higher blend points favor audience, low CPM and your star rating.</p><table><thead><tr><th>Option</th><th>Blend pts</th><th>Time covered</th><th>Value kept</th><th></th></tr></thead><tbody>'+t.slice().sort((a,d)=>je(d,"Blend")-je(a,"Blend")).map(a=>{let d=new Set(Ft.filter(c=>!t.includes(c)).concat(a)),l=xa(me.map(c=>({...c,on:c.opts.filter(s=>d.has(s))}))),p=t.filter(re).length===1&&re(a);return"<tr><td><b>"+g(a.station)+"</b><small>"+te(a)+"</small></td><td>"+Math.round(je(a,"Blend")*100)+"</td><td>"+Te(l.covered,l.minutes)+"</td><td>"+l.retained+'</td><td><button class="secondary" data-keep="'+H(a)+'" '+(p?"disabled":"")+' aria-label="Keep only '+g(ce(a))+' for this window">'+(p?"Kept":"Keep only")+"</button></td></tr>"}).join("")+"</tbody></table><p>Keep only removes the other options above across their full airtimes.</p></div>"}function Mi(){let e=me.find(s=>s.key===ze),t=e?e.opts:he,n=G.filters[Y].program,i=n?.query?.toLowerCase()||"",a=za(n),d=s=>(!i||[s.station,s.program,s.slot,s.genre,da(s),te(s)].join(" ").toLowerCase().includes(i))&&(!a||!s.rotation&&s.days.length&&[-1440,0,1440].some(r=>s.start<a[1]+r&&s.end>a[0]+r)),l=s=>_e==="program"?ce(s):_e==="stars"?Xe(s):s[_e];Le=t.filter(s=>d(s)&&(ot(s)||D()&&e&&e.on.includes(s))).sort((s,r)=>(_e==="cpm"?+(s.cpm==null)-+(r.cpm==null):0)||Xt*(_e==="program"?l(s).localeCompare(l(r)):l(s)-l(r))||s.cpm-r.cpm||s.id.localeCompare(r.id)),o("#focusBar").hidden=!e,e&&(o("#focusName").innerHTML="<b>"+e.name+"</b> \xB7 "+e.opts.length+" offers \xB7 "+e.opts.filter(re).length+" checked");let p=Le.filter(re).length;o("#visible").innerHTML="<strong>"+p+" of "+Le.length+"</strong> selected"+(Le.length<t.length?" \xB7 "+(t.length-Le.length)+" filtered":""),o("#all").disabled=p===Le.length,o("#none").disabled=p===0,o("#top").hidden=!!e||!!n||Y==="Radio";for(let s of O("#sort [data-sort]")){let r=_e===s.dataset.sort;s.classList.toggle("active",r),s.classList.toggle("ascending",Xt>0),s.setAttribute("aria-pressed",String(r)),s.title="Sort by "+s.textContent}for(let s of O("#sort [data-filter]")){let r=s.dataset.filter,h=!!G.filters[Y][r];s.classList.toggle("filtered",h),s.setAttribute("aria-label","Filter "+Pn[r].label+(h?" (active)":""))}o("#pickerName").textContent=Y==="TV"?"TV programs":Y==="Radio"?"Radio windows":"Broadcast options",o("#pending").textContent=pn==null?"All data":"All data \xB7 "+W(pn),!e&&!n&&!o("#screen").value&&_e==="audience"&&!Nn&&Le.sort((s,r)=>(T(s)?.row??99)-(T(r)?.row??99));let c=Le.map(s=>{let r=H(s),h=g(ce(s)),f=te(s),w=re(s),y=at(s),v=y==="Negotiate",L=Jt(s),K=en(s),q=It(s)?'<button type="button" class="editRate" data-edit-rate="'+r+'" aria-label="Edit rate for '+h+" "+g(f)+'">'+P(s.rate)+"</button>":P(s.rate),ae=K!=null?"Target "+P(K,!0):s.approvedRate!=null||s.negotiated!=null?"Quoted "+P(fi(s),!0):"",Ne=_t(s),Ke=s.fixed||s.status==="Excluded"?"":'<button type="button" class="link plan" data-plan="'+r+'"'+(Ne?' aria-description="'+W(Ne)+" scheduled "+(Ne===1?"spot":"spots")+'"':"")+">Schedule spots</button>";return'<div class="lrow row '+(w?"":"off")+(v?" negotiating":"")+'" data-id="'+r+'"><input type="checkbox" aria-label="'+h+" "+f+'" '+(w?"checked":"")+'><div class="ident"><button class="program" title="'+g(Fe(s)?oi(s):s.program+" \xB7 "+s.slot)+' \xB7 View source and pricing"><b>'+(Fe(s)?ca:"")+h+"</b>"+(s.onPriorOrder?'<span class="orderLabel">'+g(String(m.year-1))+" order</span>":"")+'<span class="whenHeat"><small>'+f+"</small>"+ka(s)+"</span>"+N(s)+(Pt(s)?'<small class="frequency">Order \xB7 1 each weekday \xB7 5/wk</small>':"")+'</button><div class="inline small"><span class="status '+y+'">'+g(y)+"</span>"+Zi(Va(s),ce(s))+'</div></div><span class="num"><b>'+W(s.audience)+"</b>"+(s.audience&&s.medium==="Radio"&&!s.ratingRefs.length?"<small>Proposal</small>":"")+'</span><span class="num rate">'+q+(ae?"<small>"+ae+"</small>":"")+'</span><span class="num">'+P(s.cpm,!0)+'</span><div class="offerActions"><div class="stars" role="group" aria-label="Buyer quality">'+[1,2,3].map(Me=>'<button class="star '+(Me<=Xe(s)?"on":"")+'" data-stars="'+Me+'" title="'+["","Lower priority","Standard","High priority"][Me]+'" aria-pressed="'+(Me===Xe(s))+'" aria-label="'+h+" "+f+", "+Me+" star"+(Me>1?"s":"")+'">'+ua+"</button>").join("")+"</div>"+Ke+"</div></div>"}).join("");o("#list").innerHTML=(c||'<div class="blank">No options match this view.<br><button class="link" id="removeFilters">Clear filters</button></div>')+(De&&!D()&&e&&!n?Ta(e):""),o("#foot").textContent=(Zt?"Saved in this browser. ":"Local session only. ")+(D()?"Checks filter availability. Use Schedule spots to change spots.":De?"Checks and filters control this view.":"Check programs to save your picks. The map still shows every offer.")}function fe(){if(x.savedOnly){Yi();return}let e=u.activeElement,t=e?.closest(".row")?.dataset.id,n=e?.dataset.cell;Je(),he=C.filter(Cn),Ft=he.filter(a=>ot(a)&&re(a));for(let a of O("[data-med]"))a.setAttribute("aria-pressed",String(!Ve&&a.dataset.med===Y));Ka();for(let a of O("[data-layer]"))a.setAttribute("aria-pressed",String(a.dataset.layer===_));o("#layerScope").hidden=D(),vi();for(let a of O("[data-scope]"))a.setAttribute("aria-pressed",String(De===(a.dataset.scope==="selected")));o("#allCount").textContent=he.length,o("#choiceCount").textContent=Ft.length;let i=Pe!=="shows"&&mt==="order"?"order":Pe;for(let a of O("#views [data-view]"))a.setAttribute("aria-pressed",String(a.dataset.view===i));if(o("#shows").hidden=Pe!=="shows",o(".space").hidden=Pe==="shows",Pe==="shows"){et();return}o("#campaign").hidden=!D()||ge!=null,o("#grid").hidden=D()&&ge==null,o("#jump").hidden=!D()||ge==null,o("#weekSelect").value=String(ge),o("#panelName").textContent=D()?ge!=null?"Week "+(ge+1):"Schedule \xB7 "+di:"Weekly heat map",o("#krista").setAttribute("aria-pressed",String(X)),o("#pickedList").hidden=!X,o("#pickedList").textContent="View "+he.filter(Fe).length+(E?" rate rows":" picks"),D()&&(hi(),me=[]),!o("#grid").hidden&&mt==="heat"&&Ca(),Ve||Mi(),Yi(),t!=null&&u.querySelector('.row[data-id="'+t+'"] '+(e.dataset.stars?'[data-stars="'+e.dataset.stars+'"]':e.matches("input")?"input":".program"))?.focus({preventScroll:!0}),t!=null&&Wt(+t),n&&u.querySelector('[data-cell="'+n+'"]')?.focus({preventScroll:!0})}function za(e){if(!e?.min&&!e?.max)return null;let t=a=>Number(a.slice(0,2))*60+Number(a.slice(3,5)),n=e.min?t(e.min):0,i=e.max?t(e.max):1440;return[n,i<n?i+1440:i===n?i+1:i]}function qt(){lt(),ze=null,o("#list").scrollTop=0}function He(e,t){let n=new Set(G.on);for(let i of e)t?n.add(H(i)):n.delete(H(i));G.on=[...n].sort((i,a)=>i-a)}o("#medium").onclick=e=>{let t=e.target.closest("[data-med]");t&&(Ve=!1,Y=t.dataset.med,qt(),tn(),fe())},o("#layerScope").onclick=e=>{let t=e.target.closest("[data-scope]");t&&(De=t.dataset.scope==="selected",fe())};function Ci(e){_=e,De=!1,fe()}o("#layers").onclick=e=>{let t=e.target.closest("[data-layer]");t&&Ci(t.dataset.layer)};let Nn=!1;o("#sort").onclick=e=>{let t=e.target.closest("[data-filter]");if(t){La(t);return}let n=e.target.closest("[data-sort]")?.dataset.sort;n&&(lt(),Nn=!0,Xt=n===_e?-Xt:["program","rate","cpm"].includes(n)?1:-1,_e=n,o("#list").scrollTop=0,Mi())};let Pn={program:{label:"Station & time",timed:!0},audience:{label:"Audience"},rate:{label:"Rate",currency:!0},cpm:{label:"CPM",currency:!0},stars:{label:"Quality",min:1,max:3}},Re=o("#columnFilter"),Tt=o("#columnMin"),rt=o("#columnMax"),jn=o("#columnQuery");Re.insertAdjacentHTML("beforebegin",Object.entries(Pn).map(([e,{label:t}])=>'<div class="sortColumn"><button type="button" data-sort="'+e+'"><span>'+g(t)+'</span></button><button type="button" data-filter="'+e+'" aria-controls="columnFilter" aria-expanded="false" title="Filter '+g(t)+'">'+si("filter",13)+"</button></div>").join(""));let Ee=null;function lt(e=!1){Ee&&(Re.hidden=!0,Ee.setAttribute("aria-expanded","false"),e&&Ee.focus({preventScroll:!0}),Ee=null)}function La(e){let t=e===Ee;if(lt(t),t)return;Ee=e;let n=e.dataset.filter,{label:i,timed:a,currency:d,min:l=0,max:p}=Pn[n],c=G.filters[Y][n]??{};o("#columnFilterTitle").textContent=i,o("#columnSearchField").hidden=!a,jn.value=c.query??"",o("#columnMinLabel").textContent=a?"From time":d?"Min ($)":"Min",o("#columnMaxLabel").textContent=a?"To time":d?"Max ($)":"Max";for(let[h,f]of[["min",Tt],["max",rt]])f.type=a?"time":"number",f.min=a?"":String(l),f.max=p==null?"":String(p),f.step=a?"60":d?"0.01":"1",f.value=c[h]??"",f.setCustomValidity("");Re.hidden=!1,e.setAttribute("aria-expanded","true");let s=o("#sort").getBoundingClientRect(),r=e.getBoundingClientRect();Re.style.left=Math.max(6,Math.min(r.left-s.left,s.width-Re.offsetWidth-6))+"px",Re.classList.toggle("above",s.bottom+Re.offsetHeight>innerHeight&&s.top>Re.offsetHeight),(a?jn:Tt).focus({preventScroll:!0})}function Ti(e){let t=Ee.dataset.filter;lt(!0),Object.values(e).some(Boolean)?G.filters[Y][t]=e:delete G.filters[Y][t],tn(),fe()}Re.oninput=()=>rt.setCustomValidity(""),Re.onsubmit=e=>{if(e.preventDefault(),!!Ee){if(Tt.type==="number"&&Tt.value&&rt.value&&Tt.valueAsNumber>rt.valueAsNumber){rt.setCustomValidity("Max must be at least Min."),rt.reportValidity();return}Ti({min:Tt.value,max:rt.value,query:jn.value.trim()})}},o("#clearColumnFilter").onclick=()=>Ti({}),document.addEventListener("click",e=>{!Ee||e.composedPath().some(t=>t===Re||t===Ee)||(e.preventDefault(),e.stopPropagation(),lt(!0))},{capture:!0,signal:A}),o("#all").onclick=()=>ke(()=>He(Le,!0),"Visible options added"),o("#top").onclick=()=>ke(()=>{He(Le,!1),He(Le.filter(e=>e.shortlist),!0)},"Applied the app\u2019s top 15 audiences including ties within each medium"),o("#top").title="Select only programs in the top 15 audiences per medium, including ties, among the rows shown",o("#none").onclick=()=>ke(()=>He(Le,!1),"Visible options cleared"),o("#list").onchange=e=>{let t=e.target;if(!t.matches("input[type=checkbox]"))return;let n=S[+t.closest(".row").dataset.id];ke(()=>He([n],t.checked),ce(n)+(t.checked?" added":" removed"))},o("#list").onclick=e=>{let t=e.target.closest("[data-edit-rate]");if(t){Be(S[Number(t.dataset.editRate)],!0);return}if(e.target.dataset.plan!=null){it(S[+e.target.dataset.plan]);return}if(e.target.dataset.keep){let d=S[+e.target.dataset.keep],l=me.find(p=>p.key===ze);l?.opts.includes(d)&&ot(d)&&ke(()=>{He(l.opts.filter(ot),!1),He([d],!0)},"Kept "+ce(d)+" for this window");return}if(e.target.id==="removeFilters"){o("#screen").value="",G.filters[Y]={},tn(),fe();return}let n=e.target.closest("[data-id]");if(!n)return;let i=+n.dataset.id,a=e.target.closest("[data-stars]");if(a){ke(()=>G.ratings[i]=+a.dataset.stars,ce(S[i])+" rated "+a.dataset.stars);return}e.target.closest(".program")&&Be(S[i])},o("#list").onmouseover=Si,o("#list").onfocusin=Si,o("#list").onfocusout=e=>{e.target.closest(".row")?.contains(e.relatedTarget)||Wt(null)},o("#list").onmouseleave=()=>Wt(null),o("#list").onscroll=()=>{let e=o("#list .row:hover");Wt(e?+e.dataset.id:null)},o("#krista").onclick=()=>{let e=o("#list").scrollTop;X=!X,fe(),o("#list").scrollTop=e,o("#live").textContent=X?V+" order windows are outlined. Your selections are unchanged.":V+" order overlay hidden."},o("#grid").onclick=e=>{let t=e.target.closest("[data-cell]");t&&(ze=ze===t.dataset.cell?null:t.dataset.cell,Nn=!1,o("#list").scrollTop=0,fe())},o("#unfocus").onclick=()=>{qt(),fe()};let le=o("#tip"),zt=o("#grid"),Ae=null,zi,Dn,Rn;function rn(){clearTimeout(zi),Dn=void 0}function Je(){if(rn(),!!Ae){Ae.setAttribute("aria-expanded","false"),Ae=null,le.hidden=!0;for(let e of O(".glow,.home"))e.classList.remove("glow","home")}}function Li(){let e=Ae.getBoundingClientRect(),t=e.left<le.offsetWidth+8;le.classList.toggle("right",t),le.style.left=(t?e.right:e.left-le.offsetWidth)+"px",le.style.top=Math.max(8,Math.min(innerHeight-le.offsetHeight-8,e.top+e.height/2-le.offsetHeight/2))+"px"}function En(e){if(rn(),e===Ae||(Je(),!e))return;let t=me.find(l=>l.key===e.dataset.cell);if(!t)return;Ae=e,e.setAttribute("aria-expanded","true"),e.setAttribute("aria-controls","tip");for(let l of t.opts)u.querySelector('.row[data-id="'+H(l)+'"]')?.classList.add("glow");for(let l of O('[data-day="'+t.day+'"],[data-time="'+t.start+'"]'))l.classList.add("home");let n=Bn(t),i=D()?z(t.on,l=>on(l,t.day,t.start)):0,a=D()?i+(i===1?" spot":" spots")+" in this window":Ze[_]+" \xB7 "+Ye(t.value),d=Ln(t.opts).sort((l,p)=>Number(n.includes(p))-Number(n.includes(l))||Number(t.on.includes(p))-Number(t.on.includes(l)));le.innerHTML='<div class="tipBody"><div class="tipHead"><b id="tipTitle">'+t.name+"</b><small>"+a+" \xB7 "+t.on.length+" of "+t.opts.length+" offers"+(D()?"":" \xB7 "+t.checks.length+" checked"+(t.top?" \xB7 Top time":""))+'</small></div><div class="tipRows">'+d.map((l,p)=>'<button type="button" class="bar" data-offer="'+H(l)+'" aria-haspopup="dialog"'+(p>=5?" hidden":"")+'><span><span class="sr">Open details for </span><span class="tipName">'+g(ce(l))+"</span><small>"+(n.includes(l)?"<b>On order</b> \xB7 ":"")+g(te(l)+(se(l)?" \xB7 "+se(l):""))+"</small><small>"+W(l.audience)+" per spot \xB7 "+P(l.cpm,!0)+" CPM</small>"+(n.includes(l)?'<small class="pace">'+yn(l)+"</small>":"")+"</span><em>"+(t.on.includes(l)?(re(l)?"\u2713 ":"")+"\u2605".repeat(Xe(l)):D()?"":ot(l)?"Off":"Filtered")+"</em></button>").join("")+"</div>"+(d.length>5?'<button type="button" class="more">View all '+d.length+" offers</button>":"")+"</div>",le.hidden=!1,Li()}function Ai(e,t){rn(),e!==Ae&&(Dn=e,zi=setTimeout(()=>En(e),t))}zt.onmousemove=e=>{let t=e.target.closest("[data-cell]"),n=Ae&&(le.classList.contains("right")?e.clientX>Rn:e.clientX<Rn);Rn=e.clientX,!(t===Dn&&!n)&&Ai(t,n?300:t?85:170)};function Aa(e){le.contains(e.relatedTarget)||Ae?.contains(e.relatedTarget)||Ai(null,180)}zt.onmouseleave=le.onmouseleave=Aa,le.onmouseenter=le.onfocusin=rn,zt.onscroll=Je,zt.onfocusin=e=>{e.target.matches("[data-cell]:focus-visible")&&En(e.target)},zt.onfocusout=le.onfocusout=e=>{!le.contains(e.relatedTarget)&&e.relatedTarget!==Ae&&Je()},zt.onkeydown=e=>{e.key==="ArrowDown"&&e.target.matches("[data-cell]")&&(e.preventDefault(),En(e.target),le.querySelector("[data-offer]").focus())},le.onclick=e=>{let t=e.target.closest("button");if(!t)return;if(t.classList.contains("more")){let i=O("#tip [data-offer][hidden]");for(let a of i)a.hidden=!1;i[0].focus({preventScroll:!0}),t.hidden=!0,Li(),i[0].scrollIntoView({block:"nearest"});return}let n=S[t.dataset.offer];n&&Be(n)},window.addEventListener("scroll",Je,{signal:A}),window.addEventListener("resize",Je,{signal:A});let dt=o("#dialog"),ln=0,Vt=[];function dn(e){if(e){Vt=[...dt.querySelectorAll("button,input,select")].filter(t=>!t.disabled);for(let t of Vt)t.disabled=!0}else{for(let t of Vt)t.disabled=!1;Vt=[]}}dt.addEventListener("cancel",e=>{Vt.length&&e.preventDefault()},{signal:A});function We(e,t,n=[]){ln++,Je(),o("#title").textContent=e,o("#inside").innerHTML=t,o("#actions").replaceChildren();for(let[i,a,d]of n){let l=document.createElement("button");l.className=d?"primary":"secondary",l.textContent=i,l.onclick=a,o("#actions").append(l)}o("#actions").hidden=!n.length,dt.showModal(),o("#inside").scrollTop=0}let we=()=>dt.close();o("#close").onclick=we,o("#pickedList").onclick=()=>{let e=he.filter(Fe).sort((t,n)=>t.days[0]-n.days[0]||t.start-n.start||t.station.localeCompare(n.station));We(V+" broadcast order","<p>"+(E?Q(e)+" order lines \xB7 "+e.length+" rate rows":e.length+" "+(e.length===1?"selection":"selections"))+" \xB7 "+z(e,t=>T(t).spots)+" spots \xB7 "+di+"</p><table><thead><tr><th>Program window</th><th>Spots by week</th><th>Total</th><th>Your map</th></tr></thead><tbody>"+e.map(t=>"<tr><td><b>"+g(ai(t))+"</b><small>"+te(t)+(T(t).timing?" \xB7 "+T(t).timing+" \xB7 "+P(t.rate):Pt(t)?" \xB7 1 each weekday \xB7 5 per week":"")+"</small></td><td>"+T(t).weekly.join(" / ")+"</td><td>"+T(t).spots+"</td><td>"+(ot(t)?re(t)?"Included":"Unchecked":"Filtered")+"</td></tr>").join("")+"</tbody></table><p>Each outline covers a recurring program window. The black number counts order programs in each window. This reference stays visible even when you uncheck or filter out a show.</p><p><small>Source \xB7 Saved "+V+" order, revision "+m.krista.revision+".</small></p>",[["Back to map",we]])},u.addEventListener("keydown",e=>{if(!(dt.open||e.key!=="Escape")){if(Ee){lt(!0);return}Ae?(le.contains(u.activeElement)&&Ae.focus({preventScroll:!0}),Je()):ze&&(qt(),fe())}},{signal:A});let Fn=new Map(m.research.records.map(e=>[e.id,e])),In=(e,t)=>t.sources[e.source]?.name||"Broadcast research";function Oi(e){return e==null||e===""?"":typeof e!="object"?String(e):(e.value??e.raw??"")+" "+(e.unit||"")+(e.raw!=null&&String(e.value)!==e.raw?" (raw "+e.raw+")":"")}function Oa(e){let{records:t,columns:n}=e;return t.map(i=>{let a=i.med==="TV",d=i.c,l=y=>d[n[i.med].indexOf(y)],p=l("Station"),c=a?l("Program"):"",s=l(a?"Book":"Period")||"Unknown",r=l(a?"Schedule":"Daypart"),h=l(a?"Audience count":"AQH (people)"),f=l("Spot rate")?.value,w=typeof h=="number"?h:h?.value;return{x:i,station:p,period:s,slot:r,program:c,aud:w,price:f,text:[i.kind,i.loc,In(i,e),...d.map(Oi)].join(" ").toLowerCase()}})}let Oe={kind:"",station:"",period:"",query:"",page:0},Hn,cn=new Map;function Bi(e,t,n,i,a){We(e,'<p role="status">Loading research\u2026</p>',[["Back",a]]);let d=ln;t.then(l=>{!A.aborted&&dt.open&&d===ln&&n(l)}).catch(()=>{!A.aborted&&dt.open&&d===ln&&We(e,'<p role="status">Research is unavailable. Try again or reload if the order changed.</p>',[["Back",a],["Retry",i,!0]])})}function Ni(){Hn??=x.loadResearch().then(e=>({research:e,rows:Oa(e)})).catch(e=>{throw Hn=void 0,e}),Bi(V+" research",Hn,({research:e,rows:t})=>Wn(e,t),Ni,we)}let pn;function Wn(e,t){let{records:n,sources:i}=e;pn=n.length,o("#pending").textContent="All data \xB7 "+W(pn);let a=[["kind","Source types",p=>p.x.kind],["station","Stations",p=>p.station],["period","Books and periods",p=>p.period]],d=([p,c,s])=>'<select aria-label="'+c+'" data-ref="'+p+'"><option value="">All '+c.toLowerCase()+"</option>"+[...new Set(t.map(s))].sort().map(r=>"<option "+(Oe[p]===r?"selected":"")+">"+g(r)+"</option>").join("")+"</select>";We(V+" research \xB7 "+W(n.length)+" records",(e.unavailable.length?'<p class="note">'+g(e.unavailable.join(" and "))+" research is unavailable.</p>":"")+"<p>"+["TV","Radio"].map(p=>W(n.filter(c=>c.med===p).length)+" "+p+" records \xB7 "+S.filter(c=>c.medium===p).length+" offers").join(" / ")+" across "+Object.keys(i).length+' files.</p><div class="rFilters"><input id="lookup" type="search" aria-label="Search all records" placeholder="Program, time or file" value="'+g(Oe.query)+'">'+a.map(d).join("")+'</div><div id="rCounts" class="bar"></div><div id="rList"></div>',[["Back to map",we]]);function l(){let p=Oe.query.trim().toLowerCase(),c=t.filter(r=>(!p||r.text.includes(p))&&a.every(([h,,f])=>!Oe[h]||Oe[h]===f(r))),s=Oe.page*50;o("#rCounts").innerHTML="<strong>"+(c.length?W(s+1)+"\u2013"+W(Math.min(c.length,s+50))+" of ":"")+W(c.length)+' records</strong><div class="inline"><button class="link" data-resetref>Reset filters</button><button class="link" data-page="-1" '+(s===0?"disabled":"")+'>Previous</button><button class="link" data-page="1" '+(s+50>=c.length?"disabled":"")+">Next</button></div>",o("#rList").innerHTML='<table><thead><tr><th>Station / source type</th><th class="desc">Program / time</th><th>Book / period</th><th>Audience</th><th>Submitted</th></tr></thead><tbody>'+c.slice(s,s+50).map(({x:r,station:h,period:f,slot:w,program:y,aud:v,price:L})=>'<tr><td><button class="link" data-record="'+g(r.id)+'">'+g(h)+"</button><small>"+g(r.kind)+'</small></td><td class="desc">'+g(y)+"<small>"+g(w)+"</small></td><td>"+g(f)+"</td><td>"+(v==null?"":W(v))+"</td><td>"+(L==null?"":P(Math.round(L*100)))+"</td></tr>").join("")+"</tbody></table>",o("#rList").scrollTop=0}o("#lookup").oninput=p=>{Oe.query=p.target.value,Oe.page=0,l()};for(let p of O("[data-ref]"))p.onchange=()=>{Oe[p.dataset.ref]=p.value,Oe.page=0,l()};o("#rCounts").onclick=p=>{p.target.hasAttribute("data-resetref")?(Object.assign(Oe,{kind:"",station:"",period:"",query:"",page:0}),Wn(e,t)):p.target.dataset.page&&(Oe.page+=+p.target.dataset.page,l())},o("#rList").onclick=p=>{let c=n.find(s=>s.id===p.target.dataset.record);if(c){let s=o("#rList").scrollTop;Vn(c,e,()=>{Wn(e,t),o("#rList").scrollTop=s})}},l()}function qn(e,t){let n=Fn.get(e);if(n){Vn(n,m.research,t);return}cn.has(e)||cn.set(e,x.loadResearch(e).catch(i=>{throw cn.delete(e),i})),Bi("Source row",cn.get(e),i=>Vn(i.records[0],i,t),()=>qn(e,t),t)}function Vn(e,t,n){let i=e.card&&S.find(d=>d.id===e.card),a=[["Back",n]];i&&a.push(["View offer",()=>Be(i),!0]),We(e.kind,"<p>"+g(In(e,t))+" \xB7 "+g(e.loc)+" \xB7 "+g(e.market)+"</p><dl>"+e.c.map((d,l)=>d==null||d===""?"":"<dt>"+g(t.columns[e.med][l])+"<small> "+g(d.locator)+"</small></dt><dd>"+g(Oi(d))+"</dd>").join("")+"</dl>",a)}function Be(e,t=!1,n=!1){let i=Fn.get(e.record),a=Jt(e),d=en(e),l=d??e.negotiated,p=l==null?"None recorded":P(l,!0),c=[i?In(i,m.research):e.sourceName,i?.loc||e.locator].filter(Boolean).join(" \xB7 "),s=e.priorRate==null?[]:[[m.year-1+" order rate",P(e.priorRate,!0)]],r=[["Status",at(e)],["Submitted time",e.originalSlot||e.slot],...e.originalSlot&&e.originalSlot!==e.slot?[["Negotiated time",e.slot]]:[],["Submitted audience",W(e.submitted)],["Map audience per spot",W(e.audience)],["Audience source",e.basis+" \xB7 "+e.demo],["Original price per spot",P(fi(e),!0)],...s,["Negotiated rate",p],["Price used for the order",P(e.rate,!0)],["Gross CPM",P(e.cpm,!0)],["Signal coverage",e.coverage==null?"Unverified":e.coverage+"%"+(e.mapping?" \xB7 "+e.mapping:"")],["Submitted flight",e.flight||"Unknown"],["Buyer quality",Xe(e)+" / 3"],["Source",c||"Broadcast research"]],h=n?'<form id="rateNegotiation" aria-label="Edit negotiated rate"><label class="rateInput"><span aria-hidden="true">$</span><input id="negotiatedRate" type="number" aria-label="Negotiated rate per spot" aria-describedby="negotiationStatus" min="0" max="1000000" step="0.01" value="'+(d==null?"":(d/100).toFixed(2))+'"></label><div class="rateActions"><button type="button" class="secondary" id="cancelRateEdit">Cancel</button><button type="submit" class="primary">Save</button></div><small id="negotiationStatus">Save a blank or zero to clear the proposal.</small></form>':'<div id="rateNegotiation"><div class="rateActions"><span>'+g(p)+'</span><button type="button" class="secondary" id="editNegotiatedRate" aria-label="Edit negotiated rate">Edit</button>'+(T(e)?'<button type="button" class="primary" id="approveRate" '+(d==null?"disabled":"")+">Approve rate</button>":"")+"</div>"+(d!=null?'<small id="negotiationStatus">'+(a?"":"Suggested from the "+(m.year-1)+" order \xB7 ")+"Pending approval</small>":"")+'<small id="rateSaveStatus" role="status"></small></div>';T(e)&&r.unshift([V+" order",yn(e)]);let f=e.why.map(v=>v==="Audience missing"?e.audience?"No comparable March hourly audience. The proposal value is shown for research.":"No measured audience supplied.":v);We(ce(e),"<p>"+g(e.program)+" \xB7 "+te(e)+"</p>"+(f.length?'<p class="note">'+g(f.join(" \xB7 "))+"</p>":"")+"<dl>"+r.map(([v,L])=>"<dt>"+g(v)+"</dt><dd>"+(v==="Negotiated rate"&&It(e)?h:v==="Status"&&L==="Negotiate"?'<span class="status Negotiate">Negotiate</span>':g(L))+"</dd>").join("")+"</dl>"+(e.ratingRefs.length?"<h3>March hourly audience</h3>"+e.ratingRefs.map(v=>{let L=Fn.get(v);return'<button class="link refHour" data-hour="'+g(v)+'">'+g(L.c[3])+" \xB7 "+W(L.c[5].value)+"</button>"}).join(""):""),[["Source row",()=>qn(e.record,()=>Be(e))],[re(e)?"Uncheck":"Check on map",()=>{we(),ke(()=>He([e],!re(e)))}],...e.fixed||e.status==="Excluded"?[]:[["Add to order",()=>it(e),!0]]]);for(let v of O("[data-hour]"))v.onclick=()=>qn(v.dataset.hour,()=>Be(e));if(!It(e))return;if(n){let v=o("#negotiatedRate");o("#cancelRateEdit").onclick=()=>Be(e,!0),o("#rateNegotiation").onsubmit=L=>{L.preventDefault();let K=Sn(Math.round(v.valueAsNumber*100));K!==d&&ke(()=>{G.negotiations[e.id]={proposed:K}},K==null?"Negotiation proposal cleared":"Negotiation proposal saved"),Be(e,!0)},v.focus();return}let w=o("#editNegotiatedRate"),y=o("#approveRate");w.onclick=()=>Be(e,!0,!0),y&&(y.onclick=async()=>{if(d==null)return;dn(!0),x.onEditing(!0);let v=o("#rateSaveStatus");v.textContent="Checking verified rate\u2026";let L=await x.saveBroadcast({kind:"rate",lineId:T(e).original.id,rate:d});if(x.onEditing(!1),dn(!1),L){v.textContent=L;return}we()}),t&&w.focus()}o("#pending").onclick=Ni;let Pi=[{key:"audience",field:"audience",high:!0,label:"Largest audience",tone:"aud"},{key:"lowCPM",field:"cpm",high:!1,label:"Lowest CPM",tone:"low"},{key:"highCPM",field:"cpm",high:!0,label:"Highest CPM",tone:"high"},{key:"lowRate",field:"rate",high:!1,label:"Lowest rate",tone:"low"},{key:"highRate",field:"rate",high:!0,label:"Highest rate",tone:"high"}],ct=new Set(["audience","lowCPM"]),Lt=new Set,un=o("#showIndex"),pt=o("#showBlocks"),ne=[],pe=null,At=0,ut=null,Kn=null,qe=null;function io(){pe=null,ut=null,At=0,Lt.clear(),o("#showFilter").value="all"}function Ba(e){let t=o("#showFilter").value;return t==="picks"?re(e):t==="eligible"?at(e)==="Eligible":!0}let Na=e=>e.rotation?"Flexible":I(e.start,e.end),Pa=(e,t)=>t==="audience"?e.audience>0?W(e.audience):"N/A":e[t]>0?P(e[t],t==="cpm"):"N/A";function ja(e){let t=new Map(e.map(n=>[n,[]]));for(let n of Pi){if(!ct.has(n.key))continue;let i=l=>n.field==="cpm"?Math.round(l.cpm):Math.round(l[n.field]),a=e.filter(l=>Number.isFinite(l[n.field])&&l[n.field]>0);if(!a.length)continue;let d=(n.high?Math.max:Math.min)(...a.map(i));for(let l of a)i(l)===d&&t.get(l).push(n)}return t}function Da(e,t){let n=H(e),i=re(e),a=g(ce(e).replace(/\bCbs\b/g,"CBS").replace(/\bGma\b/g,"GMA").replace(/:$/,"")),d=g(te(e)),l=["audience","cpm","rate"].map(p=>{let c=t.filter(h=>h.field===p),s=c.map(h=>h.label).join(" and ");return'<span class="showValue"><span class="'+(c.length>1?"tie":c[0]?.tone||"")+'"'+(s?' title="'+s+'"':"")+">"+(s?'<span class="sr">'+s+" </span>":"")+Pa(e,p)+"</span></span>"}).join("");return'<div class="showLine'+(i?" chosen":"")+'" data-program="'+n+'"><button type="button" class="chooseShow" data-choose="'+n+'" aria-pressed="'+i+'" aria-label="Pick '+a+" "+d+'" title="'+(i?"Remove from picks":"Add to picks")+'">'+(i?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>':"+")+'</button><button type="button" class="showDetails" data-details="'+n+'" title="'+a+" \xB7 "+d+' \xB7 View details" aria-haspopup="dialog"><span class="showName"><strong>'+a+'</strong><span class="showWhen">'+(e.days.length?e.rotation?"Flexible":I(e.start,e.end):"Time window unavailable")+(se(e)?"<span>"+g(se(e))+"</span>":"")+(Fe(e)?'<span class="onOrder">Order</span>':"")+(at(e)!=="Eligible"?'<span class="showStatus '+at(e)+'">'+g(at(e))+"</span>":"")+"</span></span>"+l+"</button></div>"}function Ra(e,t,n){let{cell:i,days:a}=t,d=i.opts.filter(Ba),l=i.key,p=a.length===5?"Mon\u2013Fri":a.map(q=>F[q]).join(", "),c=Na(e),s=Lt.has(l),r=(a[0]<5&&a.length!==5?p+" \xB7 ":"")+c;if(!i.opts.length)return'<div class="showTile vacant"><b>'+r+"</b><span>No offers</span></div>";let h=ja(d),f=Ln(d).sort((q,ae)=>h.get(ae).length-h.get(q).length||Number(Fe(ae))-Number(Fe(q))),w=Math.max(n>1?8:4,f.filter(q=>h.get(q).length).length),y=s?f:f.slice(0,w),v=p+" "+c,L=Ze[_]+" "+Ye(i.value),K=_==="Audience"?"Est. audience":Ze[_];return'<section class="showTile" data-window="'+l+'" data-days="'+a.join("")+'" aria-label="'+v+'" style="'+i.tint+'"><div class="tileTitle"><b>'+r+'</b><span title="'+L+" for all offers. "+g(On[_])+'"><span class="statName">'+K+" </span>"+Ye(i.value)+"</span></div>"+(y.length?'<div class="tileHeading"><span>Show</span><span>Audience</span><span>CPM</span><span>Rate</span></div>'+y.map(q=>Da(q,h.get(q))).join(""):'<div class="noPrograms">'+(o("#showFilter").value==="picks"?"No picks":"No eligible offers")+"</div>")+(d.length>w?'<button type="button" class="moreShows" data-expand="'+l+'" aria-expanded="'+s+'">'+(s?"Show fewer":"View all "+d.length+" offers")+"</button>":"")+"</section>"}function Ea(){let[e,t]=pe||[0,ne.length-1],n='<div class="showTimeline">';for(let i=e;i<=t;i++)n+='<div class="showPoint" data-band="'+i+'" style="grid-row:'+(i-e+1)+'" aria-hidden="true"></div>';for(let[i,a]of[[0,1,2,3,4],[5],[6]].entries()){let d=l=>a.map(p=>l.cells[p].opts.map(H).join(",")).join("|");for(let l=e;l<=t;){let p=ne[l],c=d(p),s=l+1;for(;s<=t&&ne[s-1].end===ne[s].start&&!ne[s].rotation&&d(ne[s])===c;)s++;let r=new Map;for(let f of a){let w=p.cells[f],y=w.opts.map(H).join(",");r.has(y)||r.set(y,{cell:w,days:[]}),r.get(y).days.push(f)}let h={...p,end:ne[s-1].end};n+='<div class="showColumn" data-first="'+l+'" data-last="'+(s-1)+'" style="grid-column:'+(i+1)+";grid-row:"+(l-e+1)+" / span "+(s-l)+'"><div class="showStack">'+Array.from(r.values(),f=>Ra(h,f,s-l)).join("")+"</div></div>",l=s}}return n+"</div>"}function Fa(){return'<div class="indexLine indexDays">'+("<span>CT</span>"+["M","T","W","T","F","S","S"].map((t,n)=>'<b class="'+(n>=5?"end":"")+'">'+t+"</b>").join(""))+"</div>"+ne.map((t,n)=>{let i=t.rotation?"Flex":ee(t.start);return'<div class="indexLine" data-period-row="'+n+'"><span>'+i+"</span>"+t.cells.map(a=>{if(!a.opts.length)return'<span class="indexVoid"></span>';let d=ue(a.opts.filter(re)),l=g(a.name+" \xB7 "+Ze[_]+" "+Ye(a.value)+" \xB7 "+d+" picked");return'<button data-period-index="'+n+'" data-weekday="'+a.day+'" data-key="'+a.key+'" aria-label="'+l+'" title="'+l+'" style="'+a.tint+'">'+(d||"")+"</button>"}).join("")+"</div>"}).join("")}function hn(e,t){if(!ne[e])return;ut=ne[e].start,At=t;for(let i of O("#showIndex [data-period-row]"))i.classList.toggle("current",+i.dataset.periodRow===e);for(let i of O("#showBlocks .current"))i.classList.remove("current");let n=O('#showBlocks [data-days*="'+t+'"]').find(i=>{let a=i.closest(".showColumn");return+a.dataset.first<=e&&+a.dataset.last>=e});return n&&n.classList.add("current"),n}function Un(e,t){let n=o('#showBlocks [data-band="'+e+'"]');n&&ui(hn(e,t)??n)}function et(){Kn!==Y&&(Kn=Y,ut=null,pe=null,Lt.clear());let t=u.activeElement?.closest("[data-window]")?.dataset.window,n=u.activeElement?.dataset,i=n?.choose!=null?'[data-choose="'+n.choose+'"]':n?.expand?"[data-expand]":null,a=n?.highlight;ne=wi(he).filter(r=>!r.empty&&r.cells.some(h=>h.opts.length));let d=ne.flatMap(r=>r.cells);for(let r of d)r.value=sn(r.opts),r.score=An(r.opts);let p=d.filter(r=>r.duration&&r.opts.length).reduce((r,h)=>!r||h.score>r.score?h:r,null);for(let r of d)r.tint=an(Math.min(2.5,2.5*Math.pow(r.score/Math.max(1e-9,p?.score||0),.75)));o("#showHeat").value=_,o("#heatCaption").textContent=st()?"Higher":"Lower",o("#heatPeak").textContent=st()?"Lower":"Higher",o("#showOrder").setAttribute("aria-pressed",String(X)),o("#highlights").innerHTML="<b>Highlight</b>"+Pi.map(r=>'<button data-highlight="'+r.key+'" class="'+r.tone+'" aria-pressed="'+ct.has(r.key)+'">'+r.label+"</button>").join("")+'<button class="link" data-highlight="clear" '+(ct.size?"":"disabled")+">Clear</button>";let c=he.filter(re).length;o("#showsSelected").textContent=c+" of "+he.length+" picked",o("#showHint").textContent=o("#showFilter").value==="all"?"Use + to pick a show. Click its name for details.":"Heat shows all offers. Highlights compare only the offers in your filter.",o("#fullDay").hidden=!pe,un.innerHTML=Fa(),o("#indexFoot").innerHTML=pe?"<b>"+ee(ne[pe[0]].start)+" to "+ee(ne[pe[1]].end)+"</b><span>Click a block to jump.</span>":"Click a time to jump. Drag for a range.<br>Numbers show your picks.",gn(pe),pt.innerHTML=Ea();let s=t&&o('#showBlocks [data-window="'+t+'"]');ut===null?ne.length&&hn(Math.max(0,ne.findIndex(r=>r.start===p?.start)),p?.day||0):s?(hn(Math.max(0,ne.findIndex(r=>r.start===ut)),At),i&&s.querySelector(i)?.focus({preventScroll:!0})):ne.length&&hn(Math.max(0,ne.findIndex(r=>r.start===ut)),At),a&&o('#highlights [data-highlight="'+a+'"]')?.focus({preventScroll:!0})}function gn(e){for(let t of O("#showIndex [data-period-row]")){let n=+t.dataset.periodRow;t.classList.toggle("inRange",!!e&&n>=e[0]&&n<=e[1]),t.classList.toggle("outside",!!e&&(n<e[0]||n>e[1]))}}function Ia(e,t){pe&&(e<pe[0]||e>pe[1])&&(pe=null,et()),Un(e,t)}un.onpointerdown=e=>{let t=e.target.closest("[data-period-index]");if(!t||e.button!==0)return;let n=+t.dataset.periodIndex;qe={from:n,to:n,day:+t.dataset.weekday}},un.onpointerover=e=>{if(!qe)return;let t=e.target.closest("[data-period-row]");if(!t)return;let n=+t.dataset.periodRow;ne[n].rotation||ne[qe.from].rotation||(qe.to=n,gn([Math.min(n,qe.from),Math.max(n,qe.from)]))},window.addEventListener("pointerup",()=>{if(!qe)return;let{from:e,to:t,day:n}=qe;if(qe=null,e===t){gn(pe);return}pe=[Math.min(e,t),Math.max(e,t)],et(),Un(pe[0],n)},{signal:A}),window.addEventListener("pointercancel",()=>{qe=null,gn(pe)},{signal:A}),un.onclick=e=>{let t=e.target.closest("[data-period-index]");if(!t)return;let n=+t.dataset.periodIndex,i=+t.dataset.weekday;Ia(n,i),o('#showIndex [data-key="'+t.dataset.key+'"]')?.focus({preventScroll:!0})},o("#fullDay").onclick=()=>{let e=pe[0];pe=null,et(),Un(e,At)},o("#highlights").onclick=e=>{let t=e.target.closest("[data-highlight]")?.dataset.highlight;t&&(t==="clear"?ct.clear():ct.has(t)?ct.delete(t):ct.add(t),et())},o("#showHeat").onchange=e=>Ci(e.target.value),o("#showOrder").onclick=()=>{X=!X,et()},o("#showFilter").onchange=et,pt.onclick=e=>{let t=e.target.closest("button");if(!t)return;let{expand:n,choose:i,details:a}=t.dataset;if(n)Lt.has(n)?Lt.delete(n):Lt.add(n),et();else if(a!=null)Be(S[+a]);else if(i!=null){let d=S[+i],l=!re(d);ke(()=>He([d],l),ce(d)+(l?" picked":" removed"))}};function $n(e){let t=S[e];for(let n of O("#showIndex .trace,#showBlocks .trace"))n.classList.remove("trace");if(t){for(let n of O('#showBlocks [data-program="'+e+'"]'))n.classList.add("trace");for(let n of O("#showIndex [data-period-index]"))ne[+n.dataset.periodIndex].cells[+n.dataset.weekday].opts.includes(t)&&n.classList.add("trace")}}function Ha(e){let t=e.target.closest("[data-program]");t&&t.contains(e.relatedTarget)||$n(t?.dataset.program)}pt.onmouseover=pt.onfocusin=Ha,pt.onmouseleave=()=>$n(),pt.onfocusout=e=>{pt.contains(e.relatedTarget)||$n()};let ht=o(".space"),Se=o("#paneDivider"),ji=Mn+"-pane-width",Qn=420,Di=460,mn=.47,gt=null;try{let e=Number(localStorage.getItem(ji));e>0&&e<1&&(mn=e)}catch{}function Ri(){let e=ht.clientWidth;if(!e||!Se.offsetWidth)return;let t=e-Se.offsetWidth-Di,n=Math.max(Qn,Math.min(t,Math.round(e*mn)));ht.style.setProperty("--picker-width",n+"px");let i=a=>Math.round(a*100/e);Se.setAttribute("aria-valuemin",i(Qn)),Se.setAttribute("aria-valuemax",i(t)),Se.setAttribute("aria-valuenow",i(n)),Se.setAttribute("aria-valuetext",i(n)+"% for offers")}function Ei(e){let t=ht.clientWidth,n=t-Se.offsetWidth-Di;mn=Math.max(Qn,Math.min(n,e))/t,Ri()}function Fi(){try{localStorage.setItem(ji,String(mn))}catch{}}Se.addEventListener("pointerdown",e=>{if(e.button!==0||gt)return;let t=o("#picker").getBoundingClientRect().width;gt={id:e.pointerId,startX:e.clientX,startWidth:t},Se.setPointerCapture(e.pointerId),Se.focus({preventScroll:!0}),ht.classList.add("resizing"),e.preventDefault()}),Se.addEventListener("pointermove",e=>{gt?.id===e.pointerId&&Ei(gt.startWidth+e.clientX-gt.startX)}),Se.addEventListener("lostpointercapture",e=>{gt?.id===e.pointerId&&(gt=null,ht.classList.remove("resizing"),Fi())}),Se.addEventListener("keydown",e=>{let t=o("#picker").offsetWidth,n={ArrowLeft:t-24,ArrowRight:t+24,Home:0,End:ht.clientWidth};Object.hasOwn(n,e.key)&&(e.preventDefault(),Ei(n[e.key]),Fi())});let Ii=new ResizeObserver(Ri);Ii.observe(ht),A.addEventListener("abort",()=>Ii.disconnect(),{once:!0});let fn=o("#orderDocument"),Hi=fn.attachShadow({mode:"open"}),Wi=o("#orderScroller"),qi={logo:"/brand/media-order-logo.png",style:`/* Approved client order layout with larger typography for the on-screen preview. */
body {font:8.25pt/1.20 Arial,sans-serif}
img {width:103pt}h1 {font-size:17pt;margin:4pt 0 5pt}
header{margin-bottom:11pt;padding-bottom:4pt}
header div{padding-right:3pt}
aside{font-size:7.2pt}
h2{font-size:11pt;margin:5pt 0 1pt} h3{font-size:8.25pt;margin:0 0 1pt}
h1,h2,.subtotal{color:#d8a62a}
table.buy{font-size:8pt;line-height:1.16}
.buy td,.buy th{padding:1.35pt .65pt;vertical-align:middle;overflow-wrap:normal}
.buy th{font-size:7pt;vertical-align:bottom;padding:0 .65pt 1pt}
.buy tbody tr:first-child td{padding-top:3.5pt}
.buy:not(.air) tbody tr:first-child td,.buy tbody tr.youtube td{padding-top:4.5pt}
.buy:not(.air) {margin-top:6.3pt}
.buy tr:not(.subtotal)>:is(td,th):nth-child(-n+2){text-align:left}
.buy tr:not(.subtotal)>:nth-child(n+3):nth-child(-n+5),.air tr:not(.subtotal)>:nth-child(n+6):nth-child(-n+8){text-align:center}
.buy:not(.air) tr:not(.subtotal)>:nth-child(n+6),.air tr:not(.subtotal)>:nth-child(n+9),.buy tr.subtotal td{text-align:right;white-space:nowrap}
.buy tr:not(.subtotal)>:nth-child(n+3){white-space:nowrap}
.buy tr.subtotal td{padding-top:2.5pt}
.buy td small{font-size:7.2pt}
footer{padding-top:17pt}
.summary{margin:0 2.5% 0 auto;width:48%;font-size:7.8pt;line-height:1.17}
.summary th{font-size:7pt;font-weight:normal}
.summary td,.summary th,.split td{padding:1.35pt 1.8pt;vertical-align:middle}
.due{width:40.32%;margin:8pt 10.18% 0 auto;font-size:9.5pt;padding:3pt 2pt;background:#f2f2f2;border:.6pt solid #d3d3d3;color:#383838}
.lower{width:89.82%;margin:13pt 10.18% 0 0;grid-template-columns:73% 27%;font-size:7.8pt}
.split{font-size:7.8pt;line-height:1.17}
.legal{font:7.4pt/1.22 Arial;margin-top:18pt;width:92%}
.sign{margin:5pt 10.18% 0 0;gap:27pt;width:89.82%}
.sign div:before{height:23pt}
.buy:not(.air) td:nth-child(7) small, .buy:not(.air) td:nth-child(7) br {display:none}
.buy td {padding-block:.85pt}
.buy tbody tr:first-child td{padding-top:2.5pt}
.buy:not(.air) tbody tr:first-child td,.buy tbody tr.youtube td{padding-top:4.5pt;padding-bottom:2.5pt}
.buy tr.subtotal td{padding-top:1.7pt}
footer{padding-top:14pt}
.lower{margin-top:11pt}
.legal{margin-top:15pt}
.buy+h3{margin-top:5pt}
table.buy:not(.air) tr:not(.subtotal)>:nth-child(4){padding-left:calc(3.2% + .65pt)}
.buy:not(.air) td:nth-child(2){font-size:7.75pt}
.buy .subtotal td{font-size:7.75pt}
header div:nth-child(3) b:last-of-type{text-transform:none}
.summary th:last-child{text-transform:none}
.buy th:last-child{text-transform:none}

/* Match the letter sheet and the PDF renderer's 95% print scale. */
html {padding:28px 42.6667px;background:white}
body {zoom:.95}

/* Let the larger labels wrap within the approved column order. */
small {font-size:7.2pt}
.buy tr:not(.subtotal)>:nth-child(-n+2),.air tr:not(.subtotal)>:nth-child(4) {white-space:normal;overflow-wrap:anywhere}

.order-edit{appearance:none;background:none;border:0;color:#a10076;cursor:pointer;font:inherit;padding:0;text-decoration:underline;text-underline-offset:2px}
.order-negotiation{appearance:none;background:none;border:0;color:#214583;cursor:pointer;font:700 1.1em/1 Arial,sans-serif;margin-inline-start:3px;padding:0;vertical-align:middle}
.order-edit:focus-visible,.order-negotiation:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@media print{
 .order-edit{color:inherit;text-decoration:none}
 .order-edit-empty,.order-negotiation{display:none}
}
`},mt="order",Ve=!1,Ot="fit",Vi=25,Ki=250,bn=25,Ui="",ft=[],Gn=new Map;function $i(e,t,n){let i=n?en(n):null;return{line:e,actions:{rate:!x.savedOnly&&n&&It(n)?H(n):null,target:i==null?null:P(i,!0),spots:x.savedOnly||t.fixed||t.status==="Excluded"?null:H(t)}}}function Wa(e){let t=T(e),n=gi[e.id]??{},i=nt(e);if(t?.original&&Object.keys(n).length===Object.keys(i).length&&Object.keys(n).every(l=>n[l]===i[l])){let l=t.original,p=l.rate===e.rate?l:{...l,rate:e.rate,amount:l.amount==null?null:e.rate*(l.quantity??0)};return[$i(p,e,e)]}let a=kt(e,i).lines;return(a.length?a:[{tier:e,count:null,weekly:[],dates:[],days:new Set}]).map(({tier:l,count:p,weekly:c,dates:s,days:r},h)=>{let f=c.findIndex(Boolean),w=c.findLastIndex(Boolean),y=c.filter(Boolean),v=s.slice().sort(),K=(r.size?[...r].sort((b,k)=>b-k):vt(e)).map(b=>["M","Tu","W","Th","F","Sa","Su"][b]).join("/"),q=K==="M/Tu/W/Th/F"?"M-F":K==="M/Tu/W/Th/F/Sa/Su"?"M-Su":K,ae=b=>ee(b).replace(" AM","A").replace(" PM","P"),Ne=e.days.length?q+" "+ae(e.start)+"\u2013"+ae(e.end):"",Ke=vn(e),Me=e.start<600?"Morning drive":e.start<900?"Midday":"Afternoon drive",bt=e.medium==="Radio",xt=l?.audience??e.audience,Xn={id:e.id+":schedule:"+h,marketId:m.marketId,media:e.medium,station:t?.station||e.station,program:Ne?bt?(e.genre||"Radio")+" \xB7 "+(Ke===(e.genre||"Radio")?Me:Ke)+" \xB7 "+Ne:Ke+" \xB7 "+Ne:t?.original.program||Ke,days:q,start:v[0]||"TBD",end:v.at(-1)||"TBD",quantity:p,rate:l?.rate??null,audience:xt||null,impressions:p!=null&&xt>0?Math.round(xt*p):null,spotsPerWeek:y.length&&y.every(b=>b===y[0])?y[0]:null,weeks:y.length||null,workbook:f>=0?{weekly:c.slice(f,w+1).join(" ")}:void 0,plan:bt&&e.genre?{genre:e.genre}:void 0,noCharge:!1,amount:null,format:"",notes:""};return $i(Xn,e,l)})}function Kt(){let e=Wi.clientWidth,t=e>0?Math.min(100,Math.floor(e/816*100)):100,n=Ot==="fit"?t:Ot;fn.style.zoom=n/100,o("#zoomReset").textContent=n+"%",o("#zoomReset").setAttribute("aria-label",n+"% zoom, reset to 100%"),o("#zoomFit").setAttribute("aria-pressed",String(Ot==="fit")),o("#zoomOut").disabled=n<=Vi,o("#zoomIn").disabled=n>=Ki}function Qi(e){let t=parseFloat(fn.style.zoom)*100,n=(e>0?Math.floor(t/bn):Math.ceil(t/bn))*bn+e*bn;Ot=Math.max(Vi,Math.min(Ki,n)),Kt()}o("#zoomOut").onclick=()=>Qi(-1),o("#zoomIn").onclick=()=>Qi(1),o("#zoomReset").onclick=()=>{Ot=100,Kt()},o("#zoomFit").onclick=()=>{Ot="fit",Kt()};let Gi=new ResizeObserver(Kt);Gi.observe(Wi),A.addEventListener("abort",()=>Gi.disconnect(),{once:!0});function _i(){let e=S.filter(re).sort((d,l)=>(T(d)?.row??1/0)-(T(l)?.row??1/0)||d.station.localeCompare(l.station)||d.start-l.start),t=m.digital.filter(d=>G.digitalOn.includes(d.id)),n={TV:0,Radio:0,Both:e.length,Digital:t.length};for(let d of e)n[d.medium]++;for(let d of O("[data-media-count]")){let l=n[d.dataset.mediaCount];d.hidden=l===0,d.textContent=String(l),d.parentElement.setAttribute("aria-description",l+" checked "+(l===1?"placement":"placements"))}let i=e.flatMap(Wa);Gn=new Map(i.map(({line:d,actions:l})=>[d.id,l])),ft=[...i.map(({line:d})=>d),...t.map(d=>({...d,marketId:m.marketId}))];let a=ti(ft);x.onSelectionTotal(a.amount,a.unpriced)}function qa(){o("#orderEmpty").hidden=ft.length!==0,fn.hidden=ft.length===0;let e=JSON.stringify([ft,[...Gn]]);if(e===Ui||(Ui=e,!ft.length))return;let t={...m.order,start:m.order.start||m.campaign.start,end:m.order.end||m.campaign.end,lines:ft},n=new DOMParser().parseFromString(oa(t,qi.logo,V,qi.style,Gn),"text/html"),i=document.createElement("style");i.textContent=Array.from(n.head.querySelectorAll("style"),d=>d.textContent).join(`
`).replace(/\b(?:html|body)\b/g,".order-sheet");let a=document.createElement("div");a.className="order-sheet",a.append(...n.body.childNodes),Hi.replaceChildren(i,a)}Hi.addEventListener("click",e=>{let t=e.target.closest("[data-order-edit]");if(!t)return;let n=S[Number(t.dataset.orderOffer)];t.dataset.orderEdit==="rate"?Be(n,!0):it(n)});function Yi(){let e=mt==="order";o("#week").hidden=e,o("#orderPane").hidden=!e,o("#orderHeader").hidden=!e,e&&(qa(),Kt())}let Xi=new Map(x.lines.map(e=>[e.id,e]));function Va(e){return T(e)?.original?.id}function Zi(e,t){return Xi.has(e)?'<button type="button" class="link" data-edit-saved="'+g(e)+'" aria-label="Edit '+g(t)+'">Edit</button>':""}let _n=o("#digitalList");for(let e of[!0,!1]){let t=m.digital.filter(i=>i.feeBasisPoints==null===e);if(!t.length)continue;let n=e?"Gross":"Net";_n.insertAdjacentHTML("beforeend",'<section class="digitalGroup" aria-label="'+n+' digital placements"><h3>'+n+"</h3>"+t.map(i=>{let a=i.program==="Core Display"?"Display":i.program,d="digital-check-"+m.digital.indexOf(i);return'<div class="digitalLine"><label class="digitalChoice" for="'+d+'"><input id="'+d+'" type="checkbox" data-digital-id="'+g(i.id)+'"><span><strong>'+g(a)+"</strong><small>"+g(i.format)+"</small><small>"+ye(i.start)+"\u2013"+ye(i.end)+" \xB7 "+g(i.days)+'</small></span></label><span class="digitalAmount"><strong>'+P(i.cost,!0)+"</strong><small>"+(i.fee?P(i.fee,!0)+" fee included":"Gross media")+"</small>"+Zi(i.id,a)+"</span></div>"}).join("")+"</section>")}function Ka(){if(o("#broadcastPicker").hidden=Ve,o("#digitalPicker").hidden=!Ve,o("#digitalMode").setAttribute("aria-pressed",String(Ve)),!Ve)return;let e=m.digital.filter(t=>G.digitalOn.includes(t.id));o("#digitalSelection").textContent=m.digital.length?e.length+" of "+m.digital.length+" checked \xB7 "+P(z(e,t=>t.cost),!0):"No saved digital placements";for(let t of _n.querySelectorAll("input"))t.checked=G.digitalOn.includes(t.dataset.digitalId);o("#selectDigital").disabled=e.length===m.digital.length,o("#clearDigital").disabled=e.length===0}o("#digitalMode").onclick=()=>{Ve=!0,mt="order",Pe="map",ze=null,ge=null,fe()},_n.addEventListener("change",e=>{let t=e.target,n=t.dataset.digitalId;n&&ke(()=>{G.digitalOn=m.digital.filter(i=>i.id===n?t.checked:G.digitalOn.includes(i.id)).map(i=>i.id)},t.checked?"Digital line added to the order preview":"Digital line removed from the order preview")}),o("#selectDigital").onclick=()=>ke(()=>{G.digitalOn=m.digital.map(e=>e.id)}),o("#clearDigital").onclick=()=>ke(()=>{G.digitalOn=[]});let Ut=o("#inlinePlacement"),Yn=null;if(o("#picker").addEventListener("click",e=>{let t=e.target.closest("[data-edit-saved]");if(!t)return;if(Yn){Ut.querySelector('[role="status"]').textContent="Save or cancel this placement before editing another.",Ut.querySelector("input,textarea")?.focus();return}let n=Xi.get(t.dataset.editSaved);if(!n)return;Yn=n.id,x.onEditing(!0);let i=n.price?"amount":n.simple?"rate":null,d=i?"<label>"+(i==="amount"?"Order total":"Rate per spot")+' ($)<input type="number" name="'+i+'" required min="0.01" max="1000000" step="0.01" value="'+(n[i]/100).toFixed(2)+'"></label>':"",l=n.weeks?'<label>Spots by week<input name="weeks" required value="'+g(n.weeks)+'"></label>':"";Ut.innerHTML='<form class="wb-inline-placement" aria-label="Edit placement"><strong>'+g(n.placement)+"</strong>"+d+l+'<label>Notes<textarea name="notes" rows="2" maxlength="5000">'+g(n.notes||"")+'</textarea></label><div class="inline"><button class="primary" type="submit">Save placement</button><button class="link" type="button">Cancel</button><span role="status"></span></div></form>';let p=Ut.querySelector("form"),c=p.querySelector('[type="button"]'),s=p.querySelector('[type="submit"]'),r=p.querySelector('[role="status"]');p.querySelector("input,textarea")?.focus();let h=()=>{Yn=null,Ut.replaceChildren(),x.onEditing(!1),t.isConnected&&t.focus({preventScroll:!0})};c.onclick=h,p.onsubmit=async f=>{f.preventDefault();let w=new FormData(p),y={};if(i){let L=Math.round(Number(w.get(i))*100);L!==n[i]&&(y[i]=L)}if(n.weeks){let L=String(w.get("weeks")).trim().replace(/\s+/g," ");L!==n.weeks&&(y.weeks=L)}let v=String(w.get("notes"));if(v!==(n.notes||"")&&(y.notes=v),!Object.keys(y).length){h();return}s.disabled=c.disabled=!0,r.textContent="Saving placement\u2026";try{let L=await x.save(n.id,y);if(L){r.textContent=L;return}h()}catch{r.textContent="Unable to save this placement."}finally{s.disabled=c.disabled=!1}}}),m.research.unavailable.length){let e=o("#researchAvailability");e.textContent=m.research.unavailable.join(" and ")+" research is unavailable. Saved placements are still shown.",e.hidden=!1}return!Object.keys(m.krista.picks).length&&m.digital.length&&(Ve=!0,mt="order"),_i(),qt(),fe(),()=>{M.abort(),u.replaceChildren()}}export{go as mountHeatMap};
