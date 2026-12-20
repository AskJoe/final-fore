function Da(p,h){if(!Number.isSafeInteger(p*1e4)||p<0||!Number.isInteger(p)||!Number.isInteger(h)||h<0||h>1e4)throw new RangeError("Invalid inclusive budget or fee");let v=Math.round(p*1e4/(1e4+h));return{base:v,fee:p-v}}function zt(p){let h=p.noCharge?0:p.amount??(p.rate!=null&&p.quantity!=null?p.rate*p.quantity:null),v=!p.noCharge&&p.inclusiveCapCents!=null&&p.feeBasisPoints!=null?Da(p.inclusiveCapCents,p.feeBasisPoints):null,T=h===null?null:v&&v.base===h?v.fee:Math.round(h*(p.feeBasisPoints??0)/1e4);return{media:h,fee:T,due:h===null||T===null?null:h+T}}function Ea(p){return/jellyfish|\bmntn\b/i.test(p??"")}function Fa(p){return String(p??"").replace(/\S+/g,h=>Ea(h)?/@|https?:\/\/|www\./i.test(h)?"[media partner contact]":h.replace(/jellyfish|\bmntn\b/gi,"media partner"):h)}function Vi(p){if(/\byoutube[\s-]*tv\b/i.test(p))return"YouTube TV";if(/\byoutube\b/i.test(p))return"YouTube Video"}function Ki(p,h=""){if(/^(?:iheart\s*[·:-]?\s*)?core display(?:\s*[·:-]\s*20%\s*retargeting)?$/i.test(String(p).trim()))return"Display";let v=String(p??"").replace(/^\s*mntn\b[\s:·–—-]*|[\s:·–—-]+mntn\b/gi,"").trim();return Vi(p)??Vi(h)??Fa(v||p)}var Ia="https://docs.google.com/spreadsheets/d/1YnEXqlw9dlk9BVd3jYuBDj4lErBohmjFa_uitNLdQp4/edit?gid=0#gid=0",qe=p=>String(p??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),et=p=>qe(p.replace(/\b(?:iheart(?:media)?|mntn|jellyfish|katz radio|nexstar|tegna|locality)\b\s*[·:–-]?\s*/gi,"")),Ha=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}),ye=p=>p==null?"TBD":Ha.format(p/100),Hn=p=>p==null?"TBD":p.toLocaleString("en-US"),In=p=>qe(p.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1")),We=(p,h="due")=>p.reduce((v,T)=>v+(zt(T)[h]??0),0),Wn=p=>Hn(p.reduce((h,v)=>h+(v.impressions??0),0))+(p.some(h=>h.impressions==null)?" + TBD":""),un=(p,h="")=>'<tr class="'+h+'">'+p.map(v=>"<td>"+v+"</td>").join("")+"</tr>";function hn(p,h,v,T=""){return'<table class="'+T+'"><colgroup>'+p.map(B=>'<col style="width:'+B+'%">').join("")+"</colgroup>"+(h.length?"<thead><tr>"+h.map(B=>"<th>"+B+"</th>").join("")+"</tr></thead>":"")+"<tbody>"+v+"</tbody></table>"}var Ui=(p,h,v)=>'<tr class="subtotal"><td colspan="'+(h-2)+'">'+v+"</td><td>"+ye(We(p))+"</td><td>"+Wn(p)+"</td></tr>";function Wa(p){let h=p.map(T=>{let B=T.workbook?.terms||"",te=/Comscore/i.test(B)?"CS":/Nielsen/i.test(B)?"NS":"",D=/Mar(?:ch)?\s*[’']?(?:20)?26\b/i.test(B)?"Mar \u201926":T.media==="Radio"&&/Spring\s*[’']?(?:20)?26\b/i.test(B)?"Spring \u201926 (provisional)":"";return[T.station.split("-")[0],[D,te,D?"":"month unverified",te?"":"source unverified"].filter(Boolean).join(" ")]}),v=new Set(h.map(T=>T[1]));return qe((v.size===1?h[0][1]:[...new Set(h.map(T=>T.join(" ")))].join("  /  "))+"  \xB7  A35\u201364")}function qa(p){let h=p.source?.facts?.find(T=>/^(?:show|program)(?: name| title)?$/i.test(T.label))?.value,v=p.program;if(h&&typeof h=="string"&&!v.includes(h))return et(h+" \xB7 "+v);if(p.media==="Radio"&&/^M-F\s+\d/i.test(v)){let T=Number(v.match(/\d+/)?.[0]);return/^(?:M-F) (?:[1-9]|1[0-2])(?:[ap]|[–-]|\s)/i.test(v)?"<strong>"+(T>=6&&T<10?"Morning drive":T>=10?"Midday":"Afternoon drive")+"</strong><br>"+et(v):et(v)}return et(v)}var Va="@page{size:letter;margin:30pt 35pt}*{box-sizing:border-box}body{font:8.4pt/1.28 Arial,sans-serif;color:#17151a;margin:0}img{width:161pt;display:block;margin:0 auto}h1{font-size:18pt;color:#b17400;margin:8pt 0}h1 small{font-size:9pt;color:#555}header{display:grid;grid-template-columns:15% 19% 17% 19% 30%;font-size:8pt;border-bottom:1px solid #aaa;padding-bottom:8pt}header div{padding-right:4pt}aside{border:1px solid;padding:3pt;font-size:7pt;margin-top:8pt}.accent,a{color:#a10076;font-weight:bold}h2{font-size:12pt;color:#985d00;margin:13pt 0 4pt;break-after:avoid}h2 span{float:right;font-size:8pt;color:#463a32;margin-top:4pt}h3{font-size:9pt;margin:9pt 0 4pt;break-after:avoid}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:7.8pt}thead{display:table-header-group}tr{break-inside:avoid}td,th{text-align:right;padding:4pt 2pt;vertical-align:top;overflow-wrap:anywhere}th{vertical-align:bottom;border-bottom:1px solid #222}td:first-child,th:first-child,.buy tr:not(.subtotal)>:nth-child(2){text-align:left}.buy tr:not(.subtotal)>:nth-child(n+3):nth-child(-n+5),.air tr:not(.subtotal)>:nth-child(6){text-align:center}tbody tr+tr{border-top:1px solid #ddd}.subtotal{color:#945c00;font-weight:bold;break-before:avoid;border-top:1pt solid #222}.subtotal td{text-align:right}.air{font-size:7.4pt}.air tr:not(.subtotal)>:nth-child(3){text-align:right}.air td{padding:3pt 1pt}.summary{width:77%;margin:12pt 0 0 auto;border:1px solid}.summary td,.split td{padding:3pt}.due{margin:4pt 0 12pt auto;width:77%;font-weight:bold;background:#e4b234;padding:5pt;print-color-adjust:exact}.due span{float:right}.lower{display:grid;grid-template-columns:55% 45%;align-items:center}.split{border:1px solid}.sign{display:flex;gap:20pt;margin-top:24pt}.sign div{flex:1;text-align:center;border-top:1px solid;padding:4pt}footer{break-inside:avoid}p{margin:10pt 0 0}.next{break-before:page}.next td{padding:6pt 2pt}.cont{padding:0 0 6pt;border-bottom:1px solid #aaa}.cont span{float:right}small{font-size:7pt;color:#484449}";function $i(p,h,v,T){let B=p.lines,te=B.filter(O=>O.media==="TV"),D=B.filter(O=>O.media==="Radio"),o=B.filter(O=>O.media==="Digital"),C=o.filter(O=>O.feeBasisPoints!=null),y=B.filter(O=>!C.includes(O)),E=We(B),ee=et(v),Q=T?"Draft for client review":"Media placement",L=O=>In(O.start||p.start)+"<br>"+In(O.end||p.end),ae=new Date().toLocaleDateString("en-US",{timeZone:"America/New_York",year:"2-digit",month:"2-digit",day:"2-digit"}),me='<html><head><meta charset="utf-8"><style>'+Va+'</style></head><body><img alt="Final Fore Media" src="'+qe(h)+'"><h1>Media Order &nbsp; <small>'+Q+"</small></h1><header><div><b>"+(T?"Review":"Order")+" Date</b><br>"+(T?ae:In(p.date))+"<aside>Rates are based on availability and are subject to change.</aside></div><div><b>Order No.</b><br>"+qe(p.number||"Unassigned")+"<br><br><b>Terms</b><br>"+qe(p.terms)+'</div><div><b>Total Due</b><br><b class="accent">'+ye(E)+"</b><br><br><b>Impressions</b><br>"+Wn(B)+"</div><div><b>Client</b><br>Topco Weed Man<br><br><b>Market</b><br>"+ee+"</div><div><b>Final Fore Media</b><br><b>Broadcast \u2013 Sarah Silva</b><br>Sarah@finalforemedia.com<br><br><b>Digital \u2013 Nicole Dotson</b><br>Nicole@finalforemedia.com</div></header>";for(let O of[D,te]){if(!O.length)continue;let Z=O===te,Ve=Z?"TV":"Radio";me+="<h2><span>"+Wa(O)+"</span>Broadcast "+Ve+"</h2>";let N=Z?[10,18,8,6,6,6,10,5,7,6,9,9]:[12,21,8,6,7,6,10,6,6,9,9];me+=hn(N,["Station","Program / time",":30 rate","Run<br>days","Spots<br>/ wk","Sched.<br>wks","Start / end","Spots",...Z?["CPM"]:[],"Aud.<br>(000s)","Total $","IMPs"],O.map(M=>{let b=M.workbook?.weekly?.split(" ").filter(Boolean)||[],q=new Set(b).size>1,ke=M.workbook?.approved?.schedule?.match(/1\/week × (\d+) at \$(\d+(?:\.\d+)?)\b/g)?.map(I=>I.split(" at $")).map(([I,pe])=>[Number(I.split("\xD7 ")[1]),Number(pe)]),le=ke&&ke.length>1&&ke.reduce((I,[pe,ue])=>I+pe*ue*100,0)===We([M])&&ke.reduce((I,[pe])=>I+pe,0)===M.quantity;return un([et(M.station.split(" ")[0]),qa(M)+(q?"<br><small>Weekly "+qe(b.join(" / "))+"</small>":""),le?ke.map(([I,pe])=>I+" \xD7 "+ye(pe*100)).join("<br>"):ye(M.rate),qe(M.days.startsWith("Sun ")?"Su":M.days),le?1:q?"Var.":M.spotsPerWeek??b[0]??"",M.weeks??(le?M.quantity:""),L(M),M.quantity??"",...Z?[M.impressions?ye(We([M])*1e3/M.impressions):"TBD"]:[],M.audience?String(M.audience/1e3):M.quantity&&M.impressions?String(+(M.impressions/M.quantity/1e3).toFixed(3)):"",ye(We([M])),Hn(M.impressions)])}).join("")+Ui(O,N.length,Ve.toUpperCase()+" TOTAL"),"air buy")}let be=!!(D.length+te.length)&&o.length>0;be&&(me+='<section class="next"><div class="cont"><span>'+Q+" \xB7 "+qe(p.number)+"</span><b>Topco Weed Man &nbsp; / &nbsp; "+ee+"</b></div>"),o.length&&(me+="<h2>Digital buys</h2>");for(let O of[o.filter(Z=>y.includes(Z)),C]){if(!O.length)continue;let Z=O===C,Ve=Z?"Net":"Gross";me+="<h3>"+Ve+" digital</h3>"+hn([19,18,8,5,12,10,9,10,9],["Placement","Format","Run days","Wks","Start / end",Z?"Media":"",Z?"Fee":"","Total $","IMPs"],O.map(N=>{let M=Ki(N.program,N.station),b=/^Display$/i.test(M),q=Math.ceil(((Date.parse(N.end||p.end)-Date.parse(N.start||p.start))/864e5+1)/7),R=zt(N);return un(["<strong>"+et(M)+"</strong>",et(N.format.replace(" (confirm)"," (proposed)"))+(b?"<br>Prospecting 80%, Retargeting 20%":""),qe(N.days),N.days==="Event dates"||!q?"\u2014":q,L(N),Z?ye(R.media):"",Z?ye(R.fee)+"<br><small>"+(N.feeBasisPoints??0)/100+"%</small>":"",ye(R.due),Hn(N.impressions)])}).join("")+Ui(O,9,Ve.toUpperCase()+" DIGITAL TOTAL"),"buy")}return me+="<footer>"+hn([30,17,16,18,19],["Summary","Media","Mgmt fee","Total","IMPs"],[y,C,B].map((O,Z)=>un([["Gross total","Net total","Combined total"][Z],ye(We(O,"media")),ye(We(O,"fee")),ye(We(O)),Wn(O)],Z===2?"accent":"")).join(""),"summary")+'<div class="due"><span>'+ye(E)+'</span>TOPCO TOTAL DUE</div><div class="lower"><div><a href="'+Ia+'">Verify the 2027 ZIP codes for '+ee+"</a><p>I confirm the service ZIP codes for this market are correct.</p>Initials ______________</div>"+hn([45,32,23],[],[te,D,o,B].map((O,Z)=>un([["TV","Radio","Digital","Media incl. fees"][Z],ye(We(O)),(E?100*We(O)/E:0).toFixed(2)+"%"],Z===3?"accent":"")).join(""),"split")+"</div>"+(T?"<p>Please review the proposed placements and budget. Final Fore Media will provide the final order for signature after review.</p>":"")+'<div class="sign"><div>'+(T?"Signature on final order":"Signature")+"</div><div>Date</div></div></footer>",me+(be?"</section>":"")+"</body></html>"}function qn(p){let h=0,v=!1;for(let T of p){let{due:B}=zt(T);h+=B??0,T.quantity&&B===null&&(v=!0)}return{amount:h,unpriced:v}}function Qi(p,h,v,T,B){let te=$i(p,h,v,!1),D=new DOMParser().parseFromString(te,"text/html");if(D.title="Client Media Order",D.body.className="",qn(p.lines).unpriced)for(let E of D.querySelectorAll("header .accent, .due > span"))E.append(" + TBD");let o=D.createElement("style");o.textContent=T,D.head.append(o);for(let E of D.querySelectorAll("header div:nth-child(3) b:last-of-type, .summary th:last-child, .buy th:last-child"))E.textContent="TOTAL IMPs";let C=[p.lines.filter(E=>E.media==="Radio"),p.lines.filter(E=>E.media==="TV")].filter(E=>E.length);D.querySelectorAll(".air.buy").forEach((E,ee)=>{E.tHead.rows[0].cells[6].textContent="START / END";let Q=!1;Array.from(E.tBodies[0].rows).slice(0,-1).forEach((ae,me)=>{let be=C[ee][me],{start:O,end:Z}=be,Ve=M=>M.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1");ae.cells[6].replaceChildren(Ve(O),D.createElement("br"),Ve(Z));let N=B.get(be.id);for(let{kind:M,column:b,label:q}of[{kind:"rate",column:2,label:"Edit rate"},{kind:"spots",column:7,label:"Schedule spots"}]){let R=N?.[M];if(R==null)continue;let ke=ae.cells[b],le=D.createElement("button");if(le.type="button",le.className="order-edit",le.dataset.orderEdit=M,le.dataset.orderOffer=String(R),le.setAttribute("aria-label",q+" for "+be.station+" \xB7 "+be.program),le.append(...ke.childNodes),!le.textContent?.trim()){let I=D.createElement("span");I.className="order-edit-empty",I.textContent="Set",le.append(I)}if(ke.append(le),M==="rate"&&N?.target){let I=D.createElement("button");I.type="button",I.className="order-negotiation",I.dataset.orderEdit=M,I.dataset.orderOffer=String(R),I.title="Proposed negotiated rate "+N.target+" \xB7 Pending approval",I.setAttribute("aria-label",I.title+" for "+be.station+" \xB7 "+be.program+". Open rate editor."),I.textContent="\u24D8",ke.append(I)}}be.quantity&&zt(be).due===null&&(ae.cells[ae.cells.length-2].textContent="TBD",Q=!0)});let L=E.tBodies[0].rows[E.tBodies[0].rows.length-1];Q&&L.cells[L.cells.length-2].append(" + TBD")});let y=[15,19.1,10.4,8.6,12.3,8.4,7.5,9.2,9.5];for(let E of D.querySelectorAll("table.buy:not(.air)")){E.querySelectorAll("col").forEach((ee,Q)=>{ee.style.width=y[Q]+"%"});for(let ee of E.tBodies[0].rows){if(ee.classList.contains("subtotal"))continue;let[Q,L]=ee.cells;Q.textContent==="YouTube TV"&&ee.classList.add("youtube"),Q.textContent==="YouTube Video"&&/^In-stream\s*[/,]/i.test(L.textContent??"")&&(L.textContent="In-stream, in-feed + Shorts"),Q.textContent==="Display"&&/300[×x]250.*160[×x]600.*728[×x]90.*320[×x]50/.test(L.textContent??"")&&L.replaceChildren("Ad Sizes: 300\xD7250, 160\xD7600,",D.createElement("br"),"728\xD790, 320\xD750",D.createElement("br"),"Prospecting 80%, Retargeting 20%")}}return"<!doctype html>"+D.documentElement.outerHTML}function _i(p){return JSON.stringify([p.medium,p.station,p.medium==="TV"?p.program:"",p.start,p.end,p.rotation])}function Gi(p){let h=new Map;for(let v of p){if(!v.quoteStart||!v.quoteEnd||v.rate==null||v.status==="Excluded")continue;let T=_i(v);h.has(T)||h.set(T,[]),h.get(T).push(v)}return h}function Vn(p,h,v,T,B){if(B||p.quoteStart<=h&&h<=p.quoteEnd&&p.days.includes(v))return p;let te=(T.get(_i(p))??[]).filter(o=>o.quoteStart<=h&&h<=o.quoteEnd&&o.days.includes(v)),D=te[0];return D&&te.every(o=>o.rate===D.rate&&o.audience===D.audience)?D:null}function Xi(p,h,v,T,B){let te=new Map;function D(C,y,E,ee){if(!y)return;let Q=C?.id??null;te.has(Q)||te.set(Q,{tier:C,count:0,weekly:v.map(()=>0),dates:[],days:new Set});let L=te.get(Q);L.count+=y,E!=null&&(L.weekly[E]+=y);for(let{date:ae,day:me}of ee)L.dates.push(ae),L.days.add(me)}v.forEach((C,y)=>{let E=C.flatMap((L,ae)=>L&&p.days.includes(ae)?[{date:L,day:ae,tier:Vn(p,L,ae,T,B)}]:[]);for(let L of E)D(L.tier,h[L.date],y,[L]);let ee=E[0]?.tier,Q=ee&&E.every(({tier:L})=>L&&L.rate===ee.rate&&L.audience===ee.audience)?ee:null;D(Q,h["week:"+y],y,E)}),D(B?p:null,h.unplaced,null,[]);let o=[...te.values()];return{lines:o,amount:o.reduce((C,y)=>C+(y.tier?.rate??0)*y.count,0),unpriced:o.reduce((C,y)=>C+(y.tier?.rate==null?y.count:0),0),impressions:o.reduce((C,y)=>C+Math.round((y.tier?.audience??p.audience??0)*y.count),0)}}function no(p,h,v){let T=new AbortController,{signal:B}=T,te={template:`<div class="heat-map">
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
    <div class="switch" role="group" aria-label="Programs contributing to heat">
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
#week.availability #grid .cell.empty,.heatPart.faint{background-color:color-mix(in srgb,var(--heat) 23%,transparent);color:#4c4259;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--heat) 45%,transparent)}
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
`},D=String(h.market).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");p.innerHTML="<style>"+te.style+'</style><div id="heat-map-surface">'+te.template.replace(/\bAustin\b/g,()=>D)+"</div>";let o=e=>p.querySelector(e),C=e=>Array.from(p.querySelectorAll(e)),y=h.cards,E=y,ee=new Map(y.map(e=>[e.id,{rate:e.rate,cpm:e.cpm}])),Q=h.market,L=Object.values(h.krista.picks).some(e=>e.pending),ae=e=>xe(e,"unplaced"),me=e=>new Set(e.map(t=>z(t).row)).size,be=e=>new Set(e.map(t=>z(t)?"line:"+z(t).row:t.id)).size;L&&o("#heat-map-surface").classList.add("tiered");let O=e=>z(e)?.timing||e.band||(e.tieredQuote&&e.quoteStart&&e.quoteEnd?Se(e.quoteStart)+"\u2013"+Se(e.quoteEnd):""),Z=e=>O(e)?'<small class="frequency">'+b(O(e))+"</small>":"",Ve=(e,t)=>Math.round(t*e.audience),N=e=>y.indexOf(e),M=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],b=e=>String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),q=e=>e==null?"N/A":Math.round(e).toLocaleString("en-US"),R=(e,t=!1)=>e==null?"Unknown":(e/100).toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:t||e%100?2:0,maximumFractionDigits:2}),ke=(e,t)=>t?(e===t?"100":(100*e/t).toFixed(1).replace(/\.0$/,""))+"%":"0%",le=e=>Math.floor(e/60)+"h"+(e%60?" "+e%60+"m":""),I=e=>(Math.floor(e/60)%12||12)+(e%60?":"+String(e%60).padStart(2,"0"):"")+(e%1440>=720?" PM":" AM"),pe=(e,t)=>I(e).replace(Math.floor(e/720)===Math.floor(t/720)?/ [AP]M$/:/^$/,"")+"\u2013"+I(t),ue=e=>e.days.length?(e.days.length===5?"Mon\u2013Fri":e.days.length===7?"Daily":e.days.map(t=>M[t]).join(", "))+" "+pe(e.start,e.end):"Time window unavailable",Kn=e=>e.toLowerCase().replace(/\b[a-z]/g,t=>t.toUpperCase()).replace(/\b(nbc|abc|gma|kvue|kxan)\b/gi,t=>t.toUpperCase());function Yi(e){return e.medium==="Radio"?e.genre||"Radio":Kn(e.program.replace(/^(KXAN|KVUE|KFOR|KOCO) +/,"").replace(/\b(?:SUN(?:DAY)?|SAT(?:URDAY)?|M-F)\b/g,"").replace(/\b(?:AT )?\d{1,4}(?:A|P)M?\b/g,"").replace(/\s*-\s*$/,"").replace(/\s+/g," ").trim()).replace("Today Shw","Today Show").replace(/ At [0-9]+$/,"")||e.program}function Un(e){return z(e)?.station||e.station}function gn(e){if(e.medium==="Radio"){let n=e.program.trim();return n&&n!==e.slot.trim()?n:e.genre||"Radio"}let t=e.program.trim();return t&&t===t.toUpperCase()?Kn(t).replace(/\b(KFOR|KWTV|KOCO|KOKH|NWTV|KTBC|KBVO|KNVA|KEYE|KXAN|KVUE|CBS|NBC|ABC|PBS|FOX)\b/gi,n=>n.toUpperCase()):t||e.station}let oe=e=>Un(e)+" \xB7 "+gn(e),X=!0,z=e=>h.krista.picks[e.id],Re=e=>X&&!!z(e),Zi='<span class="orderLabel">Order</span>',$n=e=>e.medium==="Radio"?e.station+" \xB7 "+e.genre:oe(e),tt=e=>e.medium==="Radio"&&!!z(e)&&e.days.length===5&&z(e).spots>0&&z(e).weekly.length>0&&z(e).weekly.every(t=>t===5),mn=e=>z(e).timing?z(e).spots+" spots \xB7 "+z(e).timing:tt(e)?"1 each weekday \xB7 5 per week \xB7 35 total":z(e).spots+" spots \xB7 "+z(e).weekly.join(" / ")+" by week",Qn=e=>Q+" order \xB7 "+$n(e)+" \xB7 "+ue(e)+" \xB7 "+mn(e),Ji={filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>'},_n=(e,t=16)=>'<svg aria-hidden="true" width="'+t+'" height="'+t+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+Ji[e]+"</svg>";for(let e of C("i[data-icon]"))e.outerHTML=_n(e.dataset.icon);let ea='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.6 15.3 8l7.2 1.1-5.2 5.1 1.3 7.2-6.6-3.3-6.6 3.3 1.3-7.2L1.5 9.1 8.7 8z"/></svg>',Gn=e=>new Date(Date.parse(h.campaign.start)+864e5*e).toISOString().slice(0,10),Xn=(Date.parse(h.campaign.end)-Date.parse(h.campaign.start))/864e5+1,Se=e=>Number(e.slice(5,7))+"/"+Number(e.slice(8)),F=Array.from({length:Math.ceil(Xn/7)},(e,t)=>M.map((n,i)=>t*7+i<Xn?Gn(t*7+i):null)),ft=e=>"W"+(e+1)+" \xB7 "+Se(F[e][0])+"\u2013"+Se(F[e].filter(Boolean).at(-1)),Lt=F.map((e,t)=>Object.values(h.krista.picks).some(n=>!n.pending&&e[0]>=n.start&&e[0]<=n.end)?t:-1).filter(e=>e>=0),Yn=Se(F[0][0])+"\u2013"+Se(F.at(-1).filter(Boolean).at(-1))+" \xB7 "+h.year,At=e=>K.dates[e.id]||{},xe=(e,t)=>At(e)[t]||0,nt=e=>"week:"+e,Ot=(e,t)=>xe(e,nt(t)),Vt=(e,t)=>Ot(e,t)+A(F[t],n=>xe(e,n)),Kt=e=>A(Object.values(At(e)),t=>t),Nt=()=>y.filter(e=>si(e)&&Kt(e)),Zn=Gi(y),it=(e,t=At(e))=>Xi(e,t,F,Zn,!!z(e)),Pt=(e,t)=>t?e?R(e,!0)+" + TBD":"TBD":R(e,!0),Ae="map",he=null,j=()=>Ae==="campaign",Ke=(e,t)=>z(e)?.pending?0:z(e)?.weekly[(Date.parse(F[t][0])-Date.parse(z(e)?.start))/6048e5]||0;function ta(e,t){let n=e.length===5?t%5===4?[0,1,3,4,2]:t%5===2?[1,3,0,2,4]:[0,2,4,1,3]:e.map((a,l)=>l),i={};return n.forEach((a,l)=>{let s=Math.floor(t/e.length)+ +(l<t%e.length);s&&(i[e[a]]=s)}),i}function Jn(){let e={};for(let t of y.filter(z)){if(e[t.id]={},z(t).pending){e[t.id].unplaced=z(t).spots;continue}F.forEach((n,i)=>{let a=Ke(t,i);if(a)if(tt(t))for(let l of t.days)e[t.id][n[l]]=1;else t.days.length===1?e[t.id][n[t.days[0]]]=a:e[t.id][nt(i)]=a})}return e}let bt=!1;function na(e){let t=Math.max(1,...e.flatMap(i=>F.map((a,l)=>Vt(i,l)*Oe(i)))),n=e.map(i=>it(i).lines);return'<div class="programScroll"><div class="programMatrix'+(e.length?"":" emptySchedule")+'" role="group" aria-label="Weekly spot counts"><b>Week of</b>'+e.map(i=>'<button class="colName" data-line="'+N(i)+'" title="'+b(oe(i)+" \xB7 "+ue(i)+" \xB7 "+R(i.rate))+'"><strong>'+b(Un(i))+'</strong><small class="scheduleTitle">'+b(gn(i))+"</small><small>"+b(ue(i))+"</small>"+(L?"<small>"+R(i.rate)+"</small>":"")+"</button>").join("")+"<b>Spots</b>"+(X?'<b title="Original weekly spot totals">Order</b>':"")+(e.some(ae)||X&&ce.some(i=>z(i)?.pending)?'<b class="openWeeks">Week TBD</b>'+e.map(i=>'<button class="slot openWeeks" data-line="'+N(i)+'" title="Assign weeks for '+b(oe(i))+'">'+(ae(i)||"\xB7")+"</button>").join("")+'<b class="openWeeks">'+A(e,ae)+"</b>"+(X?'<b class="compareK">'+A(ce,i=>z(i)?.pending?z(i).spots:0)+"</b>":""):"")+F.map((i,a)=>{let l=e.map(s=>Vt(s,a));return'<button class="weekKey '+(Lt.includes(a)?"base":"")+'" data-week="'+a+'"><strong>W'+(a+1)+"</strong> "+Se(i[0])+"</button>"+e.map((s,g)=>{let u=l[g],r=Ke(s,a),d=A(n[g],m=>(m.tier?.rate??0)*m.weekly[a]),c=A(n[g],m=>m.tier?.rate==null?m.weekly[a]:0);return'<button data-line="'+N(s)+'" data-period="'+a+'" class="slot '+(u?"booked":"")+(X&&r?" outlined":"")+'" title="'+b(oe(s)+" \xB7 "+ft(a)+" \xB7 "+u+" spots this week \xB7 "+Pt(d,c)+(X?" \xB7 Original "+r:""))+'" style="'+Xt(u*Oe(s)*2/t)+'">'+(u?u+'<span class="wkUnit">/wk</span>':"")+"</button>"}).join("")+'<button class="weekTotal" data-week="'+a+'">'+A(l,s=>s)+"</button>"+(X?'<b class="compareK">'+(A(ce,s=>Ke(s,a))||"\xB7")+"</b>":"")}).join("")+"</div></div>"}function Bt(e,t=null){if(lt(),$e=!1,e!=="shows"&&(Ct="heat"),e==="shows"&&Ae==="map"&&Te){let n=fe.find(i=>i.key===Te);n&&(Pn=_,re=null,pt=n.start,Mt=n.day)}Ae=e,he=t,Te=null,o("#list").scrollTop=0,o("#grid").scrollTop=0,ge()}o("#flightName").textContent="Campaign \xB7 "+F.length+" weeks",o("#views").onclick=e=>{let t=e.target.closest("[data-view]")?.dataset.view;t&&(t==="order"?(Ae==="shows"&&(Ae="map"),Ct="order",ge()):Bt(t),t!=="shows"&&getComputedStyle(o("#paneDivider")).display==="none"?ei(o("#previewPane")):window.scrollTo({top:0,behavior:"instant"}))};function ei(e){let t=o(".heat-map-header"),n=parseFloat(getComputedStyle(t).top)+t.getBoundingClientRect().height+8;window.scrollBy({top:e.getBoundingClientRect().top-n,behavior:"instant"})}o("#returnWeeks").onclick=()=>Bt("campaign"),o("#weekSelect").innerHTML=F.map((e,t)=>'<option value="'+t+'">'+ft(t)+"</option>").join(""),o("#weekSelect").onchange=e=>Bt("campaign",+e.target.value),o("#screen").onchange=()=>{It(),ge()};function ti(){let e=Nt().sort((m,f)=>(z(m)?.row??99)-(z(f)?.row??99)),t=ce.filter(Re),n=F.map((m,f)=>m.map((w,k)=>{let W=e.filter(ie=>xe(ie,w)),Y=A(W,ie=>xe(ie,w)),H=A(W,ie=>xe(ie,w)*Oe(ie));return{date:w,n:Y,score:H,rows:W,i:f,j:k}})),i=Math.max(2,...n.flat().map(m=>m.score)),a=F.map((m,f)=>A(e,w=>Vt(w,f))),l=e.map(m=>it(m)),s=Pt(A(l,m=>m.amount),A(l,m=>m.unpriced)),g=A(l,m=>m.impressions),u=A(e,ae),r=e.filter(m=>m.status!=="Eligible"),d=[[L?"Dated weeks":"Active weeks",a.filter(Boolean).length+" <small>of "+F.length+"</small>"],["Spots",q(A(a,m=>m)+u)],["Est. impressions",q(g)+(e.some(m=>!m.audience)?"<small> known only</small>":"")],["Broadcast cost",s]];o("#metrics").innerHTML=d.map(([m,f])=>'<div class="metric"><span>'+m+"</span><b>"+f+"</b></div>").join(""),o("#campaign").innerHTML='<div class="bar calendarHead"><div class="switch"><button data-mode="program" aria-pressed="'+!bt+'">By program</button><button data-mode="day" aria-pressed="'+bt+'">By day</button></div><button id="manage" class="link">Scheduled lines ('+e.length+")</button></div>"+(bt?'<div class="weekMatrix '+(X?"withK":"")+'"><b>Week of</b>'+M.map(m=>"<b>"+m+"</b>").join("")+'<b title="Weekly spots without assigned weekdays">Open</b><b>Spots</b>'+(X?'<b title="Order spots per week">Order</b>':"")+n.map((m,f)=>{let w=A(t,k=>Ke(k,f));return'<button class="weekKey '+(Lt.includes(f)?"base":"")+'" data-week="'+f+'" title="Open '+ft(f)+'"><strong>W'+(f+1)+"</strong> "+Se(m[0].date)+"</button>"+m.map(k=>{if(!k.date)return'<span aria-hidden="true"></span>';let W=M[k.j]+" "+Se(k.date)+" \xB7 "+k.n+" spots"+k.rows.map(Y=>" \xB7 "+oe(Y)+" \xD7 "+xe(Y,k.date)).join("");return'<button class="slot '+(k.n?"booked":"")+'" data-viewday="'+k.j+'" data-week="'+f+'" style="'+Xt(k.score*2/i)+'" title="'+b(W)+'" aria-label="'+b(W)+'"><small>'+Number(k.date.slice(8))+"</small><b>"+(k.n||"")+"</b></button>"}).join("")+'<button class="openSpots" data-openweek="'+f+'">'+(A(e,k=>Ot(k,f))||"\xB7")+'</button><button class="weekTotal" data-week="'+f+'">'+a[f]+"</button>"+(X?'<b class="compareK">'+(w||"\xB7")+"</b>":"")}).join("")+"</div>":na(e));let c=o(".programMatrix");if(c){let m=e.length?[L?"65px":"83px","repeat("+e.length+", minmax(124px,1fr))",L?"34px":"46px"]:["minmax(88px,1fr)","minmax(50px,1fr)"];X&&m.push(e.length?"42px":"minmax(50px,1fr)"),c.style.gridTemplateColumns=m.join(" ")}o("#manage").onclick=()=>fn(e),o("#readout").innerHTML=u?"<strong>"+u+" spots need weeks</strong> \xB7 Included in totals. "+(bt?"Choose Scheduled lines to assign weeks.":"Click a Week TBD count to assign dates."):e.length?(bt?"<strong>Daily spots</strong> \xB7 Open counts spots without a specified weekday. Select a date to edit it.":"<strong>Spots per week</strong> \xB7 Click a count to edit or a week to see the hourly map. Empty weeks have no broadcast.")+(r.length?" "+r.length+" need review.":""):"<strong>No "+(_==="Both"?"broadcast":b(_))+" spots scheduled.</strong> Choose Schedule spots on an offer.",o("#source").innerHTML=L?"<span>Pink marks dated order weeks. Open counts have a week but no weekday.</span><span>Local draft \xB7 "+_+"</span>":"<span>Pink marks the original broadcast weeks."+(X?" Order shows the original weekly totals.":"")+"</span><span>Local draft \xB7 "+_+"</span>"}o("#campaign").onclick=e=>{if(e.target.dataset.openweek!=null){fn(Nt().filter(l=>Ot(l,+e.target.dataset.openweek)));return}let t=e.target.closest("[data-mode]");if(t){bt=t.dataset.mode==="day",ti();return}let n=e.target.closest("[data-line]");if(n){at(y[+n.dataset.line],{period:n.dataset.period==null?null:+n.dataset.period});return}let i=e.target.closest("[data-week]");if(!i)return;let a=Number(i.dataset.week);i.dataset.viewday==null?Bt("campaign",a):ia(a,+i.dataset.viewday)};function fn(e){Ze("Scheduled lines \xB7 "+_,e.length?"<p>Choose a program to edit its dates. Research filters do not remove scheduled spots.</p><table><tr><th>Program</th><th>Weekly spots</th><th>Spots</th><th>Cost</th></tr>"+e.map(t=>{let{amount:n,unpriced:i}=it(t);return'<tr><td><button class="link" data-edit="'+N(t)+'">'+b(oe(t))+"</button><small>"+ue(t)+" \xB7 "+b(t.status)+"</small></td><td>"+(ae(t)?ae(t)+" need weeks \xB7 ":"")+F.map((a,l)=>Vt(t,l)).join(" / ")+"</td><td>"+Kt(t)+"</td><td>"+Pt(n,i)+"</td></tr>"}).join("")+"</table>":"<p>Choose Schedule spots on an offer or click a calendar date.</p>",[["Close",je]]);for(let t of C("[data-edit]"))t.onclick=()=>at(y[+t.dataset.edit])}function ia(e,t){let n=F[e][t],i=ce.filter(a=>a.days.includes(t)&&a.status!=="Excluded"&&(xe(a,n)||Rt.includes(a))).sort((a,l)=>xe(l,n)-xe(a,n)||a.start-l.start||l.audience-a.audience);Ze(M[t]+" "+Se(n)+" \xB7 Week "+(e+1),"<p>Scheduled lines first, then checked offers that air on this weekday. Choose one to review the date and quantity.</p>"+(i.length?"<table><tr><th>Program</th><th>Time</th><th>Rate</th><th>Spots</th><th></th></tr>"+i.map(a=>"<tr><td>"+b(oe(a))+"<small>"+b(a.status)+"</small></td><td>"+ue(a)+"</td><td>"+R(a.rate)+"</td><td>"+xe(a,n)+'</td><td><button class="link" data-daily="'+N(a)+'">'+(xe(a,n)?"Edit":"+ Add")+"</button></td></tr>").join("")+"</table>":"<p>No checked, schedulable programs. Check your filters or select a different day.</p>"),[["Back",je],["See week",()=>{je(),Bt("campaign",e)},!0]]);for(let a of C("[data-daily]"))a.onclick=()=>at(y[+a.dataset.daily],{preferred:n})}function at(e,{preferred:t,period:n=null,session:i=new Map,includeInOrder:a=se(e)}={}){if(e.fixed){Ze("Saved placement","<p>Use Edit order above the heat map to change this placement.</p>",[["Close",je]]);return}if(e.fixed||e.status==="Excluded")return Me(e);let l=i.get(e.id)??{offer:e,assignments:{...At(e)},included:a},s=l.assignments;if(i.set(e.id,l),t&&!s[t]){s[t]=1;let x=nt(F.findIndex(S=>S.includes(t)));s[x]?s[x]--:s.unplaced&&s.unplaced--}let g=x=>x.filter((S,P)=>S&&e.days.includes(P)),u=F.map((x,S)=>'<option value="'+S+'">'+ft(S)+"</option>").join(""),r=z(e),d=r?[e]:y.filter(x=>x===e||x.station===e.station&&x.medium===e.medium&&(e.medium==="Radio"||x.program===e.program)&&!z(x)&&!x.fixed&&x.status!=="Excluded"&&x.days.length),c=d.map(x=>'<option value="'+N(x)+'" '+(x===e?"selected":"")+">"+b(ue(x)+" \xB7 "+R(x.rate,!0)+" \xB7 "+(x.flight||"Dates unconfirmed"))+"</option>").join(""),m=F.map((x,S)=>'<strong class="'+(S===n?"target ":"")+((L?Ke(e,S)>0:Lt.includes(S))?"base":"")+'">'+ft(S)+"</strong>"+x.map((P,U)=>{if(!P||!e.days.includes(U))return'<span class="na">\xB7</span>';let $=M[U]+" "+Se(P)+" spots",He=Vn(e,P,U,Zn,!!r),de=He?R(He.rate,!0):"Rate TBD";return'<label class="scheduledDate"><input type="number" min="0" step="1" placeholder="0" data-date="'+P+'" title="'+$+" \xB7 "+de+' per spot" aria-label="'+$+'" class="'+(P===t?"target":"")+'">'+(He?.rate===e.rate?"":'<small class="dateRate">'+de+"</small>")+"</label>"}).join("")+(e.days.length>1?'<input type="number" min="0" step="1" placeholder="0" data-date="'+nt(S)+'" aria-label="Open spots for week '+(S+1)+'">':'<span class="na">\xB7</span>')+'<b id="sum'+S+'"></b>'+(r?'<small class="compareK">'+(Ke(e,S)||"\xB7")+"</small>":"")).join("");Ze("Schedule \xB7 "+oe(e),"<p>"+b(ue(e))+(tt(e)?" \xB7 <b>1 each weekday \xB7 5 per week</b>":"")+" \xB7 "+R(e.rate,!0)+" per spot \xB7 Submitted flight "+b(e.flight||"Dates unconfirmed")+"</p>"+(d.length>1?'<label class="scheduleQuote">Station quote <select id="scheduleQuote">'+c+"</select></label>":"")+'<label class="scheduleIncluded"><input id="scheduleIncluded" type="checkbox" '+(l.included?"checked":"")+"> Include this quote in the order preview</label>"+(e.status==="Eligible"?"":'<p class="note">Research draft only \xB7 '+b(e.status)+" \xB7 "+b(e.why.join(". "))+"</p>")+(r?.pending?'<div class="pendingEdit"><label>Week TBD <input type="number" min="0" step="1" data-date="unplaced" placeholder="0"></label><span>Order \xB7 '+r.timing+"<br>Adding spots to weeks draws from this count first.</span></div>":"")+'<div class="applyLine"><label>Spots / week<input type="number" min="0" step="1" id="pace" value="'+(r?.pending?r.weekly[0]:e.medium==="TV"?1:5)+'"></label><label>From<select id="fromW">'+u+'</select></label><label>Through<select id="toW">'+u+'</select></label><label>Repeat<select id="skip"><option value="1">Weekly</option><option value="2">Every other week</option></select></label><button class="secondary" id="fill">Fill weeks</button></div><div class="bar"><small>Open spots have no weekday set. Enter a day to assign them.</small><div class="inline">'+(r?'<button class="link" id="matchK">Use order counts</button>':"")+'<button class="link" id="zero">Clear dates</button></div></div><div class="editMatrix '+(r?"withK":"")+'"><b>Week</b>'+M.map(x=>"<b>"+x+"</b>").join("")+'<b title="Spots without a specified weekday">Open</b><b>Total</b>'+(r?'<b title="Order spots per week">Order</b>':"")+m+'</div><div id="estimate"></div><p id="timing"></p><small>Checked offers update the order preview when you save the schedule.</small>',[["Cancel",je],["Save schedule",ie,!0]]);let f=C("[data-date]"),w=o("#actions .primary");if(o("#toW").value=String(Lt.at(-1)??F.length-1),r?.pending)for(let x of[o("#fromW"),o("#toW")])x.insertBefore(new Option("Choose week",""),x.firstChild),x.value="";else r&&L&&(o("#fromW").value=String(F.findIndex((x,S)=>Ke(e,S))),o("#toW").value=String(F.findLastIndex((x,S)=>Ke(e,S))));if(t||he!=null||n!=null){let x=t?F.findIndex(S=>S.includes(t)):n??he;o("#fromW").value=o("#toW").value=String(x)}function k(){let x=f.every(G=>G.validity.valid&&(G.value===""||Number.isSafeInteger(G.valueAsNumber))),S=F.map((G,mt)=>{let pn=A(G,Ra=>s[Ra]||0)+(s[nt(mt)]||0),qi=o("#sum"+mt);return qi.textContent=pn,qi.classList.toggle("attention",!!pn&&e.medium==="Radio"&&pn<5),pn}),P=A(S,G=>G)+(s.unplaced||0),U=it(e,s),$=Nt().filter(G=>!i.has(G.id)).map(G=>it(G));for(let G of i.values())$.push(it(G.offer,G.assignments));let He=Pt(U.amount,U.unpriced),de=Pt(A($,G=>G.amount),A($,G=>G.unpriced));w.disabled=!x||!Number.isSafeInteger(P)||!Number.isSafeInteger(U.amount);let cn=S.filter(Boolean).length;o("#estimate").innerHTML="<b>"+q(P)+" "+(P===1?"spot":"spots")+" \xB7 "+cn+" "+(cn===1?"week":"weeks")+(s.unplaced?" assigned \xB7 "+s.unplaced+" TBD":"")+"</b><span>"+q(U.impressions)+" est. impressions</span><b>"+He+" line</b><span>"+de+" "+(_==="Both"?"broadcast":_)+" draft</span>";let Qe=[];(!x||!Number.isSafeInteger(P)||!Number.isSafeInteger(U.amount))&&Qe.push("Enter whole, nonnegative spot counts within range."),e.medium==="Radio"&&S.some(G=>G>0&&G<5)&&Qe.push("Radio needs at least five spots per active week."),!L&&S.some((G,mt)=>G>0&&!Lt.includes(mt))&&Qe.push("Extends beyond the original broadcast weeks."),s.unplaced&&Qe.push(s.unplaced+" spots still need a week."),r?.pending&&P!==r.spots&&Qe.push("Draft quantity changed from "+r.spots+" to "+P+" spots."),e.band&&S.some((G,mt)=>G&&(e.band==="Feb 1\u2013Mar 28"&&F[mt][0]>"2027-03-28"||e.band==="Mar 29\u2013May 30"&&F[mt][0]<"2027-03-29"))&&Qe.push("Confirm the applicable rate for the selected weeks."),U.unpriced&&Qe.push(q(U.unpriced)+(U.unpriced===1?" spot needs":" spots need")+" a confirmed rate."),e.audience||Qe.push("No usable audience estimate."),o("#timing").textContent=Qe.join(" ")||"Confirm inventory and rate validity before buying."}let W=o("#scheduleQuote");o("#scheduleIncluded").onchange=x=>{l.included=x.currentTarget.checked},W&&(W.onchange=()=>{if(w.disabled){W.value=String(N(e));return}let x=y[Number(W.value)];je(),at(x,{session:i})});function Y(){for(let x of f)x.value=s[x.dataset.date]||"";k()}function H(x,S){let P=g(F[x]);P.forEach(U=>s[U]=0),s[nt(x)]=0,Object.assign(s,ta(P,S))}o("#fill").onclick=()=>{let x=+o("#fromW").value,S=+o("#toW").value,P=o("#pace");if(!o("#fromW").value||!o("#toW").value||x>S||!P.value||!P.validity.valid||!Number.isSafeInteger(P.valueAsNumber)){o("#timing").textContent="Check your week range and spots per week.";return}let U=A(Object.values(s),$=>$);for(let $=x;$<=S;$++)H($,($-x)%Number(o("#skip").value)===0?P.valueAsNumber:0);s.unplaced&&(s.unplaced=Math.max(0,s.unplaced-Math.max(0,A(Object.values(s),$=>$)-U))),Y()},o("#zero").onclick=()=>{let x=A(Object.values(s),S=>S);F.forEach((S,P)=>H(P,0)),delete s.unplaced,r?.pending&&(s.unplaced=x),Y()},r&&(o("#matchK").onclick=()=>{F.forEach((x,S)=>H(S,0)),delete s.unplaced,Object.assign(s,Jn()[e.id]),Y()});for(let x of f)x.oninput=()=>{let S=x.dataset.date,P=x.valueAsNumber||0,U=P-(s[S]||0),$=nt(F.findIndex(de=>de.includes(S))),He=Math.max(0,Math.min(s[$]||0,U));s[$]&&U>0&&(s[$]=Math.max(0,s[$]-U),f.find(de=>de.dataset.date===$).value=s[$]||""),S!=="unplaced"&&U>He&&s.unplaced&&(s.unplaced=Math.max(0,s.unplaced-U+He),f.find(de=>de.dataset.date==="unplaced").value=s.unplaced||""),s[S]=P,k()};function ie(){je(),ve(()=>{for(let{offer:x,assignments:S,included:P}of i.values()){let U=Object.fromEntries(Object.entries(S).filter(([,$])=>$>0));Object.keys(U).length?K.dates[x.id]=U:delete K.dates[x.id],se(x)!==P&&Fe([x],P)}},"Schedule updated")}Y(),t&&f.find(x=>x.dataset.date===t)?.focus()}let ni=Jn(),ii=["TV","Radio","Both"],aa=()=>({on:y.filter(z).map(N),digitalOn:h.digital.map(e=>e.id),dates:structuredClone(ni),ratings:{},negotiations:{},filters:{TV:{},Radio:{},Both:{}}});function oa(e){if(!Array.isArray(e))return e??{};let[t,n]=e;return{...t?{audience:{min:t}}:{},...n?{cpm:{max:n}}:{}}}let Ut=e=>Number.isSafeInteger(e)&&e>0?e:null;function sa(e){return Object.fromEntries(Object.entries(e??{}).map(([t,n])=>[t,{proposed:n?.pending===!1?null:Ut(n?.proposed),approved:Ut(n?.approved)}]))}let K=aa(),_="Both",V="Audience",De="audience",jt=-1,Te=null,fe=[],we=[],ce=[],Rt=[],Ua={},$t=!1,bn="ff-workbook-"+h.marketId+"-order-windows-v3-"+h.source+"-"+h.krista.revision;try{let e=JSON.parse(localStorage.getItem(bn));e?.state?.dates&&Array.isArray(e.state.on)&&e.state.on.every(t=>E.includes(y[t]))&&Object.values(e.state.ratings).every(t=>[1,2,3].includes(t))&&(K={...e.state,digitalOn:Array.isArray(e.state.digitalOn)?h.digital.filter(t=>e.state.digitalOn.includes(t.id)).map(t=>t.id):K.digitalOn,negotiations:sa(e.state.negotiations),filters:Object.fromEntries(ii.map(t=>[t,oa(e.state.filters?.[t])]))},_=ii.includes(e.med)?e.med:"TV"),$t=!0}catch{}let Dt=e=>K.negotiations[e.id],xt=e=>!e.fixed&&e.status!=="Excluded",ai=e=>e.quote??ee.get(e.id).rate,Qt=e=>xt(e)?Dt(e)?Dt(e).proposed:Ut(e.negotiationTarget):null,ot=e=>Qt(e)!=null?"Negotiate":e.status;function oi(){for(let e of y){let t=ee.get(e.id),n=xt(e)?Dt(e)?.approved:null;e.rate=n??t.rate,e.cpm=n!=null&&e.audience>0?n*1e3/e.audience:t.cpm}for(let e of["TV","Radio"]){let t=y.filter(a=>a.medium===e),n=Math.min(...t.flatMap(a=>a.rate>0?[a.rate]:[])),i=Math.min(...t.flatMap(a=>a.cpm>0?[a.cpm]:[]));for(let a of t)a.components.price=a.rate>0?50*n/a.rate:0,a.components.efficiency=a.cpm>0?50*i/a.cpm:0}}function _t(){try{localStorage.setItem(bn,JSON.stringify({state:K,med:_})),$t=!0}catch{$t=!1}}function ve(e,t){e(),Ii(),_t(),ge(),t&&(o("#live").textContent=t)}let si=e=>_==="Both"||e.medium===_,_e=e=>K.ratings[N(e)]||2,ri=e=>[0,.6,1,1.4][_e(e)],Oe=(e,t=V)=>{let n=e.components.audience/50,i=e.components.efficiency/50;return t==="Rate"?e.components.price/50:t==="Audience"?n:t==="CPM"?i:t==="Quality"?ri(e):ri(e)*(n+i)/2},st=e=>{let t=o("#screen").value;if(t&&(t==="Scheduled"?!Kt(e):ot(e)!==t))return!1;let n=K.filters[_];return Gt(e.audience,n.audience)&&Gt(e.rate,n.rate,100)&&Gt(e.cpm==null?null:Math.round(e.cpm),n.cpm,100)&&Gt(_e(e),n.stars)};function Gt(e,t,n=1){return!t?.min&&!t?.max?!0:e!=null&&(!t.min||e>=Math.round(Number(t.min)*n))&&(!t.max||e<=Math.round(Number(t.max)*n))}let se=e=>K.on.includes(N(e)),A=(e,t)=>e.reduce((n,i)=>n+t(i),0),li=e=>Math.max(0,...e.map(t=>Oe(t,"Blend"))),xn=[[0,[246,238,251]],[.42,[211,182,239]],[.67,[146,85,187]],[.87,[177,19,135]],[1,[229,26,102]],[1.27,[255,126,65]],[1.7,[255,205,64]],[4,[255,250,156]]];function Xt(e){let t=Math.min(4,Math.max(0,e)),n=Math.max(1,xn.findIndex(r=>r[0]>=t)),[i,a]=xn[n-1],[l,s]=xn[n],g=a.map((r,d)=>Math.round(r+(s[d]-r)*(t-i)/(l-i))),u=g.map(r=>r/255).reduce((r,d,c)=>r+[.2126,.7152,.0722][c]*(d<.04045?d/12.92:((d+.055)/1.055)**2.4),0);return"--heat:rgb("+g.join(",")+");--fg:"+(u>.182?"#100817":"white")}function Yt(e,t,n){let i=he*7+t-+(n>=0&&e.start>n);return i>=0?xe(e,Gn(i)):0}function di(e){let t=e.filter(r=>!r.rotation),n=e.filter(r=>r.rotation),i=t.filter(r=>r.end>1440),a=i.length?0:Math.min(...t.map(r=>r.start)),l=i.length?1440:Math.max(...t.map(r=>r.end)),s=new Set(t.flatMap(r=>r.end>1440?[0,r.end-1440,r.start,1440]:[r.start,r.end]));for(let r=60*Math.ceil(a/60);r<l;r+=60)s.add(r);let g=[...s].sort((r,d)=>r-d),u=[];for(let r=0;r<g.length-1;r++){let d=g[r],c=g[r+1],m=t.filter(w=>w.start<=d&&w.end>=c||w.end>=1440+c);if(!m.length&&u.at(-1)?.empty){u.at(-1).end=c;continue}let f=M.map((w,k)=>{let W=m.filter(H=>H.days.includes(H.start>d?(k+6)%7:k)),Y=W.filter(H=>j()?Yt(H,k,d)>0:wn().includes(H));return{key:k+"-"+d,day:k,start:d,end:c,opts:W,on:Y,score:A(Y,H=>Oe(H)*(j()?Yt(H,k,d):1)),duration:c-d,name:w+" "+pe(d,c)}});u.push({start:d,end:c,cells:f,empty:!m.length})}return n.length&&u.push({rotation:!0,start:-1,cells:M.map((r,d)=>{let c=n.filter(f=>f.days.includes(d)),m=c.filter(f=>j()?xe(f,F[he][d])>0:wn().includes(f));return{key:d+"-ros",day:d,start:-1,opts:c,on:m,score:A(m,f=>Oe(f)),duration:0,name:r+" \xB7 Run of schedule, time unspecified"}})}),u}function ra(e){let t=e.filter(u=>u.opts.length),n=A(t,u=>u.duration),i=A(t,u=>u.on.length?u.duration:0),a=A(t,u=>u.on.length>1?u.duration:0),l=A(t,u=>u.duration*li(u.on)),s=A(t,u=>u.duration*li(u.opts)),g=A(t,u=>u.duration*+(A(u.on,r=>Oe(r,"Blend"))>=1));return{minutes:n,covered:i,overlap:a,hot:g,retained:ke(l,s)}}let Ne=!1,wn=()=>Ne?Rt:ce,wt=e=>V==="Audience"?e.audience:V==="Rate"?e.rate:V==="CPM"?e.cpm:V==="Quality"?_e(e):Oe(e),Ge=()=>V==="Rate"||V==="CPM";function Zt(e){return e.slice().sort((n,i)=>+(wt(n)==null)-+(wt(i)==null)||(Ge()?1:-1)*(wt(n)-wt(i))||i.audience-n.audience)}function la(e){let t=new Map;for(let n of e){let i=n.medium+"|"+n.station,a=t.get(i);(!a||n.audience>0&&(!a.audience||n.end-n.start<a.end-a.start||n.end-n.start===a.end-a.start&&n.audience>a.audience))&&t.set(i,n)}return Array.from(t.values())}let da=e=>e>=1e3?+(e/1e3).toFixed(1)+"k":q(e);function Jt(e){return e.length?V==="Audience"?e.some(t=>t.audience>0)?A(la(e),t=>t.audience):null:Ge()?Zt(e).map(wt).find(t=>t>0)??null:A(e,wt):null}function vn(e){let t=Jt(e);return t==null?0:Ge()?1/t:t}function Ue(e,t=!1){return e==null?"\u2013":V==="Audience"?t?da(e):q(e):Ge()?R(e):Number(e.toFixed(1))+(V==="Quality"?" \u2605":" pts")}let Xe={Audience:"Audience",CPM:"Lowest CPM",Rate:"Lowest rate",Quality:"Quality",Blend:"Blend"},yn={Audience:L?"One estimate per station. Uses the narrowest measured window and the higher audience for tied windows. Audiences can overlap.":"Estimated audience per spot, counted once per station. People may overlap.",CPM:"Lowest known CPM per window. Warmer colors mean lower cost.",Rate:"Lowest available spot price per window, using negotiated rates when available.",Quality:"Total quality stars across programs in each window.",Blend:"Audience and CPM efficiency weighted by your stars. Overlapping programs add heat."},kn=e=>e.opts.filter(t=>Re(t)&&(!j()||Ke(t,he)>0&&(t.days.length===1||tt(t)))),Et=!0,vt=new Map,Ee={total:0,covered:0};function ca(e,t,n){vt=new Map,Ee={total:0,covered:0};for(let i of e){i.checks=Ne?i.on:i.opts.filter(se),i.top=i.duration>0&&i.marketScore>0&&i.marketScore>=n*.8,i.top&&(Ee.total+=i.duration,i.checks.length&&(Ee.covered+=i.duration)),i.tint=t(i.on.length?i.score:i.marketScore);for(let a of i.opts){vt.has(a)||vt.set(a,new Map);let l=vt.get(a);l.has(i.day)||l.set(i.day,[]);let s=l.get(i.day),g=s.at(-1),u=!i.on.length;g&&g.end===i.start&&g.tint===i.tint&&g.faint===u?(g.end=i.end,g.duration+=i.duration):s.push({start:i.start,end:i.end,duration:i.duration||1,tint:i.tint,faint:u,value:u?i.marketValue:i.value})}}}function pa(e){if(j()||!vt.has(e))return"";let t=new Map;for(let[a,l]of vt.get(e)){let s=l.map(g=>[g.tint,g.duration,g.faint,g.value].join("|")).join("/");t.has(s)||t.set(s,{parts:l,days:[]}),t.get(s).days.push(M[a])}let n=Array.from(t.values()),i=n.map(a=>a.days.join(", ")+" \xB7 "+a.parts.map(l=>(e.rotation?"ROS":pe(l.start,l.end))+" "+Ue(l.value)+(l.faint?" (market)":"")).join(" / ")).join(`
`);return'<span class="timeBands" title="'+b(Xe[V]+" \xB7 "+i)+'" aria-hidden="true">'+n.map(a=>'<span class="heatTrack">'+a.parts.map(l=>'<span class="heatPart'+(l.faint?" faint":"")+'" style="'+l.tint+";flex:"+l.duration+'"></span>').join("")+"</span>").join("")+"</span>"}function ci(){let e=o("#heatSwitch");e.setAttribute("aria-pressed",String(Et)),e.setAttribute("title",Et?"Fade heat colors to see checked windows":"Restore full heat colors"),o("#week").classList.toggle("faded",!j()&&!Et),o("#week").classList.toggle("availability",!j())}o("#heatSwitch").onclick=()=>{Et=!Et,ci()};function ua(e){return j()||!e.checks.length?"":'<span class="checkedCount" aria-hidden="true">'+be(e.checks)+"</span>"}function pi(){return le(Ee.covered)+" of "+le(Ee.total)+" with a checked show. Top times score at least 80% of the market peak on this layer. This measures program windows, not booked spots."}function ha(e){let t=wn(),i=e.filter(l=>l.duration&&l.on.length&&l.value!=null).reduce((l,s)=>!l||s.score>l.score?s:l,null),a=[[Ne?"Checked on map":"All offers",t.length,"TV and radio windows in this view"],[V==="Audience"?"Peak audience":Ge()?Xe[V]:"Peak "+V.toLowerCase(),i?Ue(i.value):"\u2013",yn[V]],["Top window",i?"<small>"+i.name+"</small>":"\u2013","First occurrence if several windows tie"],["Top time covered",Ee.total?ke(Ee.covered,Ee.total):"\u2013",pi()]];o("#metrics").innerHTML=a.map(([l,s,g])=>'<div class="metric" title="'+b(g)+'"><span>'+l+"</span><b>"+s+"</b></div>").join("")}function ga(){let e=di(ce);if(fe=e.filter(d=>!d.empty).flatMap(d=>d.cells),!j())for(let d of fe)d.marketValue=Jt(d.opts),d.marketScore=vn(d.opts),d.value=Ne?Jt(d.on):d.marketValue,d.score=Ne?vn(d.on):d.marketScore;let t=Math.max(1e-9,...fe.filter(d=>d.duration).map(d=>j()?d.score:d.marketScore)),n=d=>Xt(Math.min(2.5,2.5*Math.pow(d/t,.75)));j()||(ca(fe,n,t),ha(fe));let i=new Map,a=new Set;if(j())for(let d=0;d<7;d++){let c=null;for(let m of e){let f=m.cells[d];if(!f?.on.length||m.rotation||m.empty){c=null;continue}if(c&&c.on.length===f.on.length&&c.on.every((w,k)=>f.on[k]===w)){let w=i.get(c.key);w.height++,w.end=f.end;for(let k of f.opts)c.opts.includes(k)||c.opts.push(k);a.add(f.key)}else c=f,i.set(f.key,{height:1,end:f.end})}}o("#krista").setAttribute("aria-pressed",String(X)),o("#pickedList").hidden=!X;let l=ce.filter(Re).length;o("#pickedList").textContent="View "+l+(L?" rate rows":l===1?" pick":" picks");let s=X&&!j()&&fe.every(d=>{let c=kn(d);return c.length===d.checks.length&&c.every(m=>d.checks.includes(m))}),g=["21px"],u='<div class="time" title="Central time">CT</div>'+M.map((d,c)=>(c===5?"<div></div>":"")+'<div class="day '+(c>=5?"end ":"")+'" data-day="'+c+'">'+d+"</div>").join("");for(let d of e){if(d.empty){g.push("14px"),u+='<div></div><div class="break">'+pe(d.start,d.end)+"</div>";continue}g.push("minmax(19px,1fr)"),u+='<div class="time" data-time="'+d.start+'" title="'+(d.rotation?"Run of schedule":pe(d.start,d.end))+'">'+(d.rotation?"ROS":I(d.start))+"</div>";for(let c of d.cells){if(c.day===5&&(u+="<div></div>"),!c.opts.length){u+='<div class="void" aria-hidden="true"></div>';continue}if(a.has(c.key))continue;let m=i.get(c.key);m&&(c.name=M[c.day]+" "+pe(c.start,m.end));let f=kn(c),w=j()?A(c.on,x=>Yt(x,c.day,c.start)):0,k=j()?w?w+(w===1?" spot":" spots"):"":Ue(c.value,!0),W=[c.name,j()?k||"No assigned spots":Xe[V]+" "+Ue(c.value),c.on.length+" of "+c.opts.length+" offers",...j()?[]:[c.checks.length+" checked",c.top?"top time":""].filter(Boolean),...f.length?[me(f)+" on order",...f.map(Qn)]:[]].join(", "),Y=m?"grid-row:span "+m.height+";":"",H=j()?"":(c.checks.length?" hasChecks":" noChecks")+(c.top?" topTime":""),ie=m&&c.on.length===1&&tt(c.on[0])&&c.start===420&&m.end===600;u+='<button class="cell '+(c.on.length?"":"empty")+(f.length?" picked":"")+(ie?" radioBlock":"")+H+'" data-order-count="'+me(f)+'" data-cell="'+c.key+'" aria-pressed="'+(Te===c.key)+'" aria-label="'+b(W)+'" style="'+Y+(j()?n(c.score):c.tint)+'">'+(ie?"<span>KKMJ<br>"+k+"<br>7\u201310 AM</span>":j()?k:'<span class="mapValue">'+k+"</span>"+(s?"":ua(c)))+"</button>"}}o("#grid").style.gridTemplateRows=g.join(" "),o("#grid").innerHTML=u;let r=fe.find(d=>d.key===Te);if(j()){let d=A(Nt(),c=>Ot(c,he));o("#readout").innerHTML="<b>"+ft(he)+"</b> \xB7 "+(fe.some(c=>c.on.length)?"One block spans the full program window.":"No spots assigned to a day this week.")+(d?' <button class="link" id="seeOpen">'+d+" spots have no assigned weekday</button>":""),d&&(o("#seeOpen").onclick=()=>fn(Nt().filter(c=>Ot(c,he)))),o("#source").innerHTML="<span>Only spots assigned to a day are shown here.</span><span>Central time</span>"}else{o("#readout").innerHTML=r?"<strong>"+r.name+" \xB7 "+Ue(r.value)+"</strong> \xB7 "+r.on.length+" offers \xB7 "+r.checks.length+" checked. Compare programs on the left.":"<strong>"+Xe[V]+"</strong> \xB7 "+yn[V]+" Select a time to compare shows.";let d=X?s?"Black = order and picks":"Black = order \xB7 White = your picks":"White = your picks";o("#source").innerHTML="<span>"+d+'</span><span title="'+b(pi())+'">Top time \u2265 80% of peak \xB7 '+le(Ee.covered)+" of "+le(Ee.total)+'</span><span class="openKey">Top time gap</span>'}}let ui;function Ft(e,t=!1){clearTimeout(ui);let n=e==null?null:y[e],i=o("#grid"),a=new Set,l=new Set,s=new Set,g=[];if(n&&!i.hidden)for(let u of fe)u.opts.includes(n)&&(a.add(u.key),l.add(u.day),s.add(u.start));for(let u of C("#grid .cell")){let r=a.has(u.dataset.cell);u.classList.toggle("marked",r),r&&g.push(u)}for(let u of C("#grid [data-time]"))u.classList.toggle("rowMatch",s.has(+u.dataset.time));for(let u of C("#grid [data-day]"))u.classList.toggle("rowMatch",l.has(+u.dataset.day));i.classList.toggle("tracking",g.length>0);for(let u of C("#campaign [data-line]"))u.classList.toggle("rowMatch",n!=null&&+u.dataset.line===e);!t||!g.length||(ui=setTimeout(()=>{if(!g[0].isConnected||!g[0].classList.contains("marked"))return;let u=i.getBoundingClientRect(),r=u.top+25,d=u.bottom-4,c=g[0].getBoundingClientRect().top,m=g.at(-1).getBoundingClientRect().bottom;c<r||m-c>d-r?i.scrollTop+=c-r:m>d&&(i.scrollTop+=m-d)},140))}function hi(e){let t=e.target.closest(".row[data-id]");t&&t.contains(e.relatedTarget)||Ft(t?+t.dataset.id:null,!0)}function ma(e){let t=e.opts.filter(st);return t.length<2?"":'<div class="whatif"><h3>What if you keep just one?</h3><p>Compare the effect on the whole week. Higher blend points favor audience, low CPM and your star rating.</p><table><thead><tr><th>Option</th><th>Blend pts</th><th>Time covered</th><th>Value kept</th><th></th></tr></thead><tbody>'+t.slice().sort((a,l)=>Oe(l,"Blend")-Oe(a,"Blend")).map(a=>{let l=new Set(Rt.filter(u=>!t.includes(u)).concat(a)),s=ra(fe.map(u=>({...u,on:u.opts.filter(r=>l.has(r))}))),g=t.filter(se).length===1&&se(a);return"<tr><td><b>"+b(a.station)+"</b><small>"+ue(a)+"</small></td><td>"+Math.round(Oe(a,"Blend")*100)+"</td><td>"+ke(s.covered,s.minutes)+"</td><td>"+s.retained+'</td><td><button class="secondary" data-keep="'+N(a)+'" '+(g?"disabled":"")+' aria-label="Keep only '+b(oe(a))+' for this window">'+(g?"Kept":"Keep only")+"</button></td></tr>"}).join("")+"</tbody></table><p>Keep only removes the other options above across their full airtimes.</p></div>"}function fa(){let e=fe.find(r=>r.key===Te),t=e?e.opts:ce,n=K.filters[_].program,i=n?.query?.toLowerCase()||"",a=ba(n),l=r=>(!i||[r.station,r.program,r.slot,r.genre,Yi(r),ue(r)].join(" ").toLowerCase().includes(i))&&(!a||!r.rotation&&r.days.length&&[-1440,0,1440].some(d=>r.start<a[1]+d&&r.end>a[0]+d)),s=r=>De==="program"?oe(r):De==="stars"?_e(r):r[De];we=t.filter(r=>l(r)&&(st(r)||j()&&e&&e.on.includes(r))).sort((r,d)=>(De==="cpm"?+(r.cpm==null)-+(d.cpm==null):0)||jt*(De==="program"?s(r).localeCompare(s(d)):s(r)-s(d))||r.cpm-d.cpm||r.id.localeCompare(d.id)),o("#focusBar").hidden=!e,e&&(o("#focusName").innerHTML="<b>"+e.name+"</b> \xB7 "+e.opts.length+" offers \xB7 "+e.opts.filter(se).length+" checked");let g=we.filter(se).length;o("#visible").innerHTML="<strong>"+g+" of "+we.length+"</strong> selected"+(we.length<t.length?" \xB7 "+(t.length-we.length)+" filtered":""),o("#all").disabled=g===we.length,o("#none").disabled=g===0,o("#top").hidden=!!e||!!n||_==="Radio";for(let r of C("#sort [data-sort]")){let d=De===r.dataset.sort;r.classList.toggle("active",d),r.classList.toggle("ascending",jt>0),r.setAttribute("aria-pressed",String(d)),r.title="Sort by "+r.textContent}for(let r of C("#sort [data-filter]")){let d=r.dataset.filter,c=!!K.filters[_][d];r.classList.toggle("filtered",c),r.setAttribute("aria-label","Filter "+Sn[d].label+(c?" (active)":""))}o("#pickerName").textContent=_==="TV"?"TV programs":_==="Radio"?"Radio windows":"Broadcast options",o("#pending").textContent="All data \xB7 "+q(h.research.records.length),e&&!Ht&&!j()&&(we=Zt(we)),!e&&!n&&!o("#screen").value&&De==="audience"&&!Ht&&we.sort((r,d)=>(z(r)?.row??99)-(z(d)?.row??99));let u=we.map(r=>{let d=N(r),c=b(oe(r)),m=ue(r),f=se(r),w=ot(r),k=w==="Negotiate",W=Dt(r),Y=Qt(r),H=xt(r)?'<button type="button" class="editRate" data-edit-rate="'+d+'" aria-label="Edit rate for '+c+" "+b(m)+'">'+R(r.rate)+"</button>":R(r.rate),ie=Y!=null?"Target "+R(Y,!0):W?.approved!=null||r.negotiated!=null?"Quoted "+R(ai(r),!0):"",x=Kt(r),S=r.fixed||r.status==="Excluded"?"":'<button type="button" class="link plan" data-plan="'+d+'"'+(x?' aria-description="'+q(x)+" scheduled "+(x===1?"spot":"spots")+'"':"")+">Schedule spots</button>";return'<div class="lrow row '+(f?"":"off")+(k?" negotiating":"")+'" data-id="'+d+'"><input type="checkbox" aria-label="'+c+" "+m+'" '+(f?"checked":"")+'><div class="ident"><button class="program" title="'+b(Re(r)?Qn(r):r.program+" \xB7 "+r.slot)+' \xB7 View source and pricing"><b>'+(Re(r)?Zi:"")+c+'</b><span class="whenHeat"><small>'+m+"</small>"+pa(r)+"</span>"+Z(r)+(tt(r)?'<small class="frequency">Order \xB7 1 each weekday \xB7 5/wk</small>':"")+'</button><div class="inline small"><span class="status '+w+'">'+b(w)+"</span>"+Wi(Ba(r),oe(r))+'</div></div><span class="num"><b>'+q(r.audience)+"</b>"+(r.audience&&r.medium==="Radio"&&!r.ratingRefs.length?"<small>Proposal</small>":"")+'</span><span class="num rate">'+H+(ie?"<small>"+ie+"</small>":"")+'</span><span class="num">'+R(r.cpm,!0)+'</span><div class="offerActions"><div class="stars" role="group" aria-label="Buyer quality">'+[1,2,3].map(P=>'<button class="star '+(P<=_e(r)?"on":"")+'" data-stars="'+P+'" title="'+["","Lower priority","Standard","High priority"][P]+'" aria-pressed="'+(P===_e(r))+'" aria-label="'+c+" "+m+", "+P+" star"+(P>1?"s":"")+'">'+ea+"</button>").join("")+"</div>"+S+"</div></div>"}).join("");o("#list").innerHTML=(u||'<div class="blank">No options match this view.<br><button class="link" id="removeFilters">Clear filters</button></div>')+(Ne&&!j()&&e&&!n?ma(e):""),o("#foot").textContent=($t?"Saved in this browser. ":"Local session only. ")+(j()?"Checks filter availability. Use Schedule spots to change spots.":Ne?"Checks and filters control this view.":"Check programs to save your picks. The map still shows every offer.")}function ge(){let e=p.activeElement,t=e?.closest(".row")?.dataset.id,n=e?.dataset.cell;Ye(),ce=E.filter(si),Rt=ce.filter(a=>st(a)&&se(a));for(let a of C("[data-med]"))a.setAttribute("aria-pressed",String(!$e&&a.dataset.med===_));ja();for(let a of C("[data-layer]"))a.setAttribute("aria-pressed",String(a.dataset.layer===V));o("#layerScope").hidden=j(),ci();for(let a of C("[data-scope]"))a.setAttribute("aria-pressed",String(Ne===(a.dataset.scope==="selected")));o("#allCount").textContent=ce.length,o("#choiceCount").textContent=Rt.length;let i=Ae!=="shows"&&Ct==="order"?"order":Ae;for(let a of C("#views [data-view]"))a.setAttribute("aria-pressed",String(a.dataset.view===i));if(o("#shows").hidden=Ae!=="shows",o(".space").hidden=Ae==="shows",Ae==="shows"){Je();return}o("#campaign").hidden=!j()||he!=null,o("#grid").hidden=j()&&he==null,o("#jump").hidden=!j()||he==null,o("#weekSelect").value=String(he),o("#panelName").textContent=j()?he!=null?"Week "+(he+1):"Schedule \xB7 "+Yn:"Weekly heat map",o("#krista").setAttribute("aria-pressed",String(X)),o("#pickedList").hidden=!X,o("#pickedList").textContent="View "+ce.filter(Re).length+(L?" rate rows":" picks"),j()&&(ti(),fe=[]),o("#grid").hidden||ga(),fa(),Pa(),t!=null&&p.querySelector('.row[data-id="'+t+'"] '+(e.dataset.stars?'[data-stars="'+e.dataset.stars+'"]':e.matches("input")?"input":".program"))?.focus({preventScroll:!0}),t!=null&&Ft(+t),n&&p.querySelector('[data-cell="'+n+'"]')?.focus({preventScroll:!0})}function ba(e){if(!e?.min&&!e?.max)return null;let t=a=>Number(a.slice(0,2))*60+Number(a.slice(3,5)),n=e.min?t(e.min):0,i=e.max?t(e.max):1440;return[n,i<n?i+1440:i===n?i+1:i]}function It(){lt(),Te=null,o("#list").scrollTop=0}function Fe(e,t){let n=new Set(K.on);for(let i of e)t?n.add(N(i)):n.delete(N(i));K.on=[...n].sort((i,a)=>i-a)}o("#medium").onclick=e=>{let t=e.target.closest("[data-med]");t&&($e=!1,_=t.dataset.med,It(),_t(),ge())},o("#layerScope").onclick=e=>{let t=e.target.closest("[data-scope]");t&&(Ne=t.dataset.scope==="selected",ge())};function gi(e){V=e,Ne=!1,Ht=!1,De={Audience:"audience",CPM:"cpm",Rate:"rate",Quality:"stars"}[V]||"audience",jt=Ge()?1:-1,o("#list").scrollTop=0,ge()}o("#layers").onclick=e=>{let t=e.target.closest("[data-layer]");t&&gi(t.dataset.layer)};let Ht=!1;o("#sort").onclick=e=>{let t=e.target.closest("[data-filter]");if(t){xa(t);return}let n=e.target.closest("[data-sort]")?.dataset.sort;n&&(lt(),Ht=!0,!j()&&n!=="program"&&(V={audience:"Audience",cpm:"CPM",rate:"Rate",stars:"Quality"}[n],Ne=!1),jt=n===De?-jt:["program","rate","cpm"].includes(n)?1:-1,De=n,o("#list").scrollTop=0,ge())};let Sn={program:{label:"Station & time",timed:!0},audience:{label:"Audience"},rate:{label:"Rate",currency:!0},cpm:{label:"CPM",currency:!0},stars:{label:"Quality",min:1,max:3}},Pe=o("#columnFilter"),yt=o("#columnMin"),rt=o("#columnMax"),Mn=o("#columnQuery");Pe.insertAdjacentHTML("beforebegin",Object.entries(Sn).map(([e,{label:t}])=>'<div class="sortColumn"><button type="button" data-sort="'+e+'"><span>'+b(t)+'</span></button><button type="button" data-filter="'+e+'" aria-controls="columnFilter" aria-expanded="false" title="Filter '+b(t)+'">'+_n("filter",13)+"</button></div>").join(""));let Be=null;function lt(e=!1){Be&&(Pe.hidden=!0,Be.setAttribute("aria-expanded","false"),e&&Be.focus({preventScroll:!0}),Be=null)}function xa(e){let t=e===Be;if(lt(t),t)return;Be=e;let n=e.dataset.filter,{label:i,timed:a,currency:l,min:s=0,max:g}=Sn[n],u=K.filters[_][n]??{};o("#columnFilterTitle").textContent=i,o("#columnSearchField").hidden=!a,Mn.value=u.query??"",o("#columnMinLabel").textContent=a?"From time":l?"Min ($)":"Min",o("#columnMaxLabel").textContent=a?"To time":l?"Max ($)":"Max";for(let[c,m]of[["min",yt],["max",rt]])m.type=a?"time":"number",m.min=a?"":String(s),m.max=g==null?"":String(g),m.step=a?"60":l?"0.01":"1",m.value=u[c]??"",m.setCustomValidity("");Pe.hidden=!1,e.setAttribute("aria-expanded","true");let r=o("#sort").getBoundingClientRect(),d=e.getBoundingClientRect();Pe.style.left=Math.max(6,Math.min(d.left-r.left,r.width-Pe.offsetWidth-6))+"px",Pe.classList.toggle("above",r.bottom+Pe.offsetHeight>innerHeight&&r.top>Pe.offsetHeight),(a?Mn:yt).focus({preventScroll:!0})}function mi(e){let t=Be.dataset.filter;lt(!0),Object.values(e).some(Boolean)?K.filters[_][t]=e:delete K.filters[_][t],_t(),ge()}Pe.oninput=()=>rt.setCustomValidity(""),Pe.onsubmit=e=>{if(e.preventDefault(),!!Be){if(yt.type==="number"&&yt.value&&rt.value&&yt.valueAsNumber>rt.valueAsNumber){rt.setCustomValidity("Max must be at least Min."),rt.reportValidity();return}mi({min:yt.value,max:rt.value,query:Mn.value.trim()})}},o("#clearColumnFilter").onclick=()=>mi({}),document.addEventListener("pointerdown",e=>{Be&&!e.composedPath().some(t=>t===Pe||t===Be)&&lt()},{signal:B}),o("#all").onclick=()=>ve(()=>Fe(we,!0),"Visible options added"),o("#top").onclick=()=>ve(()=>{Fe(we,!1),Fe(we.filter(e=>e.shortlist),!0)},"Applied the app\u2019s top 15 audiences including ties within each medium"),o("#top").title="Select only programs in the top 15 audiences per medium, including ties, among the rows shown",o("#none").onclick=()=>ve(()=>Fe(we,!1),"Visible options cleared"),o("#list").onchange=e=>{let t=e.target;if(!t.matches("input[type=checkbox]"))return;let n=y[+t.closest(".row").dataset.id];ve(()=>Fe([n],t.checked),oe(n)+(t.checked?" added":" removed"))},o("#list").onclick=e=>{let t=e.target.closest("[data-edit-rate]");if(t){Me(y[Number(t.dataset.editRate)],!0);return}if(e.target.dataset.plan!=null){at(y[+e.target.dataset.plan]);return}if(e.target.dataset.keep){let l=y[+e.target.dataset.keep],s=fe.find(g=>g.key===Te);s?.opts.includes(l)&&st(l)&&ve(()=>{Fe(s.opts.filter(st),!1),Fe([l],!0)},"Kept "+oe(l)+" for this window");return}if(e.target.id==="removeFilters"){o("#screen").value="",K.filters[_]={},_t(),ge();return}let n=e.target.closest("[data-id]");if(!n)return;let i=+n.dataset.id,a=e.target.closest("[data-stars]");if(a){ve(()=>K.ratings[i]=+a.dataset.stars,oe(y[i])+" rated "+a.dataset.stars);return}e.target.closest(".program")&&Me(y[i])},o("#list").onmouseover=hi,o("#list").onfocusin=hi,o("#list").onfocusout=e=>{e.target.closest(".row")?.contains(e.relatedTarget)||Ft(null)},o("#list").onmouseleave=()=>Ft(null),o("#list").onscroll=()=>{let e=o("#list .row:hover");Ft(e?+e.dataset.id:null)},o("#krista").onclick=()=>{let e=o("#list").scrollTop;X=!X,ge(),o("#list").scrollTop=e,o("#live").textContent=X?Q+" order windows are outlined. Your selections are unchanged.":Q+" order overlay hidden."},o("#grid").onclick=e=>{let t=e.target.closest("[data-cell]");t&&(Te=Te===t.dataset.cell?null:t.dataset.cell,Ht=!1,o("#list").scrollTop=0,ge())},o("#unfocus").onclick=()=>{It(),ge()};let ne=o("#tip"),kt=o("#grid"),ze=null,fi,Cn,Tn;function en(){clearTimeout(fi),Cn=void 0}function Ye(){if(en(),!!ze){ze.setAttribute("aria-expanded","false"),ze=null,ne.hidden=!0;for(let e of C(".glow,.home"))e.classList.remove("glow","home")}}function bi(){let e=ze.getBoundingClientRect(),t=e.left<ne.offsetWidth+8;ne.classList.toggle("right",t),ne.style.left=(t?e.right:e.left-ne.offsetWidth)+"px",ne.style.top=Math.max(8,Math.min(innerHeight-ne.offsetHeight-8,e.top+e.height/2-ne.offsetHeight/2))+"px"}function zn(e){if(en(),e===ze||(Ye(),!e))return;let t=fe.find(s=>s.key===e.dataset.cell);if(!t)return;ze=e,e.setAttribute("aria-expanded","true"),e.setAttribute("aria-controls","tip");for(let s of t.opts)p.querySelector('.row[data-id="'+N(s)+'"]')?.classList.add("glow");for(let s of C('[data-day="'+t.day+'"],[data-time="'+t.start+'"]'))s.classList.add("home");let n=kn(t),i=j()?A(t.on,s=>Yt(s,t.day,t.start)):0,a=j()?i+(i===1?" spot":" spots")+" in this window":Xe[V]+" \xB7 "+Ue(t.value),l=Zt(t.opts).sort((s,g)=>Number(n.includes(g))-Number(n.includes(s))||Number(t.on.includes(g))-Number(t.on.includes(s)));ne.innerHTML='<div class="tipBody"><div class="tipHead"><b id="tipTitle">'+t.name+"</b><small>"+a+" \xB7 "+t.on.length+" of "+t.opts.length+" offers"+(j()?"":" \xB7 "+t.checks.length+" checked"+(t.top?" \xB7 Top time":""))+'</small></div><div class="tipRows">'+l.map((s,g)=>'<button type="button" class="bar" data-offer="'+N(s)+'" aria-haspopup="dialog"'+(g>=5?" hidden":"")+'><span><span class="sr">Open details for </span><span class="tipName">'+b(oe(s))+"</span><small>"+(n.includes(s)?"<b>On order</b> \xB7 ":"")+b(ue(s)+(O(s)?" \xB7 "+O(s):""))+"</small><small>"+q(s.audience)+" per spot \xB7 "+R(s.cpm,!0)+" CPM</small>"+(n.includes(s)?'<small class="pace">'+mn(s)+"</small>":"")+"</span><em>"+(t.on.includes(s)?(se(s)?"\u2713 ":"")+"\u2605".repeat(_e(s)):j()?"":st(s)?"Off":"Filtered")+"</em></button>").join("")+"</div>"+(l.length>5?'<button type="button" class="more">View all '+l.length+" offers</button>":"")+"</div>",ne.hidden=!1,bi()}function xi(e,t){en(),e!==ze&&(Cn=e,fi=setTimeout(()=>zn(e),t))}kt.onmousemove=e=>{let t=e.target.closest("[data-cell]"),n=ze&&(ne.classList.contains("right")?e.clientX>Tn:e.clientX<Tn);Tn=e.clientX,!(t===Cn&&!n)&&xi(t,n?300:t?85:170)};function wa(e){ne.contains(e.relatedTarget)||ze?.contains(e.relatedTarget)||xi(null,180)}kt.onmouseleave=ne.onmouseleave=wa,ne.onmouseenter=ne.onfocusin=en,kt.onscroll=Ye,kt.onfocusin=e=>{e.target.matches("[data-cell]:focus-visible")&&zn(e.target)},kt.onfocusout=ne.onfocusout=e=>{!ne.contains(e.relatedTarget)&&e.relatedTarget!==ze&&Ye()},kt.onkeydown=e=>{e.key==="ArrowDown"&&e.target.matches("[data-cell]")&&(e.preventDefault(),zn(e.target),ne.querySelector("[data-offer]").focus())},ne.onclick=e=>{let t=e.target.closest("button");if(!t)return;if(t.classList.contains("more")){let i=C("#tip [data-offer][hidden]");for(let a of i)a.hidden=!1;i[0].focus({preventScroll:!0}),t.hidden=!0,bi(),i[0].scrollIntoView({block:"nearest"});return}let n=y[t.dataset.offer];n&&Me(n)},window.addEventListener("scroll",Ye,{signal:B}),window.addEventListener("resize",Ye,{signal:B});let Ln=o("#dialog");function Ze(e,t,n=[]){Ye(),o("#title").textContent=e,o("#inside").innerHTML=t,o("#actions").replaceChildren();for(let[i,a,l]of n){let s=document.createElement("button");s.className=l?"primary":"secondary",s.textContent=i,s.onclick=a,o("#actions").append(s)}o("#actions").hidden=!n.length,Ln.showModal(),o("#inside").scrollTop=0}let je=()=>Ln.close();o("#close").onclick=je,o("#pickedList").onclick=()=>{let e=ce.filter(Re).sort((t,n)=>t.days[0]-n.days[0]||t.start-n.start||t.station.localeCompare(n.station));Ze(Q+" broadcast order","<p>"+(L?me(e)+" order lines \xB7 "+e.length+" rate rows":e.length+" "+(e.length===1?"selection":"selections"))+" \xB7 "+A(e,t=>z(t).spots)+" spots \xB7 "+Yn+"</p><table><thead><tr><th>Program window</th><th>Spots by week</th><th>Total</th><th>Your map</th></tr></thead><tbody>"+e.map(t=>"<tr><td><b>"+b($n(t))+"</b><small>"+ue(t)+(z(t).timing?" \xB7 "+z(t).timing+" \xB7 "+R(t.rate):tt(t)?" \xB7 1 each weekday \xB7 5 per week":"")+"</small></td><td>"+z(t).weekly.join(" / ")+"</td><td>"+z(t).spots+"</td><td>"+(st(t)?se(t)?"Included":"Unchecked":"Filtered")+"</td></tr>").join("")+"</tbody></table><p>Each outline covers a recurring program window. The black number counts order programs in each window. This reference stays visible even when you uncheck or filter out a show.</p><p><small>Source \xB7 Saved "+Q+" order, revision "+h.krista.revision+".</small></p>",[["Back to map",je]])},p.addEventListener("keydown",e=>{if(!(Ln.open||e.key!=="Escape")){if(Be){lt(!0);return}ze?(ne.contains(p.activeElement)&&ze.focus({preventScroll:!0}),Ye()):Te&&(It(),ge())}},{signal:B});let{records:tn,sources:wi,columns:vi}=h.research,nn=new Map(tn.map(e=>[e.id,e])),An=e=>wi[e.source]?.name||"Broadcast research";function yi(e){return e==null||e===""?"":typeof e!="object"?String(e):(e.value??e.raw??"")+" "+(e.unit||"")+(e.raw!=null&&String(e.value)!==e.raw?" (raw "+e.raw+")":"")}let ki=tn.map(e=>{let t=e.med==="TV",n=e.c,i=c=>n[vi[e.med].indexOf(c)],a=i("Station"),l=t?i("Program"):"",s=i(t?"Book":"Period")||"Unknown",g=i(t?"Schedule":"Daypart"),u=i(t?"Audience count":"AQH (people)"),r=i("Spot rate")?.value,d=typeof u=="number"?u:u?.value;return{x:e,station:a,period:s,slot:g,program:l,aud:d,price:r,text:[e.kind,e.loc,An(e),...n.map(yi)].join(" ").toLowerCase()}}),Le={kind:"",station:"",period:"",query:"",page:0};function On(){let e=[["kind","Source types",i=>i.x.kind],["station","Stations",i=>i.station],["period","Books and periods",i=>i.period]],t=([i,a,l])=>'<select aria-label="'+a+'" data-ref="'+i+'"><option value="">All '+a.toLowerCase()+"</option>"+[...new Set(ki.map(l))].sort().map(s=>"<option "+(Le[i]===s?"selected":"")+">"+b(s)+"</option>").join("")+"</select>";Ze(Q+" research \xB7 "+q(tn.length)+" records","<p>"+["TV","Radio"].map(i=>q(tn.filter(a=>a.med===i).length)+" "+i+" records \xB7 "+y.filter(a=>a.medium===i).length+" offers").join(" / ")+" across "+Object.keys(wi).length+' files.</p><div class="rFilters"><input id="lookup" type="search" aria-label="Search all records" placeholder="Program, time or file" value="'+b(Le.query)+'">'+e.map(t).join("")+'</div><div id="rCounts" class="bar"></div><div id="rList"></div>',[["Back to map",je]]);function n(){let i=Le.query.trim().toLowerCase(),a=ki.filter(s=>(!i||s.text.includes(i))&&e.every(([g,,u])=>!Le[g]||Le[g]===u(s))),l=Le.page*50;o("#rCounts").innerHTML="<strong>"+(a.length?q(l+1)+"\u2013"+q(Math.min(a.length,l+50))+" of ":"")+q(a.length)+' records</strong><div class="inline"><button class="link" data-resetref>Reset filters</button><button class="link" data-page="-1" '+(l===0?"disabled":"")+'>Previous</button><button class="link" data-page="1" '+(l+50>=a.length?"disabled":"")+">Next</button></div>",o("#rList").innerHTML='<table><thead><tr><th>Station / source type</th><th class="desc">Program / time</th><th>Book / period</th><th>Audience</th><th>Submitted</th></tr></thead><tbody>'+a.slice(l,l+50).map(({x:s,station:g,period:u,slot:r,program:d,aud:c,price:m})=>'<tr><td><button class="link" data-record="'+b(s.id)+'">'+b(g)+"</button><small>"+b(s.kind)+'</small></td><td class="desc">'+b(d)+"<small>"+b(r)+"</small></td><td>"+b(u)+"</td><td>"+(c==null?"":q(c))+"</td><td>"+(m==null?"":R(Math.round(m*100)))+"</td></tr>").join("")+"</tbody></table>",o("#rList").scrollTop=0}o("#lookup").oninput=i=>{Le.query=i.target.value,Le.page=0,n()};for(let i of C("[data-ref]"))i.onchange=()=>{Le[i.dataset.ref]=i.value,Le.page=0,n()};o("#rCounts").onclick=i=>{i.target.hasAttribute("data-resetref")?(Object.assign(Le,{kind:"",station:"",period:"",query:"",page:0}),On()):i.target.dataset.page&&(Le.page+=+i.target.dataset.page,n())},o("#rList").onclick=i=>{let a=nn.get(i.target.dataset.record);if(a){let l=o("#rList").scrollTop;Nn(a,()=>{On(),o("#rList").scrollTop=l})}},n()}function Nn(e,t){let n=e.card&&y.find(a=>a.id===e.card),i=[["Back",t]];n&&i.push(["View offer",()=>Me(n),!0]),Ze(e.kind,"<p>"+b(An(e))+" \xB7 "+b(e.loc)+" \xB7 "+b(e.market)+"</p><dl>"+e.c.map((a,l)=>a==null||a===""?"":"<dt>"+b(vi[e.med][l])+"<small> "+b(a.locator)+"</small></dt><dd>"+b(yi(a))+"</dd>").join("")+"</dl>",i)}function Me(e,t=!1,n=!1){let i=nn.get(e.record),a=Dt(e),l=Qt(e),s=l??a?.approved??e.negotiated,g=s==null?"None recorded":R(s,!0),u=[["Status",ot(e)],["Submitted time",e.originalSlot||e.slot],...e.originalSlot&&e.originalSlot!==e.slot?[["Negotiated time",e.slot]]:[],["Submitted audience",q(e.submitted)],["Map audience per spot",q(e.audience)],["Audience source",e.basis+" \xB7 "+e.demo],["Submitted rate",R(ai(e),!0)],["Negotiated rate",g],["Effective rate",R(e.rate,!0)],["Gross CPM",R(e.cpm,!0)],["Signal coverage",e.coverage==null?"Unverified":e.coverage+"%"+(e.mapping?" \xB7 "+e.mapping:"")],["Submitted flight",e.flight||"Unknown"],["Buyer quality",_e(e)+" / 3"],["Source",An(i)+" \xB7 "+i.loc]],r=n?'<form id="rateNegotiation" aria-label="Edit negotiated rate"><label class="rateInput"><span aria-hidden="true">$</span><input id="negotiatedRate" type="number" aria-label="Negotiated rate per spot" aria-describedby="negotiationStatus" min="0" max="1000000" step="0.01" value="'+(l==null?"":(l/100).toFixed(2))+'"></label><div class="rateActions"><button type="button" class="secondary" id="cancelRateEdit">Cancel</button><button type="submit" class="primary">Save</button></div><small id="negotiationStatus">Save a blank or zero to clear the proposal.</small></form>':'<div id="rateNegotiation"><div class="rateActions"><span>'+b(g)+'</span><button type="button" class="secondary" id="editNegotiatedRate" aria-label="Edit negotiated rate">Edit</button><button type="button" class="primary" id="approveRate" '+(l==null?"disabled":"")+">Approve rate</button></div>"+(l!=null?'<small id="negotiationStatus">'+(a?"":"Suggested from the "+(h.year-1)+" order \xB7 ")+"Pending approval</small>":"")+"</div>";z(e)&&u.unshift([Q+" order",mn(e)]);let d=e.why.map(f=>f==="Audience missing"?e.audience?"No comparable March hourly audience. The proposal value is shown for research.":"No measured audience supplied.":f);Ze(oe(e),"<p>"+b(e.program)+" \xB7 "+ue(e)+"</p>"+(d.length?'<p class="note">'+b(d.join(" \xB7 "))+"</p>":"")+"<dl>"+u.map(([f,w])=>"<dt>"+b(f)+"</dt><dd>"+(f==="Negotiated rate"&&xt(e)?r:f==="Status"&&w==="Negotiate"?'<span class="status Negotiate">Negotiate</span>':b(w))+"</dd>").join("")+"</dl>"+(e.ratingRefs.length?"<h3>March hourly audience</h3>"+e.ratingRefs.map(f=>{let w=nn.get(f);return'<button class="link refHour" data-hour="'+b(f)+'">'+b(w.c[3])+" \xB7 "+q(w.c[5].value)+"</button>"}).join(""):""),[["Source row",()=>Nn(i,()=>Me(e))],[se(e)?"Uncheck":"Check on map",()=>{je(),ve(()=>Fe([e],!se(e)))}],...e.fixed||e.status==="Excluded"?[]:[["Add to order",()=>at(e,{includeInOrder:!0}),!0]]]);for(let f of C("[data-hour]"))f.onclick=()=>Nn(nn.get(f.dataset.hour),()=>Me(e));if(!xt(e))return;if(n){let f=o("#negotiatedRate");o("#cancelRateEdit").onclick=()=>Me(e,!0),o("#rateNegotiation").onsubmit=w=>{w.preventDefault();let k=Ut(Math.round(f.valueAsNumber*100));k!==l&&ve(()=>{K.negotiations[e.id]={proposed:k,approved:a?.approved??null}},k==null?"Negotiation proposal cleared":"Negotiation proposal saved"),Me(e,!0)},f.focus();return}let c=o("#editNegotiatedRate"),m=o("#approveRate");c.onclick=()=>Me(e,!0,!0),m.onclick=()=>{l!=null&&(ve(()=>{K.negotiations[e.id]={proposed:null,approved:l},oi()},"Rate approved for the order preview"),Me(e,!0))},t&&c.focus()}o("#pending").onclick=On;let Si=[{key:"audience",field:"audience",high:!0,label:"Largest audience",tone:"aud"},{key:"lowCPM",field:"cpm",high:!1,label:"Lowest CPM",tone:"low"},{key:"highCPM",field:"cpm",high:!0,label:"Highest CPM",tone:"high"},{key:"lowRate",field:"rate",high:!1,label:"Lowest rate",tone:"low"},{key:"highRate",field:"rate",high:!0,label:"Highest rate",tone:"high"}],dt=new Set(["audience","lowCPM"]),St=new Set,an=o("#showIndex"),ct=o("#showBlocks"),J=[],re=null,Mt=0,pt=null,Pn=null,Ie=null;function $a(){re=null,pt=null,Mt=0,St.clear(),o("#showFilter").value="all"}function va(e){let t=o("#showFilter").value;return t==="picks"?se(e):t==="eligible"?ot(e)==="Eligible":!0}let ya=e=>e.rotation?"Flexible":pe(e.start,e.end),ka=(e,t)=>t==="audience"?e.audience>0?q(e.audience):"N/A":e[t]>0?R(e[t],t==="cpm"):"N/A";function Sa(e){let t=new Map(e.map(n=>[n,[]]));for(let n of Si){if(!dt.has(n.key))continue;let i=s=>n.field==="cpm"?Math.round(s.cpm):Math.round(s[n.field]),a=e.filter(s=>Number.isFinite(s[n.field])&&s[n.field]>0);if(!a.length)continue;let l=(n.high?Math.max:Math.min)(...a.map(i));for(let s of a)i(s)===l&&t.get(s).push(n)}return t}function Ma(e,t){let n=N(e),i=se(e),a=b(oe(e).replace(/\bCbs\b/g,"CBS").replace(/\bGma\b/g,"GMA").replace(/:$/,"")),l=b(ue(e)),s=["audience","cpm","rate"].map(g=>{let u=t.filter(c=>c.field===g),r=u.map(c=>c.label).join(" and ");return'<span class="showValue"><span class="'+(u.length>1?"tie":u[0]?.tone||"")+'"'+(r?' title="'+r+'"':"")+">"+(r?'<span class="sr">'+r+" </span>":"")+ka(e,g)+"</span></span>"}).join("");return'<div class="showLine'+(i?" chosen":"")+'" data-program="'+n+'"><button type="button" class="chooseShow" data-choose="'+n+'" aria-pressed="'+i+'" aria-label="Pick '+a+" "+l+'" title="'+(i?"Remove from picks":"Add to picks")+'">'+(i?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>':"+")+'</button><button type="button" class="showDetails" data-details="'+n+'" title="'+a+" \xB7 "+l+' \xB7 View details" aria-haspopup="dialog"><span class="showName"><strong>'+a+'</strong><span class="showWhen">'+(e.days.length?e.rotation?"Flexible":pe(e.start,e.end):"Time window unavailable")+(O(e)?"<span>"+b(O(e))+"</span>":"")+(Re(e)?'<span class="onOrder">Order</span>':"")+(ot(e)!=="Eligible"?'<span class="showStatus '+ot(e)+'">'+b(ot(e))+"</span>":"")+"</span></span>"+s+"</button></div>"}function Ca(e,t,n){let{cell:i,days:a}=t,l=i.opts.filter(va),s=i.key,g=a.length===5?"Mon\u2013Fri":a.map(H=>M[H]).join(", "),u=ya(e),r=St.has(s),d=(a[0]<5&&a.length!==5?g+" \xB7 ":"")+u;if(!i.opts.length)return'<div class="showTile vacant"><b>'+d+"</b><span>No offers</span></div>";let c=Sa(l),m=Zt(l).sort((H,ie)=>c.get(ie).length-c.get(H).length||Number(Re(ie))-Number(Re(H))),f=Math.max(n>1?8:4,m.filter(H=>c.get(H).length).length),w=r?m:m.slice(0,f),k=g+" "+u,W=Xe[V]+" "+Ue(i.value),Y=V==="Audience"?"Est. audience":Xe[V];return'<section class="showTile" data-window="'+s+'" data-days="'+a.join("")+'" aria-label="'+k+'" style="'+i.tint+'"><div class="tileTitle"><b>'+d+'</b><span title="'+W+" for all offers. "+b(yn[V])+'"><span class="statName">'+Y+" </span>"+Ue(i.value)+"</span></div>"+(w.length?'<div class="tileHeading"><span>Show</span><span>Audience</span><span>CPM</span><span>Rate</span></div>'+w.map(H=>Ma(H,c.get(H))).join(""):'<div class="noPrograms">'+(o("#showFilter").value==="picks"?"No picks":"No eligible offers")+"</div>")+(l.length>f?'<button type="button" class="moreShows" data-expand="'+s+'" aria-expanded="'+r+'">'+(r?"Show fewer":"View all "+l.length+" offers")+"</button>":"")+"</section>"}function Ta(){let[e,t]=re||[0,J.length-1],n='<div class="showTimeline">';for(let i=e;i<=t;i++)n+='<div class="showPoint" data-band="'+i+'" style="grid-row:'+(i-e+1)+'" aria-hidden="true"></div>';for(let[i,a]of[[0,1,2,3,4],[5],[6]].entries()){let l=s=>a.map(g=>s.cells[g].opts.map(N).join(",")).join("|");for(let s=e;s<=t;){let g=J[s],u=l(g),r=s+1;for(;r<=t&&J[r-1].end===J[r].start&&!J[r].rotation&&l(J[r])===u;)r++;let d=new Map;for(let m of a){let f=g.cells[m],w=f.opts.map(N).join(",");d.has(w)||d.set(w,{cell:f,days:[]}),d.get(w).days.push(m)}let c={...g,end:J[r-1].end};n+='<div class="showColumn" data-first="'+s+'" data-last="'+(r-1)+'" style="grid-column:'+(i+1)+";grid-row:"+(s-e+1)+" / span "+(r-s)+'"><div class="showStack">'+Array.from(d.values(),m=>Ca(c,m,r-s)).join("")+"</div></div>",s=r}}return n+"</div>"}function za(){return'<div class="indexLine indexDays">'+("<span>CT</span>"+["M","T","W","T","F","S","S"].map((t,n)=>'<b class="'+(n>=5?"end":"")+'">'+t+"</b>").join(""))+"</div>"+J.map((t,n)=>{let i=t.rotation?"Flex":I(t.start);return'<div class="indexLine" data-period-row="'+n+'"><span>'+i+"</span>"+t.cells.map(a=>{if(!a.opts.length)return'<span class="indexVoid"></span>';let l=be(a.opts.filter(se)),s=b(a.name+" \xB7 "+Xe[V]+" "+Ue(a.value)+" \xB7 "+l+" picked");return'<button data-period-index="'+n+'" data-weekday="'+a.day+'" data-key="'+a.key+'" aria-label="'+s+'" title="'+s+'" style="'+a.tint+'">'+(l||"")+"</button>"}).join("")+"</div>"}).join("")}function on(e,t){if(!J[e])return;pt=J[e].start,Mt=t;for(let i of C("#showIndex [data-period-row]"))i.classList.toggle("current",+i.dataset.periodRow===e);for(let i of C("#showBlocks .current"))i.classList.remove("current");let n=C('#showBlocks [data-days*="'+t+'"]').find(i=>{let a=i.closest(".showColumn");return+a.dataset.first<=e&&+a.dataset.last>=e});return n&&n.classList.add("current"),n}function Bn(e,t){let n=o('#showBlocks [data-band="'+e+'"]');n&&ei(on(e,t)??n)}function Je(){Pn!==_&&(Pn=_,pt=null,re=null,St.clear());let t=p.activeElement?.closest("[data-window]")?.dataset.window,n=p.activeElement?.dataset,i=n?.choose!=null?'[data-choose="'+n.choose+'"]':n?.expand?"[data-expand]":null,a=n?.highlight;J=di(ce).filter(d=>!d.empty&&d.cells.some(c=>c.opts.length));let l=J.flatMap(d=>d.cells);for(let d of l)d.value=Jt(d.opts),d.score=vn(d.opts);let g=l.filter(d=>d.duration&&d.opts.length).reduce((d,c)=>!d||c.score>d.score?c:d,null);for(let d of l)d.tint=Xt(Math.min(2.5,2.5*Math.pow(d.score/Math.max(1e-9,g?.score||0),.75)));o("#showHeat").value=V,o("#heatCaption").textContent=Ge()?"Higher":"Lower",o("#heatPeak").textContent=Ge()?"Lower":"Higher",o("#showOrder").setAttribute("aria-pressed",String(X)),o("#highlights").innerHTML="<b>Highlight</b>"+Si.map(d=>'<button data-highlight="'+d.key+'" class="'+d.tone+'" aria-pressed="'+dt.has(d.key)+'">'+d.label+"</button>").join("")+'<button class="link" data-highlight="clear" '+(dt.size?"":"disabled")+">Clear</button>";let u=ce.filter(se).length;o("#showsSelected").textContent=u+" of "+ce.length+" picked",o("#showHint").textContent=o("#showFilter").value==="all"?"Use + to pick a show. Click its name for details.":"Heat shows all offers. Highlights compare only the offers in your filter.",o("#fullDay").hidden=!re,an.innerHTML=za(),o("#indexFoot").innerHTML=re?"<b>"+I(J[re[0]].start)+" to "+I(J[re[1]].end)+"</b><span>Click a block to jump.</span>":"Click a time to jump. Drag for a range.<br>Numbers show your picks.",sn(re),ct.innerHTML=Ta();let r=t&&o('#showBlocks [data-window="'+t+'"]');pt===null?J.length&&on(Math.max(0,J.findIndex(d=>d.start===g?.start)),g?.day||0):r?(on(Math.max(0,J.findIndex(d=>d.start===pt)),Mt),i&&r.querySelector(i)?.focus({preventScroll:!0})):J.length&&on(Math.max(0,J.findIndex(d=>d.start===pt)),Mt),a&&o('#highlights [data-highlight="'+a+'"]')?.focus({preventScroll:!0})}function sn(e){for(let t of C("#showIndex [data-period-row]")){let n=+t.dataset.periodRow;t.classList.toggle("inRange",!!e&&n>=e[0]&&n<=e[1]),t.classList.toggle("outside",!!e&&(n<e[0]||n>e[1]))}}function La(e,t){re&&(e<re[0]||e>re[1])&&(re=null,Je()),Bn(e,t)}an.onpointerdown=e=>{let t=e.target.closest("[data-period-index]");if(!t||e.button!==0)return;let n=+t.dataset.periodIndex;Ie={from:n,to:n,day:+t.dataset.weekday}},an.onpointerover=e=>{if(!Ie)return;let t=e.target.closest("[data-period-row]");if(!t)return;let n=+t.dataset.periodRow;J[n].rotation||J[Ie.from].rotation||(Ie.to=n,sn([Math.min(n,Ie.from),Math.max(n,Ie.from)]))},window.addEventListener("pointerup",()=>{if(!Ie)return;let{from:e,to:t,day:n}=Ie;if(Ie=null,e===t){sn(re);return}re=[Math.min(e,t),Math.max(e,t)],Je(),Bn(re[0],n)},{signal:B}),window.addEventListener("pointercancel",()=>{Ie=null,sn(re)},{signal:B}),an.onclick=e=>{let t=e.target.closest("[data-period-index]");if(!t)return;let n=+t.dataset.periodIndex,i=+t.dataset.weekday;La(n,i),o('#showIndex [data-key="'+t.dataset.key+'"]')?.focus({preventScroll:!0})},o("#fullDay").onclick=()=>{let e=re[0];re=null,Je(),Bn(e,Mt)},o("#highlights").onclick=e=>{let t=e.target.closest("[data-highlight]")?.dataset.highlight;t&&(t==="clear"?dt.clear():dt.has(t)?dt.delete(t):dt.add(t),Je())},o("#showHeat").onchange=e=>gi(e.target.value),o("#showOrder").onclick=()=>{X=!X,Je()},o("#showFilter").onchange=Je,ct.onclick=e=>{let t=e.target.closest("button");if(!t)return;let{expand:n,choose:i,details:a}=t.dataset;if(n)St.has(n)?St.delete(n):St.add(n),Je();else if(a!=null)Me(y[+a]);else if(i!=null){let l=y[+i],s=!se(l);ve(()=>Fe([l],s),oe(l)+(s?" picked":" removed"))}};function jn(e){let t=y[e];for(let n of C("#showIndex .trace,#showBlocks .trace"))n.classList.remove("trace");if(t){for(let n of C('#showBlocks [data-program="'+e+'"]'))n.classList.add("trace");for(let n of C("#showIndex [data-period-index]"))J[+n.dataset.periodIndex].cells[+n.dataset.weekday].opts.includes(t)&&n.classList.add("trace")}}function Aa(e){let t=e.target.closest("[data-program]");t&&t.contains(e.relatedTarget)||jn(t?.dataset.program)}ct.onmouseover=ct.onfocusin=Aa,ct.onmouseleave=()=>jn(),ct.onfocusout=e=>{ct.contains(e.relatedTarget)||jn()};let ut=o(".space"),Ce=o("#paneDivider"),Mi=bn+"-pane-width",Rn=420,Ci=460,rn=.47,ht=null;try{let e=Number(localStorage.getItem(Mi));e>0&&e<1&&(rn=e)}catch{}function Ti(){let e=ut.clientWidth;if(!e||!Ce.offsetWidth)return;let t=e-Ce.offsetWidth-Ci,n=Math.max(Rn,Math.min(t,Math.round(e*rn)));ut.style.setProperty("--picker-width",n+"px");let i=a=>Math.round(a*100/e);Ce.setAttribute("aria-valuemin",i(Rn)),Ce.setAttribute("aria-valuemax",i(t)),Ce.setAttribute("aria-valuenow",i(n)),Ce.setAttribute("aria-valuetext",i(n)+"% for offers")}function zi(e){let t=ut.clientWidth,n=t-Ce.offsetWidth-Ci;rn=Math.max(Rn,Math.min(n,e))/t,Ti()}function Li(){try{localStorage.setItem(Mi,String(rn))}catch{}}Ce.addEventListener("pointerdown",e=>{if(e.button!==0||ht)return;let t=o("#picker").getBoundingClientRect().width;ht={id:e.pointerId,startX:e.clientX,startWidth:t},Ce.setPointerCapture(e.pointerId),Ce.focus({preventScroll:!0}),ut.classList.add("resizing"),e.preventDefault()}),Ce.addEventListener("pointermove",e=>{ht?.id===e.pointerId&&zi(ht.startWidth+e.clientX-ht.startX)}),Ce.addEventListener("lostpointercapture",e=>{ht?.id===e.pointerId&&(ht=null,ut.classList.remove("resizing"),Li())}),Ce.addEventListener("keydown",e=>{let t=o("#picker").offsetWidth,n={ArrowLeft:t-24,ArrowRight:t+24,Home:0,End:ut.clientWidth};Object.hasOwn(n,e.key)&&(e.preventDefault(),zi(n[e.key]),Li())});let Ai=new ResizeObserver(Ti);Ai.observe(ut),B.addEventListener("abort",()=>Ai.disconnect(),{once:!0});let ln=o("#orderDocument"),Oi=ln.attachShadow({mode:"open"}),Ni=o("#orderScroller"),Pi={logo:"/brand/media-order-logo.png",style:`/* Approved client order layout with larger typography for the on-screen preview. */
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
`},Ct="heat",$e=!1,Tt="fit",Bi=25,ji=250,dn=25,Ri="",gt=[],Dn=new Map;function Di(e,t,n){let i=n?Qt(n):null;return{line:e,actions:{rate:n&&xt(n)?N(n):null,target:i==null?null:R(i,!0),spots:t.fixed||t.status==="Excluded"?null:N(t)}}}function Oa(e){let t=z(e),n=ni[e.id]??{},i=At(e);if(t?.original&&Object.keys(n).length===Object.keys(i).length&&Object.keys(n).every(s=>n[s]===i[s])){let s=t.original,g=s.rate===e.rate?s:{...s,rate:e.rate,amount:s.amount==null?null:e.rate*(s.quantity??0)};return[Di(g,e,e)]}let a=it(e,i).lines;return(a.length?a:[{tier:e,count:null,weekly:[],dates:[],days:new Set}]).map(({tier:s,count:g,weekly:u,dates:r,days:d},c)=>{let m=u.findIndex(Boolean),f=u.findLastIndex(Boolean),w=u.filter(Boolean),k=r.slice().sort(),Y=(d.size?[...d].sort((de,cn)=>de-cn):e.days).map(de=>["M","Tu","W","Th","F","Sa","Su"][de]).join("/"),H=Y==="M/Tu/W/Th/F"?"M-F":Y==="M/Tu/W/Th/F/Sa/Su"?"M-Su":Y,ie=de=>I(de).replace(" AM","A").replace(" PM","P"),x=H+" "+ie(e.start)+"\u2013"+ie(e.end),S=gn(e),P=e.start<600?"Morning drive":e.start<900?"Midday":"Afternoon drive",U=e.medium==="Radio",$=s?.audience??e.audience,He={id:e.id+":schedule:"+c,marketId:h.marketId,media:e.medium,station:t?.station||e.station,program:U?(e.genre||"Radio")+" \xB7 "+(S===(e.genre||"Radio")?P:S)+" \xB7 "+x:S+" \xB7 "+x,days:H,start:k[0]||"TBD",end:k.at(-1)||"TBD",quantity:g,rate:s?.rate??null,audience:$||null,impressions:g!=null&&$>0?Math.round($*g):null,spotsPerWeek:w.length&&w.every(de=>de===w[0])?w[0]:null,weeks:w.length||null,workbook:m>=0?{weekly:u.slice(m,f+1).join(" ")}:void 0,plan:U&&e.genre?{genre:e.genre}:void 0,noCharge:!1,amount:null,format:"",notes:""};return Di(He,e,s)})}function Wt(){let e=Ni.clientWidth,t=e>0?Math.min(100,Math.floor(e/816*100)):100,n=Tt==="fit"?t:Tt;ln.style.zoom=n/100,o("#zoomReset").textContent=n+"%",o("#zoomReset").setAttribute("aria-label",n+"% zoom, reset to 100%"),o("#zoomFit").setAttribute("aria-pressed",String(Tt==="fit")),o("#zoomOut").disabled=n<=Bi,o("#zoomIn").disabled=n>=ji}function Ei(e){let t=parseFloat(ln.style.zoom)*100,n=(e>0?Math.floor(t/dn):Math.ceil(t/dn))*dn+e*dn;Tt=Math.max(Bi,Math.min(ji,n)),Wt()}o("#zoomOut").onclick=()=>Ei(-1),o("#zoomIn").onclick=()=>Ei(1),o("#zoomReset").onclick=()=>{Tt=100,Wt()},o("#zoomFit").onclick=()=>{Tt="fit",Wt()};let Fi=new ResizeObserver(Wt);Fi.observe(Ni),B.addEventListener("abort",()=>Fi.disconnect(),{once:!0});function Ii(){let e=y.filter(se).sort((l,s)=>(z(l)?.row??1/0)-(z(s)?.row??1/0)||l.station.localeCompare(s.station)||l.start-s.start),t=h.digital.filter(l=>K.digitalOn.includes(l.id)),n={TV:0,Radio:0,Both:e.length,Digital:t.length};for(let l of e)n[l.medium]++;for(let l of C("[data-media-count]")){let s=n[l.dataset.mediaCount];l.hidden=s===0,l.textContent=String(s),l.parentElement.setAttribute("aria-description",s+" checked "+(s===1?"placement":"placements"))}let i=e.flatMap(Oa);Dn=new Map(i.map(({line:l,actions:s})=>[l.id,s])),gt=[...i.map(({line:l})=>l),...t.map(l=>({...l,marketId:h.marketId}))];let a=qn(gt);v.onSelectionTotal(a.amount,a.unpriced)}function Na(){o("#orderEmpty").hidden=gt.length!==0,ln.hidden=gt.length===0;let e=JSON.stringify([gt,[...Dn]]);if(e===Ri||(Ri=e,!gt.length))return;let t={...h.order,start:h.order.start||h.campaign.start,end:h.order.end||h.campaign.end,lines:gt},n=new DOMParser().parseFromString(Qi(t,Pi.logo,Q,Pi.style,Dn),"text/html"),i=document.createElement("style");i.textContent=Array.from(n.head.querySelectorAll("style"),l=>l.textContent).join(`
`).replace(/\b(?:html|body)\b/g,".order-sheet");let a=document.createElement("div");a.className="order-sheet",a.append(...n.body.childNodes),Oi.replaceChildren(i,a)}Oi.addEventListener("click",e=>{let t=e.target.closest("[data-order-edit]");if(!t)return;let n=y[Number(t.dataset.orderOffer)];t.dataset.orderEdit==="rate"?Me(n,!0):at(n)});function Pa(){let e=Ct==="order";o("#week").hidden=e,o("#orderPane").hidden=!e,o("#orderZoom").hidden=!e,e&&(Na(),Wt())}let Hi=new Map(v.lines.map(e=>[e.id,e]));function Ba(e){return z(e)?.original?.id}function Wi(e,t){return Hi.has(e)?'<button type="button" class="link" data-edit-saved="'+b(e)+'" aria-label="Edit '+b(t)+'">Edit</button>':""}let En=o("#digitalList");for(let e of[!0,!1]){let t=h.digital.filter(i=>i.feeBasisPoints==null===e);if(!t.length)continue;let n=e?"Gross":"Net";En.insertAdjacentHTML("beforeend",'<section class="digitalGroup" aria-label="'+n+' digital placements"><h3>'+n+"</h3>"+t.map(i=>{let a=i.program==="Core Display"?"Display":i.program,l="digital-check-"+h.digital.indexOf(i);return'<div class="digitalLine"><label class="digitalChoice" for="'+l+'"><input id="'+l+'" type="checkbox" data-digital-id="'+b(i.id)+'"><span><strong>'+b(a)+"</strong><small>"+b(i.format)+"</small><small>"+Se(i.start)+"\u2013"+Se(i.end)+" \xB7 "+b(i.days)+'</small></span></label><span class="digitalAmount"><strong>'+R(i.cost,!0)+"</strong><small>"+(i.fee?R(i.fee,!0)+" fee included":"Gross media")+"</small>"+Wi(i.id,a)+"</span></div>"}).join("")+"</section>")}function ja(){if(o("#broadcastPicker").hidden=$e,o("#digitalPicker").hidden=!$e,o("#digitalMode").setAttribute("aria-pressed",String($e)),!$e)return;let e=h.digital.filter(t=>K.digitalOn.includes(t.id));o("#digitalSelection").textContent=h.digital.length?e.length+" of "+h.digital.length+" checked \xB7 "+R(A(e,t=>t.cost),!0):"No saved digital placements";for(let t of En.querySelectorAll("input"))t.checked=K.digitalOn.includes(t.dataset.digitalId);o("#selectDigital").disabled=e.length===h.digital.length,o("#clearDigital").disabled=e.length===0}o("#digitalMode").onclick=()=>{$e=!0,Ct="order",Ae="map",Te=null,he=null,ge()},En.addEventListener("change",e=>{let t=e.target,n=t.dataset.digitalId;n&&ve(()=>{K.digitalOn=h.digital.filter(i=>i.id===n?t.checked:K.digitalOn.includes(i.id)).map(i=>i.id)},t.checked?"Digital line added to the order preview":"Digital line removed from the order preview")}),o("#selectDigital").onclick=()=>ve(()=>{K.digitalOn=h.digital.map(e=>e.id)}),o("#clearDigital").onclick=()=>ve(()=>{K.digitalOn=[]});let qt=o("#inlinePlacement"),Fn=null;if(o("#picker").addEventListener("click",e=>{let t=e.target.closest("[data-edit-saved]");if(!t)return;if(Fn){qt.querySelector('[role="status"]').textContent="Save or cancel this placement before editing another.",qt.querySelector("input,textarea")?.focus();return}let n=Hi.get(t.dataset.editSaved);if(!n)return;Fn=n.id,v.onEditing(!0);let i=n.price?"amount":n.simple?"rate":null,l=i?"<label>"+(i==="amount"?"Order total":"Rate per spot")+' ($)<input type="number" name="'+i+'" required min="0.01" max="1000000" step="0.01" value="'+(n[i]/100).toFixed(2)+'"></label>':"",s=n.weeks?'<label>Spots by week<input name="weeks" required value="'+b(n.weeks)+'"></label>':"";qt.innerHTML='<form class="wb-inline-placement" aria-label="Edit placement"><strong>'+b(n.placement)+"</strong>"+l+s+'<label>Notes<textarea name="notes" rows="2" maxlength="5000">'+b(n.notes||"")+'</textarea></label><div class="inline"><button class="primary" type="submit">Save placement</button><button class="link" type="button">Cancel</button><span role="status"></span></div></form>';let g=qt.querySelector("form"),u=g.querySelector('[type="button"]'),r=g.querySelector('[type="submit"]'),d=g.querySelector('[role="status"]');g.querySelector("input,textarea")?.focus();let c=()=>{Fn=null,qt.replaceChildren(),v.onEditing(!1),t.isConnected&&t.focus({preventScroll:!0})};u.onclick=c,g.onsubmit=async m=>{m.preventDefault();let f=new FormData(g),w={};if(i){let W=Math.round(Number(f.get(i))*100);W!==n[i]&&(w[i]=W)}if(n.weeks){let W=String(f.get("weeks")).trim().replace(/\s+/g," ");W!==n.weeks&&(w.weeks=W)}let k=String(f.get("notes"));if(k!==(n.notes||"")&&(w.notes=k),!Object.keys(w).length){c();return}r.disabled=u.disabled=!0,d.textContent="Saving placement\u2026";try{let W=await v.save(n.id,w);if(W){d.textContent=W;return}c()}catch{d.textContent="Unable to save this placement."}finally{r.disabled=u.disabled=!1}}}),h.research.unavailable.length){let e=o("#researchAvailability");e.textContent=h.research.unavailable.join(" and ")+" research is unavailable. Saved placements are still shown.",e.hidden=!1}return!Object.keys(h.krista.picks).length&&h.digital.length&&($e=!0,Ct="order"),oi(),Ii(),It(),ge(),()=>{T.abort(),p.replaceChildren()}}export{no as mountHeatMap};
