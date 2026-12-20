function Ka(h,g){if(!Number.isSafeInteger(h*1e4)||h<0||!Number.isInteger(h)||!Number.isInteger(g)||g<0||g>1e4)throw new RangeError("Invalid inclusive budget or fee");let v=Math.round(h*1e4/(1e4+g));return{base:v,fee:h-v}}function Ot(h){let g=h.noCharge?0:h.amount??(h.rate!=null&&h.quantity!=null?h.rate*h.quantity:null),v=!h.noCharge&&h.inclusiveCapCents!=null&&h.feeBasisPoints!=null?Ka(h.inclusiveCapCents,h.feeBasisPoints):null,C=g===null?null:v&&v.base===g?v.fee:Math.round(g*(h.feeBasisPoints??0)/1e4);return{media:g,fee:C,due:g===null||C===null?null:g+C}}function Ua(h){return/jellyfish|\bmntn\b/i.test(h??"")}function $a(h){return String(h??"").replace(/\S+/g,g=>Ua(g)?/@|https?:\/\/|www\./i.test(g)?"[media partner contact]":g.replace(/jellyfish|\bmntn\b/gi,"media partner"):g)}function Yi(h){if(/\byoutube[\s-]*tv\b/i.test(h))return"YouTube TV";if(/\byoutube\b/i.test(h))return"YouTube Video"}function Zi(h,g=""){if(/^(?:iheart\s*[·:-]?\s*)?core display(?:\s*[·:-]\s*20%\s*retargeting)?$/i.test(String(h).trim()))return"Display";let v=String(h??"").replace(/^\s*mntn\b[\s:·–—-]*|[\s:·–—-]+mntn\b/gi,"").trim();return Yi(h)??Yi(g)??$a(v||h)}var Qa="https://docs.google.com/spreadsheets/d/1YnEXqlw9dlk9BVd3jYuBDj4lErBohmjFa_uitNLdQp4/edit?gid=0#gid=0",Ke=h=>String(h??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),nt=h=>Ke(h.replace(/\b(?:iheart(?:media)?|mntn|jellyfish|katz radio|nexstar|tegna|locality)\b\s*[·:–-]?\s*/gi,"")),_a=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}),ve=h=>h==null?"TBD":_a.format(h/100),Qn=h=>h==null?"TBD":h.toLocaleString("en-US"),$n=h=>Ke(h.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1")),Ve=(h,g="due")=>h.reduce((v,C)=>v+(Ot(C)[g]??0),0),_n=h=>Qn(h.reduce((g,v)=>g+(v.impressions??0),0))+(h.some(g=>g.impressions==null)?" + TBD":""),gn=(h,g="")=>'<tr class="'+g+'">'+h.map(v=>"<td>"+v+"</td>").join("")+"</tr>";function mn(h,g,v,C=""){return'<table class="'+C+'"><colgroup>'+h.map(P=>'<col style="width:'+P+'%">').join("")+"</colgroup>"+(g.length?"<thead><tr>"+g.map(P=>"<th>"+P+"</th>").join("")+"</tr></thead>":"")+"<tbody>"+v+"</tbody></table>"}var Ji=(h,g,v)=>'<tr class="subtotal"><td colspan="'+(g-2)+'">'+v+"</td><td>"+ve(Ve(h))+"</td><td>"+_n(h)+"</td></tr>";function Ga(h){let g=h.map(C=>{let P=C.workbook?.terms||"",ie=/Comscore/i.test(P)?"CS":/Nielsen/i.test(P)?"NS":"",F=/Mar(?:ch)?\s*[’']?(?:20)?26\b/i.test(P)?"Mar \u201926":C.media==="Radio"&&/Spring\s*[’']?(?:20)?26\b/i.test(P)?"Spring \u201926 (provisional)":"";return[C.station.split("-")[0],[F,ie,F?"":"month unverified",ie?"":"source unverified"].filter(Boolean).join(" ")]}),v=new Set(g.map(C=>C[1]));return Ke((v.size===1?g[0][1]:[...new Set(g.map(C=>C.join(" ")))].join("  /  "))+"  \xB7  A35\u201364")}function Xa(h){let g=h.source?.facts?.find(C=>/^(?:show|program)(?: name| title)?$/i.test(C.label))?.value,v=h.program;if(g&&typeof g=="string"&&!v.includes(g))return nt(g+" \xB7 "+v);if(h.media==="Radio"&&/^M-F\s+\d/i.test(v)){let C=Number(v.match(/\d+/)?.[0]);return/^(?:M-F) (?:[1-9]|1[0-2])(?:[ap]|[–-]|\s)/i.test(v)?"<strong>"+(C>=6&&C<10?"Morning drive":C>=10?"Midday":"Afternoon drive")+"</strong><br>"+nt(v):nt(v)}return nt(v)}var Ya="@page{size:letter;margin:30pt 35pt}*{box-sizing:border-box}body{font:8.4pt/1.28 Arial,sans-serif;color:#17151a;margin:0}img{width:161pt;display:block;margin:0 auto}h1{font-size:18pt;color:#b17400;margin:8pt 0}h1 small{font-size:9pt;color:#555}header{display:grid;grid-template-columns:15% 19% 17% 19% 30%;font-size:8pt;border-bottom:1px solid #aaa;padding-bottom:8pt}header div{padding-right:4pt}aside{border:1px solid;padding:3pt;font-size:7pt;margin-top:8pt}.accent,a{color:#a10076;font-weight:bold}h2{font-size:12pt;color:#985d00;margin:13pt 0 4pt;break-after:avoid}h2 span{float:right;font-size:8pt;color:#463a32;margin-top:4pt}h3{font-size:9pt;margin:9pt 0 4pt;break-after:avoid}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:7.8pt}thead{display:table-header-group}tr{break-inside:avoid}td,th{text-align:right;padding:4pt 2pt;vertical-align:top;overflow-wrap:anywhere}th{vertical-align:bottom;border-bottom:1px solid #222}td:first-child,th:first-child,.buy tr:not(.subtotal)>:nth-child(2){text-align:left}.buy tr:not(.subtotal)>:nth-child(n+3):nth-child(-n+5),.air tr:not(.subtotal)>:nth-child(6){text-align:center}tbody tr+tr{border-top:1px solid #ddd}.subtotal{color:#945c00;font-weight:bold;break-before:avoid;border-top:1pt solid #222}.subtotal td{text-align:right}.air{font-size:7.4pt}.air tr:not(.subtotal)>:nth-child(3){text-align:right}.air td{padding:3pt 1pt}.summary{width:77%;margin:12pt 0 0 auto;border:1px solid}.summary td,.split td{padding:3pt}.due{margin:4pt 0 12pt auto;width:77%;font-weight:bold;background:#e4b234;padding:5pt;print-color-adjust:exact}.due span{float:right}.lower{display:grid;grid-template-columns:55% 45%;align-items:center}.split{border:1px solid}.sign{display:flex;gap:20pt;margin-top:24pt}.sign div{flex:1;text-align:center;border-top:1px solid;padding:4pt}footer{break-inside:avoid}p{margin:10pt 0 0}.next{break-before:page}.next td{padding:6pt 2pt}.cont{padding:0 0 6pt;border-bottom:1px solid #aaa}.cont span{float:right}small{font-size:7pt;color:#484449}";function ea(h,g,v,C){let P=h.lines,ie=P.filter(A=>A.media==="TV"),F=P.filter(A=>A.media==="Radio"),o=P.filter(A=>A.media==="Digital"),B=o.filter(A=>A.feeBasisPoints!=null),M=P.filter(A=>!B.includes(A)),T=Ve(P),ee=nt(v),U=C?"Draft for client review":"Media placement",q=A=>$n(A.start||h.start)+"<br>"+$n(A.end||h.end),V=new Date().toLocaleDateString("en-US",{timeZone:"America/New_York",year:"2-digit",month:"2-digit",day:"2-digit"}),se='<html><head><meta charset="utf-8"><style>'+Ya+'</style></head><body><img alt="Final Fore Media" src="'+Ke(g)+'"><h1>Media Order &nbsp; <small>'+U+"</small></h1><header><div><b>"+(C?"Review":"Order")+" Date</b><br>"+(C?V:$n(h.date))+"<aside>Rates are based on availability and are subject to change.</aside></div><div><b>Order No.</b><br>"+Ke(h.number||"Unassigned")+"<br><br><b>Terms</b><br>"+Ke(h.terms)+'</div><div><b>Total Due</b><br><b class="accent">'+ve(T)+"</b><br><br><b>Impressions</b><br>"+_n(P)+"</div><div><b>Client</b><br>Topco Weed Man<br><br><b>Market</b><br>"+ee+"</div><div><b>Final Fore Media</b><br><b>Broadcast \u2013 Sarah Silva</b><br>Sarah@finalforemedia.com<br><br><b>Digital \u2013 Nicole Dotson</b><br>Nicole@finalforemedia.com</div></header>";for(let A of[F,ie]){if(!A.length)continue;let te=A===ie,Ue=te?"TV":"Radio";se+="<h2><span>"+Ga(A)+"</span>Broadcast "+Ue+"</h2>";let O=te?[10,18,8,6,6,6,10,5,7,6,9,9]:[12,21,8,6,7,6,10,6,6,9,9];se+=mn(O,["Station","Program / time",":30 rate","Run<br>days","Spots<br>/ wk","Sched.<br>wks","Start / end","Spots",...te?["CPM"]:[],"Aud.<br>(000s)","Total $","IMPs"],A.map(S=>{let f=S.workbook?.weekly?.split(" ").filter(Boolean)||[],K=new Set(f).size>1,ye=S.workbook?.approved?.schedule?.match(/1\/week × (\d+) at \$(\d+(?:\.\d+)?)\b/g)?.map(W=>W.split(" at $")).map(([W,ue])=>[Number(W.split("\xD7 ")[1]),Number(ue)]),de=ye&&ye.length>1&&ye.reduce((W,[ue,he])=>W+ue*he*100,0)===Ve([S])&&ye.reduce((W,[ue])=>W+ue,0)===S.quantity;return gn([nt(S.station.split(" ")[0]),Xa(S)+(K?"<br><small>Weekly "+Ke(f.join(" / "))+"</small>":""),de?ye.map(([W,ue])=>W+" \xD7 "+ve(ue*100)).join("<br>"):ve(S.rate),Ke(S.days.startsWith("Sun ")?"Su":S.days),de?1:K?"Var.":S.spotsPerWeek??f[0]??"",S.weeks??(de?S.quantity:""),q(S),S.quantity??"",...te?[S.impressions?ve(Ve([S])*1e3/S.impressions):"TBD"]:[],S.audience?String(S.audience/1e3):S.quantity&&S.impressions?String(+(S.impressions/S.quantity/1e3).toFixed(3)):"",ve(Ve([S])),Qn(S.impressions)])}).join("")+Ji(A,O.length,Ue.toUpperCase()+" TOTAL"),"air buy")}let pe=!!(F.length+ie.length)&&o.length>0;pe&&(se+='<section class="next"><div class="cont"><span>'+U+" \xB7 "+Ke(h.number)+"</span><b>Topco Weed Man &nbsp; / &nbsp; "+ee+"</b></div>"),o.length&&(se+="<h2>Digital buys</h2>");for(let A of[o.filter(te=>M.includes(te)),B]){if(!A.length)continue;let te=A===B,Ue=te?"Net":"Gross";se+="<h3>"+Ue+" digital</h3>"+mn([19,18,8,5,12,10,9,10,9],["Placement","Format","Run days","Wks","Start / end",te?"Media":"",te?"Fee":"","Total $","IMPs"],A.map(O=>{let S=Zi(O.program,O.station),f=/^Display$/i.test(S),K=Math.ceil(((Date.parse(O.end||h.end)-Date.parse(O.start||h.start))/864e5+1)/7),j=Ot(O);return gn(["<strong>"+nt(S)+"</strong>",nt(O.format.replace(" (confirm)"," (proposed)"))+(f?"<br>Prospecting 80%, Retargeting 20%":""),Ke(O.days),O.days==="Event dates"||!K?"\u2014":K,q(O),te?ve(j.media):"",te?ve(j.fee)+"<br><small>"+(O.feeBasisPoints??0)/100+"%</small>":"",ve(j.due),Qn(O.impressions)])}).join("")+Ji(A,9,Ue.toUpperCase()+" DIGITAL TOTAL"),"buy")}return se+="<footer>"+mn([30,17,16,18,19],["Summary","Media","Mgmt fee","Total","IMPs"],[M,B,P].map((A,te)=>gn([["Gross total","Net total","Combined total"][te],ve(Ve(A,"media")),ve(Ve(A,"fee")),ve(Ve(A)),_n(A)],te===2?"accent":"")).join(""),"summary")+'<div class="due"><span>'+ve(T)+'</span>TOPCO TOTAL DUE</div><div class="lower"><div><a href="'+Qa+'">Verify the 2027 ZIP codes for '+ee+"</a><p>I confirm the service ZIP codes for this market are correct.</p>Initials ______________</div>"+mn([45,32,23],[],[ie,F,o,P].map((A,te)=>gn([["TV","Radio","Digital","Media incl. fees"][te],ve(Ve(A)),(T?100*Ve(A)/T:0).toFixed(2)+"%"],te===3?"accent":"")).join(""),"split")+"</div>"+(C?"<p>Please review the proposed placements and budget. Final Fore Media will provide the final order for signature after review.</p>":"")+'<div class="sign"><div>'+(C?"Signature on final order":"Signature")+"</div><div>Date</div></div></footer>",se+(pe?"</section>":"")+"</body></html>"}function Gn(h){let g=0,v=!1;for(let C of h){let{due:P}=Ot(C);g+=P??0,C.quantity&&P===null&&(v=!0)}return{amount:g,unpriced:v}}function ta(h,g,v,C,P){let ie=ea(h,g,v,!1),F=new DOMParser().parseFromString(ie,"text/html");if(F.title="Client Media Order",F.body.className="",Gn(h.lines).unpriced)for(let T of F.querySelectorAll("header .accent, .due > span"))T.append(" + TBD");let o=F.createElement("style");o.textContent=C,F.head.append(o);for(let T of F.querySelectorAll("header div:nth-child(3) b:last-of-type, .summary th:last-child, .buy th:last-child"))T.textContent="TOTAL IMPs";let B=[h.lines.filter(T=>T.media==="Radio"),h.lines.filter(T=>T.media==="TV")].filter(T=>T.length);F.querySelectorAll(".air.buy").forEach((T,ee)=>{T.tHead.rows[0].cells[6].textContent="START / END";let U=!1;Array.from(T.tBodies[0].rows).slice(0,-1).forEach((V,se)=>{let pe=B[ee][se],{start:A,end:te}=pe,Ue=S=>S.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1");V.cells[6].replaceChildren(Ue(A),F.createElement("br"),Ue(te));let O=P.get(pe.id);for(let{kind:S,column:f,label:K}of[{kind:"rate",column:2,label:"Edit rate"},{kind:"spots",column:5,label:"Edit scheduled weeks"},{kind:"spots",column:7,label:"Schedule spots"}]){let j=O?.[S];if(j==null)continue;let ye=V.cells[f],de=F.createElement("button");if(de.type="button",de.className="order-edit",de.dataset.orderEdit=S,de.dataset.orderOffer=String(j),de.setAttribute("aria-label",K+" for "+pe.station+" \xB7 "+pe.program),de.append(...ye.childNodes),!de.textContent?.trim()){let W=F.createElement("span");W.className="order-edit-empty",W.textContent="Set",de.append(W)}if(ye.append(de),S==="rate"&&O?.target){let W=F.createElement("button");W.type="button",W.className="order-negotiation",W.dataset.orderEdit=S,W.dataset.orderOffer=String(j),W.title="Proposed negotiated rate "+O.target+" \xB7 Pending approval",W.setAttribute("aria-label",W.title+" for "+pe.station+" \xB7 "+pe.program+". Open rate editor."),W.textContent="\u24D8",ye.append(W)}}pe.quantity&&Ot(pe).due===null&&(V.cells[V.cells.length-2].textContent="TBD",U=!0)});let q=T.tBodies[0].rows[T.tBodies[0].rows.length-1];U&&q.cells[q.cells.length-2].append(" + TBD")});let M=[15,19.1,10.4,8.6,12.3,8.4,7.5,9.2,9.5];for(let T of F.querySelectorAll("table.buy:not(.air)")){T.querySelectorAll("col").forEach((ee,U)=>{ee.style.width=M[U]+"%"});for(let ee of T.tBodies[0].rows){if(ee.classList.contains("subtotal"))continue;let[U,q]=ee.cells;U.textContent==="YouTube TV"&&ee.classList.add("youtube"),U.textContent==="YouTube Video"&&/^In-stream\s*[/,]/i.test(q.textContent??"")&&(q.textContent="In-stream, in-feed + Shorts"),U.textContent==="Display"&&/300[×x]250.*160[×x]600.*728[×x]90.*320[×x]50/.test(q.textContent??"")&&q.replaceChildren("Ad Sizes: 300\xD7250, 160\xD7600,",F.createElement("br"),"728\xD790, 320\xD750",F.createElement("br"),"Prospecting 80%, Retargeting 20%")}}return"<!doctype html>"+F.documentElement.outerHTML}function na(h){return JSON.stringify([h.medium,h.station,h.medium==="TV"?h.program:"",h.start,h.end,h.rotation])}function ia(h){let g=new Map;for(let v of h){if(!v.quoteStart||!v.quoteEnd||v.rate==null||v.status==="Excluded")continue;let C=na(v);g.has(C)||g.set(C,[]),g.get(C).push(v)}return g}function Xn(h,g,v,C,P){if(P||h.quoteStart<=g&&g<=h.quoteEnd&&h.days.includes(v))return h;let ie=(C.get(na(h))??[]).filter(o=>o.quoteStart<=g&&g<=o.quoteEnd&&o.days.includes(v)),F=ie[0];return F&&ie.every(o=>o.rate===F.rate&&o.audience===F.audience)?F:null}function Nt(h){return h.scheduleWindow?.days??h.days}function aa(h,g,v,C,P){let ie=new Map;function F(M,T,ee,U){if(!T)return;let q=M?.id??null;ie.has(q)||ie.set(q,{tier:M,count:0,weekly:v.map(()=>0),dates:[],days:new Set});let V=ie.get(q);V.count+=T,ee!=null&&(V.weekly[ee]+=T);for(let{date:se,day:pe}of U)V.dates.push(se),V.days.add(pe)}let o=Nt(h);v.forEach((M,T)=>{let ee=M.flatMap((V,se)=>V&&o.includes(se)?[{date:V,day:se,tier:Xn(h,V,se,C,P)}]:[]);for(let V of ee)F(V.tier,g[V.date],T,[V]);let U=ee[0]?.tier,q=U&&ee.every(({tier:V})=>V&&V.rate===U.rate&&V.audience===U.audience)?U:null;F(q,g["week:"+T],T,ee)}),F(P?h:null,g.unplaced,null,[]);let B=[...ie.values()];return{lines:B,amount:B.reduce((M,T)=>M+(T.tier?.rate??0)*T.count,0),unpriced:B.reduce((M,T)=>M+(T.tier?.rate==null?T.count:0),0),impressions:B.reduce((M,T)=>M+Math.round((T.tier?.audience??h.audience??0)*T.count),0)}}function po(h,g,v){let C=new AbortController,{signal:P}=C,ie={template:`<div class="heat-map">
<p id="researchAvailability" role="status" hidden></p>
 <div class="heat-map-header">
  <h1>Austin heat map</h1>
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
   <div id="orderZoom" class="orderZoom" role="group" aria-label="Order zoom" hidden>
    <button id="zoomOut" type="button" aria-label="Zoom out">\u2212</button>
    <button id="zoomReset" type="button" title="Reset to 100%">100%</button>
    <button id="zoomIn" type="button" aria-label="Zoom in">+</button>
    <button id="zoomFit" type="button" aria-pressed="false">Fit</button>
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

.orderZoom {display:flex;align-items:center;gap:2px;padding:8px 13px;border-bottom:1px solid var(--line)}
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
.heat-map-header {position:sticky;top:var(--wb-market-toolbar-height,44px);z-index:8;display:flex;align-items:end;flex-wrap:wrap;gap:4px 10px;padding:3px 0 0;border-bottom:1px solid var(--line);background:white}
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
`},F=String(g.market).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");h.innerHTML="<style>"+ie.style+'</style><div id="heat-map-surface">'+ie.template.replace(/\bAustin\b/g,()=>F)+"</div>";let o=e=>h.querySelector(e),B=e=>Array.from(h.querySelectorAll(e));o("#heat-map-surface").classList.toggle("saved-order-first",!!v.savedOnly);let M=g.cards,T=M,ee=new Map(M.map(e=>[e.id,{rate:e.rate,cpm:e.cpm}])),U=g.market,q=Object.values(g.krista.picks).some(e=>e.pending),V=e=>xe(e,"unplaced"),se=e=>new Set(e.map(t=>z(t).row)).size,pe=e=>new Set(e.map(t=>z(t)?"line:"+z(t).row:t.id)).size;q&&o("#heat-map-surface").classList.add("tiered");let A=e=>z(e)?.timing||e.band||(e.tieredQuote&&e.quoteStart&&e.quoteEnd?ke(e.quoteStart)+"\u2013"+ke(e.quoteEnd):""),te=e=>A(e)?'<small class="frequency">'+f(A(e))+"</small>":"",Ue=(e,t)=>Math.round(t*e.audience),O=e=>M.indexOf(e),S=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],f=e=>String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),K=e=>e==null?"N/A":Math.round(e).toLocaleString("en-US"),j=(e,t=!1)=>e==null?"Unknown":(e/100).toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:t||e%100?2:0,maximumFractionDigits:2}),ye=(e,t)=>t?(e===t?"100":(100*e/t).toFixed(1).replace(/\.0$/,""))+"%":"0%",de=e=>Math.floor(e/60)+"h"+(e%60?" "+e%60+"m":""),W=e=>(Math.floor(e/60)%12||12)+(e%60?":"+String(e%60).padStart(2,"0"):"")+(e%1440>=720?" PM":" AM"),ue=(e,t)=>W(e).replace(Math.floor(e/720)===Math.floor(t/720)?/ [AP]M$/:/^$/,"")+"\u2013"+W(t);function he(e){let t=Nt(e);if(!t.length)return"Time window unavailable";let n=t.join(",")==="0,1,2,3,4"?"Mon\u2013Fri":t.length===7?"Daily":t.map(a=>S[a]).join(", ");if(e.days.length)return n+" "+ue(e.start,e.end);let i=e.scheduleWindow.start;return n+(i==null?" \xB7 Time unavailable":" "+W(i)+" \xB7 End time unknown")}let Yn=e=>e.toLowerCase().replace(/\b[a-z]/g,t=>t.toUpperCase()).replace(/\b(nbc|abc|gma|kvue|kxan)\b/gi,t=>t.toUpperCase());function oa(e){return e.medium==="Radio"?e.genre||"Radio":Yn(e.program.replace(/^(KXAN|KVUE|KFOR|KOCO) +/,"").replace(/\b(?:SUN(?:DAY)?|SAT(?:URDAY)?|M-F)\b/g,"").replace(/\b(?:AT )?\d{1,4}(?:A|P)M?\b/g,"").replace(/\s*-\s*$/,"").replace(/\s+/g," ").trim()).replace("Today Shw","Today Show").replace(/ At [0-9]+$/,"")||e.program}function Zn(e){return z(e)?.station||e.station}function fn(e){if(e.medium==="Radio"){let n=e.program.trim();return n&&n!==e.slot.trim()?n:e.genre||"Radio"}let t=e.program.trim();return t&&t===t.toUpperCase()?Yn(t).replace(/\b(KFOR|KWTV|KOCO|KOKH|NWTV|KTBC|KBVO|KNVA|KEYE|KXAN|KVUE|CBS|NBC|ABC|PBS|FOX)\b/gi,n=>n.toUpperCase()):t||e.station}let re=e=>Zn(e)+" \xB7 "+fn(e),Z=!0,z=e=>g.krista.picks[e.id],Ee=e=>Z&&!!z(e),sa='<span class="orderLabel">Order</span>',Jn=e=>e.medium==="Radio"?e.station+" \xB7 "+e.genre:re(e),it=e=>e.medium==="Radio"&&!!z(e)&&e.days.length===5&&z(e).spots>0&&z(e).weekly.length>0&&z(e).weekly.every(t=>t===5),bn=e=>z(e).timing?z(e).spots+" spots \xB7 "+z(e).timing:it(e)?"1 each weekday \xB7 5 per week \xB7 35 total":z(e).spots+" spots \xB7 "+z(e).weekly.join(" / ")+" by week",ei=e=>U+" order \xB7 "+Jn(e)+" \xB7 "+he(e)+" \xB7 "+bn(e),ra={filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>'},ti=(e,t=16)=>'<svg aria-hidden="true" width="'+t+'" height="'+t+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+ra[e]+"</svg>";for(let e of B("i[data-icon]"))e.outerHTML=ti(e.dataset.icon);let la='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.6 15.3 8l7.2 1.1-5.2 5.1 1.3 7.2-6.6-3.3-6.6 3.3 1.3-7.2L1.5 9.1 8.7 8z"/></svg>',ni=e=>new Date(Date.parse(g.campaign.start)+864e5*e).toISOString().slice(0,10),ii=(Date.parse(g.campaign.end)-Date.parse(g.campaign.start))/864e5+1,ke=e=>Number(e.slice(5,7))+"/"+Number(e.slice(8)),I=Array.from({length:Math.ceil(ii/7)},(e,t)=>S.map((n,i)=>t*7+i<ii?ni(t*7+i):null)),wt=e=>"W"+(e+1)+" \xB7 "+ke(I[e][0])+"\u2013"+ke(I[e].filter(Boolean).at(-1)),Bt=I.map((e,t)=>Object.values(g.krista.picks).some(n=>!n.pending&&e[0]>=n.start&&e[0]<=n.end)?t:-1).filter(e=>e>=0),ai=ke(I[0][0])+"\u2013"+ke(I.at(-1).filter(Boolean).at(-1))+" \xB7 "+g.year,at=e=>$.dates[e.id]||{},xe=(e,t)=>at(e)[t]||0,ot=e=>"week:"+e,Pt=(e,t)=>xe(e,ot(t)),Kt=(e,t)=>Pt(e,t)+L(I[t],n=>xe(e,n)),Ut=e=>L(Object.values(at(e)),t=>t),$t=()=>M.filter(e=>vn(e)&&Ut(e)),oi=ia(M),vt=(e,t=at(e))=>aa(e,t,I,oi,!!z(e)),jt=(e,t)=>t?e?j(e,!0)+" + TBD":"TBD":j(e,!0),Be="map",ge=null,D=()=>Be==="campaign",$e=(e,t)=>z(e)?.pending?0:z(e)?.weekly[(Date.parse(I[t][0])-Date.parse(z(e)?.start))/6048e5]||0;function da(e,t){let n=e.length===5?t%5===4?[0,1,3,4,2]:t%5===2?[1,3,0,2,4]:[0,2,4,1,3]:e.map((a,d)=>d),i={};return n.forEach((a,d)=>{let l=Math.floor(t/e.length)+ +(d<t%e.length);l&&(i[e[a]]=l)}),i}function si(){let e={};for(let t of M.filter(z)){if(e[t.id]={},z(t).pending){e[t.id].unplaced=z(t).spots;continue}I.forEach((n,i)=>{let a=$e(t,i);if(a)if(it(t))for(let d of t.days)e[t.id][n[d]]=1;else t.days.length===1?e[t.id][n[t.days[0]]]=a:e[t.id][ot(i)]=a})}return e}let yt=!1;function ca(e){let t=Math.max(1,...e.flatMap(i=>I.map((a,d)=>Kt(i,d)*Pe(i)))),n=e.map(i=>vt(i).lines);return'<div class="programScroll"><div class="programMatrix'+(e.length?"":" emptySchedule")+'" role="group" aria-label="Weekly spot counts"><b>Week of</b>'+e.map(i=>'<button class="colName" data-line="'+O(i)+'" title="'+f(re(i)+" \xB7 "+he(i)+" \xB7 "+j(i.rate))+'"><strong>'+f(Zn(i))+'</strong><small class="scheduleTitle">'+f(fn(i))+"</small><small>"+f(he(i))+"</small>"+(q?"<small>"+j(i.rate)+"</small>":"")+"</button>").join("")+"<b>Spots</b>"+(Z?'<b title="Original weekly spot totals">Order</b>':"")+(e.some(V)||Z&&ce.some(i=>z(i)?.pending)?'<b class="openWeeks">Week TBD</b>'+e.map(i=>'<button class="slot openWeeks" data-line="'+O(i)+'" title="Assign weeks for '+f(re(i))+'">'+(V(i)||"\xB7")+"</button>").join("")+'<b class="openWeeks">'+L(e,V)+"</b>"+(Z?'<b class="compareK">'+L(ce,i=>z(i)?.pending?z(i).spots:0)+"</b>":""):"")+I.map((i,a)=>{let d=e.map(l=>Kt(l,a));return'<button class="weekKey '+(Bt.includes(a)?"base":"")+'" data-week="'+a+'"><strong>W'+(a+1)+"</strong> "+ke(i[0])+"</button>"+e.map((l,c)=>{let u=d[c],s=$e(l,a),r=L(n[c],m=>(m.tier?.rate??0)*m.weekly[a]),p=L(n[c],m=>m.tier?.rate==null?m.weekly[a]:0);return'<button data-line="'+O(l)+'" data-period="'+a+'" class="slot '+(u?"booked":"")+(Z&&s?" outlined":"")+'" title="'+f(re(l)+" \xB7 "+wt(a)+" \xB7 "+u+" spots this week \xB7 "+jt(r,p)+(Z?" \xB7 Original "+s:""))+'" style="'+Jt(u*Pe(l)*2/t)+'">'+(u?u+'<span class="wkUnit">/wk</span>':"")+"</button>"}).join("")+'<button class="weekTotal" data-week="'+a+'">'+L(d,l=>l)+"</button>"+(Z?'<b class="compareK">'+(L(ce,l=>$e(l,a))||"\xB7")+"</b>":"")}).join("")+"</div></div>"}function Rt(e,t=null){if(pt(),qe=!1,e!=="shows"&&(bt="heat"),e==="shows"&&Be==="map"&&Te){let n=me.find(i=>i.key===Te);n&&(In=X,le=null,gt=n.start,Lt=n.day)}Be=e,ge=t,Te=null,o("#list").scrollTop=0,o("#grid").scrollTop=0,fe()}o("#flightName").textContent="Campaign \xB7 "+I.length+" weeks",o("#views").onclick=e=>{let t=e.target.closest("[data-view]")?.dataset.view;t&&(t==="order"?(Be==="shows"&&(Be="map"),bt="order",fe()):Rt(t),t!=="shows"&&getComputedStyle(o("#paneDivider")).display==="none"?ri(o("#previewPane")):window.scrollTo({top:0,behavior:"instant"}))};function ri(e){let t=o(".heat-map-header"),n=parseFloat(getComputedStyle(t).top)+t.getBoundingClientRect().height+8;window.scrollBy({top:e.getBoundingClientRect().top-n,behavior:"instant"})}o("#returnWeeks").onclick=()=>Rt("campaign"),o("#weekSelect").innerHTML=I.map((e,t)=>'<option value="'+t+'">'+wt(t)+"</option>").join(""),o("#weekSelect").onchange=e=>Rt("campaign",+e.target.value),o("#screen").onchange=()=>{Wt(),fe()};function li(){let e=$t().sort((m,x)=>(z(m)?.row??99)-(z(x)?.row??99)),t=ce.filter(Ee),n=I.map((m,x)=>m.map((y,w)=>{let N=e.filter(J=>xe(J,y)),Y=L(N,J=>xe(J,y)),H=L(N,J=>xe(J,y)*Pe(J));return{date:y,n:Y,score:H,rows:N,i:x,j:w}})),i=Math.max(2,...n.flat().map(m=>m.score)),a=I.map((m,x)=>L(e,y=>Kt(y,x))),d=e.map(m=>vt(m)),l=jt(L(d,m=>m.amount),L(d,m=>m.unpriced)),c=L(d,m=>m.impressions),u=L(e,V),s=e.filter(m=>m.status!=="Eligible"),r=[[q?"Dated weeks":"Active weeks",a.filter(Boolean).length+" <small>of "+I.length+"</small>"],["Spots",K(L(a,m=>m)+u)],["Est. impressions",K(c)+(e.some(m=>!m.audience)?"<small> known only</small>":"")],["Broadcast cost",l]];o("#metrics").innerHTML=r.map(([m,x])=>'<div class="metric"><span>'+m+"</span><b>"+x+"</b></div>").join(""),o("#campaign").innerHTML='<div class="bar calendarHead"><div class="switch"><button data-mode="program" aria-pressed="'+!yt+'">By program</button><button data-mode="day" aria-pressed="'+yt+'">By day</button></div><button id="manage" class="link">Scheduled lines ('+e.length+")</button></div>"+(yt?'<div class="weekMatrix '+(Z?"withK":"")+'"><b>Week of</b>'+S.map(m=>"<b>"+m+"</b>").join("")+'<b title="Weekly spots without assigned weekdays">Not scheduled</b><b>Spots</b>'+(Z?'<b title="Order spots per week">Order</b>':"")+n.map((m,x)=>{let y=L(t,w=>$e(w,x));return'<button class="weekKey '+(Bt.includes(x)?"base":"")+'" data-week="'+x+'" title="Open '+wt(x)+'"><strong>W'+(x+1)+"</strong> "+ke(m[0].date)+"</button>"+m.map(w=>{if(!w.date)return'<span aria-hidden="true"></span>';let N=S[w.j]+" "+ke(w.date)+" \xB7 "+w.n+" spots"+w.rows.map(Y=>" \xB7 "+re(Y)+" \xD7 "+xe(Y,w.date)).join("");return'<button class="slot '+(w.n?"booked":"")+'" data-viewday="'+w.j+'" data-week="'+x+'" style="'+Jt(w.score*2/i)+'" title="'+f(N)+'" aria-label="'+f(N)+'"><small>'+Number(w.date.slice(8))+"</small><b>"+(w.n||"")+"</b></button>"}).join("")+'<button class="openSpots" data-openweek="'+x+'">'+(L(e,w=>Pt(w,x))||"\xB7")+'</button><button class="weekTotal" data-week="'+x+'">'+a[x]+"</button>"+(Z?'<b class="compareK">'+(y||"\xB7")+"</b>":"")}).join("")+"</div>":ca(e));let p=o(".programMatrix");if(p){let m=e.length?[q?"65px":"83px","repeat("+e.length+", minmax(124px,1fr))",q?"34px":"46px"]:["minmax(88px,1fr)","minmax(50px,1fr)"];Z&&m.push(e.length?"42px":"minmax(50px,1fr)"),p.style.gridTemplateColumns=m.join(" ")}o("#manage").onclick=()=>xn(e),o("#readout").innerHTML=u?"<strong>"+u+" spots need weeks</strong> \xB7 Included in totals. "+(yt?"Choose Scheduled lines to assign weeks.":"Click a Week TBD count to assign dates."):e.length?(yt?"<strong>Daily spots</strong> \xB7 Not scheduled spots count toward the week without a day assigned. Select a date to edit it.":"<strong>Spots per week</strong> \xB7 Click a count to edit or a week to see the hourly map. Empty weeks have no broadcast.")+(s.length?" "+s.length+" need review.":""):"<strong>No "+(X==="Both"?"broadcast":f(X))+" spots scheduled.</strong> Choose Schedule spots on an offer.",o("#source").innerHTML=q?"<span>Pink marks dated order weeks. Not scheduled spots still count toward their week.</span><span>Local draft \xB7 "+X+"</span>":"<span>Pink marks the original broadcast weeks."+(Z?" Order shows the original weekly totals.":"")+"</span><span>Local draft \xB7 "+X+"</span>"}o("#campaign").onclick=e=>{if(e.target.dataset.openweek!=null){xn($t().filter(d=>Pt(d,+e.target.dataset.openweek)));return}let t=e.target.closest("[data-mode]");if(t){yt=t.dataset.mode==="day",li();return}let n=e.target.closest("[data-line]");if(n){st(M[+n.dataset.line],{period:n.dataset.period==null?null:+n.dataset.period});return}let i=e.target.closest("[data-week]");if(!i)return;let a=Number(i.dataset.week);i.dataset.viewday==null?Rt("campaign",a):pa(a,+i.dataset.viewday)};function xn(e){We("Scheduled lines \xB7 "+X,e.length?"<p>Choose a program to edit its dates. Research filters do not remove scheduled spots.</p><table><tr><th>Program</th><th>Weekly spots</th><th>Spots</th><th>Cost</th></tr>"+e.map(t=>{let{amount:n,unpriced:i}=vt(t);return'<tr><td><button class="link" data-edit="'+O(t)+'">'+f(re(t))+"</button><small>"+he(t)+" \xB7 "+f(t.status)+"</small></td><td>"+(V(t)?V(t)+" need weeks \xB7 ":"")+I.map((a,d)=>Kt(t,d)).join(" / ")+"</td><td>"+Ut(t)+"</td><td>"+jt(n,i)+"</td></tr>"}).join("")+"</table>":"<p>Choose Schedule spots on an offer or click a calendar date.</p>",[["Close",Ae]]);for(let t of B("[data-edit]"))t.onclick=()=>st(M[+t.dataset.edit])}function pa(e,t){let n=I[e][t],i=ce.filter(a=>Nt(a).includes(t)&&a.status!=="Excluded"&&(xe(a,n)||Dt.includes(a))).sort((a,d)=>xe(d,n)-xe(a,n)||a.start-d.start||d.audience-a.audience);We(S[t]+" "+ke(n)+" \xB7 Week "+(e+1),"<p>Scheduled lines first, then checked offers that air on this weekday. Choose one to review the date and quantity.</p>"+(i.length?"<table><tr><th>Program</th><th>Time</th><th>Rate</th><th>Spots</th><th></th></tr>"+i.map(a=>"<tr><td>"+f(re(a))+"<small>"+f(a.status)+"</small></td><td>"+he(a)+"</td><td>"+j(a.rate)+"</td><td>"+xe(a,n)+'</td><td><button class="link" data-daily="'+O(a)+'">'+(xe(a,n)?"Edit":"+ Add")+"</button></td></tr>").join("")+"</table>":"<p>No checked, schedulable programs. Check your filters or select a different day.</p>"),[["Back",Ae],["See week",()=>{Ae(),Rt("campaign",e)},!0]]);for(let a of B("[data-daily]"))a.onclick=()=>st(M[+a.dataset.daily],{preferred:n})}function st(e,{preferred:t,period:n=null,session:i=new Map}={}){if(e.fixed){We("Saved placement","<p>Use Edit order above the heat map to change this placement.</p>",[["Close",Ae]]);return}if(e.fixed||e.status==="Excluded")return Se(e);let a=i.get(e)??{...at(e)};i.set(e,a);let d=()=>[...i].flatMap(([b,k])=>{let R=Object.fromEntries(Object.entries(k).filter(([,be])=>be>0)),G=at(b),E=Object.keys(R);return E.length!==Object.keys(G).length||E.some(be=>R[be]!==G[be])||b===e&&E.length&&!ae(b)?[{offer:b,dates:R}]:[]});if(t&&!a[t]){a[t]=1;let b=ot(I.findIndex(k=>k.includes(t)));a[b]?a[b]--:a.unplaced&&a.unplaced--}let l=Nt(e),c=l.length>1||!e.days.length&&l.length>0,u=b=>b.filter((k,R)=>k&&l.includes(R)),s=I.map((b,k)=>'<option value="'+k+'">'+wt(k)+"</option>").join(""),r=z(e),p=r?[e]:M.filter(b=>b===e||b.station===e.station&&b.medium===e.medium&&(e.medium==="Radio"||b.program===e.program)&&!z(b)&&!b.fixed&&b.status!=="Excluded"&&b.days.length),m=p.map(b=>'<option value="'+O(b)+'" '+(b===e?"selected":"")+">"+f(he(b)+" \xB7 "+j(b.rate,!0)+" \xB7 "+(b.flight||"Dates unconfirmed"))+"</option>").join(""),x=I.map((b,k)=>'<strong class="'+(k===n?"target ":"")+((q?$e(e,k)>0:Bt.includes(k))?"base":"")+'">'+wt(k)+"</strong>"+b.map((R,G)=>{if(!R||!l.includes(G))return'<span class="na">\xB7</span>';let E=S[G]+" "+ke(R)+" spots",Ne=Xn(e,R,G,oi,!!r),be=Ne?j(Ne.rate,!0):"Rate TBD";return'<label class="scheduledDate"><input type="number" min="0" step="1" placeholder="0" data-date="'+R+'" title="'+E+" \xB7 "+be+' per spot" aria-label="'+E+'" class="'+(R===t?"target":"")+'">'+(Ne?.rate===e.rate?"":'<small class="dateRate">'+be+"</small>")+"</label>"}).join("")+(c?'<input type="number" min="0" step="1" placeholder="0" data-date="'+ot(k)+'" aria-label="Not scheduled spots for week '+(k+1)+'">':'<span class="na">\xB7</span>')+'<b id="sum'+k+'"></b>'+(r?'<small class="compareK">'+($e(e,k)||"\xB7")+"</small>":"")).join("");We("Schedule \xB7 "+re(e),"<p>"+f(he(e))+(it(e)?" \xB7 <b>1 each weekday \xB7 5 per week</b>":"")+" \xB7 "+j(e.rate,!0)+" per spot \xB7 Submitted flight "+f(e.flight||"Dates unconfirmed")+"</p>"+(p.length>1?'<label class="scheduleQuote">Station quote <select id="scheduleQuote">'+m+"</select></label>":"")+(e.status==="Eligible"?"":'<p class="note">Research draft only \xB7 '+f(e.status)+" \xB7 "+f(e.why.join(". "))+"</p>")+(r?.pending?'<div class="pendingEdit"><label>Week TBD <input type="number" min="0" step="1" data-date="unplaced" placeholder="0"></label><span>Order \xB7 '+r.timing+"<br>Adding spots to weeks draws from this count first.</span></div>":"")+'<div class="applyLine"><label>Spots / week<input type="number" min="0" step="1" id="pace" value="'+(r?.pending?r.weekly[0]:e.medium==="TV"?1:5)+'"></label><label>From<select id="fromW">'+s+'</select></label><label>Through<select id="toW">'+s+'</select></label><label>Repeat<select id="skip"><option value="1">Weekly</option><option value="2">Every other week</option></select></label><button class="secondary" id="fill">Fill weeks</button></div><div class="bar"><small>Not scheduled spots count toward the weekly total. Enter a number under a day to assign them.</small><div class="inline">'+(r?'<button class="link" id="matchK">Use order counts</button>':"")+'<button class="link" id="zero">Clear dates</button></div></div><div class="editMatrix '+(r?"withK":"")+'"><b>Week</b>'+S.map(b=>"<b>"+b+"</b>").join("")+'<b title="Spots without a specified weekday">Not scheduled</b><b>Total</b>'+(r?'<b title="Order spots per week">Order</b>':"")+x+'</div><div id="estimate"></div><p id="timing"></p><small>Saving applies these spot counts to the order preview.</small>',[["Cancel",Ae],["Save schedule",tt,!0]]);let y=B("[data-date]"),w=o("#actions .primary"),N=!0;if(o("#toW").value=String(Bt.at(-1)??I.length-1),r?.pending)for(let b of[o("#fromW"),o("#toW")])b.insertBefore(new Option("Choose week",""),b.firstChild),b.value="";else r&&q&&(o("#fromW").value=String(I.findIndex((b,k)=>$e(e,k))),o("#toW").value=String(I.findLastIndex((b,k)=>$e(e,k))));if(t||ge!=null||n!=null){let b=t?I.findIndex(k=>k.includes(t)):n??ge;o("#fromW").value=o("#toW").value=String(b)}function Y(){let b=y.every(Q=>Q.validity.valid&&(Q.value===""||Number.isSafeInteger(Q.valueAsNumber))),k=I.map((Q,Xe)=>{let hn=L(Q,Va=>a[Va]||0)+(a[ot(Xe)]||0),Xi=o("#sum"+Xe);return Xi.textContent=hn,Xi.classList.toggle("attention",!!hn&&e.medium==="Radio"&&hn<5),hn}),R=L(k,Q=>Q)+(a.unplaced||0),G=vt(e,a),E=new Map(d().map(({offer:Q,dates:Xe})=>[Q,Xe])),Ne=M.filter(Q=>vn(Q)&&(ae(Q)||E.has(Q))).map(Q=>vt(Q,E.get(Q)??at(Q))),be=jt(G.amount,G.unpriced),qa=jt(L(Ne,Q=>Q.amount),L(Ne,Q=>Q.unpriced));N=b&&Number.isSafeInteger(R)&&Number.isSafeInteger(G.amount),w.disabled=!N||!ae(e)&&!E.size;let Gi=k.filter(Boolean).length;o("#estimate").innerHTML="<b>"+K(R)+" "+(R===1?"spot":"spots")+" \xB7 "+Gi+" "+(Gi===1?"week":"weeks")+(a.unplaced?" assigned \xB7 "+a.unplaced+" TBD":"")+"</b><span>"+K(G.impressions)+" est. impressions</span><b>"+be+" line</b><span>"+qa+" "+(X==="Both"?"broadcast":X)+" draft</span>";let Ge=[];(!b||!Number.isSafeInteger(R)||!Number.isSafeInteger(G.amount))&&Ge.push("Enter whole, nonnegative spot counts within range."),e.medium==="Radio"&&k.some(Q=>Q>0&&Q<5)&&Ge.push("Radio needs at least five spots per active week."),!q&&k.some((Q,Xe)=>Q>0&&!Bt.includes(Xe))&&Ge.push("Extends beyond the original broadcast weeks."),a.unplaced&&Ge.push(a.unplaced+" spots still need a week."),r?.pending&&R!==r.spots&&Ge.push("Draft quantity changed from "+r.spots+" to "+R+" spots."),e.band&&k.some((Q,Xe)=>Q&&(e.band==="Feb 1\u2013Mar 28"&&I[Xe][0]>"2027-03-28"||e.band==="Mar 29\u2013May 30"&&I[Xe][0]<"2027-03-29"))&&Ge.push("Confirm the applicable rate for the selected weeks."),G.unpriced&&Ge.push(K(G.unpriced)+(G.unpriced===1?" spot needs":" spots need")+" a confirmed rate."),e.audience||Ge.push("No usable audience estimate."),o("#timing").textContent=Ge.join(" ")||"Confirm inventory and rate validity before buying."}let H=o("#scheduleQuote");H&&(H.onchange=()=>{if(!N){H.value=String(O(e));return}let b=M[Number(H.value)];Ae(),st(b,{session:i})});function J(){for(let b of y)b.value=a[b.dataset.date]||"";Y()}function Ce(b,k){let R=u(I[b]);R.forEach(G=>a[G]=0),a[ot(b)]=0,Object.assign(a,da(R,k))}o("#fill").onclick=()=>{let b=+o("#fromW").value,k=+o("#toW").value,R=o("#pace");if(!o("#fromW").value||!o("#toW").value||b>k||!R.value||!R.validity.valid||!Number.isSafeInteger(R.valueAsNumber)){o("#timing").textContent="Check your week range and spots per week.";return}let G=L(Object.values(a),E=>E);for(let E=b;E<=k;E++)Ce(E,(E-b)%Number(o("#skip").value)===0?R.valueAsNumber:0);a.unplaced&&(a.unplaced=Math.max(0,a.unplaced-Math.max(0,L(Object.values(a),E=>E)-G))),J()},o("#zero").onclick=()=>{let b=L(Object.values(a),k=>k);I.forEach((k,R)=>Ce(R,0)),delete a.unplaced,r?.pending&&(a.unplaced=b),J()},r&&(o("#matchK").onclick=()=>{I.forEach((b,k)=>Ce(k,0)),delete a.unplaced,Object.assign(a,si()[e.id]),J()});for(let b of y)b.oninput=()=>{let k=b.dataset.date,R=b.valueAsNumber||0,G=R-(a[k]||0),E=ot(I.findIndex(be=>be.includes(k))),Ne=Math.max(0,Math.min(a[E]||0,G));a[E]&&G>0&&(a[E]=Math.max(0,a[E]-G),y.find(be=>be.dataset.date===E).value=a[E]||""),k!=="unplaced"&&G>Ne&&a.unplaced&&(a.unplaced=Math.max(0,a.unplaced-G+Ne),y.find(be=>be.dataset.date==="unplaced").value=a.unplaced||""),a[k]=R,Y()};function tt(){Ae(),we(()=>{for(let{offer:b,dates:k}of d())Object.keys(k).length?($.dates[b.id]=k,Ie([b],!0)):delete $.dates[b.id]},"Schedule updated")}J(),t&&y.find(b=>b.dataset.date===t)?.focus()}let di=si(),ci=["TV","Radio","Both"],ua=()=>({on:M.filter(z).map(O),digitalOn:g.digital.map(e=>e.id),dates:structuredClone(di),ratings:{},negotiations:{},filters:{TV:{},Radio:{},Both:{}}});function ha(e){if(!Array.isArray(e))return e??{};let[t,n]=e;return{...t?{audience:{min:t}}:{},...n?{cpm:{max:n}}:{}}}let Qt=e=>Number.isSafeInteger(e)&&e>0?e:null;function ga(e){return Object.fromEntries(Object.entries(e??{}).map(([t,n])=>[t,{proposed:n?.pending===!1?null:Qt(n?.proposed),approved:Qt(n?.approved)}]))}let $=ua(),X="Both",_="Audience",Qe="audience",_t=-1,Te=null,me=[],ze=[],ce=[],Dt=[],Ja={},Gt=!1,wn="ff-workbook-"+g.marketId+"-order-windows-v3-"+g.source+"-"+g.krista.revision;try{let e=v.savedOnly?null:JSON.parse(localStorage.getItem(wn));e?.state?.dates&&Array.isArray(e.state.on)&&e.state.on.every(t=>T.includes(M[t]))&&Object.values(e.state.ratings).every(t=>[1,2,3].includes(t))&&($={...e.state,digitalOn:Array.isArray(e.state.digitalOn)?g.digital.filter(t=>e.state.digitalOn.includes(t.id)).map(t=>t.id):$.digitalOn,negotiations:ga(e.state.negotiations),filters:Object.fromEntries(ci.map(t=>[t,ha(e.state.filters?.[t])]))},X=ci.includes(e.med)?e.med:"TV"),Gt=!0}catch{}let Et=e=>$.negotiations[e.id],kt=e=>!e.fixed&&e.status!=="Excluded",pi=e=>e.quote??ee.get(e.id).rate,Xt=e=>kt(e)?Et(e)?Et(e).proposed:Qt(e.negotiationTarget):null,rt=e=>Xt(e)!=null?"Negotiate":e.status;function ui(){for(let e of M){let t=ee.get(e.id),n=kt(e)?Et(e)?.approved:null;e.rate=n??t.rate,e.cpm=n!=null&&e.audience>0?n*1e3/e.audience:t.cpm}for(let e of["TV","Radio"]){let t=M.filter(a=>a.medium===e),n=Math.min(...t.flatMap(a=>a.rate>0?[a.rate]:[])),i=Math.min(...t.flatMap(a=>a.cpm>0?[a.cpm]:[]));for(let a of t)a.components.price=a.rate>0?50*n/a.rate:0,a.components.efficiency=a.cpm>0?50*i/a.cpm:0}}function Yt(){try{localStorage.setItem(wn,JSON.stringify({state:$,med:X})),Gt=!0}catch{Gt=!1}}function we(e,t){e(),Ui(),Yt(),fe(),t&&(o("#live").textContent=t)}let vn=e=>X==="Both"||e.medium===X,Ye=e=>$.ratings[O(e)]||2,hi=e=>[0,.6,1,1.4][Ye(e)],Pe=(e,t=_)=>{let n=e.components.audience/50,i=e.components.efficiency/50;return t==="Rate"?e.components.price/50:t==="Audience"?n:t==="CPM"?i:t==="Quality"?hi(e):hi(e)*(n+i)/2},lt=e=>{let t=o("#screen").value;if(t&&(t==="Scheduled"?!Ut(e):rt(e)!==t))return!1;let n=$.filters[X];return Zt(e.audience,n.audience)&&Zt(e.rate,n.rate,100)&&Zt(e.cpm==null?null:Math.round(e.cpm),n.cpm,100)&&Zt(Ye(e),n.stars)};function Zt(e,t,n=1){return!t?.min&&!t?.max?!0:e!=null&&(!t.min||e>=Math.round(Number(t.min)*n))&&(!t.max||e<=Math.round(Number(t.max)*n))}let ae=e=>$.on.includes(O(e)),L=(e,t)=>e.reduce((n,i)=>n+t(i),0),gi=e=>Math.max(0,...e.map(t=>Pe(t,"Blend"))),yn=[[0,[246,238,251]],[.42,[211,182,239]],[.67,[146,85,187]],[.87,[177,19,135]],[1,[229,26,102]],[1.27,[255,126,65]],[1.7,[255,205,64]],[4,[255,250,156]]];function Jt(e){let t=Math.min(4,Math.max(0,e)),n=Math.max(1,yn.findIndex(s=>s[0]>=t)),[i,a]=yn[n-1],[d,l]=yn[n],c=a.map((s,r)=>Math.round(s+(l[r]-s)*(t-i)/(d-i))),u=c.map(s=>s/255).reduce((s,r,p)=>s+[.2126,.7152,.0722][p]*(r<.04045?r/12.92:((r+.055)/1.055)**2.4),0);return"--heat:rgb("+c.join(",")+");--fg:"+(u>.182?"#100817":"white")}function en(e,t,n){let i=ge*7+t-+(n>=0&&e.start>n);return i>=0?xe(e,ni(i)):0}function mi(e){let t=e.filter(s=>!s.rotation),n=e.filter(s=>s.rotation),i=t.filter(s=>s.end>1440),a=i.length?0:Math.min(...t.map(s=>s.start)),d=i.length?1440:Math.max(...t.map(s=>s.end)),l=new Set(t.flatMap(s=>s.end>1440?[0,s.end-1440,s.start,1440]:[s.start,s.end]));for(let s=60*Math.ceil(a/60);s<d;s+=60)l.add(s);let c=[...l].sort((s,r)=>s-r),u=[];for(let s=0;s<c.length-1;s++){let r=c[s],p=c[s+1],m=t.filter(y=>y.start<=r&&y.end>=p||y.end>=1440+p);if(!m.length&&u.at(-1)?.empty){u.at(-1).end=p;continue}let x=S.map((y,w)=>{let N=m.filter(H=>H.days.includes(H.start>r?(w+6)%7:w)),Y=N.filter(H=>D()?en(H,w,r)>0:kn().includes(H));return{key:w+"-"+r,day:w,start:r,end:p,opts:N,on:Y,score:L(Y,H=>Pe(H)*(D()?en(H,w,r):1)),duration:p-r,name:y+" "+ue(r,p)}});u.push({start:r,end:p,cells:x,empty:!m.length})}return n.length&&u.push({rotation:!0,start:-1,cells:S.map((s,r)=>{let p=n.filter(x=>x.days.includes(r)),m=p.filter(x=>D()?xe(x,I[ge][r])>0:kn().includes(x));return{key:r+"-ros",day:r,start:-1,opts:p,on:m,score:L(m,x=>Pe(x)),duration:0,name:s+" \xB7 Run of schedule, time unspecified"}})}),u}function ma(e){let t=e.filter(u=>u.opts.length),n=L(t,u=>u.duration),i=L(t,u=>u.on.length?u.duration:0),a=L(t,u=>u.on.length>1?u.duration:0),d=L(t,u=>u.duration*gi(u.on)),l=L(t,u=>u.duration*gi(u.opts)),c=L(t,u=>u.duration*+(L(u.on,s=>Pe(s,"Blend"))>=1));return{minutes:n,covered:i,overlap:a,hot:c,retained:ye(d,l)}}let je=!1,kn=()=>je?Dt:ce,St=e=>_==="Audience"?e.audience:_==="Rate"?e.rate:_==="CPM"?e.cpm:_==="Quality"?Ye(e):Pe(e),dt=()=>_==="Rate"||_==="CPM";function Sn(e){return e.slice().sort((n,i)=>+(St(n)==null)-+(St(i)==null)||(dt()?1:-1)*(St(n)-St(i))||i.audience-n.audience)}function fa(e){let t=new Map;for(let n of e){let i=n.medium+"|"+n.station,a=t.get(i);(!a||n.audience>0&&(!a.audience||n.end-n.start<a.end-a.start||n.end-n.start===a.end-a.start&&n.audience>a.audience))&&t.set(i,n)}return Array.from(t.values())}let ba=e=>e>=1e3?+(e/1e3).toFixed(1)+"k":K(e);function tn(e){return e.length?_==="Audience"?e.some(t=>t.audience>0)?L(fa(e),t=>t.audience):null:dt()?Sn(e).map(St).find(t=>t>0)??null:L(e,St):null}function Mn(e){let t=tn(e);return t==null?0:dt()?1/t:t}function _e(e,t=!1){return e==null?"\u2013":_==="Audience"?t?ba(e):K(e):dt()?j(e):Number(e.toFixed(1))+(_==="Quality"?" \u2605":" pts")}let Ze={Audience:"Audience",CPM:"Lowest CPM",Rate:"Lowest rate",Quality:"Quality",Blend:"Blend"},Cn={Audience:q?"One estimate per station. Uses the narrowest measured window and the higher audience for tied windows. Audiences can overlap.":"Estimated audience per spot, counted once per station. People may overlap.",CPM:"Lowest known CPM per window. Warmer colors mean lower cost.",Rate:"Lowest available spot price per window, using negotiated rates when available.",Quality:"Total quality stars across programs in each window.",Blend:"Audience and CPM efficiency weighted by your stars. Overlapping programs add heat."},Tn=e=>e.opts.filter(t=>Ee(t)&&(!D()||$e(t,ge)>0&&(t.days.length===1||it(t)))),Ft=!0,Mt=new Map,Fe={total:0,covered:0};function xa(e,t,n){Mt=new Map,Fe={total:0,covered:0};for(let i of e){i.checks=je?i.on:i.opts.filter(ae),i.top=i.duration>0&&i.marketScore>0&&i.marketScore>=n*.8,i.top&&(Fe.total+=i.duration,i.checks.length&&(Fe.covered+=i.duration)),i.tint=t(i.marketScore);for(let a of i.opts){Mt.has(a)||Mt.set(a,new Map);let d=Mt.get(a);d.has(i.day)||d.set(i.day,[]);let l=d.get(i.day),c=l.at(-1);c&&c.end===i.start&&c.tint===i.tint&&c.value===i.marketValue?(c.end=i.end,c.duration+=i.duration):l.push({start:i.start,end:i.end,duration:i.duration||1,tint:i.tint,value:i.marketValue})}}}function wa(e){if(D()||!Mt.has(e))return"";let t=new Map;for(let[a,d]of Mt.get(e)){let l=d.map(c=>[c.tint,c.duration,c.value].join("|")).join("/");t.has(l)||t.set(l,{parts:d,days:[]}),t.get(l).days.push(S[a])}let n=Array.from(t.values()),i=n.map(a=>a.days.join(", ")+" \xB7 "+a.parts.map(d=>(e.rotation?"ROS":ue(d.start,d.end))+" "+_e(d.value)).join(" / ")).join(`
`);return'<span class="timeBands" title="'+f(Ze[_]+" for all offers \xB7 "+i)+'" aria-hidden="true">'+n.map(a=>'<span class="heatTrack">'+a.parts.map(d=>'<span class="heatPart" style="'+d.tint+";flex:"+d.duration+'"></span>').join("")+"</span>").join("")+"</span>"}function fi(){let e=o("#heatSwitch");e.setAttribute("aria-pressed",String(Ft)),e.setAttribute("title",Ft?"Fade heat colors to see checked windows":"Restore full heat colors"),o("#week").classList.toggle("faded",!D()&&!Ft),o("#week").classList.toggle("availability",!D())}o("#heatSwitch").onclick=()=>{Ft=!Ft,fi()};function va(e){return D()||!e.checks.length?"":'<span class="checkedCount" aria-hidden="true">'+pe(e.checks)+"</span>"}function bi(){return de(Fe.covered)+" of "+de(Fe.total)+" with a checked show. Top times score at least 80% of the market peak on this layer. This measures program windows, not booked spots."}function ya(e){let t=kn(),i=e.filter(d=>d.duration&&d.on.length&&d.value!=null).reduce((d,l)=>!d||l.score>d.score?l:d,null),a=[[je?"Checked on map":"All offers",t.length,"TV and radio windows in this view"],[_==="Audience"?"Peak audience":dt()?Ze[_]:"Peak "+_.toLowerCase(),i?_e(i.value):"\u2013",Cn[_]],["Top window",i?"<small>"+i.name+"</small>":"\u2013","First occurrence if several windows tie"],["Top time covered",Fe.total?ye(Fe.covered,Fe.total):"\u2013",bi()]];o("#metrics").innerHTML=a.map(([d,l,c])=>'<div class="metric" title="'+f(c)+'"><span>'+d+"</span><b>"+l+"</b></div>").join("")}function ka(){let e=mi(ce);if(me=e.filter(r=>!r.empty).flatMap(r=>r.cells),!D())for(let r of me)r.marketValue=tn(r.opts),r.marketScore=Mn(r.opts),r.value=je?tn(r.on):r.marketValue,r.score=je?Mn(r.on):r.marketScore;let t=Math.max(1e-9,...me.filter(r=>r.duration).map(r=>D()?r.score:r.marketScore)),n=r=>Jt(Math.min(2.5,2.5*Math.pow(r/t,.75)));D()||(xa(me,n,t),ya(me));let i=new Map,a=new Set;if(D())for(let r=0;r<7;r++){let p=null;for(let m of e){let x=m.cells[r];if(!x?.on.length||m.rotation||m.empty){p=null;continue}if(p&&p.on.length===x.on.length&&p.on.every((y,w)=>x.on[w]===y)){let y=i.get(p.key);y.height++,y.end=x.end;for(let w of x.opts)p.opts.includes(w)||p.opts.push(w);a.add(x.key)}else p=x,i.set(x.key,{height:1,end:x.end})}}o("#krista").setAttribute("aria-pressed",String(Z)),o("#pickedList").hidden=!Z;let d=ce.filter(Ee).length;o("#pickedList").textContent="View "+d+(q?" rate rows":d===1?" pick":" picks");let l=Z&&!D()&&me.every(r=>{let p=Tn(r);return p.length===r.checks.length&&p.every(m=>r.checks.includes(m))}),c=["21px"],u='<div class="time" title="Central time">CT</div>'+S.map((r,p)=>(p===5?"<div></div>":"")+'<div class="day '+(p>=5?"end ":"")+'" data-day="'+p+'">'+r+"</div>").join("");for(let r of e){if(r.empty){c.push("14px"),u+='<div></div><div class="break">'+ue(r.start,r.end)+"</div>";continue}c.push("minmax(19px,1fr)"),u+='<div class="time" data-time="'+r.start+'" title="'+(r.rotation?"Run of schedule":ue(r.start,r.end))+'">'+(r.rotation?"ROS":W(r.start))+"</div>";for(let p of r.cells){if(p.day===5&&(u+="<div></div>"),!p.opts.length){u+='<div class="void" aria-hidden="true"></div>';continue}if(a.has(p.key))continue;let m=i.get(p.key);m&&(p.name=S[p.day]+" "+ue(p.start,m.end));let x=Tn(p),y=D()?L(p.on,Ce=>en(Ce,p.day,p.start)):0,w=D()?y?y+(y===1?" spot":" spots"):"":_e(p.value,!0),N=[p.name,D()?w||"No assigned spots":Ze[_]+" "+_e(p.value),p.on.length+" of "+p.opts.length+" offers",...D()?[]:[p.checks.length+" checked",p.top?"top time":""].filter(Boolean),...x.length?[se(x)+" on order",...x.map(ei)]:[]].join(", "),Y=m?"grid-row:span "+m.height+";":"",H=D()?"":(p.checks.length?" hasChecks":" noChecks")+(p.top?" topTime":""),J=m&&p.on.length===1&&it(p.on[0])&&p.start===420&&m.end===600;u+='<button class="cell '+(p.on.length?"":"empty")+(x.length?" picked":"")+(J?" radioBlock":"")+H+'" data-order-count="'+se(x)+'" data-cell="'+p.key+'" aria-pressed="'+(Te===p.key)+'" aria-label="'+f(N)+'" style="'+Y+(D()?n(p.score):p.tint)+'">'+(J?"<span>KKMJ<br>"+w+"<br>7\u201310 AM</span>":D()?w:'<span class="mapValue">'+w+"</span>"+(l?"":va(p)))+"</button>"}}o("#grid").style.gridTemplateRows=c.join(" "),o("#grid").innerHTML=u;let s=me.find(r=>r.key===Te);if(D()){let r=L($t(),p=>Pt(p,ge));o("#readout").innerHTML="<b>"+wt(ge)+"</b> \xB7 "+(me.some(p=>p.on.length)?"One block spans the full program window.":"No spots assigned to a day this week.")+(r?' <button class="link" id="seeOpen">'+r+" spots have no assigned weekday</button>":""),r&&(o("#seeOpen").onclick=()=>xn($t().filter(p=>Pt(p,ge)))),o("#source").innerHTML="<span>Only spots assigned to a day are shown here.</span><span>Central time</span>"}else{o("#readout").innerHTML=s?"<strong>"+s.name+" \xB7 "+_e(s.value)+"</strong> \xB7 "+s.on.length+" offers \xB7 "+s.checks.length+" checked. Compare programs on the left.":"<strong>"+Ze[_]+"</strong> \xB7 "+Cn[_]+(je?" Values show checked offers. Colors show all offers.":" Select a time to compare shows.");let r=Z?l?"Black = order and picks":"Black = order \xB7 White = your picks":"White = your picks";o("#source").innerHTML="<span>"+r+'</span><span title="'+f(bi())+'">Top time \u2265 80% of peak \xB7 '+de(Fe.covered)+" of "+de(Fe.total)+'</span><span class="openKey">Top time gap</span>'}}let xi;function It(e,t=!1){clearTimeout(xi);let n=e==null?null:M[e],i=o("#grid"),a=new Set,d=new Set,l=new Set,c=[];if(n&&!i.hidden)for(let u of me)u.opts.includes(n)&&(a.add(u.key),d.add(u.day),l.add(u.start));for(let u of B("#grid .cell")){let s=a.has(u.dataset.cell);u.classList.toggle("marked",s),s&&c.push(u)}for(let u of B("#grid [data-time]"))u.classList.toggle("rowMatch",l.has(+u.dataset.time));for(let u of B("#grid [data-day]"))u.classList.toggle("rowMatch",d.has(+u.dataset.day));i.classList.toggle("tracking",c.length>0);for(let u of B("#campaign [data-line]"))u.classList.toggle("rowMatch",n!=null&&+u.dataset.line===e);!t||!c.length||(xi=setTimeout(()=>{if(!c[0].isConnected||!c[0].classList.contains("marked"))return;let u=i.getBoundingClientRect(),s=u.top+25,r=u.bottom-4,p=c[0].getBoundingClientRect().top,m=c.at(-1).getBoundingClientRect().bottom;p<s||m-p>r-s?i.scrollTop+=p-s:m>r&&(i.scrollTop+=m-r)},140))}function wi(e){let t=e.target.closest(".row[data-id]");t&&t.contains(e.relatedTarget)||It(t?+t.dataset.id:null,!0)}function Sa(e){let t=e.opts.filter(lt);return t.length<2?"":'<div class="whatif"><h3>What if you keep just one?</h3><p>Compare the effect on the whole week. Higher blend points favor audience, low CPM and your star rating.</p><table><thead><tr><th>Option</th><th>Blend pts</th><th>Time covered</th><th>Value kept</th><th></th></tr></thead><tbody>'+t.slice().sort((a,d)=>Pe(d,"Blend")-Pe(a,"Blend")).map(a=>{let d=new Set(Dt.filter(u=>!t.includes(u)).concat(a)),l=ma(me.map(u=>({...u,on:u.opts.filter(s=>d.has(s))}))),c=t.filter(ae).length===1&&ae(a);return"<tr><td><b>"+f(a.station)+"</b><small>"+he(a)+"</small></td><td>"+Math.round(Pe(a,"Blend")*100)+"</td><td>"+ye(l.covered,l.minutes)+"</td><td>"+l.retained+'</td><td><button class="secondary" data-keep="'+O(a)+'" '+(c?"disabled":"")+' aria-label="Keep only '+f(re(a))+' for this window">'+(c?"Kept":"Keep only")+"</button></td></tr>"}).join("")+"</tbody></table><p>Keep only removes the other options above across their full airtimes.</p></div>"}function vi(){let e=me.find(s=>s.key===Te),t=e?e.opts:ce,n=$.filters[X].program,i=n?.query?.toLowerCase()||"",a=Ma(n),d=s=>(!i||[s.station,s.program,s.slot,s.genre,oa(s),he(s)].join(" ").toLowerCase().includes(i))&&(!a||!s.rotation&&s.days.length&&[-1440,0,1440].some(r=>s.start<a[1]+r&&s.end>a[0]+r)),l=s=>Qe==="program"?re(s):Qe==="stars"?Ye(s):s[Qe];ze=t.filter(s=>d(s)&&(lt(s)||D()&&e&&e.on.includes(s))).sort((s,r)=>(Qe==="cpm"?+(s.cpm==null)-+(r.cpm==null):0)||_t*(Qe==="program"?l(s).localeCompare(l(r)):l(s)-l(r))||s.cpm-r.cpm||s.id.localeCompare(r.id)),o("#focusBar").hidden=!e,e&&(o("#focusName").innerHTML="<b>"+e.name+"</b> \xB7 "+e.opts.length+" offers \xB7 "+e.opts.filter(ae).length+" checked");let c=ze.filter(ae).length;o("#visible").innerHTML="<strong>"+c+" of "+ze.length+"</strong> selected"+(ze.length<t.length?" \xB7 "+(t.length-ze.length)+" filtered":""),o("#all").disabled=c===ze.length,o("#none").disabled=c===0,o("#top").hidden=!!e||!!n||X==="Radio";for(let s of B("#sort [data-sort]")){let r=Qe===s.dataset.sort;s.classList.toggle("active",r),s.classList.toggle("ascending",_t>0),s.setAttribute("aria-pressed",String(r)),s.title="Sort by "+s.textContent}for(let s of B("#sort [data-filter]")){let r=s.dataset.filter,p=!!$.filters[X][r];s.classList.toggle("filtered",p),s.setAttribute("aria-label","Filter "+Ln[r].label+(p?" (active)":""))}o("#pickerName").textContent=X==="TV"?"TV programs":X==="Radio"?"Radio windows":"Broadcast options",o("#pending").textContent=sn==null?"All data":"All data \xB7 "+K(sn),!e&&!n&&!o("#screen").value&&Qe==="audience"&&!zn&&ze.sort((s,r)=>(z(s)?.row??99)-(z(r)?.row??99));let u=ze.map(s=>{let r=O(s),p=f(re(s)),m=he(s),x=ae(s),y=rt(s),w=y==="Negotiate",N=Et(s),Y=Xt(s),H=kt(s)?'<button type="button" class="editRate" data-edit-rate="'+r+'" aria-label="Edit rate for '+p+" "+f(m)+'">'+j(s.rate)+"</button>":j(s.rate),J=Y!=null?"Target "+j(Y,!0):N?.approved!=null||s.negotiated!=null?"Quoted "+j(pi(s),!0):"",Ce=Ut(s),tt=s.fixed||s.status==="Excluded"?"":'<button type="button" class="link plan" data-plan="'+r+'"'+(Ce?' aria-description="'+K(Ce)+" scheduled "+(Ce===1?"spot":"spots")+'"':"")+">Schedule spots</button>";return'<div class="lrow row '+(x?"":"off")+(w?" negotiating":"")+'" data-id="'+r+'"><input type="checkbox" aria-label="'+p+" "+m+'" '+(x?"checked":"")+'><div class="ident"><button class="program" title="'+f(Ee(s)?ei(s):s.program+" \xB7 "+s.slot)+' \xB7 View source and pricing"><b>'+(Ee(s)?sa:"")+p+'</b><span class="whenHeat"><small>'+m+"</small>"+wa(s)+"</span>"+te(s)+(it(s)?'<small class="frequency">Order \xB7 1 each weekday \xB7 5/wk</small>':"")+'</button><div class="inline small"><span class="status '+y+'">'+f(y)+"</span>"+_i(Wa(s),re(s))+'</div></div><span class="num"><b>'+K(s.audience)+"</b>"+(s.audience&&s.medium==="Radio"&&!s.ratingRefs.length?"<small>Proposal</small>":"")+'</span><span class="num rate">'+H+(J?"<small>"+J+"</small>":"")+'</span><span class="num">'+j(s.cpm,!0)+'</span><div class="offerActions"><div class="stars" role="group" aria-label="Buyer quality">'+[1,2,3].map(b=>'<button class="star '+(b<=Ye(s)?"on":"")+'" data-stars="'+b+'" title="'+["","Lower priority","Standard","High priority"][b]+'" aria-pressed="'+(b===Ye(s))+'" aria-label="'+p+" "+m+", "+b+" star"+(b>1?"s":"")+'">'+la+"</button>").join("")+"</div>"+tt+"</div></div>"}).join("");o("#list").innerHTML=(u||'<div class="blank">No options match this view.<br><button class="link" id="removeFilters">Clear filters</button></div>')+(je&&!D()&&e&&!n?Sa(e):""),o("#foot").textContent=(Gt?"Saved in this browser. ":"Local session only. ")+(D()?"Checks filter availability. Use Schedule spots to change spots.":je?"Checks and filters control this view.":"Check programs to save your picks. The map still shows every offer.")}function fe(){if(v.savedOnly){$i();return}let e=h.activeElement,t=e?.closest(".row")?.dataset.id,n=e?.dataset.cell;Je(),ce=T.filter(vn),Dt=ce.filter(a=>lt(a)&&ae(a));for(let a of B("[data-med]"))a.setAttribute("aria-pressed",String(!qe&&a.dataset.med===X));Ha();for(let a of B("[data-layer]"))a.setAttribute("aria-pressed",String(a.dataset.layer===_));o("#layerScope").hidden=D(),fi();for(let a of B("[data-scope]"))a.setAttribute("aria-pressed",String(je===(a.dataset.scope==="selected")));o("#allCount").textContent=ce.length,o("#choiceCount").textContent=Dt.length;let i=Be!=="shows"&&bt==="order"?"order":Be;for(let a of B("#views [data-view]"))a.setAttribute("aria-pressed",String(a.dataset.view===i));if(o("#shows").hidden=Be!=="shows",o(".space").hidden=Be==="shows",Be==="shows"){et();return}o("#campaign").hidden=!D()||ge!=null,o("#grid").hidden=D()&&ge==null,o("#jump").hidden=!D()||ge==null,o("#weekSelect").value=String(ge),o("#panelName").textContent=D()?ge!=null?"Week "+(ge+1):"Schedule \xB7 "+ai:"Weekly heat map",o("#krista").setAttribute("aria-pressed",String(Z)),o("#pickedList").hidden=!Z,o("#pickedList").textContent="View "+ce.filter(Ee).length+(q?" rate rows":" picks"),D()&&(li(),me=[]),!o("#grid").hidden&&bt==="heat"&&ka(),qe||vi(),$i(),t!=null&&h.querySelector('.row[data-id="'+t+'"] '+(e.dataset.stars?'[data-stars="'+e.dataset.stars+'"]':e.matches("input")?"input":".program"))?.focus({preventScroll:!0}),t!=null&&It(+t),n&&h.querySelector('[data-cell="'+n+'"]')?.focus({preventScroll:!0})}function Ma(e){if(!e?.min&&!e?.max)return null;let t=a=>Number(a.slice(0,2))*60+Number(a.slice(3,5)),n=e.min?t(e.min):0,i=e.max?t(e.max):1440;return[n,i<n?i+1440:i===n?i+1:i]}function Wt(){pt(),Te=null,o("#list").scrollTop=0}function Ie(e,t){let n=new Set($.on);for(let i of e)t?n.add(O(i)):n.delete(O(i));$.on=[...n].sort((i,a)=>i-a)}o("#medium").onclick=e=>{let t=e.target.closest("[data-med]");t&&(qe=!1,X=t.dataset.med,Wt(),Yt(),fe())},o("#layerScope").onclick=e=>{let t=e.target.closest("[data-scope]");t&&(je=t.dataset.scope==="selected",fe())};function yi(e){_=e,je=!1,fe()}o("#layers").onclick=e=>{let t=e.target.closest("[data-layer]");t&&yi(t.dataset.layer)};let zn=!1;o("#sort").onclick=e=>{let t=e.target.closest("[data-filter]");if(t){Ca(t);return}let n=e.target.closest("[data-sort]")?.dataset.sort;n&&(pt(),zn=!0,_t=n===Qe?-_t:["program","rate","cpm"].includes(n)?1:-1,Qe=n,o("#list").scrollTop=0,vi())};let Ln={program:{label:"Station & time",timed:!0},audience:{label:"Audience"},rate:{label:"Rate",currency:!0},cpm:{label:"CPM",currency:!0},stars:{label:"Quality",min:1,max:3}},Re=o("#columnFilter"),Ct=o("#columnMin"),ct=o("#columnMax"),An=o("#columnQuery");Re.insertAdjacentHTML("beforebegin",Object.entries(Ln).map(([e,{label:t}])=>'<div class="sortColumn"><button type="button" data-sort="'+e+'"><span>'+f(t)+'</span></button><button type="button" data-filter="'+e+'" aria-controls="columnFilter" aria-expanded="false" title="Filter '+f(t)+'">'+ti("filter",13)+"</button></div>").join(""));let De=null;function pt(e=!1){De&&(Re.hidden=!0,De.setAttribute("aria-expanded","false"),e&&De.focus({preventScroll:!0}),De=null)}function Ca(e){let t=e===De;if(pt(t),t)return;De=e;let n=e.dataset.filter,{label:i,timed:a,currency:d,min:l=0,max:c}=Ln[n],u=$.filters[X][n]??{};o("#columnFilterTitle").textContent=i,o("#columnSearchField").hidden=!a,An.value=u.query??"",o("#columnMinLabel").textContent=a?"From time":d?"Min ($)":"Min",o("#columnMaxLabel").textContent=a?"To time":d?"Max ($)":"Max";for(let[p,m]of[["min",Ct],["max",ct]])m.type=a?"time":"number",m.min=a?"":String(l),m.max=c==null?"":String(c),m.step=a?"60":d?"0.01":"1",m.value=u[p]??"",m.setCustomValidity("");Re.hidden=!1,e.setAttribute("aria-expanded","true");let s=o("#sort").getBoundingClientRect(),r=e.getBoundingClientRect();Re.style.left=Math.max(6,Math.min(r.left-s.left,s.width-Re.offsetWidth-6))+"px",Re.classList.toggle("above",s.bottom+Re.offsetHeight>innerHeight&&s.top>Re.offsetHeight),(a?An:Ct).focus({preventScroll:!0})}function ki(e){let t=De.dataset.filter;pt(!0),Object.values(e).some(Boolean)?$.filters[X][t]=e:delete $.filters[X][t],Yt(),fe()}Re.oninput=()=>ct.setCustomValidity(""),Re.onsubmit=e=>{if(e.preventDefault(),!!De){if(Ct.type==="number"&&Ct.value&&ct.value&&Ct.valueAsNumber>ct.valueAsNumber){ct.setCustomValidity("Max must be at least Min."),ct.reportValidity();return}ki({min:Ct.value,max:ct.value,query:An.value.trim()})}},o("#clearColumnFilter").onclick=()=>ki({}),document.addEventListener("click",e=>{!De||e.composedPath().some(t=>t===Re||t===De)||(e.preventDefault(),e.stopPropagation(),pt(!0))},{capture:!0,signal:P}),o("#all").onclick=()=>we(()=>Ie(ze,!0),"Visible options added"),o("#top").onclick=()=>we(()=>{Ie(ze,!1),Ie(ze.filter(e=>e.shortlist),!0)},"Applied the app\u2019s top 15 audiences including ties within each medium"),o("#top").title="Select only programs in the top 15 audiences per medium, including ties, among the rows shown",o("#none").onclick=()=>we(()=>Ie(ze,!1),"Visible options cleared"),o("#list").onchange=e=>{let t=e.target;if(!t.matches("input[type=checkbox]"))return;let n=M[+t.closest(".row").dataset.id];we(()=>Ie([n],t.checked),re(n)+(t.checked?" added":" removed"))},o("#list").onclick=e=>{let t=e.target.closest("[data-edit-rate]");if(t){Se(M[Number(t.dataset.editRate)],!0);return}if(e.target.dataset.plan!=null){st(M[+e.target.dataset.plan]);return}if(e.target.dataset.keep){let d=M[+e.target.dataset.keep],l=me.find(c=>c.key===Te);l?.opts.includes(d)&&lt(d)&&we(()=>{Ie(l.opts.filter(lt),!1),Ie([d],!0)},"Kept "+re(d)+" for this window");return}if(e.target.id==="removeFilters"){o("#screen").value="",$.filters[X]={},Yt(),fe();return}let n=e.target.closest("[data-id]");if(!n)return;let i=+n.dataset.id,a=e.target.closest("[data-stars]");if(a){we(()=>$.ratings[i]=+a.dataset.stars,re(M[i])+" rated "+a.dataset.stars);return}e.target.closest(".program")&&Se(M[i])},o("#list").onmouseover=wi,o("#list").onfocusin=wi,o("#list").onfocusout=e=>{e.target.closest(".row")?.contains(e.relatedTarget)||It(null)},o("#list").onmouseleave=()=>It(null),o("#list").onscroll=()=>{let e=o("#list .row:hover");It(e?+e.dataset.id:null)},o("#krista").onclick=()=>{let e=o("#list").scrollTop;Z=!Z,fe(),o("#list").scrollTop=e,o("#live").textContent=Z?U+" order windows are outlined. Your selections are unchanged.":U+" order overlay hidden."},o("#grid").onclick=e=>{let t=e.target.closest("[data-cell]");t&&(Te=Te===t.dataset.cell?null:t.dataset.cell,zn=!1,o("#list").scrollTop=0,fe())},o("#unfocus").onclick=()=>{Wt(),fe()};let oe=o("#tip"),Tt=o("#grid"),Le=null,Si,On,Nn;function nn(){clearTimeout(Si),On=void 0}function Je(){if(nn(),!!Le){Le.setAttribute("aria-expanded","false"),Le=null,oe.hidden=!0;for(let e of B(".glow,.home"))e.classList.remove("glow","home")}}function Mi(){let e=Le.getBoundingClientRect(),t=e.left<oe.offsetWidth+8;oe.classList.toggle("right",t),oe.style.left=(t?e.right:e.left-oe.offsetWidth)+"px",oe.style.top=Math.max(8,Math.min(innerHeight-oe.offsetHeight-8,e.top+e.height/2-oe.offsetHeight/2))+"px"}function Bn(e){if(nn(),e===Le||(Je(),!e))return;let t=me.find(l=>l.key===e.dataset.cell);if(!t)return;Le=e,e.setAttribute("aria-expanded","true"),e.setAttribute("aria-controls","tip");for(let l of t.opts)h.querySelector('.row[data-id="'+O(l)+'"]')?.classList.add("glow");for(let l of B('[data-day="'+t.day+'"],[data-time="'+t.start+'"]'))l.classList.add("home");let n=Tn(t),i=D()?L(t.on,l=>en(l,t.day,t.start)):0,a=D()?i+(i===1?" spot":" spots")+" in this window":Ze[_]+" \xB7 "+_e(t.value),d=Sn(t.opts).sort((l,c)=>Number(n.includes(c))-Number(n.includes(l))||Number(t.on.includes(c))-Number(t.on.includes(l)));oe.innerHTML='<div class="tipBody"><div class="tipHead"><b id="tipTitle">'+t.name+"</b><small>"+a+" \xB7 "+t.on.length+" of "+t.opts.length+" offers"+(D()?"":" \xB7 "+t.checks.length+" checked"+(t.top?" \xB7 Top time":""))+'</small></div><div class="tipRows">'+d.map((l,c)=>'<button type="button" class="bar" data-offer="'+O(l)+'" aria-haspopup="dialog"'+(c>=5?" hidden":"")+'><span><span class="sr">Open details for </span><span class="tipName">'+f(re(l))+"</span><small>"+(n.includes(l)?"<b>On order</b> \xB7 ":"")+f(he(l)+(A(l)?" \xB7 "+A(l):""))+"</small><small>"+K(l.audience)+" per spot \xB7 "+j(l.cpm,!0)+" CPM</small>"+(n.includes(l)?'<small class="pace">'+bn(l)+"</small>":"")+"</span><em>"+(t.on.includes(l)?(ae(l)?"\u2713 ":"")+"\u2605".repeat(Ye(l)):D()?"":lt(l)?"Off":"Filtered")+"</em></button>").join("")+"</div>"+(d.length>5?'<button type="button" class="more">View all '+d.length+" offers</button>":"")+"</div>",oe.hidden=!1,Mi()}function Ci(e,t){nn(),e!==Le&&(On=e,Si=setTimeout(()=>Bn(e),t))}Tt.onmousemove=e=>{let t=e.target.closest("[data-cell]"),n=Le&&(oe.classList.contains("right")?e.clientX>Nn:e.clientX<Nn);Nn=e.clientX,!(t===On&&!n)&&Ci(t,n?300:t?85:170)};function Ta(e){oe.contains(e.relatedTarget)||Le?.contains(e.relatedTarget)||Ci(null,180)}Tt.onmouseleave=oe.onmouseleave=Ta,oe.onmouseenter=oe.onfocusin=nn,Tt.onscroll=Je,Tt.onfocusin=e=>{e.target.matches("[data-cell]:focus-visible")&&Bn(e.target)},Tt.onfocusout=oe.onfocusout=e=>{!oe.contains(e.relatedTarget)&&e.relatedTarget!==Le&&Je()},Tt.onkeydown=e=>{e.key==="ArrowDown"&&e.target.matches("[data-cell]")&&(e.preventDefault(),Bn(e.target),oe.querySelector("[data-offer]").focus())},oe.onclick=e=>{let t=e.target.closest("button");if(!t)return;if(t.classList.contains("more")){let i=B("#tip [data-offer][hidden]");for(let a of i)a.hidden=!1;i[0].focus({preventScroll:!0}),t.hidden=!0,Mi(),i[0].scrollIntoView({block:"nearest"});return}let n=M[t.dataset.offer];n&&Se(n)},window.addEventListener("scroll",Je,{signal:P}),window.addEventListener("resize",Je,{signal:P});let Ht=o("#dialog"),an=0;function We(e,t,n=[]){an++,Je(),o("#title").textContent=e,o("#inside").innerHTML=t,o("#actions").replaceChildren();for(let[i,a,d]of n){let l=document.createElement("button");l.className=d?"primary":"secondary",l.textContent=i,l.onclick=a,o("#actions").append(l)}o("#actions").hidden=!n.length,Ht.showModal(),o("#inside").scrollTop=0}let Ae=()=>Ht.close();o("#close").onclick=Ae,o("#pickedList").onclick=()=>{let e=ce.filter(Ee).sort((t,n)=>t.days[0]-n.days[0]||t.start-n.start||t.station.localeCompare(n.station));We(U+" broadcast order","<p>"+(q?se(e)+" order lines \xB7 "+e.length+" rate rows":e.length+" "+(e.length===1?"selection":"selections"))+" \xB7 "+L(e,t=>z(t).spots)+" spots \xB7 "+ai+"</p><table><thead><tr><th>Program window</th><th>Spots by week</th><th>Total</th><th>Your map</th></tr></thead><tbody>"+e.map(t=>"<tr><td><b>"+f(Jn(t))+"</b><small>"+he(t)+(z(t).timing?" \xB7 "+z(t).timing+" \xB7 "+j(t.rate):it(t)?" \xB7 1 each weekday \xB7 5 per week":"")+"</small></td><td>"+z(t).weekly.join(" / ")+"</td><td>"+z(t).spots+"</td><td>"+(lt(t)?ae(t)?"Included":"Unchecked":"Filtered")+"</td></tr>").join("")+"</tbody></table><p>Each outline covers a recurring program window. The black number counts order programs in each window. This reference stays visible even when you uncheck or filter out a show.</p><p><small>Source \xB7 Saved "+U+" order, revision "+g.krista.revision+".</small></p>",[["Back to map",Ae]])},h.addEventListener("keydown",e=>{if(!(Ht.open||e.key!=="Escape")){if(De){pt(!0);return}Le?(oe.contains(h.activeElement)&&Le.focus({preventScroll:!0}),Je()):Te&&(Wt(),fe())}},{signal:P});let Pn=new Map(g.research.records.map(e=>[e.id,e])),jn=(e,t)=>t.sources[e.source]?.name||"Broadcast research";function Ti(e){return e==null||e===""?"":typeof e!="object"?String(e):(e.value??e.raw??"")+" "+(e.unit||"")+(e.raw!=null&&String(e.value)!==e.raw?" (raw "+e.raw+")":"")}function za(e){let{records:t,columns:n}=e;return t.map(i=>{let a=i.med==="TV",d=i.c,l=y=>d[n[i.med].indexOf(y)],c=l("Station"),u=a?l("Program"):"",s=l(a?"Book":"Period")||"Unknown",r=l(a?"Schedule":"Daypart"),p=l(a?"Audience count":"AQH (people)"),m=l("Spot rate")?.value,x=typeof p=="number"?p:p?.value;return{x:i,station:c,period:s,slot:r,program:u,aud:x,price:m,text:[i.kind,i.loc,jn(i,e),...d.map(Ti)].join(" ").toLowerCase()}})}let Oe={kind:"",station:"",period:"",query:"",page:0},Rn,on=new Map;function zi(e,t,n,i,a){We(e,'<p role="status">Loading research\u2026</p>',[["Back",a]]);let d=an;t.then(l=>{!P.aborted&&Ht.open&&d===an&&n(l)}).catch(()=>{!P.aborted&&Ht.open&&d===an&&We(e,'<p role="status">Research is unavailable. Try again or reload if the order changed.</p>',[["Back",a],["Retry",i,!0]])})}function Li(){Rn??=v.loadResearch().then(e=>({research:e,rows:za(e)})).catch(e=>{throw Rn=void 0,e}),zi(U+" research",Rn,({research:e,rows:t})=>Dn(e,t),Li,Ae)}let sn;function Dn(e,t){let{records:n,sources:i}=e;sn=n.length,o("#pending").textContent="All data \xB7 "+K(sn);let a=[["kind","Source types",c=>c.x.kind],["station","Stations",c=>c.station],["period","Books and periods",c=>c.period]],d=([c,u,s])=>'<select aria-label="'+u+'" data-ref="'+c+'"><option value="">All '+u.toLowerCase()+"</option>"+[...new Set(t.map(s))].sort().map(r=>"<option "+(Oe[c]===r?"selected":"")+">"+f(r)+"</option>").join("")+"</select>";We(U+" research \xB7 "+K(n.length)+" records",(e.unavailable.length?'<p class="note">'+f(e.unavailable.join(" and "))+" research is unavailable.</p>":"")+"<p>"+["TV","Radio"].map(c=>K(n.filter(u=>u.med===c).length)+" "+c+" records \xB7 "+M.filter(u=>u.medium===c).length+" offers").join(" / ")+" across "+Object.keys(i).length+' files.</p><div class="rFilters"><input id="lookup" type="search" aria-label="Search all records" placeholder="Program, time or file" value="'+f(Oe.query)+'">'+a.map(d).join("")+'</div><div id="rCounts" class="bar"></div><div id="rList"></div>',[["Back to map",Ae]]);function l(){let c=Oe.query.trim().toLowerCase(),u=t.filter(r=>(!c||r.text.includes(c))&&a.every(([p,,m])=>!Oe[p]||Oe[p]===m(r))),s=Oe.page*50;o("#rCounts").innerHTML="<strong>"+(u.length?K(s+1)+"\u2013"+K(Math.min(u.length,s+50))+" of ":"")+K(u.length)+' records</strong><div class="inline"><button class="link" data-resetref>Reset filters</button><button class="link" data-page="-1" '+(s===0?"disabled":"")+'>Previous</button><button class="link" data-page="1" '+(s+50>=u.length?"disabled":"")+">Next</button></div>",o("#rList").innerHTML='<table><thead><tr><th>Station / source type</th><th class="desc">Program / time</th><th>Book / period</th><th>Audience</th><th>Submitted</th></tr></thead><tbody>'+u.slice(s,s+50).map(({x:r,station:p,period:m,slot:x,program:y,aud:w,price:N})=>'<tr><td><button class="link" data-record="'+f(r.id)+'">'+f(p)+"</button><small>"+f(r.kind)+'</small></td><td class="desc">'+f(y)+"<small>"+f(x)+"</small></td><td>"+f(m)+"</td><td>"+(w==null?"":K(w))+"</td><td>"+(N==null?"":j(Math.round(N*100)))+"</td></tr>").join("")+"</tbody></table>",o("#rList").scrollTop=0}o("#lookup").oninput=c=>{Oe.query=c.target.value,Oe.page=0,l()};for(let c of B("[data-ref]"))c.onchange=()=>{Oe[c.dataset.ref]=c.value,Oe.page=0,l()};o("#rCounts").onclick=c=>{c.target.hasAttribute("data-resetref")?(Object.assign(Oe,{kind:"",station:"",period:"",query:"",page:0}),Dn(e,t)):c.target.dataset.page&&(Oe.page+=+c.target.dataset.page,l())},o("#rList").onclick=c=>{let u=n.find(s=>s.id===c.target.dataset.record);if(u){let s=o("#rList").scrollTop;Fn(u,e,()=>{Dn(e,t),o("#rList").scrollTop=s})}},l()}function En(e,t){let n=Pn.get(e);if(n){Fn(n,g.research,t);return}on.has(e)||on.set(e,v.loadResearch(e).catch(i=>{throw on.delete(e),i})),zi("Source row",on.get(e),i=>Fn(i.records[0],i,t),()=>En(e,t),t)}function Fn(e,t,n){let i=e.card&&M.find(d=>d.id===e.card),a=[["Back",n]];i&&a.push(["View offer",()=>Se(i),!0]),We(e.kind,"<p>"+f(jn(e,t))+" \xB7 "+f(e.loc)+" \xB7 "+f(e.market)+"</p><dl>"+e.c.map((d,l)=>d==null||d===""?"":"<dt>"+f(t.columns[e.med][l])+"<small> "+f(d.locator)+"</small></dt><dd>"+f(Ti(d))+"</dd>").join("")+"</dl>",a)}function Se(e,t=!1,n=!1){let i=Pn.get(e.record),a=Et(e),d=Xt(e),l=d??a?.approved??e.negotiated,c=l==null?"None recorded":j(l,!0),u=[i?jn(i,g.research):e.sourceName,i?.loc||e.locator].filter(Boolean).join(" \xB7 "),s=e.priorRate==null?[]:[[g.year-1+" order rate",j(e.priorRate,!0)]],r=[["Status",rt(e)],["Submitted time",e.originalSlot||e.slot],...e.originalSlot&&e.originalSlot!==e.slot?[["Negotiated time",e.slot]]:[],["Submitted audience",K(e.submitted)],["Map audience per spot",K(e.audience)],["Audience source",e.basis+" \xB7 "+e.demo],["Original price per spot",j(pi(e),!0)],...s,["Negotiated rate",c],["Price used for the order",j(e.rate,!0)],["Gross CPM",j(e.cpm,!0)],["Signal coverage",e.coverage==null?"Unverified":e.coverage+"%"+(e.mapping?" \xB7 "+e.mapping:"")],["Submitted flight",e.flight||"Unknown"],["Buyer quality",Ye(e)+" / 3"],["Source",u||"Broadcast research"]],p=n?'<form id="rateNegotiation" aria-label="Edit negotiated rate"><label class="rateInput"><span aria-hidden="true">$</span><input id="negotiatedRate" type="number" aria-label="Negotiated rate per spot" aria-describedby="negotiationStatus" min="0" max="1000000" step="0.01" value="'+(d==null?"":(d/100).toFixed(2))+'"></label><div class="rateActions"><button type="button" class="secondary" id="cancelRateEdit">Cancel</button><button type="submit" class="primary">Save</button></div><small id="negotiationStatus">Save a blank or zero to clear the proposal.</small></form>':'<div id="rateNegotiation"><div class="rateActions"><span>'+f(c)+'</span><button type="button" class="secondary" id="editNegotiatedRate" aria-label="Edit negotiated rate">Edit</button><button type="button" class="primary" id="approveRate" '+(d==null?"disabled":"")+">Approve rate</button></div>"+(d!=null?'<small id="negotiationStatus">'+(a?"":"Suggested from the "+(g.year-1)+" order \xB7 ")+"Pending approval</small>":"")+"</div>";z(e)&&r.unshift([U+" order",bn(e)]);let m=e.why.map(w=>w==="Audience missing"?e.audience?"No comparable March hourly audience. The proposal value is shown for research.":"No measured audience supplied.":w);We(re(e),"<p>"+f(e.program)+" \xB7 "+he(e)+"</p>"+(m.length?'<p class="note">'+f(m.join(" \xB7 "))+"</p>":"")+"<dl>"+r.map(([w,N])=>"<dt>"+f(w)+"</dt><dd>"+(w==="Negotiated rate"&&kt(e)?p:w==="Status"&&N==="Negotiate"?'<span class="status Negotiate">Negotiate</span>':f(N))+"</dd>").join("")+"</dl>"+(e.ratingRefs.length?"<h3>March hourly audience</h3>"+e.ratingRefs.map(w=>{let N=Pn.get(w);return'<button class="link refHour" data-hour="'+f(w)+'">'+f(N.c[3])+" \xB7 "+K(N.c[5].value)+"</button>"}).join(""):""),[["Source row",()=>En(e.record,()=>Se(e))],[ae(e)?"Uncheck":"Check on map",()=>{Ae(),we(()=>Ie([e],!ae(e)))}],...e.fixed||e.status==="Excluded"?[]:[["Add to order",()=>st(e),!0]]]);for(let w of B("[data-hour]"))w.onclick=()=>En(w.dataset.hour,()=>Se(e));if(!kt(e))return;if(n){let w=o("#negotiatedRate");o("#cancelRateEdit").onclick=()=>Se(e,!0),o("#rateNegotiation").onsubmit=N=>{N.preventDefault();let Y=Qt(Math.round(w.valueAsNumber*100));Y!==d&&we(()=>{$.negotiations[e.id]={proposed:Y,approved:a?.approved??null}},Y==null?"Negotiation proposal cleared":"Negotiation proposal saved"),Se(e,!0)},w.focus();return}let x=o("#editNegotiatedRate"),y=o("#approveRate");x.onclick=()=>Se(e,!0,!0),y.onclick=()=>{d!=null&&(we(()=>{$.negotiations[e.id]={proposed:null,approved:d},ui()},"Rate approved for the order preview"),Se(e,!0))},t&&x.focus()}o("#pending").onclick=Li;let Ai=[{key:"audience",field:"audience",high:!0,label:"Largest audience",tone:"aud"},{key:"lowCPM",field:"cpm",high:!1,label:"Lowest CPM",tone:"low"},{key:"highCPM",field:"cpm",high:!0,label:"Highest CPM",tone:"high"},{key:"lowRate",field:"rate",high:!1,label:"Lowest rate",tone:"low"},{key:"highRate",field:"rate",high:!0,label:"Highest rate",tone:"high"}],ut=new Set(["audience","lowCPM"]),zt=new Set,rn=o("#showIndex"),ht=o("#showBlocks"),ne=[],le=null,Lt=0,gt=null,In=null,He=null;function eo(){le=null,gt=null,Lt=0,zt.clear(),o("#showFilter").value="all"}function La(e){let t=o("#showFilter").value;return t==="picks"?ae(e):t==="eligible"?rt(e)==="Eligible":!0}let Aa=e=>e.rotation?"Flexible":ue(e.start,e.end),Oa=(e,t)=>t==="audience"?e.audience>0?K(e.audience):"N/A":e[t]>0?j(e[t],t==="cpm"):"N/A";function Na(e){let t=new Map(e.map(n=>[n,[]]));for(let n of Ai){if(!ut.has(n.key))continue;let i=l=>n.field==="cpm"?Math.round(l.cpm):Math.round(l[n.field]),a=e.filter(l=>Number.isFinite(l[n.field])&&l[n.field]>0);if(!a.length)continue;let d=(n.high?Math.max:Math.min)(...a.map(i));for(let l of a)i(l)===d&&t.get(l).push(n)}return t}function Ba(e,t){let n=O(e),i=ae(e),a=f(re(e).replace(/\bCbs\b/g,"CBS").replace(/\bGma\b/g,"GMA").replace(/:$/,"")),d=f(he(e)),l=["audience","cpm","rate"].map(c=>{let u=t.filter(p=>p.field===c),s=u.map(p=>p.label).join(" and ");return'<span class="showValue"><span class="'+(u.length>1?"tie":u[0]?.tone||"")+'"'+(s?' title="'+s+'"':"")+">"+(s?'<span class="sr">'+s+" </span>":"")+Oa(e,c)+"</span></span>"}).join("");return'<div class="showLine'+(i?" chosen":"")+'" data-program="'+n+'"><button type="button" class="chooseShow" data-choose="'+n+'" aria-pressed="'+i+'" aria-label="Pick '+a+" "+d+'" title="'+(i?"Remove from picks":"Add to picks")+'">'+(i?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>':"+")+'</button><button type="button" class="showDetails" data-details="'+n+'" title="'+a+" \xB7 "+d+' \xB7 View details" aria-haspopup="dialog"><span class="showName"><strong>'+a+'</strong><span class="showWhen">'+(e.days.length?e.rotation?"Flexible":ue(e.start,e.end):"Time window unavailable")+(A(e)?"<span>"+f(A(e))+"</span>":"")+(Ee(e)?'<span class="onOrder">Order</span>':"")+(rt(e)!=="Eligible"?'<span class="showStatus '+rt(e)+'">'+f(rt(e))+"</span>":"")+"</span></span>"+l+"</button></div>"}function Pa(e,t,n){let{cell:i,days:a}=t,d=i.opts.filter(La),l=i.key,c=a.length===5?"Mon\u2013Fri":a.map(H=>S[H]).join(", "),u=Aa(e),s=zt.has(l),r=(a[0]<5&&a.length!==5?c+" \xB7 ":"")+u;if(!i.opts.length)return'<div class="showTile vacant"><b>'+r+"</b><span>No offers</span></div>";let p=Na(d),m=Sn(d).sort((H,J)=>p.get(J).length-p.get(H).length||Number(Ee(J))-Number(Ee(H))),x=Math.max(n>1?8:4,m.filter(H=>p.get(H).length).length),y=s?m:m.slice(0,x),w=c+" "+u,N=Ze[_]+" "+_e(i.value),Y=_==="Audience"?"Est. audience":Ze[_];return'<section class="showTile" data-window="'+l+'" data-days="'+a.join("")+'" aria-label="'+w+'" style="'+i.tint+'"><div class="tileTitle"><b>'+r+'</b><span title="'+N+" for all offers. "+f(Cn[_])+'"><span class="statName">'+Y+" </span>"+_e(i.value)+"</span></div>"+(y.length?'<div class="tileHeading"><span>Show</span><span>Audience</span><span>CPM</span><span>Rate</span></div>'+y.map(H=>Ba(H,p.get(H))).join(""):'<div class="noPrograms">'+(o("#showFilter").value==="picks"?"No picks":"No eligible offers")+"</div>")+(d.length>x?'<button type="button" class="moreShows" data-expand="'+l+'" aria-expanded="'+s+'">'+(s?"Show fewer":"View all "+d.length+" offers")+"</button>":"")+"</section>"}function ja(){let[e,t]=le||[0,ne.length-1],n='<div class="showTimeline">';for(let i=e;i<=t;i++)n+='<div class="showPoint" data-band="'+i+'" style="grid-row:'+(i-e+1)+'" aria-hidden="true"></div>';for(let[i,a]of[[0,1,2,3,4],[5],[6]].entries()){let d=l=>a.map(c=>l.cells[c].opts.map(O).join(",")).join("|");for(let l=e;l<=t;){let c=ne[l],u=d(c),s=l+1;for(;s<=t&&ne[s-1].end===ne[s].start&&!ne[s].rotation&&d(ne[s])===u;)s++;let r=new Map;for(let m of a){let x=c.cells[m],y=x.opts.map(O).join(",");r.has(y)||r.set(y,{cell:x,days:[]}),r.get(y).days.push(m)}let p={...c,end:ne[s-1].end};n+='<div class="showColumn" data-first="'+l+'" data-last="'+(s-1)+'" style="grid-column:'+(i+1)+";grid-row:"+(l-e+1)+" / span "+(s-l)+'"><div class="showStack">'+Array.from(r.values(),m=>Pa(p,m,s-l)).join("")+"</div></div>",l=s}}return n+"</div>"}function Ra(){return'<div class="indexLine indexDays">'+("<span>CT</span>"+["M","T","W","T","F","S","S"].map((t,n)=>'<b class="'+(n>=5?"end":"")+'">'+t+"</b>").join(""))+"</div>"+ne.map((t,n)=>{let i=t.rotation?"Flex":W(t.start);return'<div class="indexLine" data-period-row="'+n+'"><span>'+i+"</span>"+t.cells.map(a=>{if(!a.opts.length)return'<span class="indexVoid"></span>';let d=pe(a.opts.filter(ae)),l=f(a.name+" \xB7 "+Ze[_]+" "+_e(a.value)+" \xB7 "+d+" picked");return'<button data-period-index="'+n+'" data-weekday="'+a.day+'" data-key="'+a.key+'" aria-label="'+l+'" title="'+l+'" style="'+a.tint+'">'+(d||"")+"</button>"}).join("")+"</div>"}).join("")}function ln(e,t){if(!ne[e])return;gt=ne[e].start,Lt=t;for(let i of B("#showIndex [data-period-row]"))i.classList.toggle("current",+i.dataset.periodRow===e);for(let i of B("#showBlocks .current"))i.classList.remove("current");let n=B('#showBlocks [data-days*="'+t+'"]').find(i=>{let a=i.closest(".showColumn");return+a.dataset.first<=e&&+a.dataset.last>=e});return n&&n.classList.add("current"),n}function Wn(e,t){let n=o('#showBlocks [data-band="'+e+'"]');n&&ri(ln(e,t)??n)}function et(){In!==X&&(In=X,gt=null,le=null,zt.clear());let t=h.activeElement?.closest("[data-window]")?.dataset.window,n=h.activeElement?.dataset,i=n?.choose!=null?'[data-choose="'+n.choose+'"]':n?.expand?"[data-expand]":null,a=n?.highlight;ne=mi(ce).filter(r=>!r.empty&&r.cells.some(p=>p.opts.length));let d=ne.flatMap(r=>r.cells);for(let r of d)r.value=tn(r.opts),r.score=Mn(r.opts);let c=d.filter(r=>r.duration&&r.opts.length).reduce((r,p)=>!r||p.score>r.score?p:r,null);for(let r of d)r.tint=Jt(Math.min(2.5,2.5*Math.pow(r.score/Math.max(1e-9,c?.score||0),.75)));o("#showHeat").value=_,o("#heatCaption").textContent=dt()?"Higher":"Lower",o("#heatPeak").textContent=dt()?"Lower":"Higher",o("#showOrder").setAttribute("aria-pressed",String(Z)),o("#highlights").innerHTML="<b>Highlight</b>"+Ai.map(r=>'<button data-highlight="'+r.key+'" class="'+r.tone+'" aria-pressed="'+ut.has(r.key)+'">'+r.label+"</button>").join("")+'<button class="link" data-highlight="clear" '+(ut.size?"":"disabled")+">Clear</button>";let u=ce.filter(ae).length;o("#showsSelected").textContent=u+" of "+ce.length+" picked",o("#showHint").textContent=o("#showFilter").value==="all"?"Use + to pick a show. Click its name for details.":"Heat shows all offers. Highlights compare only the offers in your filter.",o("#fullDay").hidden=!le,rn.innerHTML=Ra(),o("#indexFoot").innerHTML=le?"<b>"+W(ne[le[0]].start)+" to "+W(ne[le[1]].end)+"</b><span>Click a block to jump.</span>":"Click a time to jump. Drag for a range.<br>Numbers show your picks.",dn(le),ht.innerHTML=ja();let s=t&&o('#showBlocks [data-window="'+t+'"]');gt===null?ne.length&&ln(Math.max(0,ne.findIndex(r=>r.start===c?.start)),c?.day||0):s?(ln(Math.max(0,ne.findIndex(r=>r.start===gt)),Lt),i&&s.querySelector(i)?.focus({preventScroll:!0})):ne.length&&ln(Math.max(0,ne.findIndex(r=>r.start===gt)),Lt),a&&o('#highlights [data-highlight="'+a+'"]')?.focus({preventScroll:!0})}function dn(e){for(let t of B("#showIndex [data-period-row]")){let n=+t.dataset.periodRow;t.classList.toggle("inRange",!!e&&n>=e[0]&&n<=e[1]),t.classList.toggle("outside",!!e&&(n<e[0]||n>e[1]))}}function Da(e,t){le&&(e<le[0]||e>le[1])&&(le=null,et()),Wn(e,t)}rn.onpointerdown=e=>{let t=e.target.closest("[data-period-index]");if(!t||e.button!==0)return;let n=+t.dataset.periodIndex;He={from:n,to:n,day:+t.dataset.weekday}},rn.onpointerover=e=>{if(!He)return;let t=e.target.closest("[data-period-row]");if(!t)return;let n=+t.dataset.periodRow;ne[n].rotation||ne[He.from].rotation||(He.to=n,dn([Math.min(n,He.from),Math.max(n,He.from)]))},window.addEventListener("pointerup",()=>{if(!He)return;let{from:e,to:t,day:n}=He;if(He=null,e===t){dn(le);return}le=[Math.min(e,t),Math.max(e,t)],et(),Wn(le[0],n)},{signal:P}),window.addEventListener("pointercancel",()=>{He=null,dn(le)},{signal:P}),rn.onclick=e=>{let t=e.target.closest("[data-period-index]");if(!t)return;let n=+t.dataset.periodIndex,i=+t.dataset.weekday;Da(n,i),o('#showIndex [data-key="'+t.dataset.key+'"]')?.focus({preventScroll:!0})},o("#fullDay").onclick=()=>{let e=le[0];le=null,et(),Wn(e,Lt)},o("#highlights").onclick=e=>{let t=e.target.closest("[data-highlight]")?.dataset.highlight;t&&(t==="clear"?ut.clear():ut.has(t)?ut.delete(t):ut.add(t),et())},o("#showHeat").onchange=e=>yi(e.target.value),o("#showOrder").onclick=()=>{Z=!Z,et()},o("#showFilter").onchange=et,ht.onclick=e=>{let t=e.target.closest("button");if(!t)return;let{expand:n,choose:i,details:a}=t.dataset;if(n)zt.has(n)?zt.delete(n):zt.add(n),et();else if(a!=null)Se(M[+a]);else if(i!=null){let d=M[+i],l=!ae(d);we(()=>Ie([d],l),re(d)+(l?" picked":" removed"))}};function Hn(e){let t=M[e];for(let n of B("#showIndex .trace,#showBlocks .trace"))n.classList.remove("trace");if(t){for(let n of B('#showBlocks [data-program="'+e+'"]'))n.classList.add("trace");for(let n of B("#showIndex [data-period-index]"))ne[+n.dataset.periodIndex].cells[+n.dataset.weekday].opts.includes(t)&&n.classList.add("trace")}}function Ea(e){let t=e.target.closest("[data-program]");t&&t.contains(e.relatedTarget)||Hn(t?.dataset.program)}ht.onmouseover=ht.onfocusin=Ea,ht.onmouseleave=()=>Hn(),ht.onfocusout=e=>{ht.contains(e.relatedTarget)||Hn()};let mt=o(".space"),Me=o("#paneDivider"),Oi=wn+"-pane-width",qn=420,Ni=460,cn=.47,ft=null;try{let e=Number(localStorage.getItem(Oi));e>0&&e<1&&(cn=e)}catch{}function Bi(){let e=mt.clientWidth;if(!e||!Me.offsetWidth)return;let t=e-Me.offsetWidth-Ni,n=Math.max(qn,Math.min(t,Math.round(e*cn)));mt.style.setProperty("--picker-width",n+"px");let i=a=>Math.round(a*100/e);Me.setAttribute("aria-valuemin",i(qn)),Me.setAttribute("aria-valuemax",i(t)),Me.setAttribute("aria-valuenow",i(n)),Me.setAttribute("aria-valuetext",i(n)+"% for offers")}function Pi(e){let t=mt.clientWidth,n=t-Me.offsetWidth-Ni;cn=Math.max(qn,Math.min(n,e))/t,Bi()}function ji(){try{localStorage.setItem(Oi,String(cn))}catch{}}Me.addEventListener("pointerdown",e=>{if(e.button!==0||ft)return;let t=o("#picker").getBoundingClientRect().width;ft={id:e.pointerId,startX:e.clientX,startWidth:t},Me.setPointerCapture(e.pointerId),Me.focus({preventScroll:!0}),mt.classList.add("resizing"),e.preventDefault()}),Me.addEventListener("pointermove",e=>{ft?.id===e.pointerId&&Pi(ft.startWidth+e.clientX-ft.startX)}),Me.addEventListener("lostpointercapture",e=>{ft?.id===e.pointerId&&(ft=null,mt.classList.remove("resizing"),ji())}),Me.addEventListener("keydown",e=>{let t=o("#picker").offsetWidth,n={ArrowLeft:t-24,ArrowRight:t+24,Home:0,End:mt.clientWidth};Object.hasOwn(n,e.key)&&(e.preventDefault(),Pi(n[e.key]),ji())});let Ri=new ResizeObserver(Bi);Ri.observe(mt),P.addEventListener("abort",()=>Ri.disconnect(),{once:!0});let pn=o("#orderDocument"),Di=pn.attachShadow({mode:"open"}),Ei=o("#orderScroller"),Fi={logo:"/brand/media-order-logo.png",style:`/* Approved client order layout with larger typography for the on-screen preview. */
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
`},bt="order",qe=!1,At="fit",Ii=25,Wi=250,un=25,Hi="",xt=[],Vn=new Map;function qi(e,t,n){let i=n?Xt(n):null;return{line:e,actions:{rate:!v.savedOnly&&n&&kt(n)?O(n):null,target:i==null?null:j(i,!0),spots:v.savedOnly||t.fixed||t.status==="Excluded"?null:O(t)}}}function Fa(e){let t=z(e),n=di[e.id]??{},i=at(e);if(t?.original&&Object.keys(n).length===Object.keys(i).length&&Object.keys(n).every(l=>n[l]===i[l])){let l=t.original,c=l.rate===e.rate?l:{...l,rate:e.rate,amount:l.amount==null?null:e.rate*(l.quantity??0)};return[qi(c,e,e)]}let a=vt(e,i).lines;return(a.length?a:[{tier:e,count:null,weekly:[],dates:[],days:new Set}]).map(({tier:l,count:c,weekly:u,dates:s,days:r},p)=>{let m=u.findIndex(Boolean),x=u.findLastIndex(Boolean),y=u.filter(Boolean),w=s.slice().sort(),Y=(r.size?[...r].sort((E,Ne)=>E-Ne):Nt(e)).map(E=>["M","Tu","W","Th","F","Sa","Su"][E]).join("/"),H=Y==="M/Tu/W/Th/F"?"M-F":Y==="M/Tu/W/Th/F/Sa/Su"?"M-Su":Y,J=E=>W(E).replace(" AM","A").replace(" PM","P"),Ce=e.days.length?H+" "+J(e.start)+"\u2013"+J(e.end):"",tt=fn(e),b=e.start<600?"Morning drive":e.start<900?"Midday":"Afternoon drive",k=e.medium==="Radio",R=l?.audience??e.audience,G={id:e.id+":schedule:"+p,marketId:g.marketId,media:e.medium,station:t?.station||e.station,program:Ce?k?(e.genre||"Radio")+" \xB7 "+(tt===(e.genre||"Radio")?b:tt)+" \xB7 "+Ce:tt+" \xB7 "+Ce:t?.original.program||tt,days:H,start:w[0]||"TBD",end:w.at(-1)||"TBD",quantity:c,rate:l?.rate??null,audience:R||null,impressions:c!=null&&R>0?Math.round(R*c):null,spotsPerWeek:y.length&&y.every(E=>E===y[0])?y[0]:null,weeks:y.length||null,workbook:m>=0?{weekly:u.slice(m,x+1).join(" ")}:void 0,plan:k&&e.genre?{genre:e.genre}:void 0,noCharge:!1,amount:null,format:"",notes:""};return qi(G,e,l)})}function qt(){let e=Ei.clientWidth,t=e>0?Math.min(100,Math.floor(e/816*100)):100,n=At==="fit"?t:At;pn.style.zoom=n/100,o("#zoomReset").textContent=n+"%",o("#zoomReset").setAttribute("aria-label",n+"% zoom, reset to 100%"),o("#zoomFit").setAttribute("aria-pressed",String(At==="fit")),o("#zoomOut").disabled=n<=Ii,o("#zoomIn").disabled=n>=Wi}function Vi(e){let t=parseFloat(pn.style.zoom)*100,n=(e>0?Math.floor(t/un):Math.ceil(t/un))*un+e*un;At=Math.max(Ii,Math.min(Wi,n)),qt()}o("#zoomOut").onclick=()=>Vi(-1),o("#zoomIn").onclick=()=>Vi(1),o("#zoomReset").onclick=()=>{At=100,qt()},o("#zoomFit").onclick=()=>{At="fit",qt()};let Ki=new ResizeObserver(qt);Ki.observe(Ei),P.addEventListener("abort",()=>Ki.disconnect(),{once:!0});function Ui(){let e=M.filter(ae).sort((d,l)=>(z(d)?.row??1/0)-(z(l)?.row??1/0)||d.station.localeCompare(l.station)||d.start-l.start),t=g.digital.filter(d=>$.digitalOn.includes(d.id)),n={TV:0,Radio:0,Both:e.length,Digital:t.length};for(let d of e)n[d.medium]++;for(let d of B("[data-media-count]")){let l=n[d.dataset.mediaCount];d.hidden=l===0,d.textContent=String(l),d.parentElement.setAttribute("aria-description",l+" checked "+(l===1?"placement":"placements"))}let i=e.flatMap(Fa);Vn=new Map(i.map(({line:d,actions:l})=>[d.id,l])),xt=[...i.map(({line:d})=>d),...t.map(d=>({...d,marketId:g.marketId}))];let a=Gn(xt);v.onSelectionTotal(a.amount,a.unpriced)}function Ia(){o("#orderEmpty").hidden=xt.length!==0,pn.hidden=xt.length===0;let e=JSON.stringify([xt,[...Vn]]);if(e===Hi||(Hi=e,!xt.length))return;let t={...g.order,start:g.order.start||g.campaign.start,end:g.order.end||g.campaign.end,lines:xt},n=new DOMParser().parseFromString(ta(t,Fi.logo,U,Fi.style,Vn),"text/html"),i=document.createElement("style");i.textContent=Array.from(n.head.querySelectorAll("style"),d=>d.textContent).join(`
`).replace(/\b(?:html|body)\b/g,".order-sheet");let a=document.createElement("div");a.className="order-sheet",a.append(...n.body.childNodes),Di.replaceChildren(i,a)}Di.addEventListener("click",e=>{let t=e.target.closest("[data-order-edit]");if(!t)return;let n=M[Number(t.dataset.orderOffer)];t.dataset.orderEdit==="rate"?Se(n,!0):st(n)});function $i(){let e=bt==="order";o("#week").hidden=e,o("#orderPane").hidden=!e,o("#orderZoom").hidden=!e,e&&(Ia(),qt())}let Qi=new Map(v.lines.map(e=>[e.id,e]));function Wa(e){return z(e)?.original?.id}function _i(e,t){return Qi.has(e)?'<button type="button" class="link" data-edit-saved="'+f(e)+'" aria-label="Edit '+f(t)+'">Edit</button>':""}let Kn=o("#digitalList");for(let e of[!0,!1]){let t=g.digital.filter(i=>i.feeBasisPoints==null===e);if(!t.length)continue;let n=e?"Gross":"Net";Kn.insertAdjacentHTML("beforeend",'<section class="digitalGroup" aria-label="'+n+' digital placements"><h3>'+n+"</h3>"+t.map(i=>{let a=i.program==="Core Display"?"Display":i.program,d="digital-check-"+g.digital.indexOf(i);return'<div class="digitalLine"><label class="digitalChoice" for="'+d+'"><input id="'+d+'" type="checkbox" data-digital-id="'+f(i.id)+'"><span><strong>'+f(a)+"</strong><small>"+f(i.format)+"</small><small>"+ke(i.start)+"\u2013"+ke(i.end)+" \xB7 "+f(i.days)+'</small></span></label><span class="digitalAmount"><strong>'+j(i.cost,!0)+"</strong><small>"+(i.fee?j(i.fee,!0)+" fee included":"Gross media")+"</small>"+_i(i.id,a)+"</span></div>"}).join("")+"</section>")}function Ha(){if(o("#broadcastPicker").hidden=qe,o("#digitalPicker").hidden=!qe,o("#digitalMode").setAttribute("aria-pressed",String(qe)),!qe)return;let e=g.digital.filter(t=>$.digitalOn.includes(t.id));o("#digitalSelection").textContent=g.digital.length?e.length+" of "+g.digital.length+" checked \xB7 "+j(L(e,t=>t.cost),!0):"No saved digital placements";for(let t of Kn.querySelectorAll("input"))t.checked=$.digitalOn.includes(t.dataset.digitalId);o("#selectDigital").disabled=e.length===g.digital.length,o("#clearDigital").disabled=e.length===0}o("#digitalMode").onclick=()=>{qe=!0,bt="order",Be="map",Te=null,ge=null,fe()},Kn.addEventListener("change",e=>{let t=e.target,n=t.dataset.digitalId;n&&we(()=>{$.digitalOn=g.digital.filter(i=>i.id===n?t.checked:$.digitalOn.includes(i.id)).map(i=>i.id)},t.checked?"Digital line added to the order preview":"Digital line removed from the order preview")}),o("#selectDigital").onclick=()=>we(()=>{$.digitalOn=g.digital.map(e=>e.id)}),o("#clearDigital").onclick=()=>we(()=>{$.digitalOn=[]});let Vt=o("#inlinePlacement"),Un=null;if(o("#picker").addEventListener("click",e=>{let t=e.target.closest("[data-edit-saved]");if(!t)return;if(Un){Vt.querySelector('[role="status"]').textContent="Save or cancel this placement before editing another.",Vt.querySelector("input,textarea")?.focus();return}let n=Qi.get(t.dataset.editSaved);if(!n)return;Un=n.id,v.onEditing(!0);let i=n.price?"amount":n.simple?"rate":null,d=i?"<label>"+(i==="amount"?"Order total":"Rate per spot")+' ($)<input type="number" name="'+i+'" required min="0.01" max="1000000" step="0.01" value="'+(n[i]/100).toFixed(2)+'"></label>':"",l=n.weeks?'<label>Spots by week<input name="weeks" required value="'+f(n.weeks)+'"></label>':"";Vt.innerHTML='<form class="wb-inline-placement" aria-label="Edit placement"><strong>'+f(n.placement)+"</strong>"+d+l+'<label>Notes<textarea name="notes" rows="2" maxlength="5000">'+f(n.notes||"")+'</textarea></label><div class="inline"><button class="primary" type="submit">Save placement</button><button class="link" type="button">Cancel</button><span role="status"></span></div></form>';let c=Vt.querySelector("form"),u=c.querySelector('[type="button"]'),s=c.querySelector('[type="submit"]'),r=c.querySelector('[role="status"]');c.querySelector("input,textarea")?.focus();let p=()=>{Un=null,Vt.replaceChildren(),v.onEditing(!1),t.isConnected&&t.focus({preventScroll:!0})};u.onclick=p,c.onsubmit=async m=>{m.preventDefault();let x=new FormData(c),y={};if(i){let N=Math.round(Number(x.get(i))*100);N!==n[i]&&(y[i]=N)}if(n.weeks){let N=String(x.get("weeks")).trim().replace(/\s+/g," ");N!==n.weeks&&(y.weeks=N)}let w=String(x.get("notes"));if(w!==(n.notes||"")&&(y.notes=w),!Object.keys(y).length){p();return}s.disabled=u.disabled=!0,r.textContent="Saving placement\u2026";try{let N=await v.save(n.id,y);if(N){r.textContent=N;return}p()}catch{r.textContent="Unable to save this placement."}finally{s.disabled=u.disabled=!1}}}),g.research.unavailable.length){let e=o("#researchAvailability");e.textContent=g.research.unavailable.join(" and ")+" research is unavailable. Saved placements are still shown.",e.hidden=!1}return!Object.keys(g.krista.picks).length&&g.digital.length&&(qe=!0,bt="order"),ui(),Ui(),Wt(),fe(),()=>{C.abort(),h.replaceChildren()}}export{po as mountHeatMap};
