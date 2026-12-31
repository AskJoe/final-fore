export type Rating = {kind?:string;locator?:string;station:string;period:string;book:string;demo:string;slot:string;people:number;program?:string};
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const label=(p:string)=>months[Number(p.slice(5))-1];
const calls=(s:string)=>s.trim().toUpperCase().split(/[- ]/)[0];
const isRadioTrend=(rating:Rating)=>rating.kind==='TAPSCAN trend'||rating.kind==='Rounded radio trend';
function windowOf(s:string){
 const m=s.toLowerCase().replace(/[–—]/g,'-').replace(/(\d)\s*([ap])\.?m\.?/g,'$1$2').replace(/:00/g,'').match(/(?:^|·)\s*m-f\s+(\d{1,2})([apn]?)\s*-\s*(\d{1,2})([apn])\s*$/);
 if(!m||+m[1]<1||+m[1]>12||+m[3]<1||+m[3]>12)return [];
 const hour=(v:string,a:string)=>Number(v)%12+(a==='p'||a==='n'?12:0);
 const end=hour(m[3],m[4]);
 const start=hour(m[1],m[2]||(Number(m[1])===12?'p':Number(m[1])>Number(m[3])||end===12?'a':m[4]));
 return start>=6&&end<=19&&start<end?Array.from({length:end-start},(_,i)=>start+i):[];
}
// Keep existing buys measurable, but never recommend stitching isolated hours together.
export function continuousWindow(placement:string){
 return !/\b(and|or)\b|[,+&\n/]/i.test(placement.split('·').at(-1)??'')&&windowOf(placement).length>=2;
}
function tvMatch(r:Rating,s:string){
 const days=(x:string)=>x.toLowerCase().replace(/mo-fr/g,'m-f').replace(/sat(urday)?/g,'sa').replace(/sun(day)?/g,'su').replace(/:00/g,'').replace(/([ap])m/g,'$1').trim();
 const slot=days(s.split('·').at(-1)??'');
 const program=days(s.split('·').slice(1,-1).join(' ')).split(' at ')[0].trim();
 const source=days(r.slot);
 return !!program&&days(r.program||'').startsWith(program)&&(source===slot||source.startsWith(slot+'-'));
}
export function spring(rows:Rating[],year:number,line:{placement:string;group:string;spots?:number;gross:number}){
 const station=calls(line.placement),march=(year-1)+'-03',radio=line.group==='Radio';
 const needed=windowOf(line.placement);
 const fallback={impressionBasis:undefined as {impressions:number;spots:number}|undefined,basis:'Unverified · requires matched Mar '+(year-1)+' A35-64',trend:station+' · insufficient comparable ratings',imps:undefined as number|undefined,cpm:'Pending',hours:''};
 const eligible=rows.filter(r=>calls(r.station)===station&&
  /^(?:adults |(?:CS-)?A)35-64$/i.test(r.demo)&&Number.isFinite(r.people)&&r.people>0&&
  (!radio||(!r.program&&r.station.toUpperCase()===line.placement.split(' ')[0].toUpperCase())));
 const pricing=eligible.filter(r=>!isRadioTrend(r));
 const monthly=pricing.filter(r=>r.period.startsWith((year-1)+'-')&&label(r.period)&&(radio?
  new RegExp('^.+ \\| Nielsen Radio '+label(r.period)+'[a-z]* '+(year-1)+'(?: \\([A-Za-z]+ - [A-Za-z]+\\))?$').test(r.book):
  !!r.program&&(!/^CS-/i.test(r.demo)||!/^Nielsen/i.test(r.book))&&tvMatch(r,line.placement)&&new RegExp('^(CS|Comscore|Nielsen)[ -]'+label(r.period)+'[ /-]'+(year-1)+'$','i').test(r.book)));
 // A partial or conflicting March book must surface for review, not be filled hour by hour.
 const seasonal=radio&&!monthly.some(r=>r.period===march);
 const springBook='Nielsen Radio Spring '+(year-1);
 const standalone=(value:string)=>value===springBook||value===springBook+' (less than 1 year standard)';
 const matches=seasonal?pricing.filter(r=>standalone(r.period)&&r.book.split(' | ').length===2&&
  standalone(r.book.split(' | ')[1])).map(r=>({...r,period:'spring'})):monthly;
 const selected=seasonal?'spring':march;
 if(seasonal)fallback.basis='Unverified · need Mar or standalone Spring '+(year-1)+' A35-64';
 const key=(r:Rating)=>radio?r.book.split('|')[0]:r.book.split(/[ -]/)[0];
 const keys=new Set(matches.filter(r=>r.period===selected).map(key));
 if(keys.size!==1)return fallback;
 const books=new Map<string,Map<number,number>>();
 for(const r of matches){
  if(!keys.has(key(r)))continue;
  const h=radio?windowOf(r.slot):[0];
  if(h.length!==1)continue;
  const data=books.get(r.period)??new Map<number,number>();
  data.set(h[0],data.has(h[0])&&data.get(h[0])!==r.people?NaN:r.people);
  books.set(r.period,data);
 }
 const base=books.get(selected);
 if(!base)return fallback;
 const series=[...books].sort(([a],[b])=>a.localeCompare(b)).map(([p,data])=>({p,n:data.size===(radio?13:1)?[...data.values()].reduce((a,b)=>a+b,0)/data.size:NaN})).filter(x=>x.n>0);
 const start=series.find(x=>x.p===march),last=series.at(-1);
 if(start&&last&&last.p>march){
  const delta=Math.round((last.n/start.n-1)*1000)/10;
  fallback.trend=station+(radio?' weekday 6a–7p AQH':' '+line.placement)+' · '+series.map(x=>label(x.p)+' '+Math.round(x.n).toLocaleString('en-US')).join(', ')+
   ' · '+(delta>0?'up ':delta<0?'down ':'flat ')+Math.abs(delta)+'% since Mar'+(series.length<12?' (available books only)':'');
 }
 if(seasonal){
  // Price from the selected hourly book only. Compare like-for-like windows in the same metro.
  const current=[...keys][0];
  const values=new Map<string,Map<number,number>>();
  const exact=new Map<string,number>();
  for(const r of eligible){
   if(key(r)!==current)continue;
   const survey=r.book.split(' | ')[1]??'';
   const full=survey.match(/^Nielsen Radio (Spring|Fall) (\d{4})(?: \(less than 1 year standard\))?$/);
   const short=survey.match(/^(SP|FA)(\d{2})$/);
   if(!full&&!short||survey!==r.period)continue;
   const y=full?Number(full[2]):2000+Number(short![2]);
   if(y<year-2||y>year-1)continue;
   const season=full?full[1]:short![1]==='SP'?'Spring':'Fall';
   const slot=windowOf(r.slot);
   if(!slot.length||!needed.length)continue;
   const name=season+' '+y;
   const series=values.get(name)??new Map<number,number>();
   if(isRadioTrend(r)){
    if(slot.join()!==needed.join())continue;
    exact.set(name,exact.has(name)&&exact.get(name)!==r.people?NaN:r.people);
   }else if(slot.length===1){
    const h=slot[0];
    series.set(h,series.has(h)&&series.get(h)!==r.people?NaN:r.people);
   }
   values.set(name,series);
  }
  const mean=(name:string)=>{
   const hourly=values.get(name);
   if(!hourly?.size)return exact.get(name)??NaN;
   if(!needed.every(h=>hourly.has(h)))return exact.get(name)??NaN;
   return needed.reduce((n,h)=>n+hourly.get(h)!,0)/needed.length;
  };
  const periods=[year-2,year-1].flatMap(y=>['Spring '+y,'Fall '+y]);
  const history=periods.filter(p=>mean(p)>0);
  const a=mean(periods[0]),b=mean(periods[2]);
  const change=a>0&&b>0?' · Spring year over year '+((b/a-1)*100).toFixed(1)+'%':'';
  fallback.trend=line.placement+' · Nielsen A35-64 · '+(history.length>1?
   history.map(p=>p+' '+Math.round(mean(p)).toLocaleString('en-US')).join(', ')+change:
   'Spring '+(year-1)+' only · insufficient comparable seasonal history');
 }
 const hours=radio?needed:[0];
 if(!hours.length||hours.some(h=>!base.get(h)))return fallback;
 const impressionBasis={impressions:hours.reduce((n,h)=>n+base.get(h)!,0),spots:hours.length};
 const audience=impressionBasis.impressions/impressionBasis.spots;
 const imps=line.spots?Math.round(audience*line.spots):undefined;
 return {...fallback,impressionBasis,imps,cpm:imps&&line.gross?'$'+(line.gross*10/imps).toFixed(2):'Pending',
  basis:(radio||/^Nielsen/i.test([...keys][0])?'Nielsen':'Comscore')+(seasonal?' · Spring ':' · Mar ')+(year-1)+' · A35-64',
  hours:radio?'Equal rotation · '+hours.map(h=>(h%12||12)+(h>=12?'p':'a')+' '+base.get(h)!.toLocaleString('en-US')).join(', '):'Submitted audience per spot'};
}

