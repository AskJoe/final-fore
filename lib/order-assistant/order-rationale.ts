import {z} from 'zod/v4';
import {validOrderDate} from '../orders/dates';
import {orderLineCharges} from '../orders/metrics';
import type {OrderDocument} from '../orders/store';

export const comparisonScope=z.enum(['TV','Radio','Broadcast','All']);
export const rationaleMetricLabels={impressions:'Estimated impressions',spots:'Spots',cost:'Cost',cpm:'CPM',weeklySpots:'Average spots per week'};
export const rationaleMetricOrder=['cost','impressions','spots','cpm','weeklySpots'] as const;
export const rationaleScopeNames={TV:'TV',Radio:'Radio',Broadcast:'Broadcast',All:'Whole order'};
export type ComparisonScope=z.infer<typeof comparisonScope>;
export const spotDecisionSchema=z.strictObject({
  id:z.string().min(1).max(550),quoteId:z.string().min(1).max(250).optional(),
  medium:z.enum(['TV','Radio']),station:z.string().max(200),program:z.string().max(300),schedule:z.string().max(300),
  decision:z.enum(['Picked','Held','Retained','Passed over']),
  evidence:z.enum(['Verified','Submitted, needs verification','No matching evidence','Buyer decision needed',
    'Submitted quote','Saved order','2026 purchase','2026 placement record']),
  reason:z.string().min(1).max(1050),source:z.string().max(900),
  impressions:z.number().nonnegative().nullable(),rate:z.number().int().nonnegative().nullable(),priorRate:z.number().int().nonnegative().nullable(),
  cpm:z.number().int().nonnegative().nullable(),
});
export type SpotDecision=z.infer<typeof spotDecisionSchema>;
export const rationaleInput=z.strictObject({
  summary:z.string().trim().min(1).max(500),
  reasons:z.array(z.strictObject({title:z.string().trim().min(1).max(120),detail:z.string().trim().min(1).max(750)})).min(1).max(8),
  verification:z.array(z.string().trim().min(1).max(400)).max(10),
  decisions:z.array(spotDecisionSchema).max(425).optional(),
});
export type RationaleText=z.infer<typeof rationaleInput>;
export type RationaleSlotLinks={current:Record<string,string>;proposed:Record<string,string>};

function totals(document:OrderDocument,scope:ComparisonScope){
  const rows=document.lines.filter(line=>scope==='All'||(scope==='Broadcast'?line.media!=='Digital':line.media===scope));
  let cost=0,impressions=0,spots=0,missingCost=0,missingImpressions=0,missingSpots=0;
  for(const line of rows){
    const due=orderLineCharges(line).due;
    if(due===null)missingCost++;
    else cost+=due;
    if(line.impressions===null)missingImpressions++;
    else impressions+=line.impressions;
    if(line.media!=='Digital'){
      if(line.quantity===null)missingSpots++;
      else spots+=line.quantity;
    }
  }
  const weeks=validOrderDate(document.start)&&validOrderDate(document.end)&&document.start<=document.end
    ? Math.ceil((Date.parse(document.end)-Date.parse(document.start)+86_400_000)/604_800_000):null;
  return {
    rows,cost:missingCost?null:cost,impressions:missingImpressions?null:impressions,spots:missingSpots?null:spots,
    cpm:!missingCost&&!missingImpressions&&impressions>0?Math.round(cost*1000/impressions):null,
    weeklySpots:weeks&&!missingSpots?spots/weeks:null,weeks,
  };
}

export function compareProposedOrder(current:OrderDocument,proposed:OrderDocument,scope:ComparisonScope,slotLinks?:RationaleSlotLinks){
  const a=totals(current,scope),b=totals(proposed,scope);
  const metrics=(['impressions','spots','cost','cpm','weeklySpots'] as const).map(key=>{
    const before=a[key],after=b[key];
    return {key,current:before,proposed:after,index:before!==null&&before>0&&after!==null?100*after/before:null};
  });
  const programs=new Map<string,{label:string;current:number|null;proposed:number|null}>();
  for(const [side,rows] of [['current',a.rows],['proposed',b.rows]] as const){
    for(const line of rows){
      if(line.media==='Digital')continue;
      const label=[line.station,line.program].filter(Boolean).join(' · ')||'Unnamed placement';
      const slotId=slotLinks&&Object.hasOwn(slotLinks[side],line.id)?slotLinks[side][line.id]:undefined;
      const key=slotLinks?JSON.stringify(slotId?['slot',slotId]:['line',line.marketId,line.media,line.id]):
        [line.media,line.station,line.program,line.days].map(s=>s.trim().toLowerCase()).join('|');
      const item=programs.get(key)??{label,current:0,proposed:0};
      item[side]=item[side]===null||line.quantity===null?null:item[side]+line.quantity;
      programs.set(key,item);
    }
  }
  const changes=[...programs.values()].filter(row=>row.current!==row.proposed)
    .sort((x,y)=>Math.abs((y.proposed??0)-(y.current??0))-Math.abs((x.proposed??0)-(x.current??0))||x.label.localeCompare(y.label));
  return {scope,metrics,changes};
}

export type SavedRationale = RationaleText & {
  comparison:ReturnType<typeof compareProposedOrder>;
  currentRevision:number;
  draftRevision:number;
  slotCatalogRevision?:number;
  createdAt:string;
};

export const rationaleFormat='Use the same rationale format in ChatGPT and on Frankie’s Proposed Order. Start with a market and medium heading and a one-sentence takeaway about the actual change. Keep the comparison chart, metrics and changed spot counts by station and program. Give numbered reasons that name the placements added, removed, repriced or rescheduled and the facts in the order or research tables that explain each change. Distinguish the rep quote, prior-year paid rate, and any documented negotiated rate. Call the amounts used in the comparison planning rates and planned costs. Refer to a negotiated rate only when the records document an agreement for the placement and flight. Resolve any missing table value from submitted research before asking the buyer to act. Include a buyer decision only when it affects a specific placement and the processed submissions do not resolve it. Use only the comparison returned by the tool for totals. If there are no changes, say so without adding recommendations or checklist items.';
