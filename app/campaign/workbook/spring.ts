export type Rating = {station:string;period:string;book:string;demo:string;slot:string;people:number;program?:string};
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const label=(p:string)=>months[Number(p.slice(5))-1];
const calls=(s:string)=>s.trim().toUpperCase().split(/[- ]/)[0];
function windowOf(s:string){
 const m=s.toLowerCase().replace(/[–—]/g,'-').match(/(?:^|·)\s*m-f\s+(\d{1,2})([apn]?)\s*-\s*(\d{1,2})([apn])\s*$/);
 if(!m)return [];
 const hour=(v:string,a:string)=>Number(v)%12+(a==='p'||a==='n'?12:0);
 const end=hour(m[3],m[4]);
 const start=hour(m[1],m[2]||(Number(m[1])===12?'p':Number(m[1])>Number(m[3])||end===12?'a':m[4]));
 return start>=6&&end<=19&&start<end?Array.from({length:end-start},(_,i)=>start+i):[];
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
 const fallback={basis:'Unverified · requires matched Mar '+(year-1)+' A35-64',trend:station+' · insufficient comparable ratings',imps:undefined as number|undefined,cpm:'Pending',hours:''};
 const matches=rows.filter(r=>calls(r.station)===station&&r.period.startsWith((year-1)+'-')&&label(r.period)&&
  /^(?:adults |(?:CS-)?A)35-64$/i.test(r.demo)&&Number.isFinite(r.people)&&r.people>0&&(radio?
  !r.program&&r.station.toUpperCase()===line.placement.split(' ')[0].toUpperCase()&&r.book.includes(' | Nielsen Radio '+label(r.period))&&r.book.includes(' '+(year-1)):
  !!r.program&&(!/^CS-/i.test(r.demo)||!/^Nielsen/i.test(r.book))&&tvMatch(r,line.placement)&&new RegExp('^(CS|Comscore|Nielsen)[ -]'+label(r.period)+'[ /-]'+(year-1)+'$','i').test(r.book)));
 const key=(r:Rating)=>radio?r.book.split('|')[0]:r.book.split(/[ -]/)[0];
 const keys=new Set(matches.filter(r=>r.period===march).map(key));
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
 const base=books.get(march);
 if(!base)return fallback;
 const series=[...books].sort(([a],[b])=>a.localeCompare(b)).map(([p,data])=>({p,n:data.size===(radio?13:1)?[...data.values()].reduce((a,b)=>a+b,0)/data.size:NaN})).filter(x=>x.n>0);
 const start=series.find(x=>x.p===march),last=series.at(-1);
 if(start&&last&&last.p>march){
  const delta=Math.round((last.n/start.n-1)*1000)/10;
  fallback.trend=station+(radio?' weekday 6a–7p AQH':' '+line.placement)+' · '+series.map(x=>label(x.p)+' '+Math.round(x.n).toLocaleString('en-US')).join(', ')+
   ' · '+(delta>0?'up ':delta<0?'down ':'flat ')+Math.abs(delta)+'% since Mar'+(series.length<12?' (available books only)':'');
 }
 const hours=radio?needed:[0];
 if(!hours.length||hours.some(h=>!base.get(h)))return fallback;
 const audience=hours.reduce((n,h)=>n+base.get(h)!,0)/hours.length;
 const imps=line.spots?Math.round(audience*line.spots):undefined;
 return {...fallback,imps,cpm:imps&&line.gross?'$'+(line.gross*10/imps).toFixed(2):'Pending',
  basis:(radio||/^Nielsen/i.test([...keys][0])?'Nielsen':'Comscore')+' · Mar '+(year-1)+' · A35-64',
  hours:radio?'Equal rotation · '+hours.map(h=>(h%12||12)+(h>=12?'p':'a')+' '+base.get(h)!.toLocaleString('en-US')).join(', '):'Estimated from submitted rate and CPM'};
}
