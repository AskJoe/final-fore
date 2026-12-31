import type { OrderLine } from './store';

// Reviewed 2027 station submissions for legacy daypart-only drafts.
// Exact market, call sign, saved daypart and run days. No rate or schedule overrides.
const reviewed = new Map<string,{title:string;flag:string}>();
const affiliations = new Map<string,Set<string>>();
function key(...parts:string[]) { return JSON.stringify(parts); }
for (const [market, station, program, days, title, flag] of [
  ["epic3-rochester","WHAM-ABC","M-F 6-7P News","M-F","13WHAM News at 6P / ABC News · M-F 6-7P",""],
  ["epic3-rochester","WHAM-ABC","SA 6-7P News","SA","13WHAM News / ABC News · SA 6-7P",""],
  ["epic3-rochester","WHAM-ABC","SU 6-6:30P News","SU","13WHAM News Weekend · SU 6-6:30P",""],
  ["epic3-rochester","WHEC-NBC","SU 8-9A","SU","Today Show · SU 8-9A",""],
  ["epic3-davenport","KWQC-NBC","M-F 5P News","M-F","KWQC News · M-F 5P",""],
  ["epic3-davenport","KWQC-NBC","M-F 6P News","M-F","KWQC News · M-F 6P",""],
  ["epic3-davenport","KWQC-NBC","SA 6P News","SA","KWQC News · SA 6P",""],
  ["epic3-davenport","KWQC-NBC","M-F 10P News","M-F","KWQC News · M-F 10P",""],
  ["epic3-davenport","KWQC-NBC","SA 10P News","SA","KWQC News · SA 10P",""],
  ["epic3-des-moines","WHO-NBC","SA 10P News","SA","Channel 13 News · SA 10P",""],
  ["epic3-des-moines","KCCI-CBS","M-F 6P Newsw","M-F","KCCI 8 News · M-F 6P",""],
  ["epic3-milwaukee-racine-kenosha","WISN-ABC","M-F 5P News","M-F","WISN 12 News · M-F 5P",""],
  ["epic3-milwaukee-racine-kenosha","WISN-ABC","M-F 6P News","M-F","WISN 12 News · M-F 6P",""],
  ["epic3-milwaukee-racine-kenosha","WISN-ABC","SA 6P News","SA","WISN 12 News · SA 6P",""],
  ["epic3-milwaukee-racine-kenosha","WISN-ABC","SU 5:30P News","SU","WISN 12 News · SU 5:30P",""],
  ["epic3-milwaukee-racine-kenosha","WTMJ-NBC","SA 5:30P News","SA","SA 5:30P News","Title unverified"],
  ["epic3-milwaukee-racine-kenosha","WTMJ-NBC","SU 5:30P News","SU","SU 5:30P News","Title unverified"],
  ["epic3-milwaukee-racine-kenosha","WITI-FOX","SU 10P News","SU","FOX 6 News · SU 10P",""],
  ["epic3-fort-wayne","WANE-CBS","M-F 5P News","M-F","WANE 15 First at 5 · M-F 5P",""],
  ["epic3-fort-wayne","WANE-CBS","M-F 6P News","M-F","WANE 15 · M-F 6P",""],
  ["epic3-fort-wayne","WANE-CBS","Sa 11P News","SA","WANE 15 Nightcast · Sa 11P",""],
  ["epic3-green-bay-appleton","WLUK-FOX","M-F 7-8A","M-F","Good Day Wisconsin · M-F 7-8A",""],
  ["epic3-green-bay-appleton","WLUK-FOX","SU 8:30-9A","SU","Full Measure · SU 8:30-9A",""],
  ["epic3-green-bay-appleton","WBAY-ABC","SA 7-8A","SA","Good Morning America · SA 7-8A",""],
  ["epic3-green-bay-appleton","WBAY-ABC","M-F 6P News","M-F","Action 2 News · M-F 6P",""],
  ["epic3-green-bay-appleton","WBAY-ABC","SA 6P News","SA","Action 2 News · SA 6P",""],
  ["epic3-green-bay-appleton","WBAY-ABC","SU 5:30-6P News","SU","Action 2 News · SU 5:30-6P",""],
  ["epic3-green-bay-appleton","WBAY-ABC","SU 10P News","SU","Action 2 News · SU 10P",""],
  ["epic3-austin","KXAN-NBC","M-F 6P News","M-F","M-F 6P News","Title unverified"],
  ["epic3-austin","KXAN-NBC","SA 10P News","SA","SA 10P News","Title unverified"],
  ["epic3-austin","KVUE-ABC","M-F 6P News","M-F","KVUE News · M-F 6P",""],
  ["epic3-austin","KVUE-ABC","SA 6P News","SA","KVUE News · SA 6P",""],
  ["epic3-austin","KVUE-ABC","SU 5:30-6P News","SU","KVUE News · SU 5:30-6P",""],
  ["epic3-boise","KTVB-NBC","M-F 6-7A","M-F","Wake Up Idaho · M-F 6-7A",""],
  ["epic3-boise","KTVB-NBC","M-F 7-9A","M-F","Today Show · M-F 7-9A",""],
  ["epic3-boise","KTVB-NBC","SA 8-10A","SA","KTVB Saturday Morning News · SA 8-10A",""],
  ["epic3-boise","KTVB-NBC","M-F 5P News","M-F","KTVB News at 5 PM – The 208 · M-F 5P","Rounded start"],
  ["epic3-boise","KTVB-NBC","M-F 5:30P News","M-F","NBC Nightly News · M-F 5:30P",""],
  ["epic3-boise","KTVB-NBC","M-F 6P New","M-F","KTVB News · M-F 6P",""],
  ["epic3-boise","KTVB-NBC","SA 6P News","SA","KTVB Saturday News · SA 6P",""],
  ["epic3-boise","KTVB-NBC","SU 5P News","SU","KTVB Sunday News · SU 5P",""],
  ["epic3-boise","KTVB-NBC","M-F 10P News","M-F","KTVB News · M-F 10P",""],
  ["epic3-cleveland","WJW-FOX","M-F 7-8A News","M-F","FOX 8 News · M-F 7-8A",""],
  ["epic3-cleveland","WJW-FOX","SA 8-9A","SA","FOX 8 Saturday Morning News · SA 8-9A",""],
  ["epic3-cleveland","WJW-FOX","SA 9-10A","SA","FOX 8 Saturday Morning News · SA 9-10A",""],
  ["epic3-cleveland","WJW-FOX","SU 9-10A","SU","FOX 8 Sunday Morning News · SU 9-10A",""],
  ["epic3-cleveland","WKYC-NBC","SU 6P News","SU","3 News · SU 6P",""],
  ["epic3-colorado-springs","KRDO-ABC","M-F 5P News","M-F","NewsChannel 13 · M-F 5P",""],
  ["epic3-colorado-springs","KRDO-ABC","M-F 5:28-6P World News","M-F","ABC World News Tonight · M-F 5:28-6P",""],
  ["epic3-colorado-springs","KRDO-ABC","M-F 5:30P World News","M-F","ABC World News Tonight · M-F 5:30P","Rounded start"],
  ["epic3-colorado-springs","KRDO-ABC","M-F 6P News","M-F","NewsChannel 13 · M-F 6P",""],
  ["epic3-colorado-springs","KRDO-ABC","SU 5:30P World News","SU","ABC World News Sunday · SU 5:30P","Rounded start"],
  ["epic3-colorado-springs","KKTV-CBS","M-F 5P News","M-F","CBS Evening News · M-F 5P",""],
  ["epic3-colorado-springs","KKTV-CBS","SA 10P News","SA","11 News · SA 10P",""],
  ["epic3-denver","KUSA-NBC","M-F 5P News","M-F","9NEWS · M-F 5P",""],
  ["epic3-denver","KUSA-NBC","M-F 6P News","M-F","9NEWS 6PM NEXT · M-F 6P",""],
  ["epic3-denver","KUSA-NBC","SA 5P News","SA","9NEWS · SA 5P",""],
  ["epic3-denver","KUSA-NBC","SA 11P News","SA","9NEWS 11PM Following SNL Live · SA 11P",""],
  ["epic3-denver","KUSA-NBC","SU 5P News","SU","SU 5P News","Title unverified"],
  ["epic3-denver","KCNC-CBS","SU 5P News","SU","SU 5P News","Title unverified"],
  ["epic3-denver","KDVR+-FOX","M-F, SU 9:30-10:30P","M-F, SU","M-F, SU 9:30-10:30P","Title unverified"],
  ["epic3-iowa-city-cedar-rapids","KCRG-ABC","SA 7-8A","SA","Good Morning America · SA 7-8A",""],
  ["epic3-iowa-city-cedar-rapids","KCRG-ABC","SA 8-9A","SA","KCRG Saturday Morning News · SA 8-9A",""],
  ["epic3-iowa-city-cedar-rapids","KCRG-ABC","M-F 6P New","M-F","KCRG TV9 News · M-F 6P",""],
  ["epic3-iowa-city-cedar-rapids","KCRG-ABC","SA 6P News","SA","KCRG TV9 News · SA 6P",""],
  ["epic3-iowa-city-cedar-rapids","KCRG-ABC","SU 5:30P News","SU","KCRG TV9 News · SU 5:30P",""],
  ["epic3-iowa-city-cedar-rapids","KWWL-NBC","SU 10P News","SU","KWWL News · SU 10P",""],
  ["epic3-kansas-city","KCTV-CBS","SU 10P News","SU","SU 10P News","Title unverified"],
  ["epic3-kansas-city","WDAF-FOX","M-F 7-9A","M-F","FOX 4 Morning Show · M-F 7-9A",""],
  ["epic3-kansas-city","WDAF-FOX","M-F 6P News","M-F","FOX 4 News · M-F 6P",""],
  ["epic3-kansas-city","WDAF-FOX","M-F 10P News","M-F","FOX 4 News · M-F 10P",""],
  ["epic3-kansas-city","WDAF-FOX","SU 10P News","SU","FOX 4 News · SU 10P",""],
  ["epic3-kansas-city","KSHB-NBC","SA 5:30P News","SA","SA 5:30P News","Title unverified"],
  ["epic3-kansas-city","KSHB-NBC","SU 10P News","SU","KSHB 41 News · SU 10P",""],
  ["epic3-madison","WMTV-NBC","M-F 6-7A","M-F","Morning Show · M-F 6-7A",""],
  ["epic3-madison","WMTV-NBC","M-F 5P News","M-F","15 News · M-F 5P",""],
  ["epic3-madison","WMTV-NBC","M-F 6P News","M-F","15 News · M-F 6P",""],
  ["epic3-madison","WMTV-NBC","SA 6P News","SA","15 News · SA 6P",""],
  ["epic3-madison","WMTV-NBC","SU 5P News","SU","15 News · SU 5P",""],
  ["epic3-madison","WMTV-NBC","SA 10P News","SA","15 News · SA 10P",""],
  ["epic3-madison","WMTV-NBC","SU 10P News","SU","15 News · SU 10P",""],
  ["epic3-madison","WKOW-ABC","M-F 6P News","M-F","27 News · M-F 6P",""],
  ["epic3-oklahoma-city","KWTV-CBS","M-F 6P News","M-F","News 9 · M-F 6P",""],
  ["epic3-oklahoma-city","KFOR-NBC","M-F 6P News","M-F","KFOR News 4 · M-F 6P",""],
  ["epic3-oklahoma-city","KFOR-NBC","SU 5P News","SU","KFOR News 4 · SU 5P",""],
  ["epic3-oklahoma-city","KFOR-NBC","M-F 10P News","M-F","KFOR News 4 · M-F 10P",""],
  ["epic3-oklahoma-city","KFOR-NBC","SA 10P News","SA","KFOR News 4 · SA 10P",""],
  ["epic3-oklahoma-city","KFOR-NBC","SU 10P News","SU","KFOR News 4 · SU 10P",""],
  ["epic3-omaha","KETV-ABC","M-F 10P News","M-F","NewsWatch 7 · M-F 10P",""],
  ["epic3-omaha","KETV-ABC","SU 10P News","SU","NewsWatch 7 · SU 10P",""],
  ["epic3-omaha","WOWT-NBC","SA 5P News","SA","First Alert 6 · SA 5P",""],
  ["epic3-omaha","WOWT-NBC","M-F 5P News","M-F","First Alert 6 · M-F 5P",""],
  ["epic3-omaha","WOWT-NBC","SU 5P News","SU","First Alert 6 · SU 5P",""],
  ["epic3-omaha","WOWT-NBC","SA 10P News","SA","First Alert 6 · SA 10P",""],
  ["epic3-salt-lake-ogden","KSL-NBC","M-F 6P News","M-F","KSL 5 News · M-F 6P",""],
  ["epic3-salt-lake-ogden","KSL-NBC","SA 5P News","SA","KSL Saturday News · SA 5P",""],
  ["epic3-salt-lake-ogden","KSL-NBC","SU 5P News","SU","SU 5P News","Title unverified"],
  ["epic3-salt-lake-ogden","KSL-NBC","M-F 10P News","M-F","M-F 10P News","Title unverified"],
  ["epic3-salt-lake-ogden","KSL-NBC","SU 10P News","SU","KSL 5 News · SU 10P",""],
  ["epic3-salt-lake-ogden","KUTV-CBS","M-F 5-6P","M-F","M-F 5-6P","Title unverified"],
  ["epic3-salt-lake-ogden","KUTV-CBS","SU 5-6P","SU","2 News · SU 5-6P",""],
  ["epic3-springfield-ozarks","KYTV-NBC","M-F 6P News","M-F","KY3 News · M-F 6P",""],
  ["epic3-springfield-ozarks","KYTV-NBC","SA 6P News","SA","KY3 News · SA 6P",""],
  ["epic3-springfield-ozarks","KYTV-NBC","M-SA 6P News","M-SA","KY3 News · M-SA 6P",""],
  ["epic3-springfield-ozarks","KYTV-NBC","SA 7-8A","SA","Saturday Ozarks Today · SA 7-8A",""],
  ["epic3-springfield-ozarks","KYTV-NBC","SU 7-8A","SU","Sunday Ozarks Today · SU 7-8A",""]
]) {
  reviewed.set(key(market,station,program,days),{title,flag});
  register(market,station);
}

