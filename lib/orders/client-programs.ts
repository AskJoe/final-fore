// Display references only. Match the approved Austin sheet and the 2027
// station submissions by market, affiliate, day, start and abbreviated name.
const slots=new Map<string,{short:string;title:string;range:string}>();
for(const [market,station,day,range,short,title] of [
  ['austin','KXAN-NBC','M-F','6–6:30P','KXAN News','KXAN News 6 PM'],
  ['austin','KXAN-NBC','Sat','6–6:30P','KXAN News','KXAN News 6 PM Saturday'],
  ['austin','KXAN-NBC','Sat','10–10:30P','KXAN News','KXAN News 10 PM Saturday'],
  ['austin','KXAN-NBC','Sun','5–5:30P','KXAN News','KXAN News 5 PM Sunday'],
  ['austin','KVUE-ABC','Sun','5:30–6P','KVUE News','KVUE News at 5:30 PM Sun'],
  ['austin','KVUE-ABC','M-F','6–6:30P','KVUE News','KVUE News at 6 PM'],
  ['austin','KVUE-ABC','Sat','6–6:30P','KVUE News','KVUE News at 6 PM Sat'],
  ['oklahoma-city','KWTV-CBS','M-F','6–6:30P','News 9','News 9 at 6 PM'],
  ['oklahoma-city','KWTV-CBS','M-F','5–5:30P','News 9','News 9 at 5 PM'],
  ['oklahoma-city','KWTV-CBS','M-F','10–10:35P','News 9','News 9 at 10 PM'],
  ['oklahoma-city','KWTV-CBS','M-F','9–10A','News 9 AM','News 9 at 9 AM'],
  ['oklahoma-city','KWTV-CBS','Sat','6:30–7P','News 9','News 9 at 6:30 PM Sat'],
  ['oklahoma-city','KFOR-NBC','Sun','5–5:30P','KFOR News 4','KFOR News 4 at 5 PM Sun'],
  ['oklahoma-city','KFOR-NBC','Sat','10–10:30P','KFOR News 4','KFOR News 4 at 10 PM Sat'],
  ['cleveland','WKYC-NBC','Sun','6–6:30P','3 News','3 News at 6 PM Sun'],
  ['colorado-springs','KRDO-ABC','M-F','5–5:30P','NewsChannel 13','NewsChannel 13 at 5 PM'],
  ['colorado-springs','KRDO-ABC','M-F','6–6:30P','NewsChannel 13','NewsChannel 13 at 6 PM'],
  ['colorado-springs','KKTV-CBS','M-F','5–5:30P','CBS Evening News','CBS Evening News'],
  ['colorado-springs','KKTV-CBS','Sat','10–10:37P','11 News','11 News at 10 PM Sat'],
  ['davenport','KWQC-NBC','M-F','5–5:30P','KWQC News','KWQC News at 5 PM'],
  ['davenport','KWQC-NBC','M-F','6–6:30P','KWQC News','KWQC News at 6 PM'],
  ['davenport','KWQC-NBC','Sat','6–6:30P','KWQC News','KWQC News at 6 PM Sat'],
  ['davenport','KWQC-NBC','M-F','10–10:35P','KWQC News','KWQC News at 10 PM'],
  ['davenport','KWQC-NBC','Sat','10–10:30P','KWQC News','KWQC News at 10 PM Sat'],
  ['des-moines','WHO-NBC','M-F','6–6:30P','WHO News','WHO News 6 PM'],
  ['des-moines','WHO-NBC','Sun','5–5:30P','WHO News','WHO News 5 PM Sun'],
  ['des-moines','WHO-NBC','Sat','10–10:30P','Channel 13 News','Channel 13 News at 10 PM Sat'],
  ['des-moines','KCCI-CBS','M-F','6–6:30P','KCCI 8 News','KCCI 8 News at 6 PM'],
  ['kansas-city','WDAF-FOX','M-F','6–6:30P','FOX 4 News','FOX 4 News 6 PM'],
  ['kansas-city','WDAF-FOX','Sun','10–10:30P','FOX 4 News','FOX 4 News 10 PM Sun'],
  ['kansas-city','KSHB-NBC','Sun','10–10:35P','KSHB 41 News','KSHB 41 News 10 PM Sun'],
]){
  const start=range.split('–')[0]+range.slice(-1);
  slots.set(['epic3-'+market,station,day,start].join('|'),{short,title,range});
}

