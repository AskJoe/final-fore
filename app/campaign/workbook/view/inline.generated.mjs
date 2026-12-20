function Qa(u,g){if(!Number.isSafeInteger(u*1e4)||u<0||!Number.isInteger(u)||!Number.isInteger(g)||g<0||g>1e4)throw new RangeError("Invalid inclusive budget or fee");let m=Math.round(u*1e4/(1e4+g));return{base:m,fee:u-m}}function Rt(u){let g=u.noCharge?0:u.amount??(u.rate!=null&&u.quantity!=null?u.rate*u.quantity:null),m=!u.noCharge&&u.inclusiveCapCents!=null&&u.feeBasisPoints!=null?Qa(u.inclusiveCapCents,u.feeBasisPoints):null,T=g===null?null:m&&m.base===g?m.fee:Math.round(g*(u.feeBasisPoints??0)/1e4);return{media:g,fee:T,due:g===null||T===null?null:g+T}}function Ga(u){return/jellyfish|\bmntn\b/i.test(u??"")}function _a(u){return String(u??"").replace(/\S+/g,g=>Ga(g)?/@|https?:\/\/|www\./i.test(g)?"[media partner contact]":g.replace(/jellyfish|\bmntn\b/gi,"media partner"):g)}function na(u){if(/\byoutube[\s-]*tv\b/i.test(u))return"YouTube TV";if(/\byoutube\b/i.test(u))return"YouTube Video"}function ia(u,g=""){if(/^(?:iheart\s*[·:-]?\s*)?core display(?:\s*[·:-]\s*20%\s*retargeting)?$/i.test(String(u).trim()))return"Display";let m=String(u??"").replace(/^\s*mntn\b[\s:·–—-]*|[\s:·–—-]+mntn\b/gi,"").trim();return na(u)??na(g)??_a(m||u)}var Ya="https://docs.google.com/spreadsheets/d/1YnEXqlw9dlk9BVd3jYuBDj4lErBohmjFa_uitNLdQp4/edit?gid=0#gid=0",We=u=>String(u??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),st=u=>We(u.replace(/\b(?:iheart(?:media)?|mntn|jellyfish|katz radio|nexstar|tegna|locality)\b\s*[·:–-]?\s*/gi,"")),Xa=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}),Se=u=>u==null?"TBD":Xa.format(u/100),ti=u=>u==null?"TBD":u.toLocaleString("en-US"),ei=u=>We(u.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1")),Ye=(u,g="due")=>u.reduce((m,T)=>m+(Rt(T)[g]??0),0),ni=u=>ti(u.reduce((g,m)=>g+(m.impressions??0),0))+(u.some(g=>g.impressions==null)?" + TBD":""),kn=(u,g="")=>'<tr class="'+g+'">'+u.map(m=>"<td>"+m+"</td>").join("")+"</tr>";function Sn(u,g,m,T=""){return'<table class="'+T+'"><colgroup>'+u.map(F=>'<col style="width:'+F+'%">').join("")+"</colgroup>"+(g.length?"<thead><tr>"+g.map(F=>"<th>"+F+"</th>").join("")+"</tr></thead>":"")+"<tbody>"+m+"</tbody></table>"}var aa=(u,g,m)=>'<tr class="subtotal"><td colspan="'+(g-2)+'">'+m+"</td><td>"+Se(Ye(u))+"</td><td>"+ni(u)+"</td></tr>";function Za(u){let g=u.map(T=>{let F=T.workbook?.terms||"",V=/Comscore/i.test(F)?"CS":/Nielsen/i.test(F)?"NS":"",oe=/Mar(?:ch)?\s*[’']?(?:20)?26\b/i.test(F)?"Mar \u201926":T.media==="Radio"&&/Spring\s*[’']?(?:20)?26\b/i.test(F)?"Spring \u201926 (provisional)":"";return[T.station.split("-")[0],[oe,V,oe?"":"month unverified",V?"":"source unverified"].filter(Boolean).join(" ")]}),m=new Set(g.map(T=>T[1]));return We((m.size===1?g[0][1]:[...new Set(g.map(T=>T.join(" ")))].join("  /  "))+"  \xB7  A35\u201364")}function Ja(u){let g=u.source?.facts?.find(T=>/^(?:show|program)(?: name| title)?$/i.test(T.label))?.value,m=u.program;if(g&&typeof g=="string"&&!m.includes(g))return st(g+" \xB7 "+m);if(u.media==="Radio"&&/^M-F\s+\d/i.test(m)){let T=Number(m.match(/\d+/)?.[0]);return/^(?:M-F) (?:[1-9]|1[0-2])(?:[ap]|[–-]|\s)/i.test(m)?"<strong>"+(T>=6&&T<10?"Morning drive":T>=10?"Midday":"Afternoon drive")+"</strong><br>"+st(m):st(m)}return st(m)}var eo="@page{size:letter;margin:30pt 35pt}*{box-sizing:border-box}body{font:8.4pt/1.28 Arial,sans-serif;color:#17151a;margin:0}img{width:161pt;display:block;margin:0 auto}h1{font-size:18pt;color:#b17400;margin:8pt 0}h1 small{font-size:9pt;color:#555}header{display:grid;grid-template-columns:15% 19% 17% 19% 30%;font-size:8pt;border-bottom:1px solid #aaa;padding-bottom:8pt}header div{padding-right:4pt}aside{border:1px solid;padding:3pt;font-size:7pt;margin-top:8pt}.accent,a{color:#a10076;font-weight:bold}h2{font-size:12pt;color:#985d00;margin:13pt 0 4pt;break-after:avoid}h2 span{float:right;font-size:8pt;color:#463a32;margin-top:4pt}h3{font-size:9pt;margin:9pt 0 4pt;break-after:avoid}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:7.8pt}thead{display:table-header-group}tr{break-inside:avoid}td,th{text-align:right;padding:4pt 2pt;vertical-align:top;overflow-wrap:anywhere}th{vertical-align:bottom;border-bottom:1px solid #222}td:first-child,th:first-child,.buy tr:not(.subtotal)>:nth-child(2){text-align:left}.buy tr:not(.subtotal)>:nth-child(n+3):nth-child(-n+5),.air tr:not(.subtotal)>:nth-child(6){text-align:center}tbody tr+tr{border-top:1px solid #ddd}.subtotal{color:#945c00;font-weight:bold;break-before:avoid;border-top:1pt solid #222}.subtotal td{text-align:right}.air{font-size:7.4pt}.air tr:not(.subtotal)>:nth-child(3){text-align:right}.air td{padding:3pt 1pt}.summary{width:77%;margin:12pt 0 0 auto;border:1px solid}.summary td,.split td{padding:3pt}.due{margin:4pt 0 12pt auto;width:77%;font-weight:bold;background:#e4b234;padding:5pt;print-color-adjust:exact}.due span{float:right}.lower{display:grid;grid-template-columns:55% 45%;align-items:center}.split{border:1px solid}.sign{display:flex;gap:20pt;margin-top:24pt}.sign div{flex:1;text-align:center;border-top:1px solid;padding:4pt}footer{break-inside:avoid}p{margin:10pt 0 0}.next{break-before:page}.next td{padding:6pt 2pt}.cont{padding:0 0 6pt;border-bottom:1px solid #aaa}.cont span{float:right}small{font-size:7pt;color:#484449}";function oa(u,g,m,T,F){let V=u.lines,oe=V.filter(O=>O.media==="TV"),a=V.filter(O=>O.media==="Radio"),L=V.filter(O=>O.media==="Digital"),C=L.filter(O=>O.feeBasisPoints!=null),Y=V.filter(O=>!C.includes(O)),X=Ye(V),K=st(m),pe=T?We(F??"Draft for client review"):"Media placement",_=O=>ei(O.start||u.start)+"<br>"+ei(O.end||u.end),B=new Date().toLocaleDateString("en-US",{timeZone:"America/New_York",year:"2-digit",month:"2-digit",day:"2-digit"}),U='<html><head><meta charset="utf-8"><style>'+eo+'</style></head><body><img alt="Final Fore Media" src="'+We(g)+'"><h1>Media Order &nbsp; <small>'+pe+"</small></h1><header><div><b>"+(T?"Review":"Order")+" Date</b><br>"+(T?B:ei(u.date))+"<aside>Rates are based on availability and are subject to change.</aside></div><div><b>Order No.</b><br>"+We(u.number||"Unassigned")+"<br><br><b>Terms</b><br>"+We(u.terms)+'</div><div><b>Total Due</b><br><b class="accent">'+Se(X)+"</b><br><br><b>Impressions</b><br>"+ni(V)+"</div><div><b>Client</b><br>Topco Weed Man<br><br><b>Market</b><br>"+K+"</div><div><b>Final Fore Media</b><br><b>Broadcast \u2013 Sarah Silva</b><br>Sarah@finalforemedia.com<br><br><b>Digital \u2013 Nicole Dotson</b><br>Nicole@finalforemedia.com</div></header>";for(let O of[a,oe]){if(!O.length)continue;let M=O===oe,ie=M?"TV":"Radio";U+="<h2><span>"+Za(O)+"</span>Broadcast "+ie+"</h2>";let f=M?[10,18,8,6,6,6,10,5,7,6,9,9]:[12,21,8,6,7,6,10,6,6,9,9];U+=Sn(f,["Station","Program / time",":30 rate","Run<br>days","Spots<br>/ wk","Sched.<br>wks","Start / end","Spots",...M?["CPM"]:[],"Aud.<br>(000s)","Total $","IMPs"],O.map(k=>{let j=k.workbook?.weekly?.split(" ").filter(Boolean)||[],Ae=new Set(j).size>1,ae=k.workbook?.approved?.schedule?.match(/1\/week × (\d+) at \$(\d+(?:\.\d+)?)\b/g)?.map(Q=>Q.split(" at $")).map(([Q,ve])=>[Number(Q.split("\xD7 ")[1]),Number(ve)]),we=ae&&ae.length>1&&ae.reduce((Q,[ve,rt])=>Q+ve*rt*100,0)===Ye([k])&&ae.reduce((Q,[ve])=>Q+ve,0)===k.quantity;return kn([st(k.station.split(" ")[0]),Ja(k)+(Ae?"<br><small>Weekly "+We(j.join(" / "))+"</small>":""),we?ae.map(([Q,ve])=>Q+" \xD7 "+Se(ve*100)).join("<br>"):Se(k.rate),We(k.days.startsWith("Sun ")?"Su":k.days),we?1:Ae?"Var.":k.spotsPerWeek??j[0]??"",k.weeks??(we?k.quantity:""),_(k),k.quantity??"",...M?[k.impressions?Se(Ye([k])*1e3/k.impressions):"TBD"]:[],k.audience?String(k.audience/1e3):k.quantity&&k.impressions?String(+(k.impressions/k.quantity/1e3).toFixed(3)):"",Se(Ye([k])),ti(k.impressions)])}).join("")+aa(O,f.length,ie.toUpperCase()+" TOTAL"),"air buy")}let ne=!!(a.length+oe.length)&&L.length>0;ne&&(U+='<section class="next"><div class="cont"><span>'+pe+" \xB7 "+We(u.number)+"</span><b>Topco Weed Man &nbsp; / &nbsp; "+K+"</b></div>"),L.length&&(U+="<h2>Digital buys</h2>");for(let O of[L.filter(M=>Y.includes(M)),C]){if(!O.length)continue;let M=O===C,ie=M?"Net":"Gross";U+="<h3>"+ie+" digital</h3>"+Sn([19,18,8,5,12,10,9,10,9],["Placement","Format","Run days","Wks","Start / end",M?"Media":"",M?"Fee":"","Total $","IMPs"],O.map(f=>{let k=ia(f.program,f.station),j=/^Display$/i.test(k),Ae=Math.ceil(((Date.parse(f.end||u.end)-Date.parse(f.start||u.start))/864e5+1)/7),me=Rt(f);return kn(["<strong>"+st(k)+"</strong>",st(f.format.replace(" (confirm)"," (proposed)"))+(j?"<br>Prospecting 80%, Retargeting 20%":""),We(f.days),f.days==="Event dates"||!Ae?"\u2014":Ae,_(f),M?Se(me.media):"",M?Se(me.fee)+"<br><small>"+(f.feeBasisPoints??0)/100+"%</small>":"",Se(me.due),ti(f.impressions)])}).join("")+aa(O,9,ie.toUpperCase()+" DIGITAL TOTAL"),"buy")}return U+="<footer>"+Sn([30,17,16,18,19],["Summary","Media","Mgmt fee","Total","IMPs"],[Y,C,V].map((O,M)=>kn([["Gross total","Net total","Combined total"][M],Se(Ye(O,"media")),Se(Ye(O,"fee")),Se(Ye(O)),ni(O)],M===2?"accent":"")).join(""),"summary")+'<div class="due"><span>'+Se(X)+'</span>TOPCO TOTAL DUE</div><div class="lower"><div><a href="'+Ya+'">Verify the 2027 ZIP codes for '+K+"</a><p>I confirm the service ZIP codes for this market are correct.</p>Initials ______________</div>"+Sn([45,32,23],[],[oe,a,L,V].map((O,M)=>kn([["TV","Radio","Digital","Media incl. fees"][M],Se(Ye(O)),(X?100*Ye(O)/X:0).toFixed(2)+"%"],M===3?"accent":"")).join(""),"split")+"</div>"+(T?"<p>Please review the proposed placements and budget. Final Fore Media will provide the final order for signature after review.</p>":"")+'<div class="sign"><div>'+(T?"Signature on final order":"Signature")+"</div><div>Date</div></div></footer>",U+(ne?"</section>":"")+"</body></html>"}function ii(u){let g=0,m=!1;for(let T of u){let{due:F}=Rt(T);g+=F??0,T.quantity&&F===null&&(m=!0)}return{amount:g,unpriced:m}}function sa(u,g,m,T,F,V=!1){let oe=oa(u,g,m,V,V?"Frankie\u2019s Proposed Order":void 0),a=new DOMParser().parseFromString(oe,"text/html");if(a.title=V?"Frankie\u2019s Proposed Order":"Client Media Order",a.body.className="",ii(u.lines).unpriced)for(let B of a.querySelectorAll("header .accent, .due > span"))B.append(" + TBD");let L=a.createElement("style");L.textContent=T,a.head.append(L);for(let B of a.querySelectorAll("header div:nth-child(3) b:last-of-type, .summary th:last-child, .buy th:last-child"))B.textContent="TOTAL IMPs";function C(B,U){if(!V)return;let ne=a.createElement("button");ne.type="button",ne.className="order-edit",ne.dataset.orderPlacement=U.id,ne.setAttribute("aria-label","Edit placement "+U.program),ne.append(...B.childNodes),B.append(ne)}let Y=[u.lines.filter(B=>B.media==="Radio"),u.lines.filter(B=>B.media==="TV")].filter(B=>B.length);a.querySelectorAll(".air.buy").forEach((B,U)=>{B.tHead.rows[0].cells[6].textContent="START / END";let ne=!1;Array.from(B.tBodies[0].rows).slice(0,-1).forEach((M,ie)=>{let f=Y[U][ie],{start:k,end:j}=f,Ae=ae=>ae.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/,"$2/$3/$1");M.cells[6].replaceChildren(Ae(k),a.createElement("br"),Ae(j)),C(M.cells[1],f);let me=F.get(f.id);for(let{kind:ae,column:we,label:Q}of[{kind:"rate",column:2,label:"Edit rate"},{kind:"spots",column:5,label:"Edit scheduled weeks"},{kind:"spots",column:7,label:"Schedule spots"}]){let ve=me?.[ae];if(ve==null)continue;let rt=M.cells[we],Oe=a.createElement("button");if(Oe.type="button",Oe.className="order-edit",Oe.dataset.orderEdit=ae,Oe.dataset.orderOffer=String(ve),Oe.setAttribute("aria-label",Q+" for "+f.station+" \xB7 "+f.program),Oe.append(...rt.childNodes),!Oe.textContent?.trim()){let ue=a.createElement("span");ue.className="order-edit-empty",ue.textContent="Set",Oe.append(ue)}if(rt.append(Oe),ae==="rate"&&(me?.target||me?.needsNegotiation)){let ue=a.createElement("button");ue.type="button",ue.className="order-negotiation",ue.dataset.orderEdit=ae,ue.dataset.orderOffer=String(ve),ue.title=me?.target?"Proposed negotiated rate "+me.target+" \xB7 Pending approval":"Needs negotiation",ue.setAttribute("aria-label",ue.title+" for "+f.station+" \xB7 "+f.program+". Open rate editor."),ue.textContent="\u24D8",rt.append(ue)}}f.quantity&&Rt(f).due===null&&(M.cells[M.cells.length-2].textContent="TBD",ne=!0)});let O=B.tBodies[0].rows[B.tBodies[0].rows.length-1];ne&&O.cells[O.cells.length-2].append(" + TBD")});let X=[15,19.1,10.4,8.6,12.3,8.4,7.5,9.2,9.5],K=u.lines.filter(B=>B.media==="Digital"),pe=0,_=[...K.filter(B=>B.feeBasisPoints==null),...K.filter(B=>B.feeBasisPoints!=null)];for(let B of a.querySelectorAll("table.buy:not(.air)")){B.querySelectorAll("col").forEach((U,ne)=>{U.style.width=X[ne]+"%"});for(let U of B.tBodies[0].rows){if(U.classList.contains("subtotal"))continue;let[ne,O]=U.cells;ne.textContent==="YouTube TV"&&U.classList.add("youtube"),ne.textContent==="YouTube Video"&&/^In-stream\s*[/,]/i.test(O.textContent??"")&&(O.textContent="In-stream, in-feed + Shorts"),ne.textContent==="Display"&&/300[×x]250.*160[×x]600.*728[×x]90.*320[×x]50/.test(O.textContent??"")&&O.replaceChildren("Ad Sizes: 300\xD7250, 160\xD7600,",a.createElement("br"),"728\xD790, 320\xD750",a.createElement("br"),"Prospecting 80%, Retargeting 20%");let M=_[pe++];M&&C(ne,M)}}return"<!doctype html>"+a.documentElement.outerHTML}function ra(u){return JSON.stringify([u.medium,u.station,u.medium==="TV"?u.program:"",u.start,u.end,u.rotation])}function la(u){let g=new Map;for(let m of u){if(!m.quoteStart||!m.quoteEnd||m.rate==null||m.status==="Excluded")continue;let T=ra(m);g.has(T)||g.set(T,[]),g.get(T).push(m)}return g}function ai(u,g,m,T,F){if(F||u.quoteStart<=g&&g<=u.quoteEnd&&u.days.includes(m))return u;let V=(T.get(ra(u))??[]).filter(a=>a.quoteStart<=g&&g<=a.quoteEnd&&a.days.includes(m)),oe=V[0];return oe&&V.every(a=>a.rate===oe.rate&&a.audience===oe.audience)?oe:null}function Ct(u){return u.scheduleWindow?.days??u.days}function da(u,g,m,T,F){let V=new Map;function oe(C,Y,X,K){if(!Y)return;let pe=C?.id??null;V.has(pe)||V.set(pe,{tier:C,count:0,weekly:m.map(()=>0),dates:[],days:new Set});let _=V.get(pe);_.count+=Y,X!=null&&(_.weekly[X]+=Y);for(let{date:B,day:U}of K)_.dates.push(B),_.days.add(U)}let a=Ct(u);m.forEach((C,Y)=>{let X=C.flatMap((_,B)=>_&&a.includes(B)?[{date:_,day:B,tier:ai(u,_,B,T,F)}]:[]);for(let _ of X)oe(_.tier,g[_.date],Y,[_]);let K=X[0]?.tier,pe=K&&X.every(({tier:_})=>_&&_.rate===K.rate&&_.audience===K.audience)?K:null;oe(pe,g["week:"+Y],Y,X)}),oe(F?u:null,g.unplaced,null,[]);let L=[...V.values()];return{lines:L,amount:L.reduce((C,Y)=>C+(Y.tier?.rate??0)*Y.count,0),unpriced:L.reduce((C,Y)=>C+(Y.tier?.rate==null?Y.count:0),0),impressions:L.reduce((C,Y)=>C+Math.round((Y.tier?.audience??u.audience??0)*Y.count),0)}}function go(u,g,m){let T=new AbortController,{signal:F}=T,V={template:`<div class="heat-map">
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
   <slot name="workbook-proposed-tab"></slot>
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
`},oe=String(g.market).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");u.innerHTML="<style>"+V.style+'</style><div id="heat-map-surface">'+V.template.replace(/\bAustin\b/g,()=>oe)+"</div>";let a=e=>u.querySelector(e),L=e=>Array.from(u.querySelectorAll(e));a("#heat-map-surface").classList.toggle("saved-order-first",!!(m.savedOnly||m.orderOnly)),a("#heat-map-surface").classList.toggle("proposal-current",!!m.orderOnly),a("#heat-map-surface").classList.toggle("proposal-draft",!!m.proposal),a("#heat-map-surface").classList.toggle("proposal-research",!!m.researchOnly),m.researchOnly&&(a(".heat-map-identity h1").textContent=String(g.market)+" offers");let C=g.cards,Y=C,X=g.market,K=Object.values(g.krista.picks).some(e=>e.pending),pe=e=>ye(e,"unplaced"),_=e=>new Set(e.map(t=>z(t).row)).size,B=e=>new Set(e.map(t=>z(t)?"line:"+z(t).row:t.id)).size;K&&a("#heat-map-surface").classList.add("tiered");let U=e=>z(e)?.timing||e.band||(e.tieredQuote&&e.quoteStart&&e.quoteEnd?Me(e.quoteStart)+"\u2013"+Me(e.quoteEnd):""),ne=e=>U(e)?'<small class="frequency">'+f(U(e))+"</small>":"",O=(e,t)=>Math.round(t*e.audience),M=e=>C.indexOf(e),ie=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],f=e=>String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),k=e=>e==null?"N/A":Math.round(e).toLocaleString("en-US"),j=(e,t=!1)=>e==null?"Unknown":(e/100).toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:t||e%100?2:0,maximumFractionDigits:2}),Ae=(e,t)=>t?(e===t?"100":(100*e/t).toFixed(1).replace(/\.0$/,""))+"%":"0%",me=e=>Math.floor(e/60)+"h"+(e%60?" "+e%60+"m":""),ae=e=>(Math.floor(e/60)%12||12)+(e%60?":"+String(e%60).padStart(2,"0"):"")+(e%1440>=720?" PM":" AM"),we=(e,t)=>ae(e).replace(Math.floor(e/720)===Math.floor(t/720)?/ [AP]M$/:/^$/,"")+"\u2013"+ae(t);function Q(e){let t=Ct(e);if(!t.length)return"Time window unavailable";let n=t.join(",")==="0,1,2,3,4"?"Mon\u2013Fri":t.length===7?"Daily":t.map(o=>ie[o]).join(", ");if(e.days.length)return n+" "+we(e.start,e.end);let i=e.scheduleWindow.start;return n+(i==null?" \xB7 Time unavailable":" "+ae(i)+" \xB7 End time unknown")}let ve=e=>e.toLowerCase().replace(/\b[a-z]/g,t=>t.toUpperCase()).replace(/\b(nbc|abc|gma|kvue|kxan)\b/gi,t=>t.toUpperCase());function rt(e){return e.medium==="Radio"?e.genre||"Radio":ve(e.program.replace(/^(KXAN|KVUE|KFOR|KOCO) +/,"").replace(/\b(?:SUN(?:DAY)?|SAT(?:URDAY)?|M-F)\b/g,"").replace(/\b(?:AT )?\d{1,4}(?:A|P)M?\b/g,"").replace(/\s*-\s*$/,"").replace(/\s+/g," ").trim()).replace("Today Shw","Today Show").replace(/ At [0-9]+$/,"")||e.program}function Oe(e){return z(e)?.station||e.station}function ue(e){if(e.medium==="Radio"){let n=e.program.trim();return n&&n!==e.slot.trim()?n:e.genre||"Radio"}let t=e.program.trim();return t&&t===t.toUpperCase()?ve(t).replace(/\b(KFOR|KWTV|KOCO|KOKH|NWTV|KTBC|KBVO|KNVA|KEYE|KXAN|KVUE|CBS|NBC|ABC|PBS|FOX)\b/gi,n=>n.toUpperCase()):t||e.station}let de=e=>Oe(e)+" \xB7 "+ue(e),Z=!0,z=e=>g.krista.picks[e.id],qe=e=>Z&&!!z(e),ca='<span class="orderLabel">Order</span>',oi=e=>e.medium==="Radio"?e.station+" \xB7 "+e.genre:de(e),Et=e=>e.medium==="Radio"&&z(e)?.original.spotsPerDay===1&&e.days.length===5,Mn=e=>z(e).timing?z(e).spots+" spots \xB7 "+z(e).timing:z(e).spots+" spots \xB7 "+z(e).weekly.join(" / ")+" by week",si=e=>X+" order \xB7 "+oi(e)+" \xB7 "+Q(e)+" \xB7 "+Mn(e),pa={filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>'},ri=(e,t=16)=>'<svg aria-hidden="true" width="'+t+'" height="'+t+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+pa[e]+"</svg>";for(let e of L("i[data-icon]"))e.outerHTML=ri(e.dataset.icon);let ua='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.6 15.3 8l7.2 1.1-5.2 5.1 1.3 7.2-6.6-3.3-6.6 3.3 1.3-7.2L1.5 9.1 8.7 8z"/></svg>',li=e=>new Date(Date.parse(g.campaign.start)+864e5*e).toISOString().slice(0,10),di=(Date.parse(g.campaign.end)-Date.parse(g.campaign.start))/864e5+1,Me=e=>Number(e.slice(5,7))+"/"+Number(e.slice(8)),D=Array.from({length:Math.ceil(di/7)},(e,t)=>ie.map((n,i)=>t*7+i<di?li(t*7+i):null)),Tt=e=>"W"+(e+1)+" \xB7 "+Me(D[e][0])+"\u2013"+Me(D[e].filter(Boolean).at(-1)),Ft=D.map((e,t)=>Object.values(g.krista.picks).some(n=>!n.pending&&e[0]>=n.start&&e[0]<=n.end)?t:-1).filter(e=>e>=0),ci=Me(D[0][0])+"\u2013"+Me(D.at(-1).filter(Boolean).at(-1))+" \xB7 "+g.year,lt=e=>H.dates[e.id]||{},ye=(e,t)=>lt(e)[t]||0,Xe=e=>"week:"+e,It=(e,t)=>ye(e,Xe(t)),Zt=(e,t)=>It(e,t)+A(D[t],n=>ye(e,n)),Jt=e=>A(Object.values(lt(e)),t=>t),en=()=>C.filter(e=>Ln(e)&&Jt(e)),pi=la(C),zt=(e,t=lt(e))=>da(e,t,D,pi,!!z(e)),Ht=(e,t)=>t?e?j(e,!0)+" + TBD":"TBD":j(e,!0),Re="map",ge=null,R=()=>Re==="campaign",Ze=(e,t)=>z(e)?.weekly[(Date.parse(D[t][0])-Date.parse(z(e)?.start))/6048e5]||0;function ui(){let e={};for(let t of C.filter(z)){e[t.id]={};let n=z(t).assignments;if(n){Object.assign(e[t.id],n.dated);for(let[i,o]of D.entries()){let d=n.weekly[o[0]];d&&(e[t.id][Xe(i)]=d)}n.pending&&(e[t.id].unplaced=n.pending);continue}if(z(t).pending){e[t.id].unplaced=z(t).spots;continue}D.forEach((i,o)=>{let d=Ze(t,o);if(d)if(Et(t))for(let l of t.days)e[t.id][i[l]]=1;else t.days.length===1?e[t.id][i[t.days[0]]]=d:e[t.id][Xe(o)]=d})}return e}let Lt=!1;function ha(e){let t=Math.max(1,...e.flatMap(i=>D.map((o,d)=>Zt(i,d)*Ee(i)))),n=e.map(i=>zt(i).lines);return'<div class="programScroll"><div class="programMatrix'+(e.length?"":" emptySchedule")+'" role="group" aria-label="Weekly spot counts"><b>Week of</b>'+e.map(i=>'<button class="colName" data-line="'+M(i)+'" title="'+f(de(i)+" \xB7 "+Q(i)+" \xB7 "+j(i.rate))+'"><strong>'+f(Oe(i))+'</strong><small class="scheduleTitle">'+f(ue(i))+"</small><small>"+f(Q(i))+"</small>"+(K?"<small>"+j(i.rate)+"</small>":"")+"</button>").join("")+"<b>Spots</b>"+(Z?'<b title="Original weekly spot totals">Order</b>':"")+(e.some(pe)||Z&&he.some(i=>z(i)?.pending)?'<b class="openWeeks">Week TBD</b>'+e.map(i=>'<button class="slot openWeeks" data-line="'+M(i)+'" title="Assign weeks for '+f(de(i))+'">'+(pe(i)||"\xB7")+"</button>").join("")+'<b class="openWeeks">'+A(e,pe)+"</b>"+(Z?'<b class="compareK">'+A(he,i=>z(i)?.pending?z(i).spots:0)+"</b>":""):"")+D.map((i,o)=>{let d=e.map(l=>Zt(l,o));return'<button class="weekKey '+(Ft.includes(o)?"base":"")+'" data-week="'+o+'"><strong>W'+(o+1)+"</strong> "+Me(i[0])+"</button>"+e.map((l,p)=>{let c=d[p],s=Ze(l,o),r=A(n[p],b=>(b.tier?.rate??0)*b.weekly[o]),h=A(n[p],b=>b.tier?.rate==null?b.weekly[o]:0);return'<button data-line="'+M(l)+'" data-period="'+o+'" class="slot '+(c?"booked":"")+(Z&&s?" outlined":"")+'" title="'+f(de(l)+" \xB7 "+Tt(o)+" \xB7 "+c+" spots this week \xB7 "+Ht(r,h)+(Z?" \xB7 Original "+s:""))+'" style="'+rn(c*Ee(l)*2/t)+'">'+(c?c+'<span class="wkUnit">/wk</span>':"")+"</button>"}).join("")+'<button class="weekTotal" data-week="'+o+'">'+A(d,l=>l)+"</button>"+(Z?'<b class="compareK">'+(A(he,l=>Ze(l,o))||"\xB7")+"</b>":"")}).join("")+"</div></div>"}function Wt(e,t=null){if(ht(),Ge=!1,e!=="shows"&&(wt="heat"),e==="shows"&&Re==="map"&&Ne){let n=fe.find(i=>i.key===Ne);n&&($n=G,ce=null,ft=n.start,jt=n.day)}Re=e,ge=t,Ne=null,a("#list").scrollTop=0,a("#grid").scrollTop=0,be()}a("#flightName").textContent="Campaign \xB7 "+D.length+" weeks",a("#views").onclick=e=>{let t=e.target.closest("[data-view]")?.dataset.view;t&&(t==="order"?(Re==="shows"&&(Re="map"),wt="order",be()):Wt(t),t!=="shows"&&getComputedStyle(a("#paneDivider")).display==="none"?hi(a("#previewPane")):window.scrollTo({top:0,behavior:"instant"}))};function hi(e){let t=a(".heat-map-header"),n=parseFloat(getComputedStyle(t).top)+t.getBoundingClientRect().height+8;window.scrollBy({top:e.getBoundingClientRect().top-n,behavior:"instant"})}a("#returnWeeks").onclick=()=>Wt("campaign"),a("#weekSelect").innerHTML=D.map((e,t)=>'<option value="'+t+'">'+Tt(t)+"</option>").join(""),a("#weekSelect").onchange=e=>Wt("campaign",+e.target.value),a("#screen").onchange=()=>{Qt(),be()};function gi(){let e=en().sort((b,v)=>(z(b)?.row??99)-(z(v)?.row??99)),t=he.filter(qe),n=D.map((b,v)=>b.map((y,w)=>{let N=e.filter(J=>ye(J,y)),I=A(N,J=>ye(J,y)),E=A(N,J=>ye(J,y)*Ee(J));return{date:y,n:I,score:E,rows:N,i:v,j:w}})),i=Math.max(2,...n.flat().map(b=>b.score)),o=D.map((b,v)=>A(e,y=>Zt(y,v))),d=e.map(b=>zt(b)),l=Ht(A(d,b=>b.amount),A(d,b=>b.unpriced)),p=A(d,b=>b.impressions),c=A(e,pe),s=e.filter(b=>b.status!=="Eligible"),r=[[K?"Dated weeks":"Active weeks",o.filter(Boolean).length+" <small>of "+D.length+"</small>"],["Spots",k(A(o,b=>b)+c)],["Est. impressions",k(p)+(e.some(b=>!b.audience)?"<small> known only</small>":"")],["Broadcast cost",l]];a("#metrics").innerHTML=r.map(([b,v])=>'<div class="metric"><span>'+b+"</span><b>"+v+"</b></div>").join(""),a("#campaign").innerHTML='<div class="bar calendarHead"><div class="switch"><button data-mode="program" aria-pressed="'+!Lt+'">By program</button><button data-mode="day" aria-pressed="'+Lt+'">By day</button></div><button id="manage" class="link">Scheduled lines ('+e.length+")</button></div>"+(Lt?'<div class="weekMatrix '+(Z?"withK":"")+'"><b>Week of</b>'+ie.map(b=>"<b>"+b+"</b>").join("")+'<b title="Weekly spots without assigned weekdays">Not scheduled</b><b>Spots</b>'+(Z?'<b title="Order spots per week">Order</b>':"")+n.map((b,v)=>{let y=A(t,w=>Ze(w,v));return'<button class="weekKey '+(Ft.includes(v)?"base":"")+'" data-week="'+v+'" title="Open '+Tt(v)+'"><strong>W'+(v+1)+"</strong> "+Me(b[0].date)+"</button>"+b.map(w=>{if(!w.date)return'<span aria-hidden="true"></span>';let N=ie[w.j]+" "+Me(w.date)+" \xB7 "+w.n+" spots"+w.rows.map(I=>" \xB7 "+de(I)+" \xD7 "+ye(I,w.date)).join("");return'<button class="slot '+(w.n?"booked":"")+'" data-viewday="'+w.j+'" data-week="'+v+'" style="'+rn(w.score*2/i)+'" title="'+f(N)+'" aria-label="'+f(N)+'"><small>'+Number(w.date.slice(8))+"</small><b>"+(w.n||"")+"</b></button>"}).join("")+'<button class="openSpots" data-openweek="'+v+'">'+(A(e,w=>It(w,v))||"\xB7")+'</button><button class="weekTotal" data-week="'+v+'">'+o[v]+"</button>"+(Z?'<b class="compareK">'+(y||"\xB7")+"</b>":"")}).join("")+"</div>":ha(e));let h=a(".programMatrix");if(h){let b=e.length?[K?"65px":"83px","repeat("+e.length+", minmax(124px,1fr))",K?"34px":"46px"]:["minmax(88px,1fr)","minmax(50px,1fr)"];Z&&b.push(e.length?"42px":"minmax(50px,1fr)"),h.style.gridTemplateColumns=b.join(" ")}a("#manage").onclick=()=>Cn(e),a("#readout").innerHTML=c?"<strong>"+c+" spots need weeks</strong> \xB7 Included in totals. "+(Lt?"Choose Scheduled lines to assign weeks.":"Click a Week TBD count to assign dates."):e.length?(Lt?"<strong>Daily spots</strong> \xB7 Not scheduled spots count toward the week without a day assigned. Select a date to edit it.":"<strong>Spots per week</strong> \xB7 Click a count to edit or a week to see the hourly map. Empty weeks have no broadcast.")+(s.length?" "+s.length+" need review.":""):"<strong>No "+(G==="Both"?"broadcast":f(G))+" spots scheduled.</strong> Choose Schedule spots on an offer.",a("#source").innerHTML=K?"<span>Pink marks dated order weeks. Not scheduled spots still count toward their week.</span><span>Local draft \xB7 "+G+"</span>":"<span>Pink marks the original broadcast weeks."+(Z?" Order shows the original weekly totals.":"")+"</span><span>Local draft \xB7 "+G+"</span>"}a("#campaign").onclick=e=>{if(e.target.dataset.openweek!=null){Cn(en().filter(d=>It(d,+e.target.dataset.openweek)));return}let t=e.target.closest("[data-mode]");if(t){Lt=t.dataset.mode==="day",gi();return}let n=e.target.closest("[data-line]");if(n){dt(C[+n.dataset.line],{period:n.dataset.period==null?null:+n.dataset.period});return}let i=e.target.closest("[data-week]");if(!i)return;let o=Number(i.dataset.week);i.dataset.viewday==null?Wt("campaign",o):ga(o,+i.dataset.viewday)};function Cn(e){$e("Scheduled lines \xB7 "+G,e.length?"<p>Choose a program to edit its dates. Research filters do not remove scheduled spots.</p><table><tr><th>Program</th><th>Weekly spots</th><th>Spots</th><th>Cost</th></tr>"+e.map(t=>{let{amount:n,unpriced:i}=zt(t);return'<tr><td><button class="link" data-edit="'+M(t)+'">'+f(de(t))+"</button><small>"+Q(t)+" \xB7 "+f(t.status)+"</small></td><td>"+(pe(t)?pe(t)+" need weeks \xB7 ":"")+D.map((o,d)=>Zt(t,d)).join(" / ")+"</td><td>"+Jt(t)+"</td><td>"+Ht(n,i)+"</td></tr>"}).join("")+"</table>":"<p>Choose Schedule spots on an offer or click a calendar date.</p>",[["Close",xe]]);for(let t of L("[data-edit]"))t.onclick=()=>dt(C[+t.dataset.edit])}function ga(e,t){let n=D[e][t],i=he.filter(o=>Ct(o).includes(t)&&o.status!=="Excluded"&&(ye(o,n)||qt.includes(o))).sort((o,d)=>ye(d,n)-ye(o,n)||o.start-d.start||d.audience-o.audience);$e(ie[t]+" "+Me(n)+" \xB7 Week "+(e+1),"<p>Scheduled lines first, then checked offers that air on this weekday. Choose one to review the date and quantity.</p>"+(i.length?"<table><tr><th>Program</th><th>Time</th><th>Rate</th><th>Spots</th><th></th></tr>"+i.map(o=>"<tr><td>"+f(de(o))+"<small>"+f(o.status)+"</small></td><td>"+Q(o)+"</td><td>"+j(o.rate)+"</td><td>"+ye(o,n)+'</td><td><button class="link" data-daily="'+M(o)+'">'+(ye(o,n)?"Edit":"+ Add")+"</button></td></tr>").join("")+"</table>":"<p>No checked, schedulable programs. Check your filters or select a different day.</p>"),[["Back",xe],["See week",()=>{xe(),Wt("campaign",e)},!0]]);for(let o of L("[data-daily]"))o.onclick=()=>dt(C[+o.dataset.daily],{preferred:n})}function dt(e,{preferred:t,period:n=null,session:i=new Map}={}){if(e.fixed){$e("Saved placement","<p>Use Edit order above the heat map to change this placement.</p>",[["Close",xe]]);return}if(e.fixed||e.status==="Excluded")return Ce(e);let o=z(e),d=!o&&!!(e.quoteStart&&e.quoteEnd&&e.rate!=null),l=o?.original.start||(d?e.quoteStart:g.campaign.start),p=o?.original.end||(d?e.quoteEnd:g.campaign.end),c=i.get(e)??{...lt(e)};i.set(e,c);let s=()=>[...i].flatMap(([x,S])=>{let P=Object.fromEntries(Object.entries(S).filter(([,le])=>le>0)),W=lt(x),q=Object.keys(P);return q.length!==Object.keys(W).length||q.some(le=>P[le]!==W[le])||x===e&&q.length&&!se(x)?[{offer:x,dates:P}]:[]});if(t&&t>=l&&t<=p&&Ct(e).includes(D.find(x=>x.includes(t))?.indexOf(t))&&!c[t]){c[t]=1;let x=Xe(D.findIndex(S=>S.includes(t)));c[x]?c[x]--:c.unplaced&&c.unplaced--}let r=Ct(e),h=r.length>0,b=x=>x.filter((S,P)=>S&&S>=l&&S<=p&&r.includes(P)),v=D.map((x,S)=>'<option value="'+S+'">'+Tt(S)+"</option>").join(""),y=o?[e]:C.filter(x=>x===e||x.station===e.station&&x.medium===e.medium&&(e.medium==="Radio"||x.program===e.program)&&!z(x)&&!x.fixed&&x.status!=="Excluded"&&x.days.length),w=y.map(x=>'<option value="'+M(x)+'" '+(x===e?"selected":"")+">"+f(Q(x)+" \xB7 "+j(x.rate,!0)+" \xB7 "+(x.flight||"Dates unconfirmed"))+"</option>").join(""),N=D.map((x,S)=>'<strong class="'+(S===n?"target ":"")+((K?Ze(e,S)>0:Ft.includes(S))?"base":"")+'">'+Tt(S)+"</strong>"+x.map((P,W)=>{if(!b(x).includes(P))return'<span class="na">\xB7</span>';let q=ie[W]+" "+Me(P)+" spots",Le=ai(e,P,W,pi,!!o),le=Le?j(Le.rate,!0):"Rate TBD";return'<label class="scheduledDate"><input type="number" min="0" step="1" placeholder="0" data-date="'+P+'" title="'+q+" \xB7 "+le+' per spot" aria-label="'+q+'" class="'+(P===t?"target":"")+'">'+(Le?.rate===e.rate?"":'<small class="dateRate">'+le+"</small>")+"</label>"}).join("")+(h&&b(x).length?'<input type="number" min="0" step="1" placeholder="0" data-date="'+Xe(S)+'" aria-label="Not scheduled spots for week '+(S+1)+'">':'<span class="na">\xB7</span>')+'<b id="sum'+S+'"></b>'+(o?'<small class="compareK">'+(Ze(e,S)||"\xB7")+"</small>":"")).join("");$e("Schedule \xB7 "+de(e),"<p>"+f(Q(e))+(Et(e)?" \xB7 <b>1 each weekday \xB7 5 per week</b>":"")+" \xB7 "+j(e.rate,!0)+" per spot \xB7 Submitted flight "+f(e.flight||"Dates unconfirmed")+"</p>"+(y.length>1?'<label class="scheduleQuote">Station quote <select id="scheduleQuote">'+w+"</select></label>":"")+(m.proposal?'<p class="note">Proposed placement</p>':e.status==="Eligible"?"":'<p class="note">Research draft only \xB7 '+f(e.status)+" \xB7 "+f(e.why.join(". "))+"</p>")+(o?.pending?'<div class="pendingEdit"><label>Week TBD <input type="number" min="0" step="1" data-date="unplaced" placeholder="0"></label><span>Order \xB7 '+o.timing+"<br>Adding spots to weeks draws from this count first.</span></div>":"")+'<div class="applyLine"><label>Spots / week<input type="number" min="0" step="1" id="pace" value="'+(o?.weekly.find(Boolean)||1)+'"></label><label>From<select id="fromW">'+v+'</select></label><label>Through<select id="toW">'+v+'</select></label><label>Repeat<select id="skip"><option value="1">Weekly</option><option value="2">Every other week</option></select></label><button class="secondary" id="fill">Fill weeks</button></div><div class="bar"><small>Not scheduled spots count toward the weekly total. Enter a number under a day to assign them.</small><div class="inline">'+(o?'<button class="link" id="matchK">Use order counts</button>':"")+'<button class="link" id="zero">Clear dates</button></div></div><div class="editMatrix '+(o?"withK":"")+'"><b>Week</b>'+ie.map(x=>"<b>"+x+"</b>").join("")+'<b title="Spots without a specified weekday">Not scheduled</b><b>Total</b>'+(o?'<b title="Order spots per week">Order</b>':"")+N+'</div><div id="estimate"></div><p id="timing"></p><p id="scheduleSaveStatus" role="status"></p>'+(o||d?"<small>"+(m.proposal?"Saving updates the proposed order.":"Saving updates the market order.")+"</small>":"<small>The database is missing a verified rate or flight for this quote. You can preview the schedule here.</small>"),[["Cancel",xe],[o?"Save schedule":d?"Add to order":"Preview schedule",Jn,!0]]);let I=L("[data-date]"),E=a("#actions .primary"),J=!0,De=!1;if(a("#toW").value=String(Ft.at(-1)??D.length-1),o?.pending)for(let x of[a("#fromW"),a("#toW")])x.insertBefore(new Option("Choose week",""),x.firstChild),x.value="";else o&&K&&(a("#fromW").value=String(D.findIndex((x,S)=>Ze(e,S))),a("#toW").value=String(D.findLastIndex((x,S)=>Ze(e,S))));if(t||ge!=null||n!=null){let x=t?D.findIndex(S=>S.includes(t)):n??ge;a("#fromW").value=a("#toW").value=String(x)}function _e(){let x=I.every(ee=>ee.validity.valid&&(ee.value===""||Number.isSafeInteger(ee.valueAsNumber))),S=D.map((ee,Dt)=>{let ta=A(ee,$a=>c[$a]||0)+(c[Xe(Dt)]||0),Ua=a("#sum"+Dt);return Ua.textContent=ta,ta}),P=A(S,ee=>ee)+(c.unplaced||0),W=zt(e,c),q=new Map(s().map(({offer:ee,dates:Dt})=>[ee,Dt])),Le=C.filter(ee=>Ln(ee)&&(se(ee)||q.has(ee))).map(ee=>zt(ee,q.get(ee)??lt(ee))),le=Ht(W.amount,W.unpriced),Xt=Ht(A(Le,ee=>ee.amount),A(Le,ee=>ee.unpriced));J=x&&Number.isSafeInteger(P)&&Number.isSafeInteger(W.amount),E.disabled=De||!J||d&&(!P||W.unpriced>0)||!o&&!se(e)&&!q.size;let ea=S.filter(Boolean).length;a("#estimate").innerHTML="<b>"+k(P)+" "+(P===1?"spot":"spots")+" \xB7 "+ea+" "+(ea===1?"week":"weeks")+(c.unplaced?" assigned \xB7 "+c.unplaced+" TBD":"")+"</b><span>"+k(W.impressions)+" est. impressions</span><b>"+le+" line</b><span>"+Xt+" "+(G==="Both"?"broadcast":G)+" draft</span>";let Mt=[];(!x||!Number.isSafeInteger(P)||!Number.isSafeInteger(W.amount))&&Mt.push("Enter whole, nonnegative spot counts within range."),!K&&S.some((ee,Dt)=>ee>0&&!Ft.includes(Dt))&&Mt.push("Extends beyond the original broadcast weeks."),c.unplaced&&Mt.push(c.unplaced+" spots still need a week."),o?.pending&&P!==o.spots&&Mt.push("Draft quantity changed from "+o.spots+" to "+P+" spots."),W.unpriced&&Mt.push(k(W.unpriced)+(W.unpriced===1?" spot needs":" spots need")+" a confirmed rate."),e.audience||Mt.push("No usable audience estimate."),a("#timing").textContent=Mt.join(" ")||"Confirm inventory and rate validity before buying."}let ze=a("#scheduleQuote");ze&&(ze.onchange=()=>{if(!J){ze.value=String(M(e));return}let x=C[Number(ze.value)];xe(),dt(x,{session:i})});function kt(){for(let x of I)x.value=c[x.dataset.date]||"";_e()}function St(x,S){let P=b(D[x]);P.forEach(W=>c[W]=0),c[Xe(x)]=0,P.length===1?c[P[0]]=S:P.length>1&&(c[Xe(x)]=S)}a("#fill").onclick=()=>{let x=+a("#fromW").value,S=+a("#toW").value,P=a("#pace");if(!a("#fromW").value||!a("#toW").value||x>S||!P.value||!P.validity.valid||!Number.isSafeInteger(P.valueAsNumber)){a("#timing").textContent="Check your week range and spots per week.";return}let W=A(Object.values(c),q=>q);for(let q=x;q<=S;q++)St(q,(q-x)%Number(a("#skip").value)===0?P.valueAsNumber:0);c.unplaced&&(c.unplaced=Math.max(0,c.unplaced-Math.max(0,A(Object.values(c),q=>q)-W))),kt()},a("#zero").onclick=()=>{let x=A(Object.values(c),S=>S);D.forEach((S,P)=>St(P,0)),delete c.unplaced,o?.pending&&(c.unplaced=x),kt()},o&&(a("#matchK").onclick=()=>{D.forEach((x,S)=>St(S,0)),delete c.unplaced,Object.assign(c,ui()[e.id]),kt()});for(let x of I)x.oninput=()=>{let S=x.dataset.date,P=x.valueAsNumber||0,W=P-(c[S]||0),q=Xe(D.findIndex(le=>le.includes(S))),Le=Math.max(0,Math.min(c[q]||0,W));c[q]&&W>0&&(c[q]=Math.max(0,c[q]-W),I.find(le=>le.dataset.date===q).value=c[q]||""),S!=="unplaced"&&W>Le&&c.unplaced&&(c.unplaced=Math.max(0,c.unplaced-W+Le),I.find(le=>le.dataset.date==="unplaced").value=c.unplaced||""),c[S]=P,_e()};async function Jn(){if(o||d){if(De||E.disabled)return;De=!0,un(!0),m.onEditing(!0);let x=a("#scheduleSaveStatus");x.textContent="Saving schedule\u2026";let S={},P={};for(let[le,Xt]of Object.entries(c))Xt<=0||le==="unplaced"||(le.startsWith("week:")?P[D[Number(le.slice(5))][0]]=Xt:S[le]=Xt);let W={dated:S,weekly:P,pending:c.unplaced||void 0},q=o?{kind:"schedule",lineId:o.original.id,spots:W}:{kind:"add",media:e.medium,rowId:e.record.slice(e.medium.length+1),start:e.quoteStart,end:e.quoteEnd,rate:e.rate,spots:W},Le=await m.saveBroadcast(q);if(m.onEditing(!1),un(!1),De=!1,Le){x.textContent=Le,_e();return}xe();return}xe(),ke(()=>{for(let{offer:x,dates:S}of s())Object.keys(S).length?(H.dates[x.id]=S,Ue([x],!0)):delete H.dates[x.id]},"Schedule updated")}kt(),t&&I.find(x=>x.dataset.date===t)?.focus()}let mi=ui(),fi=["TV","Radio","Both"],ma=()=>({on:C.filter(z).map(M),digitalOn:g.digital.map(e=>e.id),dates:structuredClone(mi),ratings:{},negotiations:m.proposal?Object.fromEntries(C.flatMap(e=>{let t=z(e)?.original.id,n=t&&Object.hasOwn(m.negotiations??{},t)?m.negotiations[t]:null;return n?[[e.id,{proposed:n.target,active:n.active}]]:[]})):{},filters:{TV:{},Radio:{},Both:{}}});function fa(e){if(!Array.isArray(e))return e??{};let[t,n]=e;return{...t?{audience:{min:t}}:{},...n?{cpm:{max:n}}:{}}}let Tn=e=>Number.isSafeInteger(e)&&e>0?e:null;function ba(e){return Object.fromEntries(Object.entries(e??{}).map(([t,n])=>[t,{proposed:n?.pending===!1?null:Tn(n?.proposed)}]))}let H=ma(),G="Both",$="Audience",Je="audience",tn=-1,Ne=null,fe=[],Be=[],he=[],qt=[],no={},nn=!1,zn="ff-workbook-"+g.marketId+"-order-windows-v3-"+g.source+"-"+g.krista.revision+(m.researchOnly?"-proposal-research":m.orderOnly?"-proposal-current":"");try{let e=m.savedOnly||m.orderOnly?null:JSON.parse(localStorage.getItem(zn));e?.state?.dates&&Array.isArray(e.state.on)&&e.state.on.every(t=>Y.includes(C[t]))&&Object.values(e.state.ratings).every(t=>[1,2,3].includes(t))&&(H={...e.state,digitalOn:Array.isArray(e.state.digitalOn)?g.digital.filter(t=>e.state.digitalOn.includes(t.id)).map(t=>t.id):H.digitalOn,negotiations:ba(e.state.negotiations),filters:Object.fromEntries(fi.map(t=>[t,fa(e.state.filters?.[t])]))},G=fi.includes(e.med)?e.med:"TV"),nn=!0}catch{}let Vt=e=>H.negotiations[e.id],Kt=e=>!m.researchOnly&&!e.fixed&&e.status!=="Excluded",bi=e=>e.quote??e.rate,an=e=>Kt(e)?Vt(e)?Vt(e).proposed:Tn(e.negotiationTarget):null,Ve=e=>Vt(e)?.active||an(e)!=null?"Negotiate":e.status;function on(){try{localStorage.setItem(zn,JSON.stringify({state:H,med:G})),nn=!0}catch{nn=!1}}function ke(e,t){e(),Yi(),m.proposal||on(),be(),t&&(a("#live").textContent=t)}let Ln=e=>G==="Both"||e.medium===G,tt=e=>H.ratings[M(e)]||2,xi=e=>[0,.6,1,1.4][tt(e)],Ee=(e,t=$)=>{let n=e.components.audience/50,i=e.components.efficiency/50;return t==="Rate"?e.components.price/50:t==="Audience"?n:t==="CPM"?i:t==="Quality"?xi(e):xi(e)*(n+i)/2},ct=e=>{let t=a("#screen").value;if(t&&(t==="Scheduled"?!Jt(e):Ve(e)!==t))return!1;let n=H.filters[G];return sn(e.audience,n.audience)&&sn(e.rate,n.rate,100)&&sn(e.cpm==null?null:Math.round(e.cpm),n.cpm,100)&&sn(tt(e),n.stars)};function sn(e,t,n=1){return!t?.min&&!t?.max?!0:e!=null&&(!t.min||e>=Math.round(Number(t.min)*n))&&(!t.max||e<=Math.round(Number(t.max)*n))}let se=e=>H.on.includes(M(e)),A=(e,t)=>e.reduce((n,i)=>n+t(i),0),wi=e=>Math.max(0,...e.map(t=>Ee(t,"Blend"))),An=[[0,[246,238,251]],[.42,[211,182,239]],[.67,[146,85,187]],[.87,[177,19,135]],[1,[229,26,102]],[1.27,[255,126,65]],[1.7,[255,205,64]],[4,[255,250,156]]];function rn(e){let t=Math.min(4,Math.max(0,e)),n=Math.max(1,An.findIndex(s=>s[0]>=t)),[i,o]=An[n-1],[d,l]=An[n],p=o.map((s,r)=>Math.round(s+(l[r]-s)*(t-i)/(d-i))),c=p.map(s=>s/255).reduce((s,r,h)=>s+[.2126,.7152,.0722][h]*(r<.04045?r/12.92:((r+.055)/1.055)**2.4),0);return"--heat:rgb("+p.join(",")+");--fg:"+(c>.182?"#100817":"white")}function ln(e,t,n){let i=ge*7+t-+(n>=0&&e.start>n);return i>=0?ye(e,li(i)):0}function vi(e){let t=e.filter(s=>!s.rotation),n=e.filter(s=>s.rotation),i=t.filter(s=>s.end>1440),o=i.length?0:Math.min(...t.map(s=>s.start)),d=i.length?1440:Math.max(...t.map(s=>s.end)),l=new Set(t.flatMap(s=>s.end>1440?[0,s.end-1440,s.start,1440]:[s.start,s.end]));for(let s=60*Math.ceil(o/60);s<d;s+=60)l.add(s);let p=[...l].sort((s,r)=>s-r),c=[];for(let s=0;s<p.length-1;s++){let r=p[s],h=p[s+1],b=t.filter(y=>y.start<=r&&y.end>=h||y.end>=1440+h);if(!b.length&&c.at(-1)?.empty){c.at(-1).end=h;continue}let v=ie.map((y,w)=>{let N=b.filter(E=>E.days.includes(E.start>r?(w+6)%7:w)),I=N.filter(E=>R()?ln(E,w,r)>0:On().includes(E));return{key:w+"-"+r,day:w,start:r,end:h,opts:N,on:I,score:A(I,E=>Ee(E)*(R()?ln(E,w,r):1)),duration:h-r,name:y+" "+we(r,h)}});c.push({start:r,end:h,cells:v,empty:!b.length})}return n.length&&c.push({rotation:!0,start:-1,cells:ie.map((s,r)=>{let h=n.filter(v=>v.days.includes(r)),b=h.filter(v=>R()?ye(v,D[ge][r])>0:On().includes(v));return{key:r+"-ros",day:r,start:-1,opts:h,on:b,score:A(b,v=>Ee(v)),duration:0,name:s+" \xB7 Run of schedule, time unspecified"}})}),c}function xa(e){let t=e.filter(c=>c.opts.length),n=A(t,c=>c.duration),i=A(t,c=>c.on.length?c.duration:0),o=A(t,c=>c.on.length>1?c.duration:0),d=A(t,c=>c.duration*wi(c.on)),l=A(t,c=>c.duration*wi(c.opts)),p=A(t,c=>c.duration*+(A(c.on,s=>Ee(s,"Blend"))>=1));return{minutes:n,covered:i,overlap:o,hot:p,retained:Ae(d,l)}}let Fe=!1,On=()=>Fe?qt:he,At=e=>$==="Audience"?e.audience:$==="Rate"?e.rate:$==="CPM"?e.cpm:$==="Quality"?tt(e):Ee(e),pt=()=>$==="Rate"||$==="CPM";function Nn(e){return e.slice().sort((n,i)=>+(At(n)==null)-+(At(i)==null)||(pt()?1:-1)*(At(n)-At(i))||i.audience-n.audience)}function wa(e){let t=new Map;for(let n of e){let i=n.medium+"|"+n.station,o=t.get(i);(!o||n.audience>0&&(!o.audience||n.end-n.start<o.end-o.start||n.end-n.start===o.end-o.start&&n.audience>o.audience))&&t.set(i,n)}return Array.from(t.values())}let va=e=>e>=1e3?+(e/1e3).toFixed(1)+"k":k(e);function dn(e){return e.length?$==="Audience"?e.some(t=>t.audience>0)?A(wa(e),t=>t.audience):null:pt()?Nn(e).map(At).find(t=>t>0)??null:A(e,At):null}function Bn(e){let t=dn(e);return t==null?0:pt()?1/t:t}function et(e,t=!1){return e==null?"\u2013":$==="Audience"?t?va(e):k(e):pt()?j(e):Number(e.toFixed(1))+($==="Quality"?" \u2605":" pts")}let nt={Audience:"Audience",CPM:"Lowest CPM",Rate:"Lowest rate",Quality:"Quality",Blend:"Blend"},Pn={Audience:K?"One estimate per station. Uses the narrowest measured window and the higher audience for tied windows. Audiences can overlap.":"Estimated audience per spot, counted once per station. People may overlap.",CPM:"Lowest known CPM per window. Warmer colors mean lower cost.",Rate:"Lowest available spot price per window, using negotiated rates when available.",Quality:"Total quality stars across programs in each window.",Blend:"Audience and CPM efficiency weighted by your stars. Overlapping programs add heat."},jn=e=>e.opts.filter(t=>qe(t)&&(!R()||Ze(t,ge)>0&&(t.days.length===1||Et(t)))),Ut=!0,Ot=new Map,Ke={total:0,covered:0};function ya(e,t,n){Ot=new Map,Ke={total:0,covered:0};for(let i of e){i.checks=Fe?i.on:i.opts.filter(se),i.top=i.duration>0&&i.marketScore>0&&i.marketScore>=n*.8,i.top&&(Ke.total+=i.duration,i.checks.length&&(Ke.covered+=i.duration)),i.tint=t(i.marketScore);for(let o of i.opts){Ot.has(o)||Ot.set(o,new Map);let d=Ot.get(o);d.has(i.day)||d.set(i.day,[]);let l=d.get(i.day),p=l.at(-1);p&&p.end===i.start&&p.tint===i.tint&&p.value===i.marketValue?(p.end=i.end,p.duration+=i.duration):l.push({start:i.start,end:i.end,duration:i.duration||1,tint:i.tint,value:i.marketValue})}}}function ka(e){if(R()||!Ot.has(e))return"";let t=new Map;for(let[o,d]of Ot.get(e)){let l=d.map(p=>[p.tint,p.duration,p.value].join("|")).join("/");t.has(l)||t.set(l,{parts:d,days:[]}),t.get(l).days.push(ie[o])}let n=Array.from(t.values()),i=n.map(o=>o.days.join(", ")+" \xB7 "+o.parts.map(d=>(e.rotation?"ROS":we(d.start,d.end))+" "+et(d.value)).join(" / ")).join(`
`);return'<span class="timeBands" title="'+f(nt[$]+" for all offers \xB7 "+i)+'" aria-hidden="true">'+n.map(o=>'<span class="heatTrack">'+o.parts.map(d=>'<span class="heatPart" style="'+d.tint+";flex:"+d.duration+'"></span>').join("")+"</span>").join("")+"</span>"}function yi(){let e=a("#heatSwitch");e.setAttribute("aria-pressed",String(Ut)),e.setAttribute("title",Ut?"Fade heat colors to see checked windows":"Restore full heat colors"),a("#week").classList.toggle("faded",!R()&&!Ut),a("#week").classList.toggle("availability",!R())}a("#heatSwitch").onclick=()=>{Ut=!Ut,yi()};function Sa(e){return R()||!e.checks.length?"":'<span class="checkedCount" aria-hidden="true">'+B(e.checks)+"</span>"}function ki(){return me(Ke.covered)+" of "+me(Ke.total)+" with a checked show. Top times score at least 80% of the market peak on this layer. This measures program windows, not booked spots."}function Ma(e){let t=On(),i=e.filter(d=>d.duration&&d.on.length&&d.value!=null).reduce((d,l)=>!d||l.score>d.score?l:d,null),o=[[Fe?"Checked on map":"All offers",t.length,"TV and radio windows in this view"],[$==="Audience"?"Peak audience":pt()?nt[$]:"Peak "+$.toLowerCase(),i?et(i.value):"\u2013",Pn[$]],["Top window",i?"<small>"+i.name+"</small>":"\u2013","First occurrence if several windows tie"],["Top time covered",Ke.total?Ae(Ke.covered,Ke.total):"\u2013",ki()]];a("#metrics").innerHTML=o.map(([d,l,p])=>'<div class="metric" title="'+f(p)+'"><span>'+d+"</span><b>"+l+"</b></div>").join("")}function Ca(){let e=vi(he);if(fe=e.filter(r=>!r.empty).flatMap(r=>r.cells),!R())for(let r of fe)r.marketValue=dn(r.opts),r.marketScore=Bn(r.opts),r.value=Fe?dn(r.on):r.marketValue,r.score=Fe?Bn(r.on):r.marketScore;let t=Math.max(1e-9,...fe.filter(r=>r.duration).map(r=>R()?r.score:r.marketScore)),n=r=>rn(Math.min(2.5,2.5*Math.pow(r/t,.75)));R()||(ya(fe,n,t),Ma(fe));let i=new Map,o=new Set;if(R())for(let r=0;r<7;r++){let h=null;for(let b of e){let v=b.cells[r];if(!v?.on.length||b.rotation||b.empty){h=null;continue}if(h&&h.on.length===v.on.length&&h.on.every((y,w)=>v.on[w]===y)){let y=i.get(h.key);y.height++,y.end=v.end;for(let w of v.opts)h.opts.includes(w)||h.opts.push(w);o.add(v.key)}else h=v,i.set(v.key,{height:1,end:v.end})}}a("#krista").setAttribute("aria-pressed",String(Z)),a("#pickedList").hidden=!Z;let d=he.filter(qe).length;a("#pickedList").textContent="View "+d+(K?" rate rows":d===1?" pick":" picks");let l=Z&&!R()&&fe.every(r=>{let h=jn(r);return h.length===r.checks.length&&h.every(b=>r.checks.includes(b))}),p=["21px"],c='<div class="time" title="Central time">CT</div>'+ie.map((r,h)=>(h===5?"<div></div>":"")+'<div class="day '+(h>=5?"end ":"")+'" data-day="'+h+'">'+r+"</div>").join("");for(let r of e){if(r.empty){p.push("14px"),c+='<div></div><div class="break">'+we(r.start,r.end)+"</div>";continue}p.push("minmax(19px,1fr)"),c+='<div class="time" data-time="'+r.start+'" title="'+(r.rotation?"Run of schedule":we(r.start,r.end))+'">'+(r.rotation?"ROS":ae(r.start))+"</div>";for(let h of r.cells){if(h.day===5&&(c+="<div></div>"),!h.opts.length){c+='<div class="void" aria-hidden="true"></div>';continue}if(o.has(h.key))continue;let b=i.get(h.key);b&&(h.name=ie[h.day]+" "+we(h.start,b.end));let v=jn(h),y=R()?A(h.on,J=>ln(J,h.day,h.start)):0,w=R()?y?y+(y===1?" spot":" spots"):"":et(h.value,!0),N=[h.name,R()?w||"No assigned spots":nt[$]+" "+et(h.value),h.on.length+" of "+h.opts.length+" offers",...R()?[]:[h.checks.length+" checked",h.top?"top time":""].filter(Boolean),...v.length?[_(v)+" on order",...v.map(si)]:[]].join(", "),I=b?"grid-row:span "+b.height+";":"",E=R()?"":(h.checks.length?" hasChecks":" noChecks")+(h.top?" topTime":"");c+='<button class="cell '+(h.on.length?"":"empty")+(v.length?" picked":"")+E+'" data-order-count="'+_(v)+'" data-cell="'+h.key+'" aria-pressed="'+(Ne===h.key)+'" aria-label="'+f(N)+'" style="'+I+(R()?n(h.score):h.tint)+'">'+(R()?w:'<span class="mapValue">'+w+"</span>"+(l?"":Sa(h)))+"</button>"}}a("#grid").style.gridTemplateRows=p.join(" "),a("#grid").innerHTML=c;let s=fe.find(r=>r.key===Ne);if(R()){let r=A(en(),h=>It(h,ge));a("#readout").innerHTML="<b>"+Tt(ge)+"</b> \xB7 "+(fe.some(h=>h.on.length)?"One block spans the full program window.":"No spots assigned to a day this week.")+(r?' <button class="link" id="seeOpen">'+r+" spots have no assigned weekday</button>":""),r&&(a("#seeOpen").onclick=()=>Cn(en().filter(h=>It(h,ge)))),a("#source").innerHTML="<span>Only spots assigned to a day are shown here.</span><span>Central time</span>"}else{a("#readout").innerHTML=s?"<strong>"+s.name+" \xB7 "+et(s.value)+"</strong> \xB7 "+s.on.length+" offers \xB7 "+s.checks.length+" checked. Compare programs on the left.":"<strong>"+nt[$]+"</strong> \xB7 "+Pn[$]+(Fe?" Values show checked offers. Colors show all offers.":" Select a time to compare shows.");let r=Z?l?"Black = order and picks":"Black = order \xB7 White = your picks":"White = your picks";a("#source").innerHTML="<span>"+r+'</span><span title="'+f(ki())+'">Top time \u2265 80% of peak \xB7 '+me(Ke.covered)+" of "+me(Ke.total)+'</span><span class="openKey">Top time gap</span>'}}let Si;function $t(e,t=!1){clearTimeout(Si);let n=e==null?null:C[e],i=a("#grid"),o=new Set,d=new Set,l=new Set,p=[];if(n&&!i.hidden)for(let c of fe)c.opts.includes(n)&&(o.add(c.key),d.add(c.day),l.add(c.start));for(let c of L("#grid .cell")){let s=o.has(c.dataset.cell);c.classList.toggle("marked",s),s&&p.push(c)}for(let c of L("#grid [data-time]"))c.classList.toggle("rowMatch",l.has(+c.dataset.time));for(let c of L("#grid [data-day]"))c.classList.toggle("rowMatch",d.has(+c.dataset.day));i.classList.toggle("tracking",p.length>0);for(let c of L("#campaign [data-line]"))c.classList.toggle("rowMatch",n!=null&&+c.dataset.line===e);!t||!p.length||(Si=setTimeout(()=>{if(!p[0].isConnected||!p[0].classList.contains("marked"))return;let c=i.getBoundingClientRect(),s=c.top+25,r=c.bottom-4,h=p[0].getBoundingClientRect().top,b=p.at(-1).getBoundingClientRect().bottom;h<s||b-h>r-s?i.scrollTop+=h-s:b>r&&(i.scrollTop+=b-r)},140))}function Mi(e){let t=e.target.closest(".row[data-id]");t&&t.contains(e.relatedTarget)||$t(t?+t.dataset.id:null,!0)}function Ta(e){let t=e.opts.filter(ct);return t.length<2?"":'<div class="whatif"><h3>What if you keep just one?</h3><p>Compare the effect on the whole week. Higher blend points favor audience, low CPM and your star rating.</p><table><thead><tr><th>Option</th><th>Blend pts</th><th>Time covered</th><th>Value kept</th><th></th></tr></thead><tbody>'+t.slice().sort((o,d)=>Ee(d,"Blend")-Ee(o,"Blend")).map(o=>{let d=new Set(qt.filter(c=>!t.includes(c)).concat(o)),l=xa(fe.map(c=>({...c,on:c.opts.filter(s=>d.has(s))}))),p=t.filter(se).length===1&&se(o);return"<tr><td><b>"+f(o.station)+"</b><small>"+Q(o)+"</small></td><td>"+Math.round(Ee(o,"Blend")*100)+"</td><td>"+Ae(l.covered,l.minutes)+"</td><td>"+l.retained+'</td><td><button class="secondary" data-keep="'+M(o)+'" '+(p?"disabled":"")+' aria-label="Keep only '+f(de(o))+' for this window">'+(p?"Kept":"Keep only")+"</button></td></tr>"}).join("")+"</tbody></table><p>Keep only removes the other options above across their full airtimes.</p></div>"}function Ci(){let e=fe.find(s=>s.key===Ne),t=e?e.opts:he,n=H.filters[G].program,i=n?.query?.toLowerCase()||"",o=za(n),d=s=>(!i||[s.station,s.program,s.slot,s.genre,rt(s),Q(s)].join(" ").toLowerCase().includes(i))&&(!o||!s.rotation&&s.days.length&&[-1440,0,1440].some(r=>s.start<o[1]+r&&s.end>o[0]+r)),l=s=>Je==="program"?de(s):Je==="stars"?tt(s):s[Je];Be=t.filter(s=>d(s)&&(ct(s)||R()&&e&&e.on.includes(s))).sort((s,r)=>(Je==="cpm"?+(s.cpm==null)-+(r.cpm==null):0)||tn*(Je==="program"?l(s).localeCompare(l(r)):l(s)-l(r))||s.cpm-r.cpm||s.id.localeCompare(r.id)),a("#focusBar").hidden=!e,e&&(a("#focusName").innerHTML="<b>"+e.name+"</b> \xB7 "+e.opts.length+" offers \xB7 "+e.opts.filter(se).length+" checked");let p=Be.filter(se).length;a("#visible").innerHTML="<strong>"+p+" of "+Be.length+"</strong> selected"+(Be.length<t.length?" \xB7 "+(t.length-Be.length)+" filtered":""),a("#all").disabled=p===Be.length,a("#none").disabled=p===0,a("#top").hidden=!!e||!!n||G==="Radio";for(let s of L("#sort [data-sort]")){let r=Je===s.dataset.sort;s.classList.toggle("active",r),s.classList.toggle("ascending",tn>0),s.setAttribute("aria-pressed",String(r)),s.title="Sort by "+s.textContent}for(let s of L("#sort [data-filter]")){let r=s.dataset.filter,h=!!H.filters[G][r];s.classList.toggle("filtered",h),s.setAttribute("aria-label","Filter "+Rn[r].label+(h?" (active)":""))}a("#pickerName").textContent=G==="TV"?"TV programs":G==="Radio"?"Radio windows":"Broadcast options",a("#pending").textContent=gn==null?"All data":"All data \xB7 "+k(gn),!e&&!n&&!a("#screen").value&&Je==="audience"&&!Dn&&Be.sort((s,r)=>(z(s)?.row??99)-(z(r)?.row??99));let c=Be.map(s=>{let r=M(s),h=f(de(s)),b=Q(s),v=se(s),y=Ve(s),w=y==="Negotiate",N=Vt(s),I=an(s),E=Kt(s)?'<button type="button" class="editRate" data-edit-rate="'+r+'" aria-label="Edit rate for '+h+" "+f(b)+'">'+j(s.rate)+"</button>":j(s.rate),J=I!=null?"Target "+j(I,!0):s.approvedRate!=null||s.negotiated!=null?"Quoted "+j(bi(s),!0):"",De=Jt(s),_e=m.researchOnly||s.fixed||s.status==="Excluded"?"":'<button type="button" class="link plan" data-plan="'+r+'"'+(De?' aria-description="'+k(De)+" scheduled "+(De===1?"spot":"spots")+'"':"")+">Schedule spots</button>";return'<div class="lrow row '+(v?"":"off")+(w?" negotiating":"")+'" data-id="'+r+'"><input type="checkbox" aria-label="'+h+" "+b+'" '+(v?"checked":"")+'><div class="ident"><button class="program" title="'+f(qe(s)?si(s):s.program+" \xB7 "+s.slot)+' \xB7 View source and pricing"><b>'+(qe(s)?ca:"")+h+"</b>"+(s.onPriorOrder?'<span class="orderLabel">'+f(String(g.year-1))+" order</span>":"")+'<span class="whenHeat"><small>'+b+"</small>"+ka(s)+"</span>"+ne(s)+(Et(s)?'<small class="frequency">Order \xB7 1 each weekday \xB7 5/wk</small>':"")+'</button><div class="inline small"><span class="status '+y+'">'+f(y)+"</span>"+Ji(Va(s),de(s))+'</div></div><span class="num"><b>'+k(s.audience)+"</b>"+(s.audience&&s.medium==="Radio"&&!s.ratingRefs.length?"<small>Proposal</small>":"")+'</span><span class="num rate">'+E+(J?"<small>"+J+"</small>":"")+'</span><span class="num">'+j(s.cpm,!0)+'</span><div class="offerActions"><div class="stars" role="group" aria-label="Buyer quality">'+[1,2,3].map(ze=>'<button class="star '+(ze<=tt(s)?"on":"")+'" data-stars="'+ze+'" title="'+["","Lower priority","Standard","High priority"][ze]+'" aria-pressed="'+(ze===tt(s))+'" aria-label="'+h+" "+b+", "+ze+" star"+(ze>1?"s":"")+'">'+ua+"</button>").join("")+"</div>"+_e+"</div></div>"}).join("");a("#list").innerHTML=(c||'<div class="blank">No options match this view.<br><button class="link" id="removeFilters">Clear filters</button></div>')+(Fe&&!R()&&e&&!n?Ta(e):""),a("#foot").textContent=(nn?"Saved in this browser. ":"Local session only. ")+(R()?"Checks filter availability. Use Schedule spots to change spots.":Fe?"Checks and filters control this view.":"Check programs to save your picks. The map still shows every offer.")}function be(){if(m.savedOnly||m.orderOnly){Xi();return}let e=u.activeElement,t=e?.closest(".row")?.dataset.id,n=e?.dataset.cell;it(),he=Y.filter(Ln),qt=he.filter(o=>ct(o)&&se(o));for(let o of L("[data-med]"))o.setAttribute("aria-pressed",String(!Ge&&o.dataset.med===G));Ka();for(let o of L("[data-layer]"))o.setAttribute("aria-pressed",String(o.dataset.layer===$));a("#layerScope").hidden=R(),yi();for(let o of L("[data-scope]"))o.setAttribute("aria-pressed",String(Fe===(o.dataset.scope==="selected")));a("#allCount").textContent=he.length,a("#choiceCount").textContent=qt.length;let i=Re!=="shows"&&wt==="order"?"order":Re;for(let o of L("#views [data-view]"))o.setAttribute("aria-pressed",String(o.dataset.view===i));if(a("#shows").hidden=Re!=="shows",a(".space").hidden=Re==="shows",Re==="shows"){ot();return}a("#campaign").hidden=!R()||ge!=null,a("#grid").hidden=R()&&ge==null,a("#jump").hidden=!R()||ge==null,a("#weekSelect").value=String(ge),a("#panelName").textContent=R()?ge!=null?"Week "+(ge+1):"Schedule \xB7 "+ci:"Weekly heat map",a("#krista").setAttribute("aria-pressed",String(Z)),a("#pickedList").hidden=!Z,a("#pickedList").textContent="View "+he.filter(qe).length+(K?" rate rows":" picks"),R()&&(gi(),fe=[]),!a("#grid").hidden&&wt==="heat"&&Ca(),Ge||Ci(),Xi(),t!=null&&u.querySelector('.row[data-id="'+t+'"] '+(e.dataset.stars?'[data-stars="'+e.dataset.stars+'"]':e.matches("input")?"input":".program"))?.focus({preventScroll:!0}),t!=null&&$t(+t),n&&u.querySelector('[data-cell="'+n+'"]')?.focus({preventScroll:!0})}function za(e){if(!e?.min&&!e?.max)return null;let t=o=>Number(o.slice(0,2))*60+Number(o.slice(3,5)),n=e.min?t(e.min):0,i=e.max?t(e.max):1440;return[n,i<n?i+1440:i===n?i+1:i]}function Qt(){ht(),Ne=null,a("#list").scrollTop=0}function Ue(e,t){let n=new Set(H.on);for(let i of e)t?n.add(M(i)):n.delete(M(i));H.on=[...n].sort((i,o)=>i-o)}a("#medium").onclick=e=>{let t=e.target.closest("[data-med]");t&&(Ge=!1,G=t.dataset.med,Qt(),on(),be())},a("#layerScope").onclick=e=>{let t=e.target.closest("[data-scope]");t&&(Fe=t.dataset.scope==="selected",be())};function Ti(e){$=e,Fe=!1,be()}a("#layers").onclick=e=>{let t=e.target.closest("[data-layer]");t&&Ti(t.dataset.layer)};let Dn=!1;a("#sort").onclick=e=>{let t=e.target.closest("[data-filter]");if(t){La(t);return}let n=e.target.closest("[data-sort]")?.dataset.sort;n&&(ht(),Dn=!0,tn=n===Je?-tn:["program","rate","cpm"].includes(n)?1:-1,Je=n,a("#list").scrollTop=0,Ci())};let Rn={program:{label:"Station & time",timed:!0},audience:{label:"Audience"},rate:{label:"Rate",currency:!0},cpm:{label:"CPM",currency:!0},stars:{label:"Quality",min:1,max:3}},Ie=a("#columnFilter"),Nt=a("#columnMin"),ut=a("#columnMax"),En=a("#columnQuery");Ie.insertAdjacentHTML("beforebegin",Object.entries(Rn).map(([e,{label:t}])=>'<div class="sortColumn"><button type="button" data-sort="'+e+'"><span>'+f(t)+'</span></button><button type="button" data-filter="'+e+'" aria-controls="columnFilter" aria-expanded="false" title="Filter '+f(t)+'">'+ri("filter",13)+"</button></div>").join(""));let He=null;function ht(e=!1){He&&(Ie.hidden=!0,He.setAttribute("aria-expanded","false"),e&&He.focus({preventScroll:!0}),He=null)}function La(e){let t=e===He;if(ht(t),t)return;He=e;let n=e.dataset.filter,{label:i,timed:o,currency:d,min:l=0,max:p}=Rn[n],c=H.filters[G][n]??{};a("#columnFilterTitle").textContent=i,a("#columnSearchField").hidden=!o,En.value=c.query??"",a("#columnMinLabel").textContent=o?"From time":d?"Min ($)":"Min",a("#columnMaxLabel").textContent=o?"To time":d?"Max ($)":"Max";for(let[h,b]of[["min",Nt],["max",ut]])b.type=o?"time":"number",b.min=o?"":String(l),b.max=p==null?"":String(p),b.step=o?"60":d?"0.01":"1",b.value=c[h]??"",b.setCustomValidity("");Ie.hidden=!1,e.setAttribute("aria-expanded","true");let s=a("#sort").getBoundingClientRect(),r=e.getBoundingClientRect();Ie.style.left=Math.max(6,Math.min(r.left-s.left,s.width-Ie.offsetWidth-6))+"px",Ie.classList.toggle("above",s.bottom+Ie.offsetHeight>innerHeight&&s.top>Ie.offsetHeight),(o?En:Nt).focus({preventScroll:!0})}function zi(e){let t=He.dataset.filter;ht(!0),Object.values(e).some(Boolean)?H.filters[G][t]=e:delete H.filters[G][t],on(),be()}Ie.oninput=()=>ut.setCustomValidity(""),Ie.onsubmit=e=>{if(e.preventDefault(),!!He){if(Nt.type==="number"&&Nt.value&&ut.value&&Nt.valueAsNumber>ut.valueAsNumber){ut.setCustomValidity("Max must be at least Min."),ut.reportValidity();return}zi({min:Nt.value,max:ut.value,query:En.value.trim()})}},a("#clearColumnFilter").onclick=()=>zi({}),document.addEventListener("click",e=>{!He||e.composedPath().some(t=>t===Ie||t===He)||(e.preventDefault(),e.stopPropagation(),ht(!0))},{capture:!0,signal:F}),a("#all").onclick=()=>ke(()=>Ue(Be,!0),"Visible options added"),a("#top").onclick=()=>ke(()=>{Ue(Be,!1),Ue(Be.filter(e=>e.shortlist),!0)},"Applied the app\u2019s top 15 audiences including ties within each medium"),a("#top").title="Select only programs in the top 15 audiences per medium, including ties, among the rows shown",a("#none").onclick=()=>ke(()=>Ue(Be,!1),"Visible options cleared"),a("#list").onchange=e=>{let t=e.target;if(!t.matches("input[type=checkbox]"))return;let n=C[+t.closest(".row").dataset.id];ke(()=>Ue([n],t.checked),de(n)+(t.checked?" added":" removed"))},a("#list").onclick=e=>{let t=e.target.closest("[data-edit-rate]");if(t){Ce(C[Number(t.dataset.editRate)],!0);return}if(e.target.dataset.plan!=null){dt(C[+e.target.dataset.plan]);return}if(e.target.dataset.keep){let d=C[+e.target.dataset.keep],l=fe.find(p=>p.key===Ne);l?.opts.includes(d)&&ct(d)&&ke(()=>{Ue(l.opts.filter(ct),!1),Ue([d],!0)},"Kept "+de(d)+" for this window");return}if(e.target.id==="removeFilters"){a("#screen").value="",H.filters[G]={},on(),be();return}let n=e.target.closest("[data-id]");if(!n)return;let i=+n.dataset.id,o=e.target.closest("[data-stars]");if(o){ke(()=>H.ratings[i]=+o.dataset.stars,de(C[i])+" rated "+o.dataset.stars);return}e.target.closest(".program")&&Ce(C[i])},a("#list").onmouseover=Mi,a("#list").onfocusin=Mi,a("#list").onfocusout=e=>{e.target.closest(".row")?.contains(e.relatedTarget)||$t(null)},a("#list").onmouseleave=()=>$t(null),a("#list").onscroll=()=>{let e=a("#list .row:hover");$t(e?+e.dataset.id:null)},a("#krista").onclick=()=>{let e=a("#list").scrollTop;Z=!Z,be(),a("#list").scrollTop=e,a("#live").textContent=Z?X+" order windows are outlined. Your selections are unchanged.":X+" order overlay hidden."},a("#grid").onclick=e=>{let t=e.target.closest("[data-cell]");t&&(Ne=Ne===t.dataset.cell?null:t.dataset.cell,Dn=!1,a("#list").scrollTop=0,be())},a("#unfocus").onclick=()=>{Qt(),be()};let re=a("#tip"),Bt=a("#grid"),Pe=null,Li,Fn,In;function cn(){clearTimeout(Li),Fn=void 0}function it(){if(cn(),!!Pe){Pe.setAttribute("aria-expanded","false"),Pe=null,re.hidden=!0;for(let e of L(".glow,.home"))e.classList.remove("glow","home")}}function Ai(){let e=Pe.getBoundingClientRect(),t=e.left<re.offsetWidth+8;re.classList.toggle("right",t),re.style.left=(t?e.right:e.left-re.offsetWidth)+"px",re.style.top=Math.max(8,Math.min(innerHeight-re.offsetHeight-8,e.top+e.height/2-re.offsetHeight/2))+"px"}function Hn(e){if(cn(),e===Pe||(it(),!e))return;let t=fe.find(l=>l.key===e.dataset.cell);if(!t)return;Pe=e,e.setAttribute("aria-expanded","true"),e.setAttribute("aria-controls","tip");for(let l of t.opts)u.querySelector('.row[data-id="'+M(l)+'"]')?.classList.add("glow");for(let l of L('[data-day="'+t.day+'"],[data-time="'+t.start+'"]'))l.classList.add("home");let n=jn(t),i=R()?A(t.on,l=>ln(l,t.day,t.start)):0,o=R()?i+(i===1?" spot":" spots")+" in this window":nt[$]+" \xB7 "+et(t.value),d=Nn(t.opts).sort((l,p)=>Number(n.includes(p))-Number(n.includes(l))||Number(t.on.includes(p))-Number(t.on.includes(l)));re.innerHTML='<div class="tipBody"><div class="tipHead"><b id="tipTitle">'+t.name+"</b><small>"+o+" \xB7 "+t.on.length+" of "+t.opts.length+" offers"+(R()?"":" \xB7 "+t.checks.length+" checked"+(t.top?" \xB7 Top time":""))+'</small></div><div class="tipRows">'+d.map((l,p)=>'<button type="button" class="bar" data-offer="'+M(l)+'" aria-haspopup="dialog"'+(p>=5?" hidden":"")+'><span><span class="sr">Open details for </span><span class="tipName">'+f(de(l))+"</span><small>"+(n.includes(l)?"<b>On order</b> \xB7 ":"")+f(Q(l)+(U(l)?" \xB7 "+U(l):""))+"</small><small>"+k(l.audience)+" per spot \xB7 "+j(l.cpm,!0)+" CPM</small>"+(n.includes(l)?'<small class="pace">'+Mn(l)+"</small>":"")+"</span><em>"+(t.on.includes(l)?(se(l)?"\u2713 ":"")+"\u2605".repeat(tt(l)):R()?"":ct(l)?"Off":"Filtered")+"</em></button>").join("")+"</div>"+(d.length>5?'<button type="button" class="more">View all '+d.length+" offers</button>":"")+"</div>",re.hidden=!1,Ai()}function Oi(e,t){cn(),e!==Pe&&(Fn=e,Li=setTimeout(()=>Hn(e),t))}Bt.onmousemove=e=>{let t=e.target.closest("[data-cell]"),n=Pe&&(re.classList.contains("right")?e.clientX>In:e.clientX<In);In=e.clientX,!(t===Fn&&!n)&&Oi(t,n?300:t?85:170)};function Aa(e){re.contains(e.relatedTarget)||Pe?.contains(e.relatedTarget)||Oi(null,180)}Bt.onmouseleave=re.onmouseleave=Aa,re.onmouseenter=re.onfocusin=cn,Bt.onscroll=it,Bt.onfocusin=e=>{e.target.matches("[data-cell]:focus-visible")&&Hn(e.target)},Bt.onfocusout=re.onfocusout=e=>{!re.contains(e.relatedTarget)&&e.relatedTarget!==Pe&&it()},Bt.onkeydown=e=>{e.key==="ArrowDown"&&e.target.matches("[data-cell]")&&(e.preventDefault(),Hn(e.target),re.querySelector("[data-offer]").focus())},re.onclick=e=>{let t=e.target.closest("button");if(!t)return;if(t.classList.contains("more")){let i=L("#tip [data-offer][hidden]");for(let o of i)o.hidden=!1;i[0].focus({preventScroll:!0}),t.hidden=!0,Ai(),i[0].scrollIntoView({block:"nearest"});return}let n=C[t.dataset.offer];n&&Ce(n)},window.addEventListener("scroll",it,{signal:F}),window.addEventListener("resize",it,{signal:F});let at=a("#dialog"),pn=0,Gt=[];function un(e){if(e){Gt=[...at.querySelectorAll("button,input,select")].filter(t=>!t.disabled);for(let t of Gt)t.disabled=!0}else{for(let t of Gt)t.disabled=!1;Gt=[]}}at.addEventListener("cancel",e=>{Gt.length&&e.preventDefault()},{signal:F}),at.addEventListener("close",()=>m.onModalChange?.(!1),{signal:F});function $e(e,t,n=[]){pn++,it(),a("#title").textContent=e,a("#inside").innerHTML=t,a("#actions").replaceChildren();for(let[i,o,d]of n){let l=document.createElement("button");l.className=d?"primary":"secondary",l.textContent=i,l.onclick=o,a("#actions").append(l)}a("#actions").hidden=!n.length,at.showModal(),m.onModalChange?.(!0),a("#inside").scrollTop=0}let xe=()=>at.close();a("#close").onclick=xe,a("#pickedList").onclick=()=>{let e=he.filter(qe).sort((t,n)=>t.days[0]-n.days[0]||t.start-n.start||t.station.localeCompare(n.station));$e(X+" broadcast order","<p>"+(K?_(e)+" order lines \xB7 "+e.length+" rate rows":e.length+" "+(e.length===1?"selection":"selections"))+" \xB7 "+A(e,t=>z(t).spots)+" spots \xB7 "+ci+"</p><table><thead><tr><th>Program window</th><th>Spots by week</th><th>Total</th><th>Your map</th></tr></thead><tbody>"+e.map(t=>"<tr><td><b>"+f(oi(t))+"</b><small>"+Q(t)+(z(t).timing?" \xB7 "+z(t).timing+" \xB7 "+j(t.rate):Et(t)?" \xB7 1 each weekday \xB7 5 per week":"")+"</small></td><td>"+z(t).weekly.join(" / ")+"</td><td>"+z(t).spots+"</td><td>"+(ct(t)?se(t)?"Included":"Unchecked":"Filtered")+"</td></tr>").join("")+"</tbody></table><p>Each outline covers a recurring program window. The black number counts order programs in each window. This reference stays visible even when you uncheck or filter out a show.</p><p><small>Source \xB7 Saved "+X+" order, revision "+g.krista.revision+".</small></p>",[["Back to map",xe]])},u.addEventListener("keydown",e=>{if(!(at.open||e.key!=="Escape")){if(He){ht(!0);return}Pe?(re.contains(u.activeElement)&&Pe.focus({preventScroll:!0}),it()):Ne&&(Qt(),be())}},{signal:F});let Wn=new Map(g.research.records.map(e=>[e.id,e])),qn=(e,t)=>t.sources[e.source]?.name||"Broadcast research";function Ni(e){return e==null||e===""?"":typeof e!="object"?String(e):(e.value??e.raw??"")+" "+(e.unit||"")+(e.raw!=null&&String(e.value)!==e.raw?" (raw "+e.raw+")":"")}function Oa(e){let{records:t,columns:n}=e;return t.map(i=>{let o=i.med==="TV",d=i.c,l=y=>d[n[i.med].indexOf(y)],p=l("Station"),c=o?l("Program"):"",s=l(o?"Book":"Period")||"Unknown",r=l(o?"Schedule":"Daypart"),h=l(o?"Audience count":"AQH (people)"),b=l("Spot rate")?.value,v=typeof h=="number"?h:h?.value;return{x:i,station:p,period:s,slot:r,program:c,aud:v,price:b,text:[i.kind,i.loc,qn(i,e),...d.map(Ni)].join(" ").toLowerCase()}})}let je={kind:"",station:"",period:"",query:"",page:0},Vn,hn=new Map;function Bi(e,t,n,i,o){$e(e,'<p role="status">Loading research\u2026</p>',[["Back",o]]);let d=pn;t.then(l=>{!F.aborted&&at.open&&d===pn&&n(l)}).catch(()=>{!F.aborted&&at.open&&d===pn&&$e(e,'<p role="status">Research is unavailable. Try again or reload if the order changed.</p>',[["Back",o],["Retry",i,!0]])})}function Pi(){Vn??=m.loadResearch().then(e=>({research:e,rows:Oa(e)})).catch(e=>{throw Vn=void 0,e}),Bi(X+" research",Vn,({research:e,rows:t})=>Kn(e,t),Pi,xe)}let gn;function Kn(e,t){let{records:n,sources:i}=e;gn=n.length,a("#pending").textContent="All data \xB7 "+k(gn);let o=[["kind","Source types",p=>p.x.kind],["station","Stations",p=>p.station],["period","Books and periods",p=>p.period]],d=([p,c,s])=>'<select aria-label="'+c+'" data-ref="'+p+'"><option value="">All '+c.toLowerCase()+"</option>"+[...new Set(t.map(s))].sort().map(r=>"<option "+(je[p]===r?"selected":"")+">"+f(r)+"</option>").join("")+"</select>";$e(X+" research \xB7 "+k(n.length)+" records",(e.unavailable.length?'<p class="note">'+f(e.unavailable.join(" and "))+" research is unavailable.</p>":"")+"<p>"+["TV","Radio"].map(p=>k(n.filter(c=>c.med===p).length)+" "+p+" records \xB7 "+C.filter(c=>c.medium===p).length+" offers").join(" / ")+" across "+Object.keys(i).length+' files.</p><div class="rFilters"><input id="lookup" type="search" aria-label="Search all records" placeholder="Program, time or file" value="'+f(je.query)+'">'+o.map(d).join("")+'</div><div id="rCounts" class="bar"></div><div id="rList"></div>',[["Back to map",xe]]);function l(){let p=je.query.trim().toLowerCase(),c=t.filter(r=>(!p||r.text.includes(p))&&o.every(([h,,b])=>!je[h]||je[h]===b(r))),s=je.page*50;a("#rCounts").innerHTML="<strong>"+(c.length?k(s+1)+"\u2013"+k(Math.min(c.length,s+50))+" of ":"")+k(c.length)+' records</strong><div class="inline"><button class="link" data-resetref>Reset filters</button><button class="link" data-page="-1" '+(s===0?"disabled":"")+'>Previous</button><button class="link" data-page="1" '+(s+50>=c.length?"disabled":"")+">Next</button></div>",a("#rList").innerHTML='<table><thead><tr><th>Station / source type</th><th class="desc">Program / time</th><th>Book / period</th><th>Audience</th><th>Submitted</th></tr></thead><tbody>'+c.slice(s,s+50).map(({x:r,station:h,period:b,slot:v,program:y,aud:w,price:N})=>'<tr><td><button class="link" data-record="'+f(r.id)+'">'+f(h)+"</button><small>"+f(r.kind)+'</small></td><td class="desc">'+f(y)+"<small>"+f(v)+"</small></td><td>"+f(b)+"</td><td>"+(w==null?"":k(w))+"</td><td>"+(N==null?"":j(Math.round(N*100)))+"</td></tr>").join("")+"</tbody></table>",a("#rList").scrollTop=0}a("#lookup").oninput=p=>{je.query=p.target.value,je.page=0,l()};for(let p of L("[data-ref]"))p.onchange=()=>{je[p.dataset.ref]=p.value,je.page=0,l()};a("#rCounts").onclick=p=>{p.target.hasAttribute("data-resetref")?(Object.assign(je,{kind:"",station:"",period:"",query:"",page:0}),Kn(e,t)):p.target.dataset.page&&(je.page+=+p.target.dataset.page,l())},a("#rList").onclick=p=>{let c=n.find(s=>s.id===p.target.dataset.record);if(c){let s=a("#rList").scrollTop;Un(c,e,()=>{Kn(e,t),a("#rList").scrollTop=s})}},l()}function mn(e,t){let n=Wn.get(e);if(n){Un(n,g.research,t);return}hn.has(e)||hn.set(e,m.loadResearch(e).catch(i=>{throw hn.delete(e),i})),Bi("Source row",hn.get(e),i=>Un(i.records[0],i,t),()=>mn(e,t),t)}function Un(e,t,n){let i=e.card&&C.find(d=>d.id===e.card),o=[["Back",n]];i&&o.push(["View offer",()=>Ce(i),!0]),$e(e.kind,"<p>"+f(qn(e,t))+" \xB7 "+f(e.loc)+" \xB7 "+f(e.market)+"</p><dl>"+e.c.map((d,l)=>d==null||d===""?"":"<dt>"+f(t.columns[e.med][l])+"<small> "+f(d.locator)+"</small></dt><dd>"+f(Ni(d))+"</dd>").join("")+"</dl>",o)}function Ce(e,t=!1,n=!1){let i=Wn.get(e.record),o=Vt(e),d=an(e),l=d??e.negotiated,p=l==null?"None recorded":j(l,!0),c=[i?qn(i,g.research):e.sourceName,i?.loc||e.locator].filter(Boolean).join(" \xB7 "),s=e.priorRate==null?[]:[[g.year-1+" order rate",j(e.priorRate,!0)]],r=[["Status",Ve(e)],["Submitted time",e.originalSlot||e.slot],...e.originalSlot&&e.originalSlot!==e.slot?[["Negotiated time",e.slot]]:[],["Submitted audience",k(e.submitted)],["Map audience per spot",k(e.audience)],["Audience source",e.basis+" \xB7 "+e.demo],["Original price per spot",j(bi(e),!0)],...s,["Negotiated rate",p],["Price used for the order",j(e.rate,!0)],["Gross CPM",j(e.cpm,!0)],["Signal coverage",e.coverage==null?"Unverified":e.coverage+"%"+(e.mapping?" \xB7 "+e.mapping:"")],["Submitted flight",e.flight||"Unknown"],["Buyer quality",tt(e)+" / 3"],["Source",c||"Broadcast research"]],h=n?'<form id="rateNegotiation" aria-label="Edit negotiated rate"><label class="rateInput"><span aria-hidden="true">$</span><input id="negotiatedRate" type="number" aria-label="Negotiated rate per spot" aria-describedby="negotiationStatus" min="0" max="1000000" step="0.01" value="'+(d==null?"":(d/100).toFixed(2))+'"></label><div class="rateActions"><button type="button" class="secondary" id="cancelRateEdit">Cancel</button><button type="submit" class="primary">Save</button></div>'+(m.proposal?'<label><input id="needsNegotiation" type="checkbox" '+(Ve(e)==="Negotiate"?"checked":"")+"> Needs negotiation</label>":"")+'<small id="negotiationStatus">'+(m.proposal?"Leave the rate blank to flag a placement without a target.":"Save a blank or zero to clear the proposal.")+"</small></form>":'<div id="rateNegotiation"><div class="rateActions"><span>'+f(p)+'</span><button type="button" class="secondary" id="editNegotiatedRate" aria-label="Edit negotiated rate">Edit</button>'+(z(e)?'<button type="button" class="primary" id="approveRate" '+(d==null?"disabled":"")+">"+(m.proposal?"Use rate in draft":"Approve rate")+"</button>":"")+"</div>"+(Ve(e)==="Negotiate"?'<small id="negotiationStatus">'+(!o&&d!=null?"Suggested from the "+(g.year-1)+" order \xB7 ":"")+(m.proposal?"Needs negotiation":"Pending approval")+"</small>":"")+'<small id="rateSaveStatus" role="status"></small></div>';z(e)&&r.unshift([X+" order",Mn(e)]);let b=e.why.map(w=>w==="Audience missing"?e.audience?"No comparable March hourly audience. The proposal value is shown for research.":"No measured audience supplied.":w);$e(de(e),"<p>"+f(e.program)+" \xB7 "+Q(e)+"</p>"+(b.length?'<p class="note">'+f(b.join(" \xB7 "))+"</p>":"")+"<dl>"+r.map(([w,N])=>"<dt>"+f(w)+"</dt><dd>"+(w==="Negotiated rate"&&Kt(e)?h:w==="Status"&&N==="Negotiate"?'<span class="status Negotiate">Negotiate</span>':f(N))+"</dd>").join("")+"</dl>"+(e.ratingRefs.length?"<h3>March hourly audience</h3>"+e.ratingRefs.map(w=>{let N=Wn.get(w);return'<button class="link refHour" data-hour="'+f(w)+'">'+f(N.c[3])+" \xB7 "+k(N.c[5].value)+"</button>"}).join(""):""),m.proposal?[["Source row",()=>mn(e.record,()=>Ce(e))],["Close",xe,!0]]:[["Source row",()=>mn(e.record,()=>Ce(e))],[se(e)?"Uncheck":"Check on map",()=>{xe(),ke(()=>Ue([e],!se(e)))}],...m.researchOnly||e.fixed||e.status==="Excluded"?[]:[["Add to order",()=>dt(e),!0]]]);for(let w of L("[data-hour]"))w.onclick=()=>mn(w.dataset.hour,()=>Ce(e));if(!Kt(e))return;if(n){let w=a("#negotiatedRate");a("#cancelRateEdit").onclick=()=>Ce(e,!0),m.proposal&&(w.oninput=()=>{w.valueAsNumber>0&&(a("#needsNegotiation").checked=!0)}),a("#rateNegotiation").onsubmit=N=>{N.preventDefault();let I=Tn(Math.round(w.valueAsNumber*100));if(m.proposal){let E=a("#needsNegotiation").checked,J=E?I:null;ke(()=>{H.negotiations[e.id]={proposed:J,active:E}},"Draft negotiation updated"),m.onNegotiation(z(e).original.id,{target:J,active:E})}else I!==d&&ke(()=>{H.negotiations[e.id]={proposed:I}},I==null?"Negotiation proposal cleared":"Negotiation proposal saved");Ce(e,!0)},w.focus();return}let v=a("#editNegotiatedRate"),y=a("#approveRate");v.onclick=()=>Ce(e,!0,!0),y&&(y.onclick=async()=>{if(d==null)return;un(!0),m.onEditing(!0);let w=a("#rateSaveStatus");w.textContent=m.proposal?"Updating draft rate\u2026":"Checking verified rate\u2026";let N=await m.saveBroadcast({kind:"rate",lineId:z(e).original.id,rate:d});if(m.onEditing(!1),un(!1),N){w.textContent=N;return}xe()}),t&&v.focus()}a("#pending").onclick=Pi;let ji=[{key:"audience",field:"audience",high:!0,label:"Largest audience",tone:"aud"},{key:"lowCPM",field:"cpm",high:!1,label:"Lowest CPM",tone:"low"},{key:"highCPM",field:"cpm",high:!0,label:"Highest CPM",tone:"high"},{key:"lowRate",field:"rate",high:!1,label:"Lowest rate",tone:"low"},{key:"highRate",field:"rate",high:!0,label:"Highest rate",tone:"high"}],gt=new Set(["audience","lowCPM"]),Pt=new Set,fn=a("#showIndex"),mt=a("#showBlocks"),te=[],ce=null,jt=0,ft=null,$n=null,Qe=null;function io(){ce=null,ft=null,jt=0,Pt.clear(),a("#showFilter").value="all"}function Na(e){let t=a("#showFilter").value;return t==="picks"?se(e):t==="eligible"?Ve(e)==="Eligible":!0}let Ba=e=>e.rotation?"Flexible":we(e.start,e.end),Pa=(e,t)=>t==="audience"?e.audience>0?k(e.audience):"N/A":e[t]>0?j(e[t],t==="cpm"):"N/A";function ja(e){let t=new Map(e.map(n=>[n,[]]));for(let n of ji){if(!gt.has(n.key))continue;let i=l=>n.field==="cpm"?Math.round(l.cpm):Math.round(l[n.field]),o=e.filter(l=>Number.isFinite(l[n.field])&&l[n.field]>0);if(!o.length)continue;let d=(n.high?Math.max:Math.min)(...o.map(i));for(let l of o)i(l)===d&&t.get(l).push(n)}return t}function Da(e,t){let n=M(e),i=se(e),o=f(de(e).replace(/\bCbs\b/g,"CBS").replace(/\bGma\b/g,"GMA").replace(/:$/,"")),d=f(Q(e)),l=["audience","cpm","rate"].map(p=>{let c=t.filter(h=>h.field===p),s=c.map(h=>h.label).join(" and ");return'<span class="showValue"><span class="'+(c.length>1?"tie":c[0]?.tone||"")+'"'+(s?' title="'+s+'"':"")+">"+(s?'<span class="sr">'+s+" </span>":"")+Pa(e,p)+"</span></span>"}).join("");return'<div class="showLine'+(i?" chosen":"")+'" data-program="'+n+'"><button type="button" class="chooseShow" data-choose="'+n+'" aria-pressed="'+i+'" aria-label="Pick '+o+" "+d+'" title="'+(i?"Remove from picks":"Add to picks")+'">'+(i?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>':"+")+'</button><button type="button" class="showDetails" data-details="'+n+'" title="'+o+" \xB7 "+d+' \xB7 View details" aria-haspopup="dialog"><span class="showName"><strong>'+o+'</strong><span class="showWhen">'+(e.days.length?e.rotation?"Flexible":we(e.start,e.end):"Time window unavailable")+(U(e)?"<span>"+f(U(e))+"</span>":"")+(qe(e)?'<span class="onOrder">Order</span>':"")+(Ve(e)!=="Eligible"?'<span class="showStatus '+Ve(e)+'">'+f(Ve(e))+"</span>":"")+"</span></span>"+l+"</button></div>"}function Ra(e,t,n){let{cell:i,days:o}=t,d=i.opts.filter(Na),l=i.key,p=o.length===5?"Mon\u2013Fri":o.map(E=>ie[E]).join(", "),c=Ba(e),s=Pt.has(l),r=(o[0]<5&&o.length!==5?p+" \xB7 ":"")+c;if(!i.opts.length)return'<div class="showTile vacant"><b>'+r+"</b><span>No offers</span></div>";let h=ja(d),b=Nn(d).sort((E,J)=>h.get(J).length-h.get(E).length||Number(qe(J))-Number(qe(E))),v=Math.max(n>1?8:4,b.filter(E=>h.get(E).length).length),y=s?b:b.slice(0,v),w=p+" "+c,N=nt[$]+" "+et(i.value),I=$==="Audience"?"Est. audience":nt[$];return'<section class="showTile" data-window="'+l+'" data-days="'+o.join("")+'" aria-label="'+w+'" style="'+i.tint+'"><div class="tileTitle"><b>'+r+'</b><span title="'+N+" for all offers. "+f(Pn[$])+'"><span class="statName">'+I+" </span>"+et(i.value)+"</span></div>"+(y.length?'<div class="tileHeading"><span>Show</span><span>Audience</span><span>CPM</span><span>Rate</span></div>'+y.map(E=>Da(E,h.get(E))).join(""):'<div class="noPrograms">'+(a("#showFilter").value==="picks"?"No picks":"No eligible offers")+"</div>")+(d.length>v?'<button type="button" class="moreShows" data-expand="'+l+'" aria-expanded="'+s+'">'+(s?"Show fewer":"View all "+d.length+" offers")+"</button>":"")+"</section>"}function Ea(){let[e,t]=ce||[0,te.length-1],n='<div class="showTimeline">';for(let i=e;i<=t;i++)n+='<div class="showPoint" data-band="'+i+'" style="grid-row:'+(i-e+1)+'" aria-hidden="true"></div>';for(let[i,o]of[[0,1,2,3,4],[5],[6]].entries()){let d=l=>o.map(p=>l.cells[p].opts.map(M).join(",")).join("|");for(let l=e;l<=t;){let p=te[l],c=d(p),s=l+1;for(;s<=t&&te[s-1].end===te[s].start&&!te[s].rotation&&d(te[s])===c;)s++;let r=new Map;for(let b of o){let v=p.cells[b],y=v.opts.map(M).join(",");r.has(y)||r.set(y,{cell:v,days:[]}),r.get(y).days.push(b)}let h={...p,end:te[s-1].end};n+='<div class="showColumn" data-first="'+l+'" data-last="'+(s-1)+'" style="grid-column:'+(i+1)+";grid-row:"+(l-e+1)+" / span "+(s-l)+'"><div class="showStack">'+Array.from(r.values(),b=>Ra(h,b,s-l)).join("")+"</div></div>",l=s}}return n+"</div>"}function Fa(){return'<div class="indexLine indexDays">'+("<span>CT</span>"+["M","T","W","T","F","S","S"].map((t,n)=>'<b class="'+(n>=5?"end":"")+'">'+t+"</b>").join(""))+"</div>"+te.map((t,n)=>{let i=t.rotation?"Flex":ae(t.start);return'<div class="indexLine" data-period-row="'+n+'"><span>'+i+"</span>"+t.cells.map(o=>{if(!o.opts.length)return'<span class="indexVoid"></span>';let d=B(o.opts.filter(se)),l=f(o.name+" \xB7 "+nt[$]+" "+et(o.value)+" \xB7 "+d+" picked");return'<button data-period-index="'+n+'" data-weekday="'+o.day+'" data-key="'+o.key+'" aria-label="'+l+'" title="'+l+'" style="'+o.tint+'">'+(d||"")+"</button>"}).join("")+"</div>"}).join("")}function bn(e,t){if(!te[e])return;ft=te[e].start,jt=t;for(let i of L("#showIndex [data-period-row]"))i.classList.toggle("current",+i.dataset.periodRow===e);for(let i of L("#showBlocks .current"))i.classList.remove("current");let n=L('#showBlocks [data-days*="'+t+'"]').find(i=>{let o=i.closest(".showColumn");return+o.dataset.first<=e&&+o.dataset.last>=e});return n&&n.classList.add("current"),n}function Qn(e,t){let n=a('#showBlocks [data-band="'+e+'"]');n&&hi(bn(e,t)??n)}function ot(){$n!==G&&($n=G,ft=null,ce=null,Pt.clear());let t=u.activeElement?.closest("[data-window]")?.dataset.window,n=u.activeElement?.dataset,i=n?.choose!=null?'[data-choose="'+n.choose+'"]':n?.expand?"[data-expand]":null,o=n?.highlight;te=vi(he).filter(r=>!r.empty&&r.cells.some(h=>h.opts.length));let d=te.flatMap(r=>r.cells);for(let r of d)r.value=dn(r.opts),r.score=Bn(r.opts);let p=d.filter(r=>r.duration&&r.opts.length).reduce((r,h)=>!r||h.score>r.score?h:r,null);for(let r of d)r.tint=rn(Math.min(2.5,2.5*Math.pow(r.score/Math.max(1e-9,p?.score||0),.75)));a("#showHeat").value=$,a("#heatCaption").textContent=pt()?"Higher":"Lower",a("#heatPeak").textContent=pt()?"Lower":"Higher",a("#showOrder").setAttribute("aria-pressed",String(Z)),a("#highlights").innerHTML="<b>Highlight</b>"+ji.map(r=>'<button data-highlight="'+r.key+'" class="'+r.tone+'" aria-pressed="'+gt.has(r.key)+'">'+r.label+"</button>").join("")+'<button class="link" data-highlight="clear" '+(gt.size?"":"disabled")+">Clear</button>";let c=he.filter(se).length;a("#showsSelected").textContent=c+" of "+he.length+" picked",a("#showHint").textContent=a("#showFilter").value==="all"?"Use + to pick a show. Click its name for details.":"Heat shows all offers. Highlights compare only the offers in your filter.",a("#fullDay").hidden=!ce,fn.innerHTML=Fa(),a("#indexFoot").innerHTML=ce?"<b>"+ae(te[ce[0]].start)+" to "+ae(te[ce[1]].end)+"</b><span>Click a block to jump.</span>":"Click a time to jump. Drag for a range.<br>Numbers show your picks.",xn(ce),mt.innerHTML=Ea();let s=t&&a('#showBlocks [data-window="'+t+'"]');ft===null?te.length&&bn(Math.max(0,te.findIndex(r=>r.start===p?.start)),p?.day||0):s?(bn(Math.max(0,te.findIndex(r=>r.start===ft)),jt),i&&s.querySelector(i)?.focus({preventScroll:!0})):te.length&&bn(Math.max(0,te.findIndex(r=>r.start===ft)),jt),o&&a('#highlights [data-highlight="'+o+'"]')?.focus({preventScroll:!0})}function xn(e){for(let t of L("#showIndex [data-period-row]")){let n=+t.dataset.periodRow;t.classList.toggle("inRange",!!e&&n>=e[0]&&n<=e[1]),t.classList.toggle("outside",!!e&&(n<e[0]||n>e[1]))}}function Ia(e,t){ce&&(e<ce[0]||e>ce[1])&&(ce=null,ot()),Qn(e,t)}fn.onpointerdown=e=>{let t=e.target.closest("[data-period-index]");if(!t||e.button!==0)return;let n=+t.dataset.periodIndex;Qe={from:n,to:n,day:+t.dataset.weekday}},fn.onpointerover=e=>{if(!Qe)return;let t=e.target.closest("[data-period-row]");if(!t)return;let n=+t.dataset.periodRow;te[n].rotation||te[Qe.from].rotation||(Qe.to=n,xn([Math.min(n,Qe.from),Math.max(n,Qe.from)]))},window.addEventListener("pointerup",()=>{if(!Qe)return;let{from:e,to:t,day:n}=Qe;if(Qe=null,e===t){xn(ce);return}ce=[Math.min(e,t),Math.max(e,t)],ot(),Qn(ce[0],n)},{signal:F}),window.addEventListener("pointercancel",()=>{Qe=null,xn(ce)},{signal:F}),fn.onclick=e=>{let t=e.target.closest("[data-period-index]");if(!t)return;let n=+t.dataset.periodIndex,i=+t.dataset.weekday;Ia(n,i),a('#showIndex [data-key="'+t.dataset.key+'"]')?.focus({preventScroll:!0})},a("#fullDay").onclick=()=>{let e=ce[0];ce=null,ot(),Qn(e,jt)},a("#highlights").onclick=e=>{let t=e.target.closest("[data-highlight]")?.dataset.highlight;t&&(t==="clear"?gt.clear():gt.has(t)?gt.delete(t):gt.add(t),ot())},a("#showHeat").onchange=e=>Ti(e.target.value),a("#showOrder").onclick=()=>{Z=!Z,ot()},a("#showFilter").onchange=ot,mt.onclick=e=>{let t=e.target.closest("button");if(!t)return;let{expand:n,choose:i,details:o}=t.dataset;if(n)Pt.has(n)?Pt.delete(n):Pt.add(n),ot();else if(o!=null)Ce(C[+o]);else if(i!=null){let d=C[+i],l=!se(d);ke(()=>Ue([d],l),de(d)+(l?" picked":" removed"))}};function Gn(e){let t=C[e];for(let n of L("#showIndex .trace,#showBlocks .trace"))n.classList.remove("trace");if(t){for(let n of L('#showBlocks [data-program="'+e+'"]'))n.classList.add("trace");for(let n of L("#showIndex [data-period-index]"))te[+n.dataset.periodIndex].cells[+n.dataset.weekday].opts.includes(t)&&n.classList.add("trace")}}function Ha(e){let t=e.target.closest("[data-program]");t&&t.contains(e.relatedTarget)||Gn(t?.dataset.program)}mt.onmouseover=mt.onfocusin=Ha,mt.onmouseleave=()=>Gn(),mt.onfocusout=e=>{mt.contains(e.relatedTarget)||Gn()};let bt=a(".space"),Te=a("#paneDivider"),Di=zn+"-pane-width",_n=420,Ri=460,wn=.47,xt=null;try{let e=Number(localStorage.getItem(Di));e>0&&e<1&&(wn=e)}catch{}function Ei(){let e=bt.clientWidth;if(!e||!Te.offsetWidth)return;let t=e-Te.offsetWidth-Ri,n=Math.max(_n,Math.min(t,Math.round(e*wn)));bt.style.setProperty("--picker-width",n+"px");let i=o=>Math.round(o*100/e);Te.setAttribute("aria-valuemin",i(_n)),Te.setAttribute("aria-valuemax",i(t)),Te.setAttribute("aria-valuenow",i(n)),Te.setAttribute("aria-valuetext",i(n)+"% for offers")}function Fi(e){let t=bt.clientWidth,n=t-Te.offsetWidth-Ri;wn=Math.max(_n,Math.min(n,e))/t,Ei()}function Ii(){try{localStorage.setItem(Di,String(wn))}catch{}}Te.addEventListener("pointerdown",e=>{if(e.button!==0||xt)return;let t=a("#picker").getBoundingClientRect().width;xt={id:e.pointerId,startX:e.clientX,startWidth:t},Te.setPointerCapture(e.pointerId),Te.focus({preventScroll:!0}),bt.classList.add("resizing"),e.preventDefault()}),Te.addEventListener("pointermove",e=>{xt?.id===e.pointerId&&Fi(xt.startWidth+e.clientX-xt.startX)}),Te.addEventListener("lostpointercapture",e=>{xt?.id===e.pointerId&&(xt=null,bt.classList.remove("resizing"),Ii())}),Te.addEventListener("keydown",e=>{let t=a("#picker").offsetWidth,n={ArrowLeft:t-24,ArrowRight:t+24,Home:0,End:bt.clientWidth};Object.hasOwn(n,e.key)&&(e.preventDefault(),Fi(n[e.key]),Ii())});let Hi=new ResizeObserver(Ei);Hi.observe(bt),F.addEventListener("abort",()=>Hi.disconnect(),{once:!0});let vn=a("#orderDocument"),Wi=vn.attachShadow({mode:"open"}),qi=a("#orderScroller"),Vi={logo:"/brand/media-order-logo.png",style:`/* Approved client order layout with larger typography for the on-screen preview. */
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
`},wt="order",Ge=!1,vt=m.zoom?.mode??"fit",Ki=25,Ui=250,yn=25,$i="",yt=[],Yn=new Map;function Qi(e,t,n){let i=n?an(n):null;return{line:e,actions:{rate:!m.savedOnly&&n&&Kt(n)?M(n):null,target:i==null?null:j(i,!0),needsNegotiation:m.proposal&&Ve(t)==="Negotiate",spots:m.savedOnly||t.fixed||t.status==="Excluded"?null:M(t)}}}function Wa(e){let t=z(e),n=mi[e.id]??{},i=lt(e);if(t?.original&&Object.keys(n).length===Object.keys(i).length&&Object.keys(n).every(l=>n[l]===i[l])){let l=t.original,p=l.rate===e.rate?l:{...l,rate:e.rate,amount:l.amount==null?null:e.rate*(l.quantity??0)};return[Qi(p,e,e)]}let o=zt(e,i).lines;return(o.length?o:[{tier:e,count:null,weekly:[],dates:[],days:new Set}]).map(({tier:l,count:p,weekly:c,dates:s,days:r},h)=>{let b=c.findIndex(Boolean),v=c.findLastIndex(Boolean),y=c.filter(Boolean),w=s.slice().sort(),I=(r.size?[...r].sort((x,S)=>x-S):Ct(e)).map(x=>["M","Tu","W","Th","F","Sa","Su"][x]).join("/"),E=I==="M/Tu/W/Th/F"?"M-F":I==="M/Tu/W/Th/F/Sa/Su"?"M-Su":I,J=x=>ae(x).replace(" AM","A").replace(" PM","P"),De=e.days.length?E+" "+J(e.start)+"\u2013"+J(e.end):"",_e=ue(e),ze=e.start<600?"Morning drive":e.start<900?"Midday":"Afternoon drive",kt=e.medium==="Radio",St=l?.audience??e.audience,Jn={id:e.id+":schedule:"+h,marketId:g.marketId,media:e.medium,station:t?.station||e.station,program:De?kt?(e.genre||"Radio")+" \xB7 "+(_e===(e.genre||"Radio")?ze:_e)+" \xB7 "+De:_e+" \xB7 "+De:t?.original.program||_e,days:E,start:w[0]||"TBD",end:w.at(-1)||"TBD",quantity:p,rate:l?.rate??null,audience:St||null,impressions:p!=null&&St>0?Math.round(St*p):null,spotsPerWeek:y.length&&y.every(x=>x===y[0])?y[0]:null,weeks:y.length||null,workbook:b>=0?{weekly:c.slice(b,v+1).join(" ")}:void 0,plan:kt&&e.genre?{genre:e.genre}:void 0,noCharge:!1,amount:null,format:"",notes:""};return Qi(Jn,e,l)})}function _t(){let e=qi.clientWidth,t=e>0?Math.min(100,Math.floor(e/816*100)):100,n=vt==="fit"?t:vt;m.zoom&&(m.zoom.mode=vt),vn.style.zoom=n/100,a("#zoomReset").textContent=n+"%",a("#zoomReset").setAttribute("aria-label",n+"% zoom, reset to 100%"),a("#zoomFit").setAttribute("aria-pressed",String(vt==="fit")),a("#zoomOut").disabled=n<=Ki,a("#zoomIn").disabled=n>=Ui}function Gi(e){let t=parseFloat(vn.style.zoom)*100,n=(e>0?Math.floor(t/yn):Math.ceil(t/yn))*yn+e*yn;vt=Math.max(Ki,Math.min(Ui,n)),_t()}a("#zoomOut").onclick=()=>Gi(-1),a("#zoomIn").onclick=()=>Gi(1),a("#zoomReset").onclick=()=>{vt=100,_t()},a("#zoomFit").onclick=()=>{vt="fit",_t()};let _i=new ResizeObserver(_t);_i.observe(qi),F.addEventListener("abort",()=>_i.disconnect(),{once:!0});function Yi(){let e=C.filter(se).sort((d,l)=>(z(d)?.row??1/0)-(z(l)?.row??1/0)||d.station.localeCompare(l.station)||d.start-l.start),t=g.digital.filter(d=>H.digitalOn.includes(d.id)),n={TV:0,Radio:0,Both:e.length,Digital:t.length};for(let d of e)n[d.medium]++;for(let d of L("[data-media-count]")){let l=n[d.dataset.mediaCount];d.hidden=l===0,d.textContent=String(l),d.parentElement.setAttribute("aria-description",l+" checked "+(l===1?"placement":"placements"))}let i=e.flatMap(Wa);Yn=new Map(i.map(({line:d,actions:l})=>[d.id,l])),yt=[...i.map(({line:d})=>d),...t.map(d=>({...d,marketId:g.marketId}))];let o=ii(yt);m.onSelectionTotal(o.amount,o.unpriced)}function qa(){a("#orderEmpty").hidden=yt.length!==0,vn.hidden=yt.length===0;let e=JSON.stringify([yt,[...Yn]]);if(e===$i||($i=e,!yt.length))return;let t={...g.order,start:g.order.start||g.campaign.start,end:g.order.end||g.campaign.end,lines:yt},n=new DOMParser().parseFromString(sa(t,Vi.logo,X,Vi.style,Yn,m.proposal),"text/html"),i=document.createElement("style");i.textContent=Array.from(n.head.querySelectorAll("style"),d=>d.textContent).join(`
`).replace(/\b(?:html|body)\b/g,".order-sheet");let o=document.createElement("div");o.className="order-sheet",o.append(...n.body.childNodes),Wi.replaceChildren(i,o)}Wi.addEventListener("click",e=>{let t=e.target.closest("[data-order-placement]");if(t){m.editPlacement?.(t.dataset.orderPlacement);return}let n=e.target.closest("[data-order-edit]");if(!n)return;let i=C[Number(n.dataset.orderOffer)];n.dataset.orderEdit==="rate"?Ce(i,!0):dt(i)});function Xi(){let e=wt==="order";a("#week").hidden=e,a("#orderPane").hidden=!e,a("#orderHeader").hidden=!e,e&&(qa(),_t())}let Zi=new Map(m.lines.map(e=>[e.id,e]));function Va(e){return z(e)?.original?.id}function Ji(e,t){return Zi.has(e)?'<button type="button" class="link" data-edit-saved="'+f(e)+'" aria-label="Edit '+f(t)+'">Edit</button>':""}let Xn=a("#digitalList");for(let e of[!0,!1]){let t=g.digital.filter(i=>i.feeBasisPoints==null===e);if(!t.length)continue;let n=e?"Gross":"Net";Xn.insertAdjacentHTML("beforeend",'<section class="digitalGroup" aria-label="'+n+' digital placements"><h3>'+n+"</h3>"+t.map(i=>{let o=i.program==="Core Display"?"Display":i.program,d="digital-check-"+g.digital.indexOf(i);return'<div class="digitalLine"><label class="digitalChoice" for="'+d+'"><input id="'+d+'" type="checkbox" data-digital-id="'+f(i.id)+'"><span><strong>'+f(o)+"</strong><small>"+f(i.format)+"</small><small>"+Me(i.start)+"\u2013"+Me(i.end)+" \xB7 "+f(i.days)+'</small></span></label><span class="digitalAmount"><strong>'+j(i.cost,!0)+"</strong><small>"+(i.fee?j(i.fee,!0)+" fee included":"Gross media")+"</small>"+Ji(i.id,o)+"</span></div>"}).join("")+"</section>")}function Ka(){if(a("#broadcastPicker").hidden=Ge,a("#digitalPicker").hidden=!Ge,a("#digitalMode").setAttribute("aria-pressed",String(Ge)),!Ge)return;let e=g.digital.filter(t=>H.digitalOn.includes(t.id));a("#digitalSelection").textContent=g.digital.length?e.length+" of "+g.digital.length+" checked \xB7 "+j(A(e,t=>t.cost),!0):"No saved digital placements";for(let t of Xn.querySelectorAll("input"))t.checked=H.digitalOn.includes(t.dataset.digitalId);a("#selectDigital").disabled=e.length===g.digital.length,a("#clearDigital").disabled=e.length===0}a("#digitalMode").onclick=()=>{Ge=!0,wt="order",Re="map",Ne=null,ge=null,be()},Xn.addEventListener("change",e=>{let t=e.target,n=t.dataset.digitalId;n&&ke(()=>{H.digitalOn=g.digital.filter(i=>i.id===n?t.checked:H.digitalOn.includes(i.id)).map(i=>i.id)},t.checked?"Digital line added to the order preview":"Digital line removed from the order preview")}),a("#selectDigital").onclick=()=>ke(()=>{H.digitalOn=g.digital.map(e=>e.id)}),a("#clearDigital").onclick=()=>ke(()=>{H.digitalOn=[]});let Yt=a("#inlinePlacement"),Zn=null;if(a("#picker").addEventListener("click",e=>{let t=e.target.closest("[data-edit-saved]");if(!t)return;if(Zn){Yt.querySelector('[role="status"]').textContent="Save or cancel this placement before editing another.",Yt.querySelector("input,textarea")?.focus();return}let n=Zi.get(t.dataset.editSaved);if(!n)return;Zn=n.id,m.onEditing(!0);let i=n.price?"amount":n.simple?"rate":null,d=i?"<label>"+(i==="amount"?"Order total":"Rate per spot")+' ($)<input type="number" name="'+i+'" required min="0.01" max="1000000" step="0.01" value="'+(n[i]/100).toFixed(2)+'"></label>':"",l=n.weeks?'<label>Spots by week<input name="weeks" required value="'+f(n.weeks)+'"></label>':"";Yt.innerHTML='<form class="wb-inline-placement" aria-label="Edit placement"><strong>'+f(n.placement)+"</strong>"+d+l+'<label>Notes<textarea name="notes" rows="2" maxlength="5000">'+f(n.notes||"")+'</textarea></label><div class="inline"><button class="primary" type="submit">Save placement</button><button class="link" type="button">Cancel</button><span role="status"></span></div></form>';let p=Yt.querySelector("form"),c=p.querySelector('[type="button"]'),s=p.querySelector('[type="submit"]'),r=p.querySelector('[role="status"]');p.querySelector("input,textarea")?.focus();let h=()=>{Zn=null,Yt.replaceChildren(),m.onEditing(!1),t.isConnected&&t.focus({preventScroll:!0})};c.onclick=h,p.onsubmit=async b=>{b.preventDefault();let v=new FormData(p),y={};if(i){let N=Math.round(Number(v.get(i))*100);N!==n[i]&&(y[i]=N)}if(n.weeks){let N=String(v.get("weeks")).trim().replace(/\s+/g," ");N!==n.weeks&&(y.weeks=N)}let w=String(v.get("notes"));if(w!==(n.notes||"")&&(y.notes=w),!Object.keys(y).length){h();return}s.disabled=c.disabled=!0,r.textContent="Saving placement\u2026";try{let N=await m.save(n.id,y);if(N){r.textContent=N;return}h()}catch{r.textContent="Unable to save this placement."}finally{s.disabled=c.disabled=!1}}}),g.research.unavailable.length){let e=a("#researchAvailability");e.textContent=g.research.unavailable.join(" and ")+" research is unavailable. Saved placements are still shown.",e.hidden=!1}return!Object.keys(g.krista.picks).length&&g.digital.length&&(Ge=!0,wt="order"),Yi(),Qt(),be(),()=>{T.abort(),u.replaceChildren()}}export{go as mountHeatMap};