function register(market:string,station:string) {
  const match=station.match(/^([A-Z]{3,5})-(ABC|NBC|CBS|FOX|CW)$/);
  if(!match)return;
  const id=key(market,match[1]);
  if(!affiliations.has(id))affiliations.set(id,new Set());
  affiliations.get(id)!.add(match[2]);
}

// Additional 2027 market matches from data/vendor-reference.json, independent of program titles.
// KHOG simulcasts KHBS (4029tv.com/article/4949717). WGN joined The CW in September 2024
// (nexstar.tv/chicago-norfolk-lafayette-la-to-become-cw-network-september/).
const tvMarkets:Record<string,string>={
  'arkansas-nwa':'KHBS-ABC KHOG-ABC KFSM-CBS KNWA-NBC KFTA-FOX',
  austin:'KTBC-FOX KEYE-CBS KXAN-NBC KVUE-ABC',
  boise:'KIVI-ABC KBOI-CBS KTVB-NBC',
  boston:'WBZ-CBS WCVB-ABC WBTS-NBC WFXT-FOX',
  'buffalo-east':'WIVB-CBS WKBW-ABC WUTV-FOX WGRZ-NBC',
  chicagoland:'WBBM-CBS WLS-ABC WMAQ-NBC WFLD-FOX WGN-CW',
  'hill-cincinnati':'WCPO-ABC WKRC-CBS WLWT-NBC WXIX-FOX',
  cleveland:'WOIO-CBS WJW-FOX WEWS-ABC WKYC-NBC',
  'colorado-springs':'KKTV-CBS KRDO-ABC KXRM-FOX KOAA-NBC',
  'dallas-fort-worth-weatherford':'KTVT-CBS KXAS-NBC KDFW-FOX WFAA-ABC',
  davenport:'KWQC-NBC KLJB-FOX WHBF-CBS WQAD-ABC',
  denver:'KCNC-CBS KDVR-FOX KMGH-ABC KUSA-NBC',
  'des-moines':'KCCI-CBS WHO-NBC KDSM-FOX WOI-ABC',
  'fort-wayne':'WFFT-FOX WPTA-ABC WANE-CBS',
  'hill-fresno-ca':'KGPE-CBS KFSN-ABC KMPH-FOX KSEE-NBC',
  'green-bay-appleton':'WBAY-ABC WFRV-CBS WGBA-NBC WLUK-FOX',
  'hill-houston':'KTRK-ABC KPRC-NBC KRIV-FOX KHOU-CBS',
  'iowa-city-cedar-rapids':'KWWL-NBC KGAN-CBS KCRG-ABC',
  'kansas-city':'KCTV-CBS KMBC-ABC WDAF-FOX KSHB-NBC',
  'hill-knoxville':'WVLT-CBS WTNZ-FOX WATE-ABC WBIR-NBC',
  'hill-lexington-ky':'WKYT-CBS WTVQ-ABC WDKY-FOX WLEX-NBC',
  lincoln:'KOLN-CBS KSNB-NBC KFXL-FOX KLKN-ABC',
  madison:'WKOW-ABC WMTV-NBC WISC-CBS WMSN-FOX',
  'hill-memphis':'WMC-NBC WHBQ-FOX WREG-CBS WATN-ABC',
  'milwaukee-racine-kenosha':'WISN-ABC WITI-FOX WTMJ-NBC WDJT-CBS',
  'hill-nashville':'WSMV-NBC WKRN-ABC WTVF-CBS WZTV-FOX',
  'oklahoma-city':'KWTV-CBS KOCO-ABC KFOR-NBC KOKH-FOX',
  omaha:'WOWT-NBC KETV-ABC KMTV-CBS KPTM-FOX',
  rochester:'WHEC-NBC WROC-CBS WHAM-ABC WUHF-FOX',
  'salt-lake-ogden':'KSL-NBC KTVX-ABC KSTU-FOX KUTV-CBS',
  'hill-san-antonio':'KSAT-ABC KABB-FOX WOAI-NBC KENS-CBS',
  seattle:'KIRO-CBS KCPQ-FOX KOMO-ABC KING-NBC',
  'springfield-ozarks':'KSPR-ABC KYTV-NBC KOLR-CBS KRBK-FOX',
  'hill-tampa':'WTVT-FOX WFLA-NBC WFTS-ABC WTSP-CBS',
};
tvMarkets['merrillville-valparaiso']=tvMarkets.chicagoland;
for(const [market,list] of Object.entries(tvMarkets)){
  for(const station of list.split(' '))register('epic3-'+market,station);
}

