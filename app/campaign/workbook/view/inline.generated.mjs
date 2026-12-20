function Ha(h,g){if(!Number.isSafeInteger(h*1e4)||h<0||!Number.isInteger(h)||!Number.isInteger(g)||g<0||g>1e4)throw new RangeError("Invalid inclusive budget or fee");let v=Math.round(h*1e4/(1e4+g));return{base:v,fee:h-v}}function zt(h){let g=h.noCharge?0:h.amount??(h.rate!=null&&h.quantity!=null?h.rate*h.quantity:null),v=!h.noCharge&&h.inclusiveCapCents!=null&&h.feeBasisPoints!=null?Ha(h.inclusiveCapCents,h.feeBasisPoints):null,T=g===null?null:v&&v.base===g?v.fee:Math.round(g*(h.feeBasisPoints??0)/1e4);return{media:g,fee:T,due:g===null||T===null?null:g+T}}function Wa(h){return/jellyfish|\bmntn\b/i.test(h??"")}function qa(h){return String(h??"").replace(/\S+/g,g=>Wa(g)?/@|https?:\/\/|www\./i.test(g)?"[media partner contact]":g.replace(/jellyfish|\bmntn\b/gi,"media partner"):g)}function _i(h){if(/\byoutube[\s-]*tv\b/i.test(h))return"YouTube TV";if(/\byoutube\b/i.test(h))return"YouTube Video"}function Gi(h,g=""){if(/^(?:iheart\s*[·:-]?\s*)?core display(?:\s*[·:-]\s*20%\s*retargeting)?$/i.test(String(h).trim()))return"Display";let v=String(h??"").replace(/^\s*mntn\b[\s:·–—-]*|[\s:·–—-]+mntn\b/gi,"").trim();return _i(h)??_i(g)??qa(v||h)}var Va="https://docs.google.com/spreadsheets/d/1YnEXqlw9dlk9BVd3jYuBDj4lErBohmjFa_uitNLdQp4/edit?gid=0#gid=0",Ve=h=>String(h??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),Je=h=>Ve(h.replace(/\b(?:iheart(?:media)?|mntn|jellyfish|katz radio|nexstar|tegna|locality)\b\s*[·:–-]?\s*/gi,"")),Ka=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}),ve=h=>h==null?"TBD":Ka.format(h/100),Kn=h=>h==null?"TBD":h.toLocaleString("en-US"),Vn=h=>Ve(h.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1")),qe=(h,g="due")=>h.reduce((v,T)=>v+(zt(T)[g]??0),0),Un=h=>Kn(h.reduce((g,v)=>g+(v.impressions??0),0))+(h.some(g=>g.impressions==null)?" + TBD":""),un=(h,g="")=>'<tr class="'+g+'">'+h.map(v=>"<td>"+v+"</td>").join("")+"</tr>";function hn(h,g,v,T=""){return'<table class="'+T+'"><colgroup>'+h.map(P=>'<col style="width:'+P+'%">').join("")+"</colgroup>"+(g.length?"<thead><tr>"+g.map(P=>"<th>"+P+"</th>").join("")+"</tr></thead>":"")+"<tbody>"+v+"</tbody></table>"}var Xi=(h,g,v)=>'<tr class="subtotal"><td colspan="'+(g-2)+'">'+v+"</td><td>"+ve(qe(h))+"</td><td>"+Un(h)+"</td></tr>";function Ua(h){let g=h.map(T=>{let P=T.workbook?.terms||"",te=/Comscore/i.test(P)?"CS":/Nielsen/i.test(P)?"NS":"",E=/Mar(?:ch)?\s*[’']?(?:20)?26\b/i.test(P)?"Mar \u201926":T.media==="Radio"&&/Spring\s*[’']?(?:20)?26\b/i.test(P)?"Spring \u201926 (provisional)":"";return[T.station.split("-")[0],[E,te,E?"":"month unverified",te?"":"source unverified"].filter(Boolean).join(" ")]}),v=new Set(g.map(T=>T[1]));return Ve((v.size===1?g[0][1]:[...new Set(g.map(T=>T.join(" ")))].join("  /  "))+"  \xB7  A35\u201364")}function $a(h){let g=h.source?.facts?.find(T=>/^(?:show|program)(?: name| title)?$/i.test(T.label))?.value,v=h.program;if(g&&typeof g=="string"&&!v.includes(g))return Je(g+" \xB7 "+v);if(h.media==="Radio"&&/^M-F\s+\d/i.test(v)){let T=Number(v.match(/\d+/)?.[0]);return/^(?:M-F) (?:[1-9]|1[0-2])(?:[ap]|[–-]|\s)/i.test(v)?"<strong>"+(T>=6&&T<10?"Morning drive":T>=10?"Midday":"Afternoon drive")+"</strong><br>"+Je(v):Je(v)}return Je(v)}var Qa="@page{size:letter;margin:30pt 35pt}*{box-sizing:border-box}body{font:8.4pt/1.28 Arial,sans-serif;color:#17151a;margin:0}img{width:161pt;display:block;margin:0 auto}h1{font-size:18pt;color:#b17400;margin:8pt 0}h1 small{font-size:9pt;color:#555}header{display:grid;grid-template-columns:15% 19% 17% 19% 30%;font-size:8pt;border-bottom:1px solid #aaa;padding-bottom:8pt}header div{padding-right:4pt}aside{border:1px solid;padding:3pt;font-size:7pt;margin-top:8pt}.accent,a{color:#a10076;font-weight:bold}h2{font-size:12pt;color:#985d00;margin:13pt 0 4pt;break-after:avoid}h2 span{float:right;font-size:8pt;color:#463a32;margin-top:4pt}h3{font-size:9pt;margin:9pt 0 4pt;break-after:avoid}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:7.8pt}thead{display:table-header-group}tr{break-inside:avoid}td,th{text-align:right;padding:4pt 2pt;vertical-align:top;overflow-wrap:anywhere}th{vertical-align:bottom;border-bottom:1px solid #222}td:first-child,th:first-child,.buy tr:not(.subtotal)>:nth-child(2){text-align:left}.buy tr:not(.subtotal)>:nth-child(n+3):nth-child(-n+5),.air tr:not(.subtotal)>:nth-child(6){text-align:center}tbody tr+tr{border-top:1px solid #ddd}.subtotal{color:#945c00;font-weight:bold;break-before:avoid;border-top:1pt solid #222}.subtotal td{text-align:right}.air{font-size:7.4pt}.air tr:not(.subtotal)>:nth-child(3){text-align:right}.air td{padding:3pt 1pt}.summary{width:77%;margin:12pt 0 0 auto;border:1px solid}.summary td,.split td{padding:3pt}.due{margin:4pt 0 12pt auto;width:77%;font-weight:bold;background:#e4b234;padding:5pt;print-color-adjust:exact}.due span{float:right}.lower{display:grid;grid-template-columns:55% 45%;align-items:center}.split{border:1px solid}.sign{display:flex;gap:20pt;margin-top:24pt}.sign div{flex:1;text-align:center;border-top:1px solid;padding:4pt}footer{break-inside:avoid}p{margin:10pt 0 0}.next{break-before:page}.next td{padding:6pt 2pt}.cont{padding:0 0 6pt;border-bottom:1px solid #aaa}.cont span{float:right}small{font-size:7pt;color:#484449}";function Yi(h,g,v,T){let P=h.lines,te=P.filter(O=>O.media==="TV"),E=P.filter(O=>O.media==="Radio"),a=P.filter(O=>O.media==="Digital"),C=a.filter(O=>O.feeBasisPoints!=null),k=P.filter(O=>!C.includes(O)),F=qe(P),ee=Je(v),$=T?"Draft for client review":"Media placement",L=O=>Vn(O.start||h.start)+"<br>"+Vn(O.end||h.end),ae=new Date().toLocaleDateString("en-US",{timeZone:"America/New_York",year:"2-digit",month:"2-digit",day:"2-digit"}),ge='<html><head><meta charset="utf-8"><style>'+Qa+'</style></head><body><img alt="Final Fore Media" src="'+Ve(g)+'"><h1>Media Order &nbsp; <small>'+$+"</small></h1><header><div><b>"+(T?"Review":"Order")+" Date</b><br>"+(T?ae:Vn(h.date))+"<aside>Rates are based on availability and are subject to change.</aside></div><div><b>Order No.</b><br>"+Ve(h.number||"Unassigned")+"<br><br><b>Terms</b><br>"+Ve(h.terms)+'</div><div><b>Total Due</b><br><b class="accent">'+ve(F)+"</b><br><br><b>Impressions</b><br>"+Un(P)+"</div><div><b>Client</b><br>Topco Weed Man<br><br><b>Market</b><br>"+ee+"</div><div><b>Final Fore Media</b><br><b>Broadcast \u2013 Sarah Silva</b><br>Sarah@finalforemedia.com<br><br><b>Digital \u2013 Nicole Dotson</b><br>Nicole@finalforemedia.com</div></header>";for(let O of[E,te]){if(!O.length)continue;let Z=O===te,Ke=Z?"TV":"Radio";ge+="<h2><span>"+Ua(O)+"</span>Broadcast "+Ke+"</h2>";let B=Z?[10,18,8,6,6,6,10,5,7,6,9,9]:[12,21,8,6,7,6,10,6,6,9,9];ge+=hn(B,["Station","Program / time",":30 rate","Run<br>days","Spots<br>/ wk","Sched.<br>wks","Start / end","Spots",...Z?["CPM"]:[],"Aud.<br>(000s)","Total $","IMPs"],O.map(M=>{let f=M.workbook?.weekly?.split(" ").filter(Boolean)||[],q=new Set(f).size>1,ye=M.workbook?.approved?.schedule?.match(/1\/week × (\d+) at \$(\d+(?:\.\d+)?)\b/g)?.map(H=>H.split(" at $")).map(([H,pe])=>[Number(H.split("\xD7 ")[1]),Number(pe)]),le=ye&&ye.length>1&&ye.reduce((H,[pe,ue])=>H+pe*ue*100,0)===qe([M])&&ye.reduce((H,[pe])=>H+pe,0)===M.quantity;return un([Je(M.station.split(" ")[0]),$a(M)+(q?"<br><small>Weekly "+Ve(f.join(" / "))+"</small>":""),le?ye.map(([H,pe])=>H+" \xD7 "+ve(pe*100)).join("<br>"):ve(M.rate),Ve(M.days.startsWith("Sun ")?"Su":M.days),le?1:q?"Var.":M.spotsPerWeek??f[0]??"",M.weeks??(le?M.quantity:""),L(M),M.quantity??"",...Z?[M.impressions?ve(qe([M])*1e3/M.impressions):"TBD"]:[],M.audience?String(M.audience/1e3):M.quantity&&M.impressions?String(+(M.impressions/M.quantity/1e3).toFixed(3)):"",ve(qe([M])),Kn(M.impressions)])}).join("")+Xi(O,B.length,Ke.toUpperCase()+" TOTAL"),"air buy")}let be=!!(E.length+te.length)&&a.length>0;be&&(ge+='<section class="next"><div class="cont"><span>'+$+" \xB7 "+Ve(h.number)+"</span><b>Topco Weed Man &nbsp; / &nbsp; "+ee+"</b></div>"),a.length&&(ge+="<h2>Digital buys</h2>");for(let O of[a.filter(Z=>k.includes(Z)),C]){if(!O.length)continue;let Z=O===C,Ke=Z?"Net":"Gross";ge+="<h3>"+Ke+" digital</h3>"+hn([19,18,8,5,12,10,9,10,9],["Placement","Format","Run days","Wks","Start / end",Z?"Media":"",Z?"Fee":"","Total $","IMPs"],O.map(B=>{let M=Gi(B.program,B.station),f=/^Display$/i.test(M),q=Math.ceil(((Date.parse(B.end||h.end)-Date.parse(B.start||h.start))/864e5+1)/7),R=zt(B);return un(["<strong>"+Je(M)+"</strong>",Je(B.format.replace(" (confirm)"," (proposed)"))+(f?"<br>Prospecting 80%, Retargeting 20%":""),Ve(B.days),B.days==="Event dates"||!q?"\u2014":q,L(B),Z?ve(R.media):"",Z?ve(R.fee)+"<br><small>"+(B.feeBasisPoints??0)/100+"%</small>":"",ve(R.due),Kn(B.impressions)])}).join("")+Xi(O,9,Ke.toUpperCase()+" DIGITAL TOTAL"),"buy")}return ge+="<footer>"+hn([30,17,16,18,19],["Summary","Media","Mgmt fee","Total","IMPs"],[k,C,P].map((O,Z)=>un([["Gross total","Net total","Combined total"][Z],ve(qe(O,"media")),ve(qe(O,"fee")),ve(qe(O)),Un(O)],Z===2?"accent":"")).join(""),"summary")+'<div class="due"><span>'+ve(F)+'</span>TOPCO TOTAL DUE</div><div class="lower"><div><a href="'+Va+'">Verify the 2027 ZIP codes for '+ee+"</a><p>I confirm the service ZIP codes for this market are correct.</p>Initials ______________</div>"+hn([45,32,23],[],[te,E,a,P].map((O,Z)=>un([["TV","Radio","Digital","Media incl. fees"][Z],ve(qe(O)),(F?100*qe(O)/F:0).toFixed(2)+"%"],Z===3?"accent":"")).join(""),"split")+"</div>"+(T?"<p>Please review the proposed placements and budget. Final Fore Media will provide the final order for signature after review.</p>":"")+'<div class="sign"><div>'+(T?"Signature on final order":"Signature")+"</div><div>Date</div></div></footer>",ge+(be?"</section>":"")+"</body></html>"}function $n(h){let g=0,v=!1;for(let T of h){let{due:P}=zt(T);g+=P??0,T.quantity&&P===null&&(v=!0)}return{amount:g,unpriced:v}}function Zi(h,g,v,T,P){let te=Yi(h,g,v,!1),E=new DOMParser().parseFromString(te,"text/html");if(E.title="Client Media Order",E.body.className="",$n(h.lines).unpriced)for(let F of E.querySelectorAll("header .accent, .due > span"))F.append(" + TBD");let a=E.createElement("style");a.textContent=T,E.head.append(a);for(let F of E.querySelectorAll("header div:nth-child(3) b:last-of-type, .summary th:last-child, .buy th:last-child"))F.textContent="TOTAL IMPs";let C=[h.lines.filter(F=>F.media==="Radio"),h.lines.filter(F=>F.media==="TV")].filter(F=>F.length);E.querySelectorAll(".air.buy").forEach((F,ee)=>{F.tHead.rows[0].cells[6].textContent="START / END";let $=!1;Array.from(F.tBodies[0].rows).slice(0,-1).forEach((ae,ge)=>{let be=C[ee][ge],{start:O,end:Z}=be,Ke=M=>M.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1");ae.cells[6].replaceChildren(Ke(O),E.createElement("br"),Ke(Z));let B=P.get(be.id);for(let{kind:M,column:f,label:q}of[{kind:"rate",column:2,label:"Edit rate"},{kind:"spots",column:7,label:"Schedule spots"}]){let R=B?.[M];if(R==null)continue;let ye=ae.cells[f],le=E.createElement("button");if(le.type="button",le.className="order-edit",le.dataset.orderEdit=M,le.dataset.orderOffer=String(R),le.setAttribute("aria-label",q+" for "+be.station+" \xB7 "+be.program),le.append(...ye.childNodes),!le.textContent?.trim()){let H=E.createElement("span");H.className="order-edit-empty",H.textContent="Set",le.append(H)}if(ye.append(le),M==="rate"&&B?.target){let H=E.createElement("button");H.type="button",H.className="order-negotiation",H.dataset.orderEdit=M,H.dataset.orderOffer=String(R),H.title="Proposed negotiated rate "+B.target+" \xB7 Pending approval",H.setAttribute("aria-label",H.title+" for "+be.station+" \xB7 "+be.program+". Open rate editor."),H.textContent="\u24D8",ye.append(H)}}be.quantity&&zt(be).due===null&&(ae.cells[ae.cells.length-2].textContent="TBD",$=!0)});let L=F.tBodies[0].rows[F.tBodies[0].rows.length-1];$&&L.cells[L.cells.length-2].append(" + TBD")});let k=[15,19.1,10.4,8.6,12.3,8.4,7.5,9.2,9.5];for(let F of E.querySelectorAll("table.buy:not(.air)")){F.querySelectorAll("col").forEach((ee,$)=>{ee.style.width=k[$]+"%"});for(let ee of F.tBodies[0].rows){if(ee.classList.contains("subtotal"))continue;let[$,L]=ee.cells;$.textContent==="YouTube TV"&&ee.classList.add("youtube"),$.textContent==="YouTube Video"&&/^In-stream\s*[/,]/i.test(L.textContent??"")&&(L.textContent="In-stream, in-feed + Shorts"),$.textContent==="Display"&&/300[×x]250.*160[×x]600.*728[×x]90.*320[×x]50/.test(L.textContent??"")&&L.replaceChildren("Ad Sizes: 300\xD7250, 160\xD7600,",E.createElement("br"),"728\xD790, 320\xD750",E.createElement("br"),"Prospecting 80%, Retargeting 20%")}}return"<!doctype html>"+E.documentElement.outerHTML}function Ji(h){return JSON.stringify([h.medium,h.station,h.medium==="TV"?h.program:"",h.start,h.end,h.rotation])}function ea(h){let g=new Map;for(let v of h){if(!v.quoteStart||!v.quoteEnd||v.rate==null||v.status==="Excluded")continue;let T=Ji(v);g.has(T)||g.set(T,[]),g.get(T).push(v)}return g}function Qn(h,g,v,T,P){if(P||h.quoteStart<=g&&g<=h.quoteEnd&&h.days.includes(v))return h;let te=(T.get(Ji(h))??[]).filter(a=>a.quoteStart<=g&&g<=a.quoteEnd&&a.days.includes(v)),E=te[0];return E&&te.every(a=>a.rate===E.rate&&a.audience===E.audience)?E:null}function ta(h,g,v,T,P){let te=new Map;function E(C,k,F,ee){if(!k)return;let $=C?.id??null;te.has($)||te.set($,{tier:C,count:0,weekly:v.map(()=>0),dates:[],days:new Set});let L=te.get($);L.count+=k,F!=null&&(L.weekly[F]+=k);for(let{date:ae,day:ge}of ee)L.dates.push(ae),L.days.add(ge)}v.forEach((C,k)=>{let F=C.flatMap((L,ae)=>L&&h.days.includes(ae)?[{date:L,day:ae,tier:Qn(h,L,ae,T,P)}]:[]);for(let L of F)E(L.tier,g[L.date],k,[L]);let ee=F[0]?.tier,$=ee&&F.every(({tier:L})=>L&&L.rate===ee.rate&&L.audience===ee.audience)?ee:null;E($,g["week:"+k],k,F)}),E(P?h:null,g.unplaced,null,[]);let a=[...te.values()];return{lines:a,amount:a.reduce((C,k)=>C+(k.tier?.rate??0)*k.count,0),unpriced:a.reduce((C,k)=>C+(k.tier?.rate==null?k.count:0),0),impressions:a.reduce((C,k)=>C+Math.round((k.tier?.audience??h.audience??0)*k.count),0)}}function so(h,g,v){let T=new AbortController,{signal:P}=T,te={template:`<div class="heat-map">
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
.scheduleIncluded{display:flex;align-items:center;gap:6px;font-size:12px}
.scheduleIncluded input{margin:0;accent-color:var(--action)}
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
.weekMatrix{grid-template-columns:79px repeat(7,1fr) 38px 40px}
.weekMatrix.withK{grid-template-columns:79px repeat(7,1fr) 38px 40px 42px}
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
`},E=String(g.market).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");h.innerHTML="<style>"+te.style+'</style><div id="heat-map-surface">'+te.template.replace(/\bAustin\b/g,()=>E)+"</div>";let a=e=>h.querySelector(e),C=e=>Array.from(h.querySelectorAll(e));a("#heat-map-surface").classList.toggle("saved-order-first",!!v.savedOnly);let k=g.cards,F=k,ee=new Map(k.map(e=>[e.id,{rate:e.rate,cpm:e.cpm}])),$=g.market,L=Object.values(g.krista.picks).some(e=>e.pending),ae=e=>xe(e,"unplaced"),ge=e=>new Set(e.map(t=>z(t).row)).size,be=e=>new Set(e.map(t=>z(t)?"line:"+z(t).row:t.id)).size;L&&a("#heat-map-surface").classList.add("tiered");let O=e=>z(e)?.timing||e.band||(e.tieredQuote&&e.quoteStart&&e.quoteEnd?ke(e.quoteStart)+"\u2013"+ke(e.quoteEnd):""),Z=e=>O(e)?'<small class="frequency">'+f(O(e))+"</small>":"",Ke=(e,t)=>Math.round(t*e.audience),B=e=>k.indexOf(e),M=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],f=e=>String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),q=e=>e==null?"N/A":Math.round(e).toLocaleString("en-US"),R=(e,t=!1)=>e==null?"Unknown":(e/100).toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:t||e%100?2:0,maximumFractionDigits:2}),ye=(e,t)=>t?(e===t?"100":(100*e/t).toFixed(1).replace(/\.0$/,""))+"%":"0%",le=e=>Math.floor(e/60)+"h"+(e%60?" "+e%60+"m":""),H=e=>(Math.floor(e/60)%12||12)+(e%60?":"+String(e%60).padStart(2,"0"):"")+(e%1440>=720?" PM":" AM"),pe=(e,t)=>H(e).replace(Math.floor(e/720)===Math.floor(t/720)?/ [AP]M$/:/^$/,"")+"\u2013"+H(t),ue=e=>e.days.length?(e.days.length===5?"Mon\u2013Fri":e.days.length===7?"Daily":e.days.map(t=>M[t]).join(", "))+" "+pe(e.start,e.end):"Time window unavailable",_n=e=>e.toLowerCase().replace(/\b[a-z]/g,t=>t.toUpperCase()).replace(/\b(nbc|abc|gma|kvue|kxan)\b/gi,t=>t.toUpperCase());function na(e){return e.medium==="Radio"?e.genre||"Radio":_n(e.program.replace(/^(KXAN|KVUE|KFOR|KOCO) +/,"").replace(/\b(?:SUN(?:DAY)?|SAT(?:URDAY)?|M-F)\b/g,"").replace(/\b(?:AT )?\d{1,4}(?:A|P)M?\b/g,"").replace(/\s*-\s*$/,"").replace(/\s+/g," ").trim()).replace("Today Shw","Today Show").replace(/ At [0-9]+$/,"")||e.program}function Gn(e){return z(e)?.station||e.station}function gn(e){if(e.medium==="Radio"){let n=e.program.trim();return n&&n!==e.slot.trim()?n:e.genre||"Radio"}let t=e.program.trim();return t&&t===t.toUpperCase()?_n(t).replace(/\b(KFOR|KWTV|KOCO|KOKH|NWTV|KTBC|KBVO|KNVA|KEYE|KXAN|KVUE|CBS|NBC|ABC|PBS|FOX)\b/gi,n=>n.toUpperCase()):t||e.station}let oe=e=>Gn(e)+" \xB7 "+gn(e),X=!0,z=e=>g.krista.picks[e.id],Re=e=>X&&!!z(e),ia='<span class="orderLabel">Order</span>',Xn=e=>e.medium==="Radio"?e.station+" \xB7 "+e.genre:oe(e),et=e=>e.medium==="Radio"&&!!z(e)&&e.days.length===5&&z(e).spots>0&&z(e).weekly.length>0&&z(e).weekly.every(t=>t===5),mn=e=>z(e).timing?z(e).spots+" spots \xB7 "+z(e).timing:et(e)?"1 each weekday \xB7 5 per week \xB7 35 total":z(e).spots+" spots \xB7 "+z(e).weekly.join(" / ")+" by week",Yn=e=>$+" order \xB7 "+Xn(e)+" \xB7 "+ue(e)+" \xB7 "+mn(e),aa={filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>'},Zn=(e,t=16)=>'<svg aria-hidden="true" width="'+t+'" height="'+t+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+aa[e]+"</svg>";for(let e of C("i[data-icon]"))e.outerHTML=Zn(e.dataset.icon);let oa='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.6 15.3 8l7.2 1.1-5.2 5.1 1.3 7.2-6.6-3.3-6.6 3.3 1.3-7.2L1.5 9.1 8.7 8z"/></svg>',Jn=e=>new Date(Date.parse(g.campaign.start)+864e5*e).toISOString().slice(0,10),ei=(Date.parse(g.campaign.end)-Date.parse(g.campaign.start))/864e5+1,ke=e=>Number(e.slice(5,7))+"/"+Number(e.slice(8)),I=Array.from({length:Math.ceil(ei/7)},(e,t)=>M.map((n,i)=>t*7+i<ei?Jn(t*7+i):null)),bt=e=>"W"+(e+1)+" \xB7 "+ke(I[e][0])+"\u2013"+ke(I[e].filter(Boolean).at(-1)),Lt=I.map((e,t)=>Object.values(g.krista.picks).some(n=>!n.pending&&e[0]>=n.start&&e[0]<=n.end)?t:-1).filter(e=>e>=0),ti=ke(I[0][0])+"\u2013"+ke(I.at(-1).filter(Boolean).at(-1))+" \xB7 "+g.year,At=e=>V.dates[e.id]||{},xe=(e,t)=>At(e)[t]||0,tt=e=>"week:"+e,Ot=(e,t)=>xe(e,tt(t)),qt=(e,t)=>Ot(e,t)+A(I[t],n=>xe(e,n)),Vt=e=>A(Object.values(At(e)),t=>t),Bt=()=>k.filter(e=>ci(e)&&Vt(e)),ni=ea(k),nt=(e,t=At(e))=>ta(e,t,I,ni,!!z(e)),Nt=(e,t)=>t?e?R(e,!0)+" + TBD":"TBD":R(e,!0),Oe="map",he=null,D=()=>Oe==="campaign",Ue=(e,t)=>z(e)?.pending?0:z(e)?.weekly[(Date.parse(I[t][0])-Date.parse(z(e)?.start))/6048e5]||0;function sa(e,t){let n=e.length===5?t%5===4?[0,1,3,4,2]:t%5===2?[1,3,0,2,4]:[0,2,4,1,3]:e.map((o,d)=>d),i={};return n.forEach((o,d)=>{let s=Math.floor(t/e.length)+ +(d<t%e.length);s&&(i[e[o]]=s)}),i}function ii(){let e={};for(let t of k.filter(z)){if(e[t.id]={},z(t).pending){e[t.id].unplaced=z(t).spots;continue}I.forEach((n,i)=>{let o=Ue(t,i);if(o)if(et(t))for(let d of t.days)e[t.id][n[d]]=1;else t.days.length===1?e[t.id][n[t.days[0]]]=o:e[t.id][tt(i)]=o})}return e}let xt=!1;function ra(e){let t=Math.max(1,...e.flatMap(i=>I.map((o,d)=>qt(i,d)*Be(i)))),n=e.map(i=>nt(i).lines);return'<div class="programScroll"><div class="programMatrix'+(e.length?"":" emptySchedule")+'" role="group" aria-label="Weekly spot counts"><b>Week of</b>'+e.map(i=>'<button class="colName" data-line="'+B(i)+'" title="'+f(oe(i)+" \xB7 "+ue(i)+" \xB7 "+R(i.rate))+'"><strong>'+f(Gn(i))+'</strong><small class="scheduleTitle">'+f(gn(i))+"</small><small>"+f(ue(i))+"</small>"+(L?"<small>"+R(i.rate)+"</small>":"")+"</button>").join("")+"<b>Spots</b>"+(X?'<b title="Original weekly spot totals">Order</b>':"")+(e.some(ae)||X&&ce.some(i=>z(i)?.pending)?'<b class="openWeeks">Week TBD</b>'+e.map(i=>'<button class="slot openWeeks" data-line="'+B(i)+'" title="Assign weeks for '+f(oe(i))+'">'+(ae(i)||"\xB7")+"</button>").join("")+'<b class="openWeeks">'+A(e,ae)+"</b>"+(X?'<b class="compareK">'+A(ce,i=>z(i)?.pending?z(i).spots:0)+"</b>":""):"")+I.map((i,o)=>{let d=e.map(s=>qt(s,o));return'<button class="weekKey '+(Lt.includes(o)?"base":"")+'" data-week="'+o+'"><strong>W'+(o+1)+"</strong> "+ke(i[0])+"</button>"+e.map((s,c)=>{let u=d[c],r=Ue(s,o),l=A(n[c],m=>(m.tier?.rate??0)*m.weekly[o]),p=A(n[c],m=>m.tier?.rate==null?m.weekly[o]:0);return'<button data-line="'+B(s)+'" data-period="'+o+'" class="slot '+(u?"booked":"")+(X&&r?" outlined":"")+'" title="'+f(oe(s)+" \xB7 "+bt(o)+" \xB7 "+u+" spots this week \xB7 "+Nt(l,p)+(X?" \xB7 Original "+r:""))+'" style="'+Xt(u*Be(s)*2/t)+'">'+(u?u+'<span class="wkUnit">/wk</span>':"")+"</button>"}).join("")+'<button class="weekTotal" data-week="'+o+'">'+A(d,s=>s)+"</button>"+(X?'<b class="compareK">'+(A(ce,s=>Ue(s,o))||"\xB7")+"</b>":"")}).join("")+"</div></div>"}function Pt(e,t=null){if(lt(),He=!1,e!=="shows"&&(gt="heat"),e==="shows"&&Oe==="map"&&Ce){let n=me.find(i=>i.key===Ce);n&&(Dn=_,re=null,pt=n.start,Ct=n.day)}Oe=e,he=t,Ce=null,a("#list").scrollTop=0,a("#grid").scrollTop=0,fe()}a("#flightName").textContent="Campaign \xB7 "+I.length+" weeks",a("#views").onclick=e=>{let t=e.target.closest("[data-view]")?.dataset.view;t&&(t==="order"?(Oe==="shows"&&(Oe="map"),gt="order",fe()):Pt(t),t!=="shows"&&getComputedStyle(a("#paneDivider")).display==="none"?ai(a("#previewPane")):window.scrollTo({top:0,behavior:"instant"}))};function ai(e){let t=a(".heat-map-header"),n=parseFloat(getComputedStyle(t).top)+t.getBoundingClientRect().height+8;window.scrollBy({top:e.getBoundingClientRect().top-n,behavior:"instant"})}a("#returnWeeks").onclick=()=>Pt("campaign"),a("#weekSelect").innerHTML=I.map((e,t)=>'<option value="'+t+'">'+bt(t)+"</option>").join(""),a("#weekSelect").onchange=e=>Pt("campaign",+e.target.value),a("#screen").onchange=()=>{Ft(),fe()};function oi(){let e=Bt().sort((m,x)=>(z(m)?.row??99)-(z(x)?.row??99)),t=ce.filter(Re),n=I.map((m,x)=>m.map((w,y)=>{let j=e.filter(ie=>xe(ie,w)),Y=A(j,ie=>xe(ie,w)),W=A(j,ie=>xe(ie,w)*Be(ie));return{date:w,n:Y,score:W,rows:j,i:x,j:y}})),i=Math.max(2,...n.flat().map(m=>m.score)),o=I.map((m,x)=>A(e,w=>qt(w,x))),d=e.map(m=>nt(m)),s=Nt(A(d,m=>m.amount),A(d,m=>m.unpriced)),c=A(d,m=>m.impressions),u=A(e,ae),r=e.filter(m=>m.status!=="Eligible"),l=[[L?"Dated weeks":"Active weeks",o.filter(Boolean).length+" <small>of "+I.length+"</small>"],["Spots",q(A(o,m=>m)+u)],["Est. impressions",q(c)+(e.some(m=>!m.audience)?"<small> known only</small>":"")],["Broadcast cost",s]];a("#metrics").innerHTML=l.map(([m,x])=>'<div class="metric"><span>'+m+"</span><b>"+x+"</b></div>").join(""),a("#campaign").innerHTML='<div class="bar calendarHead"><div class="switch"><button data-mode="program" aria-pressed="'+!xt+'">By program</button><button data-mode="day" aria-pressed="'+xt+'">By day</button></div><button id="manage" class="link">Scheduled lines ('+e.length+")</button></div>"+(xt?'<div class="weekMatrix '+(X?"withK":"")+'"><b>Week of</b>'+M.map(m=>"<b>"+m+"</b>").join("")+'<b title="Weekly spots without assigned weekdays">Open</b><b>Spots</b>'+(X?'<b title="Order spots per week">Order</b>':"")+n.map((m,x)=>{let w=A(t,y=>Ue(y,x));return'<button class="weekKey '+(Lt.includes(x)?"base":"")+'" data-week="'+x+'" title="Open '+bt(x)+'"><strong>W'+(x+1)+"</strong> "+ke(m[0].date)+"</button>"+m.map(y=>{if(!y.date)return'<span aria-hidden="true"></span>';let j=M[y.j]+" "+ke(y.date)+" \xB7 "+y.n+" spots"+y.rows.map(Y=>" \xB7 "+oe(Y)+" \xD7 "+xe(Y,y.date)).join("");return'<button class="slot '+(y.n?"booked":"")+'" data-viewday="'+y.j+'" data-week="'+x+'" style="'+Xt(y.score*2/i)+'" title="'+f(j)+'" aria-label="'+f(j)+'"><small>'+Number(y.date.slice(8))+"</small><b>"+(y.n||"")+"</b></button>"}).join("")+'<button class="openSpots" data-openweek="'+x+'">'+(A(e,y=>Ot(y,x))||"\xB7")+'</button><button class="weekTotal" data-week="'+x+'">'+o[x]+"</button>"+(X?'<b class="compareK">'+(w||"\xB7")+"</b>":"")}).join("")+"</div>":ra(e));let p=a(".programMatrix");if(p){let m=e.length?[L?"65px":"83px","repeat("+e.length+", minmax(124px,1fr))",L?"34px":"46px"]:["minmax(88px,1fr)","minmax(50px,1fr)"];X&&m.push(e.length?"42px":"minmax(50px,1fr)"),p.style.gridTemplateColumns=m.join(" ")}a("#manage").onclick=()=>fn(e),a("#readout").innerHTML=u?"<strong>"+u+" spots need weeks</strong> \xB7 Included in totals. "+(xt?"Choose Scheduled lines to assign weeks.":"Click a Week TBD count to assign dates."):e.length?(xt?"<strong>Daily spots</strong> \xB7 Open counts spots without a specified weekday. Select a date to edit it.":"<strong>Spots per week</strong> \xB7 Click a count to edit or a week to see the hourly map. Empty weeks have no broadcast.")+(r.length?" "+r.length+" need review.":""):"<strong>No "+(_==="Both"?"broadcast":f(_))+" spots scheduled.</strong> Choose Schedule spots on an offer.",a("#source").innerHTML=L?"<span>Pink marks dated order weeks. Open counts have a week but no weekday.</span><span>Local draft \xB7 "+_+"</span>":"<span>Pink marks the original broadcast weeks."+(X?" Order shows the original weekly totals.":"")+"</span><span>Local draft \xB7 "+_+"</span>"}a("#campaign").onclick=e=>{if(e.target.dataset.openweek!=null){fn(Bt().filter(d=>Ot(d,+e.target.dataset.openweek)));return}let t=e.target.closest("[data-mode]");if(t){xt=t.dataset.mode==="day",oi();return}let n=e.target.closest("[data-line]");if(n){it(k[+n.dataset.line],{period:n.dataset.period==null?null:+n.dataset.period});return}let i=e.target.closest("[data-week]");if(!i)return;let o=Number(i.dataset.week);i.dataset.viewday==null?Pt("campaign",o):la(o,+i.dataset.viewday)};function fn(e){Fe("Scheduled lines \xB7 "+_,e.length?"<p>Choose a program to edit its dates. Research filters do not remove scheduled spots.</p><table><tr><th>Program</th><th>Weekly spots</th><th>Spots</th><th>Cost</th></tr>"+e.map(t=>{let{amount:n,unpriced:i}=nt(t);return'<tr><td><button class="link" data-edit="'+B(t)+'">'+f(oe(t))+"</button><small>"+ue(t)+" \xB7 "+f(t.status)+"</small></td><td>"+(ae(t)?ae(t)+" need weeks \xB7 ":"")+I.map((o,d)=>qt(t,d)).join(" / ")+"</td><td>"+Vt(t)+"</td><td>"+Nt(n,i)+"</td></tr>"}).join("")+"</table>":"<p>Choose Schedule spots on an offer or click a calendar date.</p>",[["Close",Le]]);for(let t of C("[data-edit]"))t.onclick=()=>it(k[+t.dataset.edit])}function la(e,t){let n=I[e][t],i=ce.filter(o=>o.days.includes(t)&&o.status!=="Excluded"&&(xe(o,n)||jt.includes(o))).sort((o,d)=>xe(d,n)-xe(o,n)||o.start-d.start||d.audience-o.audience);Fe(M[t]+" "+ke(n)+" \xB7 Week "+(e+1),"<p>Scheduled lines first, then checked offers that air on this weekday. Choose one to review the date and quantity.</p>"+(i.length?"<table><tr><th>Program</th><th>Time</th><th>Rate</th><th>Spots</th><th></th></tr>"+i.map(o=>"<tr><td>"+f(oe(o))+"<small>"+f(o.status)+"</small></td><td>"+ue(o)+"</td><td>"+R(o.rate)+"</td><td>"+xe(o,n)+'</td><td><button class="link" data-daily="'+B(o)+'">'+(xe(o,n)?"Edit":"+ Add")+"</button></td></tr>").join("")+"</table>":"<p>No checked, schedulable programs. Check your filters or select a different day.</p>"),[["Back",Le],["See week",()=>{Le(),Pt("campaign",e)},!0]]);for(let o of C("[data-daily]"))o.onclick=()=>it(k[+o.dataset.daily],{preferred:n})}function it(e,{preferred:t,period:n=null,session:i=new Map,includeInOrder:o=se(e)}={}){if(e.fixed){Fe("Saved placement","<p>Use Edit order above the heat map to change this placement.</p>",[["Close",Le]]);return}if(e.fixed||e.status==="Excluded")return Se(e);let d=i.get(e.id)??{offer:e,assignments:{...At(e)},included:o},s=d.assignments;if(i.set(e.id,d),t&&!s[t]){s[t]=1;let b=tt(I.findIndex(S=>S.includes(t)));s[b]?s[b]--:s.unplaced&&s.unplaced--}let c=b=>b.filter((S,N)=>S&&e.days.includes(N)),u=I.map((b,S)=>'<option value="'+S+'">'+bt(S)+"</option>").join(""),r=z(e),l=r?[e]:k.filter(b=>b===e||b.station===e.station&&b.medium===e.medium&&(e.medium==="Radio"||b.program===e.program)&&!z(b)&&!b.fixed&&b.status!=="Excluded"&&b.days.length),p=l.map(b=>'<option value="'+B(b)+'" '+(b===e?"selected":"")+">"+f(ue(b)+" \xB7 "+R(b.rate,!0)+" \xB7 "+(b.flight||"Dates unconfirmed"))+"</option>").join(""),m=I.map((b,S)=>'<strong class="'+(S===n?"target ":"")+((L?Ue(e,S)>0:Lt.includes(S))?"base":"")+'">'+bt(S)+"</strong>"+b.map((N,K)=>{if(!N||!e.days.includes(K))return'<span class="na">\xB7</span>';let U=M[K]+" "+ke(N)+" spots",We=Qn(e,N,K,ni,!!r),de=We?R(We.rate,!0):"Rate TBD";return'<label class="scheduledDate"><input type="number" min="0" step="1" placeholder="0" data-date="'+N+'" title="'+U+" \xB7 "+de+' per spot" aria-label="'+U+'" class="'+(N===t?"target":"")+'">'+(We?.rate===e.rate?"":'<small class="dateRate">'+de+"</small>")+"</label>"}).join("")+(e.days.length>1?'<input type="number" min="0" step="1" placeholder="0" data-date="'+tt(S)+'" aria-label="Open spots for week '+(S+1)+'">':'<span class="na">\xB7</span>')+'<b id="sum'+S+'"></b>'+(r?'<small class="compareK">'+(Ue(e,S)||"\xB7")+"</small>":"")).join("");Fe("Schedule \xB7 "+oe(e),"<p>"+f(ue(e))+(et(e)?" \xB7 <b>1 each weekday \xB7 5 per week</b>":"")+" \xB7 "+R(e.rate,!0)+" per spot \xB7 Submitted flight "+f(e.flight||"Dates unconfirmed")+"</p>"+(l.length>1?'<label class="scheduleQuote">Station quote <select id="scheduleQuote">'+p+"</select></label>":"")+'<label class="scheduleIncluded"><input id="scheduleIncluded" type="checkbox" '+(d.included?"checked":"")+"> Include this quote in the order preview</label>"+(e.status==="Eligible"?"":'<p class="note">Research draft only \xB7 '+f(e.status)+" \xB7 "+f(e.why.join(". "))+"</p>")+(r?.pending?'<div class="pendingEdit"><label>Week TBD <input type="number" min="0" step="1" data-date="unplaced" placeholder="0"></label><span>Order \xB7 '+r.timing+"<br>Adding spots to weeks draws from this count first.</span></div>":"")+'<div class="applyLine"><label>Spots / week<input type="number" min="0" step="1" id="pace" value="'+(r?.pending?r.weekly[0]:e.medium==="TV"?1:5)+'"></label><label>From<select id="fromW">'+u+'</select></label><label>Through<select id="toW">'+u+'</select></label><label>Repeat<select id="skip"><option value="1">Weekly</option><option value="2">Every other week</option></select></label><button class="secondary" id="fill">Fill weeks</button></div><div class="bar"><small>Open spots have no weekday set. Enter a day to assign them.</small><div class="inline">'+(r?'<button class="link" id="matchK">Use order counts</button>':"")+'<button class="link" id="zero">Clear dates</button></div></div><div class="editMatrix '+(r?"withK":"")+'"><b>Week</b>'+M.map(b=>"<b>"+b+"</b>").join("")+'<b title="Spots without a specified weekday">Open</b><b>Total</b>'+(r?'<b title="Order spots per week">Order</b>':"")+m+'</div><div id="estimate"></div><p id="timing"></p><small>Checked offers update the order preview when you save the schedule.</small>',[["Cancel",Le],["Save schedule",ie,!0]]);let x=C("[data-date]"),w=a("#actions .primary");if(a("#toW").value=String(Lt.at(-1)??I.length-1),r?.pending)for(let b of[a("#fromW"),a("#toW")])b.insertBefore(new Option("Choose week",""),b.firstChild),b.value="";else r&&L&&(a("#fromW").value=String(I.findIndex((b,S)=>Ue(e,S))),a("#toW").value=String(I.findLastIndex((b,S)=>Ue(e,S))));if(t||he!=null||n!=null){let b=t?I.findIndex(S=>S.includes(t)):n??he;a("#fromW").value=a("#toW").value=String(b)}function y(){let b=x.every(G=>G.validity.valid&&(G.value===""||Number.isSafeInteger(G.valueAsNumber))),S=I.map((G,ft)=>{let pn=A(G,Ia=>s[Ia]||0)+(s[tt(ft)]||0),Qi=a("#sum"+ft);return Qi.textContent=pn,Qi.classList.toggle("attention",!!pn&&e.medium==="Radio"&&pn<5),pn}),N=A(S,G=>G)+(s.unplaced||0),K=nt(e,s),U=Bt().filter(G=>!i.has(G.id)).map(G=>nt(G));for(let G of i.values())U.push(nt(G.offer,G.assignments));let We=Nt(K.amount,K.unpriced),de=Nt(A(U,G=>G.amount),A(U,G=>G.unpriced));w.disabled=!b||!Number.isSafeInteger(N)||!Number.isSafeInteger(K.amount);let cn=S.filter(Boolean).length;a("#estimate").innerHTML="<b>"+q(N)+" "+(N===1?"spot":"spots")+" \xB7 "+cn+" "+(cn===1?"week":"weeks")+(s.unplaced?" assigned \xB7 "+s.unplaced+" TBD":"")+"</b><span>"+q(K.impressions)+" est. impressions</span><b>"+We+" line</b><span>"+de+" "+(_==="Both"?"broadcast":_)+" draft</span>";let _e=[];(!b||!Number.isSafeInteger(N)||!Number.isSafeInteger(K.amount))&&_e.push("Enter whole, nonnegative spot counts within range."),e.medium==="Radio"&&S.some(G=>G>0&&G<5)&&_e.push("Radio needs at least five spots per active week."),!L&&S.some((G,ft)=>G>0&&!Lt.includes(ft))&&_e.push("Extends beyond the original broadcast weeks."),s.unplaced&&_e.push(s.unplaced+" spots still need a week."),r?.pending&&N!==r.spots&&_e.push("Draft quantity changed from "+r.spots+" to "+N+" spots."),e.band&&S.some((G,ft)=>G&&(e.band==="Feb 1\u2013Mar 28"&&I[ft][0]>"2027-03-28"||e.band==="Mar 29\u2013May 30"&&I[ft][0]<"2027-03-29"))&&_e.push("Confirm the applicable rate for the selected weeks."),K.unpriced&&_e.push(q(K.unpriced)+(K.unpriced===1?" spot needs":" spots need")+" a confirmed rate."),e.audience||_e.push("No usable audience estimate."),a("#timing").textContent=_e.join(" ")||"Confirm inventory and rate validity before buying."}let j=a("#scheduleQuote");a("#scheduleIncluded").onchange=b=>{d.included=b.currentTarget.checked},j&&(j.onchange=()=>{if(w.disabled){j.value=String(B(e));return}let b=k[Number(j.value)];Le(),it(b,{session:i})});function Y(){for(let b of x)b.value=s[b.dataset.date]||"";y()}function W(b,S){let N=c(I[b]);N.forEach(K=>s[K]=0),s[tt(b)]=0,Object.assign(s,sa(N,S))}a("#fill").onclick=()=>{let b=+a("#fromW").value,S=+a("#toW").value,N=a("#pace");if(!a("#fromW").value||!a("#toW").value||b>S||!N.value||!N.validity.valid||!Number.isSafeInteger(N.valueAsNumber)){a("#timing").textContent="Check your week range and spots per week.";return}let K=A(Object.values(s),U=>U);for(let U=b;U<=S;U++)W(U,(U-b)%Number(a("#skip").value)===0?N.valueAsNumber:0);s.unplaced&&(s.unplaced=Math.max(0,s.unplaced-Math.max(0,A(Object.values(s),U=>U)-K))),Y()},a("#zero").onclick=()=>{let b=A(Object.values(s),S=>S);I.forEach((S,N)=>W(N,0)),delete s.unplaced,r?.pending&&(s.unplaced=b),Y()},r&&(a("#matchK").onclick=()=>{I.forEach((b,S)=>W(S,0)),delete s.unplaced,Object.assign(s,ii()[e.id]),Y()});for(let b of x)b.oninput=()=>{let S=b.dataset.date,N=b.valueAsNumber||0,K=N-(s[S]||0),U=tt(I.findIndex(de=>de.includes(S))),We=Math.max(0,Math.min(s[U]||0,K));s[U]&&K>0&&(s[U]=Math.max(0,s[U]-K),x.find(de=>de.dataset.date===U).value=s[U]||""),S!=="unplaced"&&K>We&&s.unplaced&&(s.unplaced=Math.max(0,s.unplaced-K+We),x.find(de=>de.dataset.date==="unplaced").value=s.unplaced||""),s[S]=N,y()};function ie(){Le(),we(()=>{for(let{offer:b,assignments:S,included:N}of i.values()){let K=Object.fromEntries(Object.entries(S).filter(([,U])=>U>0));Object.keys(K).length?V.dates[b.id]=K:delete V.dates[b.id],se(b)!==N&&Ee([b],N)}},"Schedule updated")}Y(),t&&x.find(b=>b.dataset.date===t)?.focus()}let si=ii(),ri=["TV","Radio","Both"],da=()=>({on:k.filter(z).map(B),digitalOn:g.digital.map(e=>e.id),dates:structuredClone(si),ratings:{},negotiations:{},filters:{TV:{},Radio:{},Both:{}}});function ca(e){if(!Array.isArray(e))return e??{};let[t,n]=e;return{...t?{audience:{min:t}}:{},...n?{cpm:{max:n}}:{}}}let Kt=e=>Number.isSafeInteger(e)&&e>0?e:null;function pa(e){return Object.fromEntries(Object.entries(e??{}).map(([t,n])=>[t,{proposed:n?.pending===!1?null:Kt(n?.proposed),approved:Kt(n?.approved)}]))}let V=da(),_="Both",Q="Audience",$e="audience",Ut=-1,Ce=null,me=[],Te=[],ce=[],jt=[],Ga={},$t=!1,bn="ff-workbook-"+g.marketId+"-order-windows-v3-"+g.source+"-"+g.krista.revision;try{let e=v.savedOnly?null:JSON.parse(localStorage.getItem(bn));e?.state?.dates&&Array.isArray(e.state.on)&&e.state.on.every(t=>F.includes(k[t]))&&Object.values(e.state.ratings).every(t=>[1,2,3].includes(t))&&(V={...e.state,digitalOn:Array.isArray(e.state.digitalOn)?g.digital.filter(t=>e.state.digitalOn.includes(t.id)).map(t=>t.id):V.digitalOn,negotiations:pa(e.state.negotiations),filters:Object.fromEntries(ri.map(t=>[t,ca(e.state.filters?.[t])]))},_=ri.includes(e.med)?e.med:"TV"),$t=!0}catch{}let Rt=e=>V.negotiations[e.id],wt=e=>!e.fixed&&e.status!=="Excluded",li=e=>e.quote??ee.get(e.id).rate,Qt=e=>wt(e)?Rt(e)?Rt(e).proposed:Kt(e.negotiationTarget):null,at=e=>Qt(e)!=null?"Negotiate":e.status;function di(){for(let e of k){let t=ee.get(e.id),n=wt(e)?Rt(e)?.approved:null;e.rate=n??t.rate,e.cpm=n!=null&&e.audience>0?n*1e3/e.audience:t.cpm}for(let e of["TV","Radio"]){let t=k.filter(o=>o.medium===e),n=Math.min(...t.flatMap(o=>o.rate>0?[o.rate]:[])),i=Math.min(...t.flatMap(o=>o.cpm>0?[o.cpm]:[]));for(let o of t)o.components.price=o.rate>0?50*n/o.rate:0,o.components.efficiency=o.cpm>0?50*i/o.cpm:0}}function _t(){try{localStorage.setItem(bn,JSON.stringify({state:V,med:_})),$t=!0}catch{$t=!1}}function we(e,t){e(),Vi(),_t(),fe(),t&&(a("#live").textContent=t)}let ci=e=>_==="Both"||e.medium===_,Ge=e=>V.ratings[B(e)]||2,pi=e=>[0,.6,1,1.4][Ge(e)],Be=(e,t=Q)=>{let n=e.components.audience/50,i=e.components.efficiency/50;return t==="Rate"?e.components.price/50:t==="Audience"?n:t==="CPM"?i:t==="Quality"?pi(e):pi(e)*(n+i)/2},ot=e=>{let t=a("#screen").value;if(t&&(t==="Scheduled"?!Vt(e):at(e)!==t))return!1;let n=V.filters[_];return Gt(e.audience,n.audience)&&Gt(e.rate,n.rate,100)&&Gt(e.cpm==null?null:Math.round(e.cpm),n.cpm,100)&&Gt(Ge(e),n.stars)};function Gt(e,t,n=1){return!t?.min&&!t?.max?!0:e!=null&&(!t.min||e>=Math.round(Number(t.min)*n))&&(!t.max||e<=Math.round(Number(t.max)*n))}let se=e=>V.on.includes(B(e)),A=(e,t)=>e.reduce((n,i)=>n+t(i),0),ui=e=>Math.max(0,...e.map(t=>Be(t,"Blend"))),xn=[[0,[246,238,251]],[.42,[211,182,239]],[.67,[146,85,187]],[.87,[177,19,135]],[1,[229,26,102]],[1.27,[255,126,65]],[1.7,[255,205,64]],[4,[255,250,156]]];function Xt(e){let t=Math.min(4,Math.max(0,e)),n=Math.max(1,xn.findIndex(r=>r[0]>=t)),[i,o]=xn[n-1],[d,s]=xn[n],c=o.map((r,l)=>Math.round(r+(s[l]-r)*(t-i)/(d-i))),u=c.map(r=>r/255).reduce((r,l,p)=>r+[.2126,.7152,.0722][p]*(l<.04045?l/12.92:((l+.055)/1.055)**2.4),0);return"--heat:rgb("+c.join(",")+");--fg:"+(u>.182?"#100817":"white")}function Yt(e,t,n){let i=he*7+t-+(n>=0&&e.start>n);return i>=0?xe(e,Jn(i)):0}function hi(e){let t=e.filter(r=>!r.rotation),n=e.filter(r=>r.rotation),i=t.filter(r=>r.end>1440),o=i.length?0:Math.min(...t.map(r=>r.start)),d=i.length?1440:Math.max(...t.map(r=>r.end)),s=new Set(t.flatMap(r=>r.end>1440?[0,r.end-1440,r.start,1440]:[r.start,r.end]));for(let r=60*Math.ceil(o/60);r<d;r+=60)s.add(r);let c=[...s].sort((r,l)=>r-l),u=[];for(let r=0;r<c.length-1;r++){let l=c[r],p=c[r+1],m=t.filter(w=>w.start<=l&&w.end>=p||w.end>=1440+p);if(!m.length&&u.at(-1)?.empty){u.at(-1).end=p;continue}let x=M.map((w,y)=>{let j=m.filter(W=>W.days.includes(W.start>l?(y+6)%7:y)),Y=j.filter(W=>D()?Yt(W,y,l)>0:wn().includes(W));return{key:y+"-"+l,day:y,start:l,end:p,opts:j,on:Y,score:A(Y,W=>Be(W)*(D()?Yt(W,y,l):1)),duration:p-l,name:w+" "+pe(l,p)}});u.push({start:l,end:p,cells:x,empty:!m.length})}return n.length&&u.push({rotation:!0,start:-1,cells:M.map((r,l)=>{let p=n.filter(x=>x.days.includes(l)),m=p.filter(x=>D()?xe(x,I[he][l])>0:wn().includes(x));return{key:l+"-ros",day:l,start:-1,opts:p,on:m,score:A(m,x=>Be(x)),duration:0,name:r+" \xB7 Run of schedule, time unspecified"}})}),u}function ua(e){let t=e.filter(u=>u.opts.length),n=A(t,u=>u.duration),i=A(t,u=>u.on.length?u.duration:0),o=A(t,u=>u.on.length>1?u.duration:0),d=A(t,u=>u.duration*ui(u.on)),s=A(t,u=>u.duration*ui(u.opts)),c=A(t,u=>u.duration*+(A(u.on,r=>Be(r,"Blend"))>=1));return{minutes:n,covered:i,overlap:o,hot:c,retained:ye(d,s)}}let Ne=!1,wn=()=>Ne?jt:ce,vt=e=>Q==="Audience"?e.audience:Q==="Rate"?e.rate:Q==="CPM"?e.cpm:Q==="Quality"?Ge(e):Be(e),st=()=>Q==="Rate"||Q==="CPM";function vn(e){return e.slice().sort((n,i)=>+(vt(n)==null)-+(vt(i)==null)||(st()?1:-1)*(vt(n)-vt(i))||i.audience-n.audience)}function ha(e){let t=new Map;for(let n of e){let i=n.medium+"|"+n.station,o=t.get(i);(!o||n.audience>0&&(!o.audience||n.end-n.start<o.end-o.start||n.end-n.start===o.end-o.start&&n.audience>o.audience))&&t.set(i,n)}return Array.from(t.values())}let ga=e=>e>=1e3?+(e/1e3).toFixed(1)+"k":q(e);function Zt(e){return e.length?Q==="Audience"?e.some(t=>t.audience>0)?A(ha(e),t=>t.audience):null:st()?vn(e).map(vt).find(t=>t>0)??null:A(e,vt):null}function yn(e){let t=Zt(e);return t==null?0:st()?1/t:t}function Qe(e,t=!1){return e==null?"\u2013":Q==="Audience"?t?ga(e):q(e):st()?R(e):Number(e.toFixed(1))+(Q==="Quality"?" \u2605":" pts")}let Xe={Audience:"Audience",CPM:"Lowest CPM",Rate:"Lowest rate",Quality:"Quality",Blend:"Blend"},kn={Audience:L?"One estimate per station. Uses the narrowest measured window and the higher audience for tied windows. Audiences can overlap.":"Estimated audience per spot, counted once per station. People may overlap.",CPM:"Lowest known CPM per window. Warmer colors mean lower cost.",Rate:"Lowest available spot price per window, using negotiated rates when available.",Quality:"Total quality stars across programs in each window.",Blend:"Audience and CPM efficiency weighted by your stars. Overlapping programs add heat."},Sn=e=>e.opts.filter(t=>Re(t)&&(!D()||Ue(t,he)>0&&(t.days.length===1||et(t)))),Dt=!0,yt=new Map,De={total:0,covered:0};function ma(e,t,n){yt=new Map,De={total:0,covered:0};for(let i of e){i.checks=Ne?i.on:i.opts.filter(se),i.top=i.duration>0&&i.marketScore>0&&i.marketScore>=n*.8,i.top&&(De.total+=i.duration,i.checks.length&&(De.covered+=i.duration)),i.tint=t(i.marketScore);for(let o of i.opts){yt.has(o)||yt.set(o,new Map);let d=yt.get(o);d.has(i.day)||d.set(i.day,[]);let s=d.get(i.day),c=s.at(-1);c&&c.end===i.start&&c.tint===i.tint&&c.value===i.marketValue?(c.end=i.end,c.duration+=i.duration):s.push({start:i.start,end:i.end,duration:i.duration||1,tint:i.tint,value:i.marketValue})}}}function fa(e){if(D()||!yt.has(e))return"";let t=new Map;for(let[o,d]of yt.get(e)){let s=d.map(c=>[c.tint,c.duration,c.value].join("|")).join("/");t.has(s)||t.set(s,{parts:d,days:[]}),t.get(s).days.push(M[o])}let n=Array.from(t.values()),i=n.map(o=>o.days.join(", ")+" \xB7 "+o.parts.map(d=>(e.rotation?"ROS":pe(d.start,d.end))+" "+Qe(d.value)).join(" / ")).join(`
`);return'<span class="timeBands" title="'+f(Xe[Q]+" for all offers \xB7 "+i)+'" aria-hidden="true">'+n.map(o=>'<span class="heatTrack">'+o.parts.map(d=>'<span class="heatPart" style="'+d.tint+";flex:"+d.duration+'"></span>').join("")+"</span>").join("")+"</span>"}function gi(){let e=a("#heatSwitch");e.setAttribute("aria-pressed",String(Dt)),e.setAttribute("title",Dt?"Fade heat colors to see checked windows":"Restore full heat colors"),a("#week").classList.toggle("faded",!D()&&!Dt),a("#week").classList.toggle("availability",!D())}a("#heatSwitch").onclick=()=>{Dt=!Dt,gi()};function ba(e){return D()||!e.checks.length?"":'<span class="checkedCount" aria-hidden="true">'+be(e.checks)+"</span>"}function mi(){return le(De.covered)+" of "+le(De.total)+" with a checked show. Top times score at least 80% of the market peak on this layer. This measures program windows, not booked spots."}function xa(e){let t=wn(),i=e.filter(d=>d.duration&&d.on.length&&d.value!=null).reduce((d,s)=>!d||s.score>d.score?s:d,null),o=[[Ne?"Checked on map":"All offers",t.length,"TV and radio windows in this view"],[Q==="Audience"?"Peak audience":st()?Xe[Q]:"Peak "+Q.toLowerCase(),i?Qe(i.value):"\u2013",kn[Q]],["Top window",i?"<small>"+i.name+"</small>":"\u2013","First occurrence if several windows tie"],["Top time covered",De.total?ye(De.covered,De.total):"\u2013",mi()]];a("#metrics").innerHTML=o.map(([d,s,c])=>'<div class="metric" title="'+f(c)+'"><span>'+d+"</span><b>"+s+"</b></div>").join("")}function wa(){let e=hi(ce);if(me=e.filter(l=>!l.empty).flatMap(l=>l.cells),!D())for(let l of me)l.marketValue=Zt(l.opts),l.marketScore=yn(l.opts),l.value=Ne?Zt(l.on):l.marketValue,l.score=Ne?yn(l.on):l.marketScore;let t=Math.max(1e-9,...me.filter(l=>l.duration).map(l=>D()?l.score:l.marketScore)),n=l=>Xt(Math.min(2.5,2.5*Math.pow(l/t,.75)));D()||(ma(me,n,t),xa(me));let i=new Map,o=new Set;if(D())for(let l=0;l<7;l++){let p=null;for(let m of e){let x=m.cells[l];if(!x?.on.length||m.rotation||m.empty){p=null;continue}if(p&&p.on.length===x.on.length&&p.on.every((w,y)=>x.on[y]===w)){let w=i.get(p.key);w.height++,w.end=x.end;for(let y of x.opts)p.opts.includes(y)||p.opts.push(y);o.add(x.key)}else p=x,i.set(x.key,{height:1,end:x.end})}}a("#krista").setAttribute("aria-pressed",String(X)),a("#pickedList").hidden=!X;let d=ce.filter(Re).length;a("#pickedList").textContent="View "+d+(L?" rate rows":d===1?" pick":" picks");let s=X&&!D()&&me.every(l=>{let p=Sn(l);return p.length===l.checks.length&&p.every(m=>l.checks.includes(m))}),c=["21px"],u='<div class="time" title="Central time">CT</div>'+M.map((l,p)=>(p===5?"<div></div>":"")+'<div class="day '+(p>=5?"end ":"")+'" data-day="'+p+'">'+l+"</div>").join("");for(let l of e){if(l.empty){c.push("14px"),u+='<div></div><div class="break">'+pe(l.start,l.end)+"</div>";continue}c.push("minmax(19px,1fr)"),u+='<div class="time" data-time="'+l.start+'" title="'+(l.rotation?"Run of schedule":pe(l.start,l.end))+'">'+(l.rotation?"ROS":H(l.start))+"</div>";for(let p of l.cells){if(p.day===5&&(u+="<div></div>"),!p.opts.length){u+='<div class="void" aria-hidden="true"></div>';continue}if(o.has(p.key))continue;let m=i.get(p.key);m&&(p.name=M[p.day]+" "+pe(p.start,m.end));let x=Sn(p),w=D()?A(p.on,b=>Yt(b,p.day,p.start)):0,y=D()?w?w+(w===1?" spot":" spots"):"":Qe(p.value,!0),j=[p.name,D()?y||"No assigned spots":Xe[Q]+" "+Qe(p.value),p.on.length+" of "+p.opts.length+" offers",...D()?[]:[p.checks.length+" checked",p.top?"top time":""].filter(Boolean),...x.length?[ge(x)+" on order",...x.map(Yn)]:[]].join(", "),Y=m?"grid-row:span "+m.height+";":"",W=D()?"":(p.checks.length?" hasChecks":" noChecks")+(p.top?" topTime":""),ie=m&&p.on.length===1&&et(p.on[0])&&p.start===420&&m.end===600;u+='<button class="cell '+(p.on.length?"":"empty")+(x.length?" picked":"")+(ie?" radioBlock":"")+W+'" data-order-count="'+ge(x)+'" data-cell="'+p.key+'" aria-pressed="'+(Ce===p.key)+'" aria-label="'+f(j)+'" style="'+Y+(D()?n(p.score):p.tint)+'">'+(ie?"<span>KKMJ<br>"+y+"<br>7\u201310 AM</span>":D()?y:'<span class="mapValue">'+y+"</span>"+(s?"":ba(p)))+"</button>"}}a("#grid").style.gridTemplateRows=c.join(" "),a("#grid").innerHTML=u;let r=me.find(l=>l.key===Ce);if(D()){let l=A(Bt(),p=>Ot(p,he));a("#readout").innerHTML="<b>"+bt(he)+"</b> \xB7 "+(me.some(p=>p.on.length)?"One block spans the full program window.":"No spots assigned to a day this week.")+(l?' <button class="link" id="seeOpen">'+l+" spots have no assigned weekday</button>":""),l&&(a("#seeOpen").onclick=()=>fn(Bt().filter(p=>Ot(p,he)))),a("#source").innerHTML="<span>Only spots assigned to a day are shown here.</span><span>Central time</span>"}else{a("#readout").innerHTML=r?"<strong>"+r.name+" \xB7 "+Qe(r.value)+"</strong> \xB7 "+r.on.length+" offers \xB7 "+r.checks.length+" checked. Compare programs on the left.":"<strong>"+Xe[Q]+"</strong> \xB7 "+kn[Q]+(Ne?" Values show checked offers. Colors show all offers.":" Select a time to compare shows.");let l=X?s?"Black = order and picks":"Black = order \xB7 White = your picks":"White = your picks";a("#source").innerHTML="<span>"+l+'</span><span title="'+f(mi())+'">Top time \u2265 80% of peak \xB7 '+le(De.covered)+" of "+le(De.total)+'</span><span class="openKey">Top time gap</span>'}}let fi;function Et(e,t=!1){clearTimeout(fi);let n=e==null?null:k[e],i=a("#grid"),o=new Set,d=new Set,s=new Set,c=[];if(n&&!i.hidden)for(let u of me)u.opts.includes(n)&&(o.add(u.key),d.add(u.day),s.add(u.start));for(let u of C("#grid .cell")){let r=o.has(u.dataset.cell);u.classList.toggle("marked",r),r&&c.push(u)}for(let u of C("#grid [data-time]"))u.classList.toggle("rowMatch",s.has(+u.dataset.time));for(let u of C("#grid [data-day]"))u.classList.toggle("rowMatch",d.has(+u.dataset.day));i.classList.toggle("tracking",c.length>0);for(let u of C("#campaign [data-line]"))u.classList.toggle("rowMatch",n!=null&&+u.dataset.line===e);!t||!c.length||(fi=setTimeout(()=>{if(!c[0].isConnected||!c[0].classList.contains("marked"))return;let u=i.getBoundingClientRect(),r=u.top+25,l=u.bottom-4,p=c[0].getBoundingClientRect().top,m=c.at(-1).getBoundingClientRect().bottom;p<r||m-p>l-r?i.scrollTop+=p-r:m>l&&(i.scrollTop+=m-l)},140))}function bi(e){let t=e.target.closest(".row[data-id]");t&&t.contains(e.relatedTarget)||Et(t?+t.dataset.id:null,!0)}function va(e){let t=e.opts.filter(ot);return t.length<2?"":'<div class="whatif"><h3>What if you keep just one?</h3><p>Compare the effect on the whole week. Higher blend points favor audience, low CPM and your star rating.</p><table><thead><tr><th>Option</th><th>Blend pts</th><th>Time covered</th><th>Value kept</th><th></th></tr></thead><tbody>'+t.slice().sort((o,d)=>Be(d,"Blend")-Be(o,"Blend")).map(o=>{let d=new Set(jt.filter(u=>!t.includes(u)).concat(o)),s=ua(me.map(u=>({...u,on:u.opts.filter(r=>d.has(r))}))),c=t.filter(se).length===1&&se(o);return"<tr><td><b>"+f(o.station)+"</b><small>"+ue(o)+"</small></td><td>"+Math.round(Be(o,"Blend")*100)+"</td><td>"+ye(s.covered,s.minutes)+"</td><td>"+s.retained+'</td><td><button class="secondary" data-keep="'+B(o)+'" '+(c?"disabled":"")+' aria-label="Keep only '+f(oe(o))+' for this window">'+(c?"Kept":"Keep only")+"</button></td></tr>"}).join("")+"</tbody></table><p>Keep only removes the other options above across their full airtimes.</p></div>"}function xi(){let e=me.find(r=>r.key===Ce),t=e?e.opts:ce,n=V.filters[_].program,i=n?.query?.toLowerCase()||"",o=ya(n),d=r=>(!i||[r.station,r.program,r.slot,r.genre,na(r),ue(r)].join(" ").toLowerCase().includes(i))&&(!o||!r.rotation&&r.days.length&&[-1440,0,1440].some(l=>r.start<o[1]+l&&r.end>o[0]+l)),s=r=>$e==="program"?oe(r):$e==="stars"?Ge(r):r[$e];Te=t.filter(r=>d(r)&&(ot(r)||D()&&e&&e.on.includes(r))).sort((r,l)=>($e==="cpm"?+(r.cpm==null)-+(l.cpm==null):0)||Ut*($e==="program"?s(r).localeCompare(s(l)):s(r)-s(l))||r.cpm-l.cpm||r.id.localeCompare(l.id)),a("#focusBar").hidden=!e,e&&(a("#focusName").innerHTML="<b>"+e.name+"</b> \xB7 "+e.opts.length+" offers \xB7 "+e.opts.filter(se).length+" checked");let c=Te.filter(se).length;a("#visible").innerHTML="<strong>"+c+" of "+Te.length+"</strong> selected"+(Te.length<t.length?" \xB7 "+(t.length-Te.length)+" filtered":""),a("#all").disabled=c===Te.length,a("#none").disabled=c===0,a("#top").hidden=!!e||!!n||_==="Radio";for(let r of C("#sort [data-sort]")){let l=$e===r.dataset.sort;r.classList.toggle("active",l),r.classList.toggle("ascending",Ut>0),r.setAttribute("aria-pressed",String(l)),r.title="Sort by "+r.textContent}for(let r of C("#sort [data-filter]")){let l=r.dataset.filter,p=!!V.filters[_][l];r.classList.toggle("filtered",p),r.setAttribute("aria-label","Filter "+Cn[l].label+(p?" (active)":""))}a("#pickerName").textContent=_==="TV"?"TV programs":_==="Radio"?"Radio windows":"Broadcast options",a("#pending").textContent=nn==null?"All data":"All data \xB7 "+q(nn),!e&&!n&&!a("#screen").value&&$e==="audience"&&!Mn&&Te.sort((r,l)=>(z(r)?.row??99)-(z(l)?.row??99));let u=Te.map(r=>{let l=B(r),p=f(oe(r)),m=ue(r),x=se(r),w=at(r),y=w==="Negotiate",j=Rt(r),Y=Qt(r),W=wt(r)?'<button type="button" class="editRate" data-edit-rate="'+l+'" aria-label="Edit rate for '+p+" "+f(m)+'">'+R(r.rate)+"</button>":R(r.rate),ie=Y!=null?"Target "+R(Y,!0):j?.approved!=null||r.negotiated!=null?"Quoted "+R(li(r),!0):"",b=Vt(r),S=r.fixed||r.status==="Excluded"?"":'<button type="button" class="link plan" data-plan="'+l+'"'+(b?' aria-description="'+q(b)+" scheduled "+(b===1?"spot":"spots")+'"':"")+">Schedule spots</button>";return'<div class="lrow row '+(x?"":"off")+(y?" negotiating":"")+'" data-id="'+l+'"><input type="checkbox" aria-label="'+p+" "+m+'" '+(x?"checked":"")+'><div class="ident"><button class="program" title="'+f(Re(r)?Yn(r):r.program+" \xB7 "+r.slot)+' \xB7 View source and pricing"><b>'+(Re(r)?ia:"")+p+'</b><span class="whenHeat"><small>'+m+"</small>"+fa(r)+"</span>"+Z(r)+(et(r)?'<small class="frequency">Order \xB7 1 each weekday \xB7 5/wk</small>':"")+'</button><div class="inline small"><span class="status '+w+'">'+f(w)+"</span>"+$i(Ea(r),oe(r))+'</div></div><span class="num"><b>'+q(r.audience)+"</b>"+(r.audience&&r.medium==="Radio"&&!r.ratingRefs.length?"<small>Proposal</small>":"")+'</span><span class="num rate">'+W+(ie?"<small>"+ie+"</small>":"")+'</span><span class="num">'+R(r.cpm,!0)+'</span><div class="offerActions"><div class="stars" role="group" aria-label="Buyer quality">'+[1,2,3].map(N=>'<button class="star '+(N<=Ge(r)?"on":"")+'" data-stars="'+N+'" title="'+["","Lower priority","Standard","High priority"][N]+'" aria-pressed="'+(N===Ge(r))+'" aria-label="'+p+" "+m+", "+N+" star"+(N>1?"s":"")+'">'+oa+"</button>").join("")+"</div>"+S+"</div></div>"}).join("");a("#list").innerHTML=(u||'<div class="blank">No options match this view.<br><button class="link" id="removeFilters">Clear filters</button></div>')+(Ne&&!D()&&e&&!n?va(e):""),a("#foot").textContent=($t?"Saved in this browser. ":"Local session only. ")+(D()?"Checks filter availability. Use Schedule spots to change spots.":Ne?"Checks and filters control this view.":"Check programs to save your picks. The map still shows every offer.")}function fe(){if(v.savedOnly){Ki();return}let e=h.activeElement,t=e?.closest(".row")?.dataset.id,n=e?.dataset.cell;Ye(),ce=F.filter(ci),jt=ce.filter(o=>ot(o)&&se(o));for(let o of C("[data-med]"))o.setAttribute("aria-pressed",String(!He&&o.dataset.med===_));Fa();for(let o of C("[data-layer]"))o.setAttribute("aria-pressed",String(o.dataset.layer===Q));a("#layerScope").hidden=D(),gi();for(let o of C("[data-scope]"))o.setAttribute("aria-pressed",String(Ne===(o.dataset.scope==="selected")));a("#allCount").textContent=ce.length,a("#choiceCount").textContent=jt.length;let i=Oe!=="shows"&&gt==="order"?"order":Oe;for(let o of C("#views [data-view]"))o.setAttribute("aria-pressed",String(o.dataset.view===i));if(a("#shows").hidden=Oe!=="shows",a(".space").hidden=Oe==="shows",Oe==="shows"){Ze();return}a("#campaign").hidden=!D()||he!=null,a("#grid").hidden=D()&&he==null,a("#jump").hidden=!D()||he==null,a("#weekSelect").value=String(he),a("#panelName").textContent=D()?he!=null?"Week "+(he+1):"Schedule \xB7 "+ti:"Weekly heat map",a("#krista").setAttribute("aria-pressed",String(X)),a("#pickedList").hidden=!X,a("#pickedList").textContent="View "+ce.filter(Re).length+(L?" rate rows":" picks"),D()&&(oi(),me=[]),!a("#grid").hidden&&gt==="heat"&&wa(),He||xi(),Ki(),t!=null&&h.querySelector('.row[data-id="'+t+'"] '+(e.dataset.stars?'[data-stars="'+e.dataset.stars+'"]':e.matches("input")?"input":".program"))?.focus({preventScroll:!0}),t!=null&&Et(+t),n&&h.querySelector('[data-cell="'+n+'"]')?.focus({preventScroll:!0})}function ya(e){if(!e?.min&&!e?.max)return null;let t=o=>Number(o.slice(0,2))*60+Number(o.slice(3,5)),n=e.min?t(e.min):0,i=e.max?t(e.max):1440;return[n,i<n?i+1440:i===n?i+1:i]}function Ft(){lt(),Ce=null,a("#list").scrollTop=0}function Ee(e,t){let n=new Set(V.on);for(let i of e)t?n.add(B(i)):n.delete(B(i));V.on=[...n].sort((i,o)=>i-o)}a("#medium").onclick=e=>{let t=e.target.closest("[data-med]");t&&(He=!1,_=t.dataset.med,Ft(),_t(),fe())},a("#layerScope").onclick=e=>{let t=e.target.closest("[data-scope]");t&&(Ne=t.dataset.scope==="selected",fe())};function wi(e){Q=e,Ne=!1,fe()}a("#layers").onclick=e=>{let t=e.target.closest("[data-layer]");t&&wi(t.dataset.layer)};let Mn=!1;a("#sort").onclick=e=>{let t=e.target.closest("[data-filter]");if(t){ka(t);return}let n=e.target.closest("[data-sort]")?.dataset.sort;n&&(lt(),Mn=!0,Ut=n===$e?-Ut:["program","rate","cpm"].includes(n)?1:-1,$e=n,a("#list").scrollTop=0,xi())};let Cn={program:{label:"Station & time",timed:!0},audience:{label:"Audience"},rate:{label:"Rate",currency:!0},cpm:{label:"CPM",currency:!0},stars:{label:"Quality",min:1,max:3}},Pe=a("#columnFilter"),kt=a("#columnMin"),rt=a("#columnMax"),Tn=a("#columnQuery");Pe.insertAdjacentHTML("beforebegin",Object.entries(Cn).map(([e,{label:t}])=>'<div class="sortColumn"><button type="button" data-sort="'+e+'"><span>'+f(t)+'</span></button><button type="button" data-filter="'+e+'" aria-controls="columnFilter" aria-expanded="false" title="Filter '+f(t)+'">'+Zn("filter",13)+"</button></div>").join(""));let je=null;function lt(e=!1){je&&(Pe.hidden=!0,je.setAttribute("aria-expanded","false"),e&&je.focus({preventScroll:!0}),je=null)}function ka(e){let t=e===je;if(lt(t),t)return;je=e;let n=e.dataset.filter,{label:i,timed:o,currency:d,min:s=0,max:c}=Cn[n],u=V.filters[_][n]??{};a("#columnFilterTitle").textContent=i,a("#columnSearchField").hidden=!o,Tn.value=u.query??"",a("#columnMinLabel").textContent=o?"From time":d?"Min ($)":"Min",a("#columnMaxLabel").textContent=o?"To time":d?"Max ($)":"Max";for(let[p,m]of[["min",kt],["max",rt]])m.type=o?"time":"number",m.min=o?"":String(s),m.max=c==null?"":String(c),m.step=o?"60":d?"0.01":"1",m.value=u[p]??"",m.setCustomValidity("");Pe.hidden=!1,e.setAttribute("aria-expanded","true");let r=a("#sort").getBoundingClientRect(),l=e.getBoundingClientRect();Pe.style.left=Math.max(6,Math.min(l.left-r.left,r.width-Pe.offsetWidth-6))+"px",Pe.classList.toggle("above",r.bottom+Pe.offsetHeight>innerHeight&&r.top>Pe.offsetHeight),(o?Tn:kt).focus({preventScroll:!0})}function vi(e){let t=je.dataset.filter;lt(!0),Object.values(e).some(Boolean)?V.filters[_][t]=e:delete V.filters[_][t],_t(),fe()}Pe.oninput=()=>rt.setCustomValidity(""),Pe.onsubmit=e=>{if(e.preventDefault(),!!je){if(kt.type==="number"&&kt.value&&rt.value&&kt.valueAsNumber>rt.valueAsNumber){rt.setCustomValidity("Max must be at least Min."),rt.reportValidity();return}vi({min:kt.value,max:rt.value,query:Tn.value.trim()})}},a("#clearColumnFilter").onclick=()=>vi({}),document.addEventListener("click",e=>{!je||e.composedPath().some(t=>t===Pe||t===je)||(e.preventDefault(),e.stopPropagation(),lt(!0))},{capture:!0,signal:P}),a("#all").onclick=()=>we(()=>Ee(Te,!0),"Visible options added"),a("#top").onclick=()=>we(()=>{Ee(Te,!1),Ee(Te.filter(e=>e.shortlist),!0)},"Applied the app\u2019s top 15 audiences including ties within each medium"),a("#top").title="Select only programs in the top 15 audiences per medium, including ties, among the rows shown",a("#none").onclick=()=>we(()=>Ee(Te,!1),"Visible options cleared"),a("#list").onchange=e=>{let t=e.target;if(!t.matches("input[type=checkbox]"))return;let n=k[+t.closest(".row").dataset.id];we(()=>Ee([n],t.checked),oe(n)+(t.checked?" added":" removed"))},a("#list").onclick=e=>{let t=e.target.closest("[data-edit-rate]");if(t){Se(k[Number(t.dataset.editRate)],!0);return}if(e.target.dataset.plan!=null){it(k[+e.target.dataset.plan]);return}if(e.target.dataset.keep){let d=k[+e.target.dataset.keep],s=me.find(c=>c.key===Ce);s?.opts.includes(d)&&ot(d)&&we(()=>{Ee(s.opts.filter(ot),!1),Ee([d],!0)},"Kept "+oe(d)+" for this window");return}if(e.target.id==="removeFilters"){a("#screen").value="",V.filters[_]={},_t(),fe();return}let n=e.target.closest("[data-id]");if(!n)return;let i=+n.dataset.id,o=e.target.closest("[data-stars]");if(o){we(()=>V.ratings[i]=+o.dataset.stars,oe(k[i])+" rated "+o.dataset.stars);return}e.target.closest(".program")&&Se(k[i])},a("#list").onmouseover=bi,a("#list").onfocusin=bi,a("#list").onfocusout=e=>{e.target.closest(".row")?.contains(e.relatedTarget)||Et(null)},a("#list").onmouseleave=()=>Et(null),a("#list").onscroll=()=>{let e=a("#list .row:hover");Et(e?+e.dataset.id:null)},a("#krista").onclick=()=>{let e=a("#list").scrollTop;X=!X,fe(),a("#list").scrollTop=e,a("#live").textContent=X?$+" order windows are outlined. Your selections are unchanged.":$+" order overlay hidden."},a("#grid").onclick=e=>{let t=e.target.closest("[data-cell]");t&&(Ce=Ce===t.dataset.cell?null:t.dataset.cell,Mn=!1,a("#list").scrollTop=0,fe())},a("#unfocus").onclick=()=>{Ft(),fe()};let ne=a("#tip"),St=a("#grid"),ze=null,yi,zn,Ln;function Jt(){clearTimeout(yi),zn=void 0}function Ye(){if(Jt(),!!ze){ze.setAttribute("aria-expanded","false"),ze=null,ne.hidden=!0;for(let e of C(".glow,.home"))e.classList.remove("glow","home")}}function ki(){let e=ze.getBoundingClientRect(),t=e.left<ne.offsetWidth+8;ne.classList.toggle("right",t),ne.style.left=(t?e.right:e.left-ne.offsetWidth)+"px",ne.style.top=Math.max(8,Math.min(innerHeight-ne.offsetHeight-8,e.top+e.height/2-ne.offsetHeight/2))+"px"}function An(e){if(Jt(),e===ze||(Ye(),!e))return;let t=me.find(s=>s.key===e.dataset.cell);if(!t)return;ze=e,e.setAttribute("aria-expanded","true"),e.setAttribute("aria-controls","tip");for(let s of t.opts)h.querySelector('.row[data-id="'+B(s)+'"]')?.classList.add("glow");for(let s of C('[data-day="'+t.day+'"],[data-time="'+t.start+'"]'))s.classList.add("home");let n=Sn(t),i=D()?A(t.on,s=>Yt(s,t.day,t.start)):0,o=D()?i+(i===1?" spot":" spots")+" in this window":Xe[Q]+" \xB7 "+Qe(t.value),d=vn(t.opts).sort((s,c)=>Number(n.includes(c))-Number(n.includes(s))||Number(t.on.includes(c))-Number(t.on.includes(s)));ne.innerHTML='<div class="tipBody"><div class="tipHead"><b id="tipTitle">'+t.name+"</b><small>"+o+" \xB7 "+t.on.length+" of "+t.opts.length+" offers"+(D()?"":" \xB7 "+t.checks.length+" checked"+(t.top?" \xB7 Top time":""))+'</small></div><div class="tipRows">'+d.map((s,c)=>'<button type="button" class="bar" data-offer="'+B(s)+'" aria-haspopup="dialog"'+(c>=5?" hidden":"")+'><span><span class="sr">Open details for </span><span class="tipName">'+f(oe(s))+"</span><small>"+(n.includes(s)?"<b>On order</b> \xB7 ":"")+f(ue(s)+(O(s)?" \xB7 "+O(s):""))+"</small><small>"+q(s.audience)+" per spot \xB7 "+R(s.cpm,!0)+" CPM</small>"+(n.includes(s)?'<small class="pace">'+mn(s)+"</small>":"")+"</span><em>"+(t.on.includes(s)?(se(s)?"\u2713 ":"")+"\u2605".repeat(Ge(s)):D()?"":ot(s)?"Off":"Filtered")+"</em></button>").join("")+"</div>"+(d.length>5?'<button type="button" class="more">View all '+d.length+" offers</button>":"")+"</div>",ne.hidden=!1,ki()}function Si(e,t){Jt(),e!==ze&&(zn=e,yi=setTimeout(()=>An(e),t))}St.onmousemove=e=>{let t=e.target.closest("[data-cell]"),n=ze&&(ne.classList.contains("right")?e.clientX>Ln:e.clientX<Ln);Ln=e.clientX,!(t===zn&&!n)&&Si(t,n?300:t?85:170)};function Sa(e){ne.contains(e.relatedTarget)||ze?.contains(e.relatedTarget)||Si(null,180)}St.onmouseleave=ne.onmouseleave=Sa,ne.onmouseenter=ne.onfocusin=Jt,St.onscroll=Ye,St.onfocusin=e=>{e.target.matches("[data-cell]:focus-visible")&&An(e.target)},St.onfocusout=ne.onfocusout=e=>{!ne.contains(e.relatedTarget)&&e.relatedTarget!==ze&&Ye()},St.onkeydown=e=>{e.key==="ArrowDown"&&e.target.matches("[data-cell]")&&(e.preventDefault(),An(e.target),ne.querySelector("[data-offer]").focus())},ne.onclick=e=>{let t=e.target.closest("button");if(!t)return;if(t.classList.contains("more")){let i=C("#tip [data-offer][hidden]");for(let o of i)o.hidden=!1;i[0].focus({preventScroll:!0}),t.hidden=!0,ki(),i[0].scrollIntoView({block:"nearest"});return}let n=k[t.dataset.offer];n&&Se(n)},window.addEventListener("scroll",Ye,{signal:P}),window.addEventListener("resize",Ye,{signal:P});let It=a("#dialog"),en=0;function Fe(e,t,n=[]){en++,Ye(),a("#title").textContent=e,a("#inside").innerHTML=t,a("#actions").replaceChildren();for(let[i,o,d]of n){let s=document.createElement("button");s.className=d?"primary":"secondary",s.textContent=i,s.onclick=o,a("#actions").append(s)}a("#actions").hidden=!n.length,It.showModal(),a("#inside").scrollTop=0}let Le=()=>It.close();a("#close").onclick=Le,a("#pickedList").onclick=()=>{let e=ce.filter(Re).sort((t,n)=>t.days[0]-n.days[0]||t.start-n.start||t.station.localeCompare(n.station));Fe($+" broadcast order","<p>"+(L?ge(e)+" order lines \xB7 "+e.length+" rate rows":e.length+" "+(e.length===1?"selection":"selections"))+" \xB7 "+A(e,t=>z(t).spots)+" spots \xB7 "+ti+"</p><table><thead><tr><th>Program window</th><th>Spots by week</th><th>Total</th><th>Your map</th></tr></thead><tbody>"+e.map(t=>"<tr><td><b>"+f(Xn(t))+"</b><small>"+ue(t)+(z(t).timing?" \xB7 "+z(t).timing+" \xB7 "+R(t.rate):et(t)?" \xB7 1 each weekday \xB7 5 per week":"")+"</small></td><td>"+z(t).weekly.join(" / ")+"</td><td>"+z(t).spots+"</td><td>"+(ot(t)?se(t)?"Included":"Unchecked":"Filtered")+"</td></tr>").join("")+"</tbody></table><p>Each outline covers a recurring program window. The black number counts order programs in each window. This reference stays visible even when you uncheck or filter out a show.</p><p><small>Source \xB7 Saved "+$+" order, revision "+g.krista.revision+".</small></p>",[["Back to map",Le]])},h.addEventListener("keydown",e=>{if(!(It.open||e.key!=="Escape")){if(je){lt(!0);return}ze?(ne.contains(h.activeElement)&&ze.focus({preventScroll:!0}),Ye()):Ce&&(Ft(),fe())}},{signal:P});let On=new Map(g.research.records.map(e=>[e.id,e])),Bn=(e,t)=>t.sources[e.source]?.name||"Broadcast research";function Mi(e){return e==null||e===""?"":typeof e!="object"?String(e):(e.value??e.raw??"")+" "+(e.unit||"")+(e.raw!=null&&String(e.value)!==e.raw?" (raw "+e.raw+")":"")}function Ma(e){let{records:t,columns:n}=e;return t.map(i=>{let o=i.med==="TV",d=i.c,s=w=>d[n[i.med].indexOf(w)],c=s("Station"),u=o?s("Program"):"",r=s(o?"Book":"Period")||"Unknown",l=s(o?"Schedule":"Daypart"),p=s(o?"Audience count":"AQH (people)"),m=s("Spot rate")?.value,x=typeof p=="number"?p:p?.value;return{x:i,station:c,period:r,slot:l,program:u,aud:x,price:m,text:[i.kind,i.loc,Bn(i,e),...d.map(Mi)].join(" ").toLowerCase()}})}let Ae={kind:"",station:"",period:"",query:"",page:0},Nn,tn=new Map;function Ci(e,t,n,i,o){Fe(e,'<p role="status">Loading research\u2026</p>',[["Back",o]]);let d=en;t.then(s=>{!P.aborted&&It.open&&d===en&&n(s)}).catch(()=>{!P.aborted&&It.open&&d===en&&Fe(e,'<p role="status">Research is unavailable. Try again or reload if the order changed.</p>',[["Back",o],["Retry",i,!0]])})}function Ti(){Nn??=v.loadResearch().then(e=>({research:e,rows:Ma(e)})).catch(e=>{throw Nn=void 0,e}),Ci($+" research",Nn,({research:e,rows:t})=>Pn(e,t),Ti,Le)}let nn;function Pn(e,t){let{records:n,sources:i}=e;nn=n.length,a("#pending").textContent="All data \xB7 "+q(nn);let o=[["kind","Source types",c=>c.x.kind],["station","Stations",c=>c.station],["period","Books and periods",c=>c.period]],d=([c,u,r])=>'<select aria-label="'+u+'" data-ref="'+c+'"><option value="">All '+u.toLowerCase()+"</option>"+[...new Set(t.map(r))].sort().map(l=>"<option "+(Ae[c]===l?"selected":"")+">"+f(l)+"</option>").join("")+"</select>";Fe($+" research \xB7 "+q(n.length)+" records",(e.unavailable.length?'<p class="note">'+f(e.unavailable.join(" and "))+" research is unavailable.</p>":"")+"<p>"+["TV","Radio"].map(c=>q(n.filter(u=>u.med===c).length)+" "+c+" records \xB7 "+k.filter(u=>u.medium===c).length+" offers").join(" / ")+" across "+Object.keys(i).length+' files.</p><div class="rFilters"><input id="lookup" type="search" aria-label="Search all records" placeholder="Program, time or file" value="'+f(Ae.query)+'">'+o.map(d).join("")+'</div><div id="rCounts" class="bar"></div><div id="rList"></div>',[["Back to map",Le]]);function s(){let c=Ae.query.trim().toLowerCase(),u=t.filter(l=>(!c||l.text.includes(c))&&o.every(([p,,m])=>!Ae[p]||Ae[p]===m(l))),r=Ae.page*50;a("#rCounts").innerHTML="<strong>"+(u.length?q(r+1)+"\u2013"+q(Math.min(u.length,r+50))+" of ":"")+q(u.length)+' records</strong><div class="inline"><button class="link" data-resetref>Reset filters</button><button class="link" data-page="-1" '+(r===0?"disabled":"")+'>Previous</button><button class="link" data-page="1" '+(r+50>=u.length?"disabled":"")+">Next</button></div>",a("#rList").innerHTML='<table><thead><tr><th>Station / source type</th><th class="desc">Program / time</th><th>Book / period</th><th>Audience</th><th>Submitted</th></tr></thead><tbody>'+u.slice(r,r+50).map(({x:l,station:p,period:m,slot:x,program:w,aud:y,price:j})=>'<tr><td><button class="link" data-record="'+f(l.id)+'">'+f(p)+"</button><small>"+f(l.kind)+'</small></td><td class="desc">'+f(w)+"<small>"+f(x)+"</small></td><td>"+f(m)+"</td><td>"+(y==null?"":q(y))+"</td><td>"+(j==null?"":R(Math.round(j*100)))+"</td></tr>").join("")+"</tbody></table>",a("#rList").scrollTop=0}a("#lookup").oninput=c=>{Ae.query=c.target.value,Ae.page=0,s()};for(let c of C("[data-ref]"))c.onchange=()=>{Ae[c.dataset.ref]=c.value,Ae.page=0,s()};a("#rCounts").onclick=c=>{c.target.hasAttribute("data-resetref")?(Object.assign(Ae,{kind:"",station:"",period:"",query:"",page:0}),Pn(e,t)):c.target.dataset.page&&(Ae.page+=+c.target.dataset.page,s())},a("#rList").onclick=c=>{let u=n.find(r=>r.id===c.target.dataset.record);if(u){let r=a("#rList").scrollTop;Rn(u,e,()=>{Pn(e,t),a("#rList").scrollTop=r})}},s()}function jn(e,t){let n=On.get(e);if(n){Rn(n,g.research,t);return}tn.has(e)||tn.set(e,v.loadResearch(e).catch(i=>{throw tn.delete(e),i})),Ci("Source row",tn.get(e),i=>Rn(i.records[0],i,t),()=>jn(e,t),t)}function Rn(e,t,n){let i=e.card&&k.find(d=>d.id===e.card),o=[["Back",n]];i&&o.push(["View offer",()=>Se(i),!0]),Fe(e.kind,"<p>"+f(Bn(e,t))+" \xB7 "+f(e.loc)+" \xB7 "+f(e.market)+"</p><dl>"+e.c.map((d,s)=>d==null||d===""?"":"<dt>"+f(t.columns[e.med][s])+"<small> "+f(d.locator)+"</small></dt><dd>"+f(Mi(d))+"</dd>").join("")+"</dl>",o)}function Se(e,t=!1,n=!1){let i=On.get(e.record),o=Rt(e),d=Qt(e),s=d??o?.approved??e.negotiated,c=s==null?"None recorded":R(s,!0),u=[i?Bn(i,g.research):e.sourceName,i?.loc||e.locator].filter(Boolean).join(" \xB7 "),r=[["Status",at(e)],["Submitted time",e.originalSlot||e.slot],...e.originalSlot&&e.originalSlot!==e.slot?[["Negotiated time",e.slot]]:[],["Submitted audience",q(e.submitted)],["Map audience per spot",q(e.audience)],["Audience source",e.basis+" \xB7 "+e.demo],["Submitted rate",R(li(e),!0)],["Negotiated rate",c],["Effective rate",R(e.rate,!0)],["Gross CPM",R(e.cpm,!0)],["Signal coverage",e.coverage==null?"Unverified":e.coverage+"%"+(e.mapping?" \xB7 "+e.mapping:"")],["Submitted flight",e.flight||"Unknown"],["Buyer quality",Ge(e)+" / 3"],["Source",u||"Broadcast research"]],l=n?'<form id="rateNegotiation" aria-label="Edit negotiated rate"><label class="rateInput"><span aria-hidden="true">$</span><input id="negotiatedRate" type="number" aria-label="Negotiated rate per spot" aria-describedby="negotiationStatus" min="0" max="1000000" step="0.01" value="'+(d==null?"":(d/100).toFixed(2))+'"></label><div class="rateActions"><button type="button" class="secondary" id="cancelRateEdit">Cancel</button><button type="submit" class="primary">Save</button></div><small id="negotiationStatus">Save a blank or zero to clear the proposal.</small></form>':'<div id="rateNegotiation"><div class="rateActions"><span>'+f(c)+'</span><button type="button" class="secondary" id="editNegotiatedRate" aria-label="Edit negotiated rate">Edit</button><button type="button" class="primary" id="approveRate" '+(d==null?"disabled":"")+">Approve rate</button></div>"+(d!=null?'<small id="negotiationStatus">'+(o?"":"Suggested from the "+(g.year-1)+" order \xB7 ")+"Pending approval</small>":"")+"</div>";z(e)&&r.unshift([$+" order",mn(e)]);let p=e.why.map(w=>w==="Audience missing"?e.audience?"No comparable March hourly audience. The proposal value is shown for research.":"No measured audience supplied.":w);Fe(oe(e),"<p>"+f(e.program)+" \xB7 "+ue(e)+"</p>"+(p.length?'<p class="note">'+f(p.join(" \xB7 "))+"</p>":"")+"<dl>"+r.map(([w,y])=>"<dt>"+f(w)+"</dt><dd>"+(w==="Negotiated rate"&&wt(e)?l:w==="Status"&&y==="Negotiate"?'<span class="status Negotiate">Negotiate</span>':f(y))+"</dd>").join("")+"</dl>"+(e.ratingRefs.length?"<h3>March hourly audience</h3>"+e.ratingRefs.map(w=>{let y=On.get(w);return'<button class="link refHour" data-hour="'+f(w)+'">'+f(y.c[3])+" \xB7 "+q(y.c[5].value)+"</button>"}).join(""):""),[["Source row",()=>jn(e.record,()=>Se(e))],[se(e)?"Uncheck":"Check on map",()=>{Le(),we(()=>Ee([e],!se(e)))}],...e.fixed||e.status==="Excluded"?[]:[["Add to order",()=>it(e,{includeInOrder:!0}),!0]]]);for(let w of C("[data-hour]"))w.onclick=()=>jn(w.dataset.hour,()=>Se(e));if(!wt(e))return;if(n){let w=a("#negotiatedRate");a("#cancelRateEdit").onclick=()=>Se(e,!0),a("#rateNegotiation").onsubmit=y=>{y.preventDefault();let j=Kt(Math.round(w.valueAsNumber*100));j!==d&&we(()=>{V.negotiations[e.id]={proposed:j,approved:o?.approved??null}},j==null?"Negotiation proposal cleared":"Negotiation proposal saved"),Se(e,!0)},w.focus();return}let m=a("#editNegotiatedRate"),x=a("#approveRate");m.onclick=()=>Se(e,!0,!0),x.onclick=()=>{d!=null&&(we(()=>{V.negotiations[e.id]={proposed:null,approved:d},di()},"Rate approved for the order preview"),Se(e,!0))},t&&m.focus()}a("#pending").onclick=Ti;let zi=[{key:"audience",field:"audience",high:!0,label:"Largest audience",tone:"aud"},{key:"lowCPM",field:"cpm",high:!1,label:"Lowest CPM",tone:"low"},{key:"highCPM",field:"cpm",high:!0,label:"Highest CPM",tone:"high"},{key:"lowRate",field:"rate",high:!1,label:"Lowest rate",tone:"low"},{key:"highRate",field:"rate",high:!0,label:"Highest rate",tone:"high"}],dt=new Set(["audience","lowCPM"]),Mt=new Set,an=a("#showIndex"),ct=a("#showBlocks"),J=[],re=null,Ct=0,pt=null,Dn=null,Ie=null;function Xa(){re=null,pt=null,Ct=0,Mt.clear(),a("#showFilter").value="all"}function Ca(e){let t=a("#showFilter").value;return t==="picks"?se(e):t==="eligible"?at(e)==="Eligible":!0}let Ta=e=>e.rotation?"Flexible":pe(e.start,e.end),za=(e,t)=>t==="audience"?e.audience>0?q(e.audience):"N/A":e[t]>0?R(e[t],t==="cpm"):"N/A";function La(e){let t=new Map(e.map(n=>[n,[]]));for(let n of zi){if(!dt.has(n.key))continue;let i=s=>n.field==="cpm"?Math.round(s.cpm):Math.round(s[n.field]),o=e.filter(s=>Number.isFinite(s[n.field])&&s[n.field]>0);if(!o.length)continue;let d=(n.high?Math.max:Math.min)(...o.map(i));for(let s of o)i(s)===d&&t.get(s).push(n)}return t}function Aa(e,t){let n=B(e),i=se(e),o=f(oe(e).replace(/\bCbs\b/g,"CBS").replace(/\bGma\b/g,"GMA").replace(/:$/,"")),d=f(ue(e)),s=["audience","cpm","rate"].map(c=>{let u=t.filter(p=>p.field===c),r=u.map(p=>p.label).join(" and ");return'<span class="showValue"><span class="'+(u.length>1?"tie":u[0]?.tone||"")+'"'+(r?' title="'+r+'"':"")+">"+(r?'<span class="sr">'+r+" </span>":"")+za(e,c)+"</span></span>"}).join("");return'<div class="showLine'+(i?" chosen":"")+'" data-program="'+n+'"><button type="button" class="chooseShow" data-choose="'+n+'" aria-pressed="'+i+'" aria-label="Pick '+o+" "+d+'" title="'+(i?"Remove from picks":"Add to picks")+'">'+(i?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>':"+")+'</button><button type="button" class="showDetails" data-details="'+n+'" title="'+o+" \xB7 "+d+' \xB7 View details" aria-haspopup="dialog"><span class="showName"><strong>'+o+'</strong><span class="showWhen">'+(e.days.length?e.rotation?"Flexible":pe(e.start,e.end):"Time window unavailable")+(O(e)?"<span>"+f(O(e))+"</span>":"")+(Re(e)?'<span class="onOrder">Order</span>':"")+(at(e)!=="Eligible"?'<span class="showStatus '+at(e)+'">'+f(at(e))+"</span>":"")+"</span></span>"+s+"</button></div>"}function Oa(e,t,n){let{cell:i,days:o}=t,d=i.opts.filter(Ca),s=i.key,c=o.length===5?"Mon\u2013Fri":o.map(W=>M[W]).join(", "),u=Ta(e),r=Mt.has(s),l=(o[0]<5&&o.length!==5?c+" \xB7 ":"")+u;if(!i.opts.length)return'<div class="showTile vacant"><b>'+l+"</b><span>No offers</span></div>";let p=La(d),m=vn(d).sort((W,ie)=>p.get(ie).length-p.get(W).length||Number(Re(ie))-Number(Re(W))),x=Math.max(n>1?8:4,m.filter(W=>p.get(W).length).length),w=r?m:m.slice(0,x),y=c+" "+u,j=Xe[Q]+" "+Qe(i.value),Y=Q==="Audience"?"Est. audience":Xe[Q];return'<section class="showTile" data-window="'+s+'" data-days="'+o.join("")+'" aria-label="'+y+'" style="'+i.tint+'"><div class="tileTitle"><b>'+l+'</b><span title="'+j+" for all offers. "+f(kn[Q])+'"><span class="statName">'+Y+" </span>"+Qe(i.value)+"</span></div>"+(w.length?'<div class="tileHeading"><span>Show</span><span>Audience</span><span>CPM</span><span>Rate</span></div>'+w.map(W=>Aa(W,p.get(W))).join(""):'<div class="noPrograms">'+(a("#showFilter").value==="picks"?"No picks":"No eligible offers")+"</div>")+(d.length>x?'<button type="button" class="moreShows" data-expand="'+s+'" aria-expanded="'+r+'">'+(r?"Show fewer":"View all "+d.length+" offers")+"</button>":"")+"</section>"}function Ba(){let[e,t]=re||[0,J.length-1],n='<div class="showTimeline">';for(let i=e;i<=t;i++)n+='<div class="showPoint" data-band="'+i+'" style="grid-row:'+(i-e+1)+'" aria-hidden="true"></div>';for(let[i,o]of[[0,1,2,3,4],[5],[6]].entries()){let d=s=>o.map(c=>s.cells[c].opts.map(B).join(",")).join("|");for(let s=e;s<=t;){let c=J[s],u=d(c),r=s+1;for(;r<=t&&J[r-1].end===J[r].start&&!J[r].rotation&&d(J[r])===u;)r++;let l=new Map;for(let m of o){let x=c.cells[m],w=x.opts.map(B).join(",");l.has(w)||l.set(w,{cell:x,days:[]}),l.get(w).days.push(m)}let p={...c,end:J[r-1].end};n+='<div class="showColumn" data-first="'+s+'" data-last="'+(r-1)+'" style="grid-column:'+(i+1)+";grid-row:"+(s-e+1)+" / span "+(r-s)+'"><div class="showStack">'+Array.from(l.values(),m=>Oa(p,m,r-s)).join("")+"</div></div>",s=r}}return n+"</div>"}function Na(){return'<div class="indexLine indexDays">'+("<span>CT</span>"+["M","T","W","T","F","S","S"].map((t,n)=>'<b class="'+(n>=5?"end":"")+'">'+t+"</b>").join(""))+"</div>"+J.map((t,n)=>{let i=t.rotation?"Flex":H(t.start);return'<div class="indexLine" data-period-row="'+n+'"><span>'+i+"</span>"+t.cells.map(o=>{if(!o.opts.length)return'<span class="indexVoid"></span>';let d=be(o.opts.filter(se)),s=f(o.name+" \xB7 "+Xe[Q]+" "+Qe(o.value)+" \xB7 "+d+" picked");return'<button data-period-index="'+n+'" data-weekday="'+o.day+'" data-key="'+o.key+'" aria-label="'+s+'" title="'+s+'" style="'+o.tint+'">'+(d||"")+"</button>"}).join("")+"</div>"}).join("")}function on(e,t){if(!J[e])return;pt=J[e].start,Ct=t;for(let i of C("#showIndex [data-period-row]"))i.classList.toggle("current",+i.dataset.periodRow===e);for(let i of C("#showBlocks .current"))i.classList.remove("current");let n=C('#showBlocks [data-days*="'+t+'"]').find(i=>{let o=i.closest(".showColumn");return+o.dataset.first<=e&&+o.dataset.last>=e});return n&&n.classList.add("current"),n}function En(e,t){let n=a('#showBlocks [data-band="'+e+'"]');n&&ai(on(e,t)??n)}function Ze(){Dn!==_&&(Dn=_,pt=null,re=null,Mt.clear());let t=h.activeElement?.closest("[data-window]")?.dataset.window,n=h.activeElement?.dataset,i=n?.choose!=null?'[data-choose="'+n.choose+'"]':n?.expand?"[data-expand]":null,o=n?.highlight;J=hi(ce).filter(l=>!l.empty&&l.cells.some(p=>p.opts.length));let d=J.flatMap(l=>l.cells);for(let l of d)l.value=Zt(l.opts),l.score=yn(l.opts);let c=d.filter(l=>l.duration&&l.opts.length).reduce((l,p)=>!l||p.score>l.score?p:l,null);for(let l of d)l.tint=Xt(Math.min(2.5,2.5*Math.pow(l.score/Math.max(1e-9,c?.score||0),.75)));a("#showHeat").value=Q,a("#heatCaption").textContent=st()?"Higher":"Lower",a("#heatPeak").textContent=st()?"Lower":"Higher",a("#showOrder").setAttribute("aria-pressed",String(X)),a("#highlights").innerHTML="<b>Highlight</b>"+zi.map(l=>'<button data-highlight="'+l.key+'" class="'+l.tone+'" aria-pressed="'+dt.has(l.key)+'">'+l.label+"</button>").join("")+'<button class="link" data-highlight="clear" '+(dt.size?"":"disabled")+">Clear</button>";let u=ce.filter(se).length;a("#showsSelected").textContent=u+" of "+ce.length+" picked",a("#showHint").textContent=a("#showFilter").value==="all"?"Use + to pick a show. Click its name for details.":"Heat shows all offers. Highlights compare only the offers in your filter.",a("#fullDay").hidden=!re,an.innerHTML=Na(),a("#indexFoot").innerHTML=re?"<b>"+H(J[re[0]].start)+" to "+H(J[re[1]].end)+"</b><span>Click a block to jump.</span>":"Click a time to jump. Drag for a range.<br>Numbers show your picks.",sn(re),ct.innerHTML=Ba();let r=t&&a('#showBlocks [data-window="'+t+'"]');pt===null?J.length&&on(Math.max(0,J.findIndex(l=>l.start===c?.start)),c?.day||0):r?(on(Math.max(0,J.findIndex(l=>l.start===pt)),Ct),i&&r.querySelector(i)?.focus({preventScroll:!0})):J.length&&on(Math.max(0,J.findIndex(l=>l.start===pt)),Ct),o&&a('#highlights [data-highlight="'+o+'"]')?.focus({preventScroll:!0})}function sn(e){for(let t of C("#showIndex [data-period-row]")){let n=+t.dataset.periodRow;t.classList.toggle("inRange",!!e&&n>=e[0]&&n<=e[1]),t.classList.toggle("outside",!!e&&(n<e[0]||n>e[1]))}}function Pa(e,t){re&&(e<re[0]||e>re[1])&&(re=null,Ze()),En(e,t)}an.onpointerdown=e=>{let t=e.target.closest("[data-period-index]");if(!t||e.button!==0)return;let n=+t.dataset.periodIndex;Ie={from:n,to:n,day:+t.dataset.weekday}},an.onpointerover=e=>{if(!Ie)return;let t=e.target.closest("[data-period-row]");if(!t)return;let n=+t.dataset.periodRow;J[n].rotation||J[Ie.from].rotation||(Ie.to=n,sn([Math.min(n,Ie.from),Math.max(n,Ie.from)]))},window.addEventListener("pointerup",()=>{if(!Ie)return;let{from:e,to:t,day:n}=Ie;if(Ie=null,e===t){sn(re);return}re=[Math.min(e,t),Math.max(e,t)],Ze(),En(re[0],n)},{signal:P}),window.addEventListener("pointercancel",()=>{Ie=null,sn(re)},{signal:P}),an.onclick=e=>{let t=e.target.closest("[data-period-index]");if(!t)return;let n=+t.dataset.periodIndex,i=+t.dataset.weekday;Pa(n,i),a('#showIndex [data-key="'+t.dataset.key+'"]')?.focus({preventScroll:!0})},a("#fullDay").onclick=()=>{let e=re[0];re=null,Ze(),En(e,Ct)},a("#highlights").onclick=e=>{let t=e.target.closest("[data-highlight]")?.dataset.highlight;t&&(t==="clear"?dt.clear():dt.has(t)?dt.delete(t):dt.add(t),Ze())},a("#showHeat").onchange=e=>wi(e.target.value),a("#showOrder").onclick=()=>{X=!X,Ze()},a("#showFilter").onchange=Ze,ct.onclick=e=>{let t=e.target.closest("button");if(!t)return;let{expand:n,choose:i,details:o}=t.dataset;if(n)Mt.has(n)?Mt.delete(n):Mt.add(n),Ze();else if(o!=null)Se(k[+o]);else if(i!=null){let d=k[+i],s=!se(d);we(()=>Ee([d],s),oe(d)+(s?" picked":" removed"))}};function Fn(e){let t=k[e];for(let n of C("#showIndex .trace,#showBlocks .trace"))n.classList.remove("trace");if(t){for(let n of C('#showBlocks [data-program="'+e+'"]'))n.classList.add("trace");for(let n of C("#showIndex [data-period-index]"))J[+n.dataset.periodIndex].cells[+n.dataset.weekday].opts.includes(t)&&n.classList.add("trace")}}function ja(e){let t=e.target.closest("[data-program]");t&&t.contains(e.relatedTarget)||Fn(t?.dataset.program)}ct.onmouseover=ct.onfocusin=ja,ct.onmouseleave=()=>Fn(),ct.onfocusout=e=>{ct.contains(e.relatedTarget)||Fn()};let ut=a(".space"),Me=a("#paneDivider"),Li=bn+"-pane-width",In=420,Ai=460,rn=.47,ht=null;try{let e=Number(localStorage.getItem(Li));e>0&&e<1&&(rn=e)}catch{}function Oi(){let e=ut.clientWidth;if(!e||!Me.offsetWidth)return;let t=e-Me.offsetWidth-Ai,n=Math.max(In,Math.min(t,Math.round(e*rn)));ut.style.setProperty("--picker-width",n+"px");let i=o=>Math.round(o*100/e);Me.setAttribute("aria-valuemin",i(In)),Me.setAttribute("aria-valuemax",i(t)),Me.setAttribute("aria-valuenow",i(n)),Me.setAttribute("aria-valuetext",i(n)+"% for offers")}function Bi(e){let t=ut.clientWidth,n=t-Me.offsetWidth-Ai;rn=Math.max(In,Math.min(n,e))/t,Oi()}function Ni(){try{localStorage.setItem(Li,String(rn))}catch{}}Me.addEventListener("pointerdown",e=>{if(e.button!==0||ht)return;let t=a("#picker").getBoundingClientRect().width;ht={id:e.pointerId,startX:e.clientX,startWidth:t},Me.setPointerCapture(e.pointerId),Me.focus({preventScroll:!0}),ut.classList.add("resizing"),e.preventDefault()}),Me.addEventListener("pointermove",e=>{ht?.id===e.pointerId&&Bi(ht.startWidth+e.clientX-ht.startX)}),Me.addEventListener("lostpointercapture",e=>{ht?.id===e.pointerId&&(ht=null,ut.classList.remove("resizing"),Ni())}),Me.addEventListener("keydown",e=>{let t=a("#picker").offsetWidth,n={ArrowLeft:t-24,ArrowRight:t+24,Home:0,End:ut.clientWidth};Object.hasOwn(n,e.key)&&(e.preventDefault(),Bi(n[e.key]),Ni())});let Pi=new ResizeObserver(Oi);Pi.observe(ut),P.addEventListener("abort",()=>Pi.disconnect(),{once:!0});let ln=a("#orderDocument"),ji=ln.attachShadow({mode:"open"}),Ri=a("#orderScroller"),Di={logo:"/brand/media-order-logo.png",style:`/* Approved client order layout with larger typography for the on-screen preview. */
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
`},gt="order",He=!1,Tt="fit",Ei=25,Fi=250,dn=25,Ii="",mt=[],Hn=new Map;function Hi(e,t,n){let i=n?Qt(n):null;return{line:e,actions:{rate:!v.savedOnly&&n&&wt(n)?B(n):null,target:i==null?null:R(i,!0),spots:v.savedOnly||t.fixed||t.status==="Excluded"?null:B(t)}}}function Ra(e){let t=z(e),n=si[e.id]??{},i=At(e);if(t?.original&&Object.keys(n).length===Object.keys(i).length&&Object.keys(n).every(s=>n[s]===i[s])){let s=t.original,c=s.rate===e.rate?s:{...s,rate:e.rate,amount:s.amount==null?null:e.rate*(s.quantity??0)};return[Hi(c,e,e)]}let o=nt(e,i).lines;return(o.length?o:[{tier:e,count:null,weekly:[],dates:[],days:new Set}]).map(({tier:s,count:c,weekly:u,dates:r,days:l},p)=>{let m=u.findIndex(Boolean),x=u.findLastIndex(Boolean),w=u.filter(Boolean),y=r.slice().sort(),Y=(l.size?[...l].sort((de,cn)=>de-cn):e.days).map(de=>["M","Tu","W","Th","F","Sa","Su"][de]).join("/"),W=Y==="M/Tu/W/Th/F"?"M-F":Y==="M/Tu/W/Th/F/Sa/Su"?"M-Su":Y,ie=de=>H(de).replace(" AM","A").replace(" PM","P"),b=W+" "+ie(e.start)+"\u2013"+ie(e.end),S=gn(e),N=e.start<600?"Morning drive":e.start<900?"Midday":"Afternoon drive",K=e.medium==="Radio",U=s?.audience??e.audience,We={id:e.id+":schedule:"+p,marketId:g.marketId,media:e.medium,station:t?.station||e.station,program:K?(e.genre||"Radio")+" \xB7 "+(S===(e.genre||"Radio")?N:S)+" \xB7 "+b:S+" \xB7 "+b,days:W,start:y[0]||"TBD",end:y.at(-1)||"TBD",quantity:c,rate:s?.rate??null,audience:U||null,impressions:c!=null&&U>0?Math.round(U*c):null,spotsPerWeek:w.length&&w.every(de=>de===w[0])?w[0]:null,weeks:w.length||null,workbook:m>=0?{weekly:u.slice(m,x+1).join(" ")}:void 0,plan:K&&e.genre?{genre:e.genre}:void 0,noCharge:!1,amount:null,format:"",notes:""};return Hi(We,e,s)})}function Ht(){let e=Ri.clientWidth,t=e>0?Math.min(100,Math.floor(e/816*100)):100,n=Tt==="fit"?t:Tt;ln.style.zoom=n/100,a("#zoomReset").textContent=n+"%",a("#zoomReset").setAttribute("aria-label",n+"% zoom, reset to 100%"),a("#zoomFit").setAttribute("aria-pressed",String(Tt==="fit")),a("#zoomOut").disabled=n<=Ei,a("#zoomIn").disabled=n>=Fi}function Wi(e){let t=parseFloat(ln.style.zoom)*100,n=(e>0?Math.floor(t/dn):Math.ceil(t/dn))*dn+e*dn;Tt=Math.max(Ei,Math.min(Fi,n)),Ht()}a("#zoomOut").onclick=()=>Wi(-1),a("#zoomIn").onclick=()=>Wi(1),a("#zoomReset").onclick=()=>{Tt=100,Ht()},a("#zoomFit").onclick=()=>{Tt="fit",Ht()};let qi=new ResizeObserver(Ht);qi.observe(Ri),P.addEventListener("abort",()=>qi.disconnect(),{once:!0});function Vi(){let e=k.filter(se).sort((d,s)=>(z(d)?.row??1/0)-(z(s)?.row??1/0)||d.station.localeCompare(s.station)||d.start-s.start),t=g.digital.filter(d=>V.digitalOn.includes(d.id)),n={TV:0,Radio:0,Both:e.length,Digital:t.length};for(let d of e)n[d.medium]++;for(let d of C("[data-media-count]")){let s=n[d.dataset.mediaCount];d.hidden=s===0,d.textContent=String(s),d.parentElement.setAttribute("aria-description",s+" checked "+(s===1?"placement":"placements"))}let i=e.flatMap(Ra);Hn=new Map(i.map(({line:d,actions:s})=>[d.id,s])),mt=[...i.map(({line:d})=>d),...t.map(d=>({...d,marketId:g.marketId}))];let o=$n(mt);v.onSelectionTotal(o.amount,o.unpriced)}function Da(){a("#orderEmpty").hidden=mt.length!==0,ln.hidden=mt.length===0;let e=JSON.stringify([mt,[...Hn]]);if(e===Ii||(Ii=e,!mt.length))return;let t={...g.order,start:g.order.start||g.campaign.start,end:g.order.end||g.campaign.end,lines:mt},n=new DOMParser().parseFromString(Zi(t,Di.logo,$,Di.style,Hn),"text/html"),i=document.createElement("style");i.textContent=Array.from(n.head.querySelectorAll("style"),d=>d.textContent).join(`
`).replace(/\b(?:html|body)\b/g,".order-sheet");let o=document.createElement("div");o.className="order-sheet",o.append(...n.body.childNodes),ji.replaceChildren(i,o)}ji.addEventListener("click",e=>{let t=e.target.closest("[data-order-edit]");if(!t)return;let n=k[Number(t.dataset.orderOffer)];t.dataset.orderEdit==="rate"?Se(n,!0):it(n)});function Ki(){let e=gt==="order";a("#week").hidden=e,a("#orderPane").hidden=!e,a("#orderZoom").hidden=!e,e&&(Da(),Ht())}let Ui=new Map(v.lines.map(e=>[e.id,e]));function Ea(e){return z(e)?.original?.id}function $i(e,t){return Ui.has(e)?'<button type="button" class="link" data-edit-saved="'+f(e)+'" aria-label="Edit '+f(t)+'">Edit</button>':""}let Wn=a("#digitalList");for(let e of[!0,!1]){let t=g.digital.filter(i=>i.feeBasisPoints==null===e);if(!t.length)continue;let n=e?"Gross":"Net";Wn.insertAdjacentHTML("beforeend",'<section class="digitalGroup" aria-label="'+n+' digital placements"><h3>'+n+"</h3>"+t.map(i=>{let o=i.program==="Core Display"?"Display":i.program,d="digital-check-"+g.digital.indexOf(i);return'<div class="digitalLine"><label class="digitalChoice" for="'+d+'"><input id="'+d+'" type="checkbox" data-digital-id="'+f(i.id)+'"><span><strong>'+f(o)+"</strong><small>"+f(i.format)+"</small><small>"+ke(i.start)+"\u2013"+ke(i.end)+" \xB7 "+f(i.days)+'</small></span></label><span class="digitalAmount"><strong>'+R(i.cost,!0)+"</strong><small>"+(i.fee?R(i.fee,!0)+" fee included":"Gross media")+"</small>"+$i(i.id,o)+"</span></div>"}).join("")+"</section>")}function Fa(){if(a("#broadcastPicker").hidden=He,a("#digitalPicker").hidden=!He,a("#digitalMode").setAttribute("aria-pressed",String(He)),!He)return;let e=g.digital.filter(t=>V.digitalOn.includes(t.id));a("#digitalSelection").textContent=g.digital.length?e.length+" of "+g.digital.length+" checked \xB7 "+R(A(e,t=>t.cost),!0):"No saved digital placements";for(let t of Wn.querySelectorAll("input"))t.checked=V.digitalOn.includes(t.dataset.digitalId);a("#selectDigital").disabled=e.length===g.digital.length,a("#clearDigital").disabled=e.length===0}a("#digitalMode").onclick=()=>{He=!0,gt="order",Oe="map",Ce=null,he=null,fe()},Wn.addEventListener("change",e=>{let t=e.target,n=t.dataset.digitalId;n&&we(()=>{V.digitalOn=g.digital.filter(i=>i.id===n?t.checked:V.digitalOn.includes(i.id)).map(i=>i.id)},t.checked?"Digital line added to the order preview":"Digital line removed from the order preview")}),a("#selectDigital").onclick=()=>we(()=>{V.digitalOn=g.digital.map(e=>e.id)}),a("#clearDigital").onclick=()=>we(()=>{V.digitalOn=[]});let Wt=a("#inlinePlacement"),qn=null;if(a("#picker").addEventListener("click",e=>{let t=e.target.closest("[data-edit-saved]");if(!t)return;if(qn){Wt.querySelector('[role="status"]').textContent="Save or cancel this placement before editing another.",Wt.querySelector("input,textarea")?.focus();return}let n=Ui.get(t.dataset.editSaved);if(!n)return;qn=n.id,v.onEditing(!0);let i=n.price?"amount":n.simple?"rate":null,d=i?"<label>"+(i==="amount"?"Order total":"Rate per spot")+' ($)<input type="number" name="'+i+'" required min="0.01" max="1000000" step="0.01" value="'+(n[i]/100).toFixed(2)+'"></label>':"",s=n.weeks?'<label>Spots by week<input name="weeks" required value="'+f(n.weeks)+'"></label>':"";Wt.innerHTML='<form class="wb-inline-placement" aria-label="Edit placement"><strong>'+f(n.placement)+"</strong>"+d+s+'<label>Notes<textarea name="notes" rows="2" maxlength="5000">'+f(n.notes||"")+'</textarea></label><div class="inline"><button class="primary" type="submit">Save placement</button><button class="link" type="button">Cancel</button><span role="status"></span></div></form>';let c=Wt.querySelector("form"),u=c.querySelector('[type="button"]'),r=c.querySelector('[type="submit"]'),l=c.querySelector('[role="status"]');c.querySelector("input,textarea")?.focus();let p=()=>{qn=null,Wt.replaceChildren(),v.onEditing(!1),t.isConnected&&t.focus({preventScroll:!0})};u.onclick=p,c.onsubmit=async m=>{m.preventDefault();let x=new FormData(c),w={};if(i){let j=Math.round(Number(x.get(i))*100);j!==n[i]&&(w[i]=j)}if(n.weeks){let j=String(x.get("weeks")).trim().replace(/\s+/g," ");j!==n.weeks&&(w.weeks=j)}let y=String(x.get("notes"));if(y!==(n.notes||"")&&(w.notes=y),!Object.keys(w).length){p();return}r.disabled=u.disabled=!0,l.textContent="Saving placement\u2026";try{let j=await v.save(n.id,w);if(j){l.textContent=j;return}p()}catch{l.textContent="Unable to save this placement."}finally{r.disabled=u.disabled=!1}}}),g.research.unavailable.length){let e=a("#researchAvailability");e.textContent=g.research.unavailable.join(" and ")+" research is unavailable. Saved placements are still shown.",e.hidden=!1}return!Object.keys(g.krista.picks).length&&g.digital.length&&(He=!0,gt="order"),di(),Vi(),Ft(),fe(),()=>{T.abort(),h.replaceChildren()}}export{so as mountHeatMap};
