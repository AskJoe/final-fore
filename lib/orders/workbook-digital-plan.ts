import {check} from '../domain/types';
import type {OrderLine} from './store';
import {splitInclusiveBudget} from './metrics';

// Campaign workbook, Kansas City!B31:S31. This allocation belongs to the
// schedule's draft picker and never becomes a negotiated or verified quote.
const sourceId = 'workbook-plan:2027-kansas-city-jellyfish-youtube-tv';
const placement: OrderLine = {
  id: sourceId,
  marketId: 'epic3-kansas-city',
  media: 'Digital',
  station: 'Jellyfish',
  program: 'YouTube TV',
  format: 'Live sports · ZIP-targeted CTV',
  days: 'M-SU',
  start: '2027-03-16',
  end: '2027-04-03',
  rate: null,
  quantity: null,
  amount: 695652,
  feeBasisPoints: 1500,
  inclusiveCapCents: 800000,
  impressions: 126482,
  noCharge: false,
  notes: 'Book only within an eligible campaign order above $10,000 in net media.',
  source: {
    kind: 'digital',
    id: sourceId,
    researchRowId: sourceId,
    label: 'Workbook planning allocation',
    locator: 'Kansas City!B31:S31',
    url: 'https://docs.google.com/spreadsheets/d/11LP9gLEhMNgz02JWC9PXfzOvJp7ec-szy4DThE8jsM4/edit#gid=14237017&range=B31%3AS31',
    year: 2027,
  },
  workbook: {
    vendor: 'Jellyfish',
    terms: 'Draft planning allocation · $55 net CPM',
    weekly: '',
    fixedCPM: null,
    internalNotes: '',
  },
};

export function workbookDigitalPlan(
  campaign: {id: string; clientId: string; year: number},
  marketId: string,
  flight: {start: string; end: string},
) {
  if (campaign.id !== 'd4d1cf68-9534-4573-aa04-038badd64625' ||
      campaign.clientId !== 'epic3' || campaign.year !== 2027 ||
      marketId !== placement.marketId || !flight.start || !flight.end ||
      flight.start > placement.start || flight.end < placement.end) return;
  return placement;
}

const midPrefix='workbook-plan:2027-mid-digital:';
const workbook='https://docs.google.com/spreadsheets/d/11LP9gLEhMNgz02JWC9PXfzOvJp7ec-szy4DThE8jsM4/edit';
const products = {
  "Streaming radio":{vendor:"iHeart",format:"Streaming audio",cpm:1600,feeBasisPoints:null,days:"M-Su",start:"2027-03-08",end:"2027-05-02"},
  "Premium CTV":{vendor:"MNTN",format:"Premium connected TV",cpm:5800,feeBasisPoints:1500,days:"M-Su",start:"2027-03-08",end:"2027-05-30"},
  "Core Display":{vendor:"iHeart",format:"Web and app display",cpm:1150,feeBasisPoints:null,days:"M-Su",start:"2027-03-08",end:"2027-05-30"},
  "YouTube Video":{vendor:"iHeart",format:"In-stream / in-feed / Shorts",cpm:1400,feeBasisPoints:null,days:"M-Su",start:"2027-03-08",end:"2027-05-30"},
  "YouTube TV":{vendor:"Jellyfish",format:":15 / :30 reserved sports",cpm:5500,feeBasisPoints:1500,days:"Event dates",start:"2027-03-16",end:"2027-04-03"},
  "ESPN Pushdown Display":{vendor:"ESPN",format:"Expandable web display",cpm:360,feeBasisPoints:1500,days:"M-Su",start:"2027-03-08",end:"2027-05-30"},
  "ESPN In-App":{vendor:"ESPN",format:"In-app banner / rectangle",cpm:360,feeBasisPoints:1500,days:"M-Su",start:"2027-03-08",end:"2027-05-30"},
};
type Product=keyof typeof products;
const markets:Record<string,{tab:string;sheetId:number;firstRow:number;budgets:[Product,number][]}>={
  'epic3-hill-cincinnati': {
    tab:"Cincinnati",sheetId:14237005,firstRow:24,
    budgets:[["Streaming radio",500000], ["Premium CTV",3100000]],
  },
  'epic3-hill-lexington-ky': {
    tab:"Lexington, KY",sheetId:14237019,firstRow:26,
    budgets:[["Core Display",1000000], ["Premium CTV",500000], ["Streaming radio",1200000]],
  },
  'epic3-hill-memphis': {
    tab:"Memphis",sheetId:14237022,firstRow:25,
    budgets:[["Premium CTV",550000], ["Streaming radio",500000], ["YouTube Video",1650000]],
  },
  'epic3-hill-nashville': {
    tab:"Nashville",sheetId:14237025,firstRow:22,
    budgets:[["Premium CTV",700000], ["Streaming radio",500000], ["ESPN Pushdown Display",500000], ["ESPN In-App",200000], ["YouTube Video",500000], ["YouTube TV",2775000]],
  },
};

export function workbookDigitalPlans(
  campaign:{id:string;clientId:string;year:number},
  marketId:string,
  flight:{start:string;end:string},
):OrderLine[] {
  const kansasCity=workbookDigitalPlan(campaign,marketId,flight);
  if(kansasCity)return [kansasCity];
  if(campaign.id!=='d4d1cf68-9534-4573-aa04-038badd64625'||
     campaign.clientId!=='epic3'||campaign.year!==2027)return [];
  const market=markets[marketId];
  if(!market||!flight.start||!flight.end)return [];
  if(market.budgets.some(([program])=>products[program].start<flight.start||products[program].end>flight.end))return [];
  return market.budgets.map(([program,cap],index)=>{
    const {vendor,format,cpm,feeBasisPoints,days,start,end}=products[program];
    const row=market.firstRow+index;
    const id=midPrefix+marketId+':'+program.replaceAll(' ','-').toLowerCase();
    const amount=feeBasisPoints==null?cap:splitInclusiveBudget(cap,feeBasisPoints).base;
    return {
      id,marketId,media:'Digital' as const,station:vendor,program,format,days,start,end,
      rate:null,quantity:null,amount,feeBasisPoints,
      inclusiveCapCents:feeBasisPoints==null?undefined:cap,
      impressions:Math.round(amount*1000/cpm),noCharge:false,notes:'',
      source:{
        kind:'digital' as const,id,researchRowId:id,label:'Workbook planning allocation',
        locator:market.tab+'!B'+row+':Q'+row,url:workbook+'#gid='+market.sheetId+'&range=B'+row+':Q'+row,year:2027,
      },
      workbook:{vendor,terms:'Draft planning allocation',weekly:'',fixedCPM:null,internalNotes:''},
    };
  });
}

export function isMidWorkbookDigitalPlanId(id?:string) {
  return id?.startsWith(midPrefix)===true;
}

export function isWorkbookDigitalPlan(line: OrderLine) {
  return line.media === 'Digital' && (line.source?.id === sourceId || isMidWorkbookDigitalPlanId(line.source?.id));
}

export function checkWorkbookDigitalPlanAvailable(plan: OrderLine, lines: OrderLine[]) {
  check(!lines.some(line => line.media === 'Digital' &&
    (line.source?.id === plan.id ||
      (line.station.trim().toLowerCase() === plan.station.toLowerCase() &&
       line.program.trim().toLowerCase() === plan.program.toLowerCase() &&
       line.start <= plan.end && line.end >= plan.start))),
  'This workbook placement is already on the order.');
}
