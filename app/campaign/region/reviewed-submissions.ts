import type {HeatMapDataset} from '@/lib/orders/heat-map-dataset';
import {offerWindow} from '@/lib/orders/order-time';

type Card=HeatMapDataset['cards'][number];
type Submission=Pick<Card,'source'|'station'|'locator'|'medium'|'sourceType'|'rate'|'audience'|'submitted'|'quotedImpressionsPerSpot'|'program'|'slot'>;
const campaign='d4d1cf68-9534-4573-aa04-038badd64625';
const markets=new Set(['epic3-hill-cincinnati','epic3-cleveland','epic3-davenport','epic3-des-moines','epic3-fort-wayne',
 'epic3-hill-fresno-ca','epic3-hill-knoxville','epic3-hill-lexington-ky','epic3-hill-memphis','epic3-hill-nashville']);

// WSMV Excel Builder Avails. Each program's airtime is in column B on the FOLLOWING row.
// Keys are the imported title cells. Only the original upload uses this layout correction.
const wsmv:Record<string,string>={
  "Excel Builder Avails!B12": "Mo-Fr 5:00a-6:00a",
  "Excel Builder Avails!B14": "Mo-Fr 6:00a-7:00a",
  "Excel Builder Avails!B16": "Mo-Fr 7:00a-9:00a",
  "Excel Builder Avails!B18": "Mo-Fr 4:00a-5:00a",
  "Excel Builder Avails!B20": "Sat 6:00a-7:00a",
  "Excel Builder Avails!B22": "Sat 7:00a-8:30a",
  "Excel Builder Avails!B24": "Sat 8:30a-9:30a",
  "Excel Builder Avails!B26": "Sun 6:00a-7:00a",
  "Excel Builder Avails!B28": "Sun 7:00a-8:00a",
  "Excel Builder Avails!B30": "Sun 8:00a-9:00a",
  "Excel Builder Avails!B32": "Sun 9:00a-10:00a",
  "Excel Builder Avails!B34": "Mo-Fr 9:00a-10:00a",
  "Excel Builder Avails!B36": "Mo-Fr 11:00a-12:00p",
  "Excel Builder Avails!B38": "Mo-Fr 12:00p-1:00p",
  "Excel Builder Avails!B40": "Mo-Fr 1:00p-2:00p",
  "Excel Builder Avails!B42": "Mo-Fr 3:00p-4:00p",
  "Excel Builder Avails!B44": "Mo-Fr 4:00p-5:00p",
  "Excel Builder Avails!B46": "Mo-Fr 5:00p-5:30p",
  "Excel Builder Avails!B48": "Mo-Fr 6:00p-6:30p",
  "Excel Builder Avails!B50": "Mo-Fr 6:30p-7:00p",
  "Excel Builder Avails!B52": "Sat 5:00p-5:30p",
  "Excel Builder Avails!B54": "Sat 6:00p-6:30p",
  "Excel Builder Avails!B56": "Sun 5:00p-5:30p",
  "Excel Builder Avails!B58": "Mo-Fr 10:00p-10:35p",
  "Excel Builder Avails!B60": "Mo-Fr 12:38a-1:13a",
  "Excel Builder Avails!B62": "Sat 10:00p-10:30p",
  "Excel Builder Avails!B64": "Sun 10:00p-10:35p"
};
// KNIN AVAIL columns C, D and F. No multiplier or computed CPM appears in this submission.
const knin:Record<string,string[]>={
 'AVAIL!B19':["Feb1/27","Mar28/27","0.90"],
 'AVAIL!B20':["Mar29/27","May30/27","0.83"],
 'AVAIL!B21':["Feb1/27","Mar28/27","0.63"],
 'AVAIL!B22':["Mar29/27","May30/27","0.64"],
 'AVAIL!B24':["Feb1/27","Mar28/27","8.58"],
 'AVAIL!B25':["Mar29/27","May30/27","8.73"],
 'AVAIL!B26':["Feb1/27","Mar28/27","7.63"],
 'AVAIL!B27':["Mar29/27","May30/27","8.00"],
 'AVAIL!B28':["Feb1/27","Mar28/27","8.58"],
 'AVAIL!B29':["Mar29/27","May30/27","8.73"],
 'AVAIL!B30':["Feb1/27","May30/27","3.51"],
 'AVAIL!B31':["Feb1/27","May30/27","5.07"],
 'AVAIL!B33':["Feb1/27","Mar28/27","2.80"],
 'AVAIL!B34':["Mar29/27","May30/27","2.51"]
};
const affiliates:Record<string,string>={
 'EKRC-TV':'EKRC-CW','WSTR-TV':'WSTR-Independent',WBNX:'WBNX-CW',KGCW:'KGCW-CW',
 NCCI:'NCCI-MET',KCWI:'KCWI-CW',EPTA:'EPTA-NBC',KFRE:'KFRE-CW',WBXX:'WBXX-CW',
 EKYT:'EKYT-CW',WLMT:'WLMT-CW','WUXP-TV':'WUXP-Independent'
};