// Rebuild only the generated comparison on screen. The buyer's original notes remain editable.
export function seasonalComparison(notes:string,imps:number,spots:number,gross:number){
 const marker=notes.match(/\n\n\d{4} vs\. \d{4} · per spot\nRate \$([\d,.]+) → [^\n]+\nEst\. imps ([\d,]+) → [^\n]+\nCPM \$([\d.]+) → [^\n]+\n[^\n]+\n(?:Ask for |CPM match ceiling )\$[\d.]+(?: or less)?\./);
 if(!marker||!spots||!imps||!gross)return;
 const priorRate=Number(marker[1].replaceAll(',','')),priorImps=Number(marker[2].replaceAll(',',''));
 const prior=priorRate*1000/priorImps;
 if(!Number.isFinite(prior)||prior<=0||prior.toFixed(2)!==marker[3])return;
 const estimate=imps/spots,cpm=gross*10/imps;
 const direction=cpm.toFixed(2)===marker[3]?'Same':cpm>prior?'Higher':'Lower';
 const target='$'+(Math.floor(priorRate*imps*100/(priorImps*spots))/100).toFixed(2);
 return {vs:direction+' · $'+marker[3],target,notes:notes.replace(marker[0],
  '\n\nPrior '+priorImps.toLocaleString('en-US')+' vs Spring '+estimate.toLocaleString('en-US')+' per spot. CPM $'+marker[3]+' vs $'+cpm.toFixed(2)+'. Conditional match ceiling '+target+'.')};
}