// Apply one network to a simulcast only when all calls agree. Keep explicit
// station labels, other years, unknown calls and ambiguous evidence intact.
export function clientStation(market:string,station:string,year:number,
  facts:readonly {label:string;value:unknown}[]=[]){
  const calls=station.trim().toUpperCase().split(/\s*\/\s*/).map(call=>call.replace(/-TV$/,''));
  if(year!==2027||!calls.every(call=>/^[KW][A-Z]{2,4}$/.test(call)))return station;
  const networks=new Set<string>();
  for(const {label,value} of facts){
    if(!/^(?:network|affiliation|network affiliation|affiliate)$/i.test(label)||typeof value!=='string')continue;
    const network=value.trim().toUpperCase();
    if(/^(?:ABC|NBC|CBS|FOX|CW|PBS|MNT|TELEMUNDO|UNIVISION)$/.test(network))networks.add(network);
  }
  for(const call of calls){
    const matches=affiliations.get(key(market,call));
    if(!matches&&calls.length>1)return station;
    for(const network of matches??[])networks.add(network);
  }
  return networks.size===1?calls.join('/')+'-'+[...networks][0]:station;
}

type Placement = Pick<OrderLine,'marketId'|'station'|'media'|'program'|'days'|'source'>;

// Display only. Focusing a field must never rewrite a saved or issued buy.
export function placementLabel(line: Placement, year: number, audience:'internal'|'client'='internal') {
  const {marketId,station,program,days}=line;
  if (line.media!=='TV' || year!==2027 || !program) return program;
  const match=reviewed.get(key(marketId,station,program,days));
  if (match) return audience==='internal' && match.flag ? match.title+' · '+match.flag : match.title;
  const facts=line.source?.facts;
  const submitted=facts?.find(f=>f.label==='Program')?.value;
  const schedule=facts?.find(f=>f.label==='Schedule')?.value;
  if (submitted!==program || schedule!==days || !days || program.includes(days)) return program;
  const title=program.replace(/\bNBC (?:NITELY|NIGHLTY) NEWS\b/i,'NBC Nightly News');
  return title+' · '+days;
}
