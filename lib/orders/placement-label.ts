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
  const call = station.match(/^([A-Z]{3,5})-(ABC|NBC|CBS|FOX|CW)$/)?.[1];
  if (call) {
    const id=key(market,call);
    if (!affiliations.has(id)) affiliations.set(id,new Set());
    affiliations.get(id)!.add(station);
  }
}

// Only expand a bare call sign with one reviewed affiliation for this market.
export function clientStation(market:string,station:string,year:number) {
  const matches=year===2027 && affiliations.get(key(market,station.toUpperCase()));
  return matches && matches.size===1 ? [...matches][0] : station;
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
