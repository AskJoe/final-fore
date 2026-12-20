import assert from 'node:assert/strict';
import test from 'node:test';
import type { Spot } from '../lib/order-assistant/campaign-planning';
import { defaultCampaignSort, nextCampaignSort, sortCampaignSpots, percentageChange, type SortKey } from '../app/order-assistant/campaign-sort';

const base:Spot={id:'A',station:'KAAA',program:'News',medium:'TV',slot:'Mo-Fr 6p',format:':30',
  days:[0,1,2,3,4],start:1080,end:1110,audience:30000,rate:60000,cpm:2000,priorRate:50000,priorCpm:1000,
  negotiationRate:50000,needsNegotiation:true,approved:false,status:'Eligible',quoteStart:'2027-02-01',
  quoteEnd:'2027-05-30',source:'Quote',locator:'A1',book:'Mar 2026',quality:2,onOrder:false,onPriorOrder:true,
  ratingVerified:true,quotedSpotsPerWeek:null,cpmTargetRate:30000};
const spots:Spot[]=[base,
  {...base,id:'B',station:'KBBB',audience:10000,rate:10000,cpm:1000,priorRate:20000,priorCpm:2000,
    negotiationRate:null,quality:3,needsNegotiation:false},
  {...base,id:'C',station:'KCCC',audience:20000,rate:null,cpm:null,priorRate:null,priorCpm:null,
    negotiationRate:null,quality:1,onPriorOrder:false,needsNegotiation:false},
];
const selected={ids:['B'],flags:{B:15000}};
const ids=(key:SortKey,direction:'asc'|'desc')=>sortCampaignSpots(spots,{key,direction},selected).map(s=>s.id);

test('all visible columns sort in both directions without modifying the source, selection, or negotiation values',()=>{
  const originals=structuredClone({spots,selected});
  const cases:[SortKey,string[],string[]][]=[
    ['pick',['A','C','B'],['B','A','C']],
    ['station',['A','B','C'],['C','B','A']],
    ['priorOrder',['C','A','B'],['A','B','C']],
    ['audience',['B','C','A'],['A','C','B']],
    ['rate',['B','A','C'],['A','B','C']],
    ['priorRate',['B','A','C'],['A','B','C']],
    ['rateChange',['B','A','C'],['A','B','C']],
    ['cpm',['B','A','C'],['A','B','C']],
    ['priorCpm',['A','B','C'],['B','A','C']],
    ['cpmChange',['B','A','C'],['A','B','C']],
    ['quality',['C','A','B'],['B','A','C']],
    ['negotiation',['B','A','C'],['A','B','C']],
  ];
  for(const [key,asc,desc] of cases){assert.deepEqual(ids(key,'asc'),asc,key);assert.deepEqual(ids(key,'desc'),desc,key);}
  assert.deepEqual({spots,selected},originals);
  assert.equal(sortCampaignSpots(spots,defaultCampaignSort,selected)[0],base);
});

test('sort direction defaults and switches; missing values are not substituted for paid rates',()=>{
  assert.deepEqual(nextCampaignSort(defaultCampaignSort,'audience'),{key:'audience',direction:'asc'});
  assert.deepEqual(nextCampaignSort(defaultCampaignSort,'rate'),{key:'rate',direction:'asc'});
  assert.deepEqual(nextCampaignSort({key:'rate',direction:'asc'},'rate'),{key:'rate',direction:'desc'});
  assert.deepEqual(nextCampaignSort(defaultCampaignSort,'quality'),{key:'quality',direction:'desc'});
  assert.equal(percentageChange(31500,22500),40);
  assert.equal(percentageChange(500,null),null);
  assert.equal(percentageChange(500,0),null);
  const approved={...base,approved:true};
  assert.deepEqual(sortCampaignSpots([approved,spots[1]],{key:'negotiation',direction:'asc'},selected).map(s=>s.id),['B','A']);
  assert.deepEqual(sortCampaignSpots([base,spots[1]],{key:'negotiation',direction:'desc'},{ids:[],flags:{A:0,B:15000}}).map(s=>s.id),['B','A']);
});