export function submissionLabels(card:Submission,id:string,market:string){
 if(id!==campaign)return {};
 if(market==='epic3-boise'&&card.station==='KNIN'&&card.source==='9e625fca-c1df-4551-828b-6b8bfb3f799a'){
  const raw=knin[card.locator??''];
  if(raw){
   const [from,to,value]=raw;
   const date=(s:string)=>s.replace(/([a-z])(\d)/i,'$1 $2').replace('/27','');
   return {stationLabel:'KNIN-FOX',submittedWindow:date(from)+' – '+date(to),
    audienceNote:!card.audience?'A35–64 reported as '+value+' without units. CPM unavailable.':undefined};
  }
 }
 if(!markets.has(market))return {};
 if(card.medium==='TV')return {stationLabel:affiliates[card.station],fullTitle:card.program.replace('NBC NIGHLTY NEWS','NBC NIGHTLY NEWS')};
 if(card.sourceType==='Katz market proposal'&&!card.submitted&&!card.quotedImpressionsPerSpot){
  return {audienceNote:'This rate has no usable audience estimate in the proposal.'};
 }
 return {};
}

// Project reviewed submission values only into the regional catalogue. Preserve source
// identities, negotiated rates, quoted dates, saved orders and their version history.
type CorrectedFields=Partial<Pick<Card,'slot'|'start'|'end'|'days'|'rotation'|'radioDisplayGenre'|'submitted'|'audience'|'submittedBasis'|'quotedImpressionsPerSpot'|'cpm'>>;
export function submissionFields(card:Submission,id:string,market:string):CorrectedFields{
 if(id!==campaign||!markets.has(market))return {};
 if(card.medium==='Radio'){
  if(card.sourceType==='Cumulus schedule'&&market==='epic3-hill-fresno-ca'&&card.station==='KMJ-AM/FM')
   return {radioDisplayGenre:'News/Talk'};
  // This field is computed only for single-week quotes with known spot counts.
  const perSpot=card.quotedImpressionsPerSpot;
  if(card.sourceType!=='Katz market proposal'||perSpot==null)return {};
  if(perSpot===1&&!card.submitted)return {quotedImpressionsPerSpot:undefined,submitted:null,audience:null,cpm:null};
  if(perSpot>1)return {submitted:perSpot,audience:perSpot,submittedBasis:'Submitted gross impressions divided by quoted spots',
   cpm:card.rate==null?null:card.rate*1000/perSpot};
  return {};
 }
 const loc=card.locator??'';
 let slot:string|undefined;
 if(card.station==='WSMV'&&card.source==='955ec317-0f8f-4bc2-9ab9-8900dc61e2a9')slot=wsmv[loc];
 if(card.station==='KFSN-TV'&&card.source==='e514054a-f1e2-491a-b1a6-4cf8a13c6934'){
  if(loc==='Sheet!G15')slot='Sat-Sun 4a-5a';
  if(loc==='Sheet!G16')slot='Sat-Sun 5a-6a';
 }
 if(slot)return {slot,...offerWindow(slot,slot)};
 // KFRE AVAIL column F in thousands. Each value reconciles to the submitted CPM in G.
 if(card.station==='KFRE'&&card.source==='1e4618c1-9f52-4d6e-977d-3afa3a355336'&&!card.audience){
  const raw:Record<string,number>={'AVAIL!E14':0.07,'AVAIL!E15':0.08,'AVAIL!E16':0.10,'AVAIL!E17':0.76,'AVAIL!E18':0.41};
  if(raw[loc]){
   const audience=Math.round(raw[loc]*1000);
   return {audience,submitted:audience,cpm:card.rate==null?null:card.rate*1000/audience};
  }
 }
 return {};
}