export function clientProgram(market:string,station:string,day:string,start:string,time:string,title:string){
  const slot=slots.get([market,station,day,start].join('|'));
  if(slot&&(slot.short===title||slot.title===title)&&(time===start||time===slot.range)){
    return {title:slot.title,time:slot.range};
  }
  return {title,time};
}

// Only the South and Mid orders with time-only radio labels need a daypart.
const timeOnlyMarkets=new Set(['epic3-austin','epic3-hill-cincinnati','epic3-hill-lexington-ky','epic3-hill-nashville']);
export function radioDaypart(market:string,title:string,start:number){
  if(!timeOnlyMarkets.has(market)||!/^\d{1,2}(?::\d\d)?\s*(?:[ap]\.?m?\.?)?\s*[-–]\s*\d{1,2}(?::\d\d)?\s*[ap]\.?m?\.?$/i.test(title))return title;
  return start<600?'Morning drive':start<780?'Midday':start<900?'Afternoon':start<1140?'Afternoon drive':'Evening';
}

// Expand the station's shorthand in the printed Mid orders. The day and
// time come from the placement. Never fill in or replace a time here.
const midTitles:Record<string,Record<string,string>>={
  'epic3-boise|KTVB-NBC':{
    'KTVB Sat Ln Early Edition':'KTVB Saturday Late News, Early Edition',
    'KTVB Sat News at 10 PM':'KTVB Saturday News at 10 PM',
    'KTVB Sat Morning News':'KTVB Saturday Morning News',
  },
  'epic3-denver|KCNC-CBS':{'Sun Early News':'Sunday Early News'},
  'epic3-denver|KUSA-NBC':{
    '9News 9PM Tues Fllw NBA':'9News at 9 PM following the NBA',
    '9News 5PM Sat':'9News at 5 PM',
  },
  'epic3-kansas-city|WDAF-FOX':{
    'FOX4 News 9–10 p.m.':'FOX 4 News at 9 PM',
    'FOX 4 News 10 PM Sun':'FOX 4 News at 10 PM',
    'FOX 4 News 6 PM':'FOX 4 News at 6 PM',
  },
  'epic3-kansas-city|KSHB-NBC':{'KSHB 41 News 10 PM Sun':'KSHB 41 News at 10 PM'},
  'epic3-omaha|KETV-ABC':{
    'First News @ 4:30a':'First News at 4:30 AM',
    'NewsWatch 7 @ 10p M-F':'NewsWatch 7 at 10 PM',
  },
  'epic3-omaha|WOWT-NBC':{'First Alert 6 at 5 Sat':'First Alert 6 at 5 PM'},
  'epic3-springfield-ozarks|KYTV-NBC':{
    'NBC Nightly News-Sun':'NBC Nightly News',
    'Ky3 News @ 5PM -M-F':'KY3 News at 5 PM',
  },
  'epic3-springfield-ozarks|KOLR-CBS':{
    'Ozarks First News @ 6':'Ozarks First News at 6 PM',
    'Ozark First News @ 10P Sun':'Ozark First News at 10 PM',
  },
};

export function midProgramTitle(market:string,station:string,title:string,start:string){
  const names=midTitles[market+'|'+station];
  const key=title.replace(/\s+/g,' ').trim();
  // The title names the 5 PM news even though this buy starts at 4:56.
  if(station==='KTVB-NBC'&&market==='epic3-boise'&&key==='KTVB News at 5PM-the 208')
    return 'KTVB News at 5 PM · The 208';
  if(names&&Object.hasOwn(names,key)){
    const label=names[key];
    const hour=label.match(/\bat (\d+(?::\d\d)?) ([AP])M\b/);
    if(!hour||hour[1]+hour[2]===start)return label;
  }
  if(market==='epic3-kansas-city'&&
     (station==='KCTV-CBS'&&title==='KCTV News'||station==='KSHB-NBC'&&title==='KSHB News'))
    return title+' at '+start.replace(/([AP])$/,' $1M');
  return title;
}
