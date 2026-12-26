import {z} from 'zod/v4';
import {spotLength} from './prior-broadcast';
import type {OrderLine} from './store';
import type {VerifiedInput} from './verified-inputs';

const linkReference=z.union([z.string().min(1),z.number().int().positive()]);
const slotSchema=z.object({id:z.uuid(),medium:z.enum(['TV','Radio']),spotSeconds:z.number().int().positive()});
export const broadcastSlotCatalogSchema=z.object({
  revision:z.number().int().positive(),
  slots:z.array(slotSchema),
  links:z.array(z.object({
    slotId:z.uuid(),kind:z.enum(['order','draft','quote','paid_rate','prior_placement']),
    reference:z.array(linkReference).min(1).max(5),
  })),
});

export type BroadcastSlotCatalog=z.infer<typeof broadcastSlotCatalogSchema>;
type Kind=BroadcastSlotCatalog['links'][number]['kind'];
type Slot=z.infer<typeof slotSchema>;
type Paid=VerifiedInput<'past-broadcast'>;
type PriorPlacement=VerifiedInput<'past-broadcast-placement'>;
type LineIdentity=Pick<OrderLine,'id'|'media'|'format'>;
export type BroadcastOrderRevision={orderId:string;revision:number;campaignId?:string};

const key=(kind:Kind,reference:(string|number)[])=>JSON.stringify([kind,...reference]);

export function broadcastQuoteReference(line:OrderLine) {
  const source=line.source;
  if(source?.kind!=='broadcast'||!source.id||!source.researchRowId||!source.locator||!line.start||!line.end||line.rate===null) return null;
  return [source.id,source.researchRowId,source.locator,line.start,line.end];
}

export function broadcastSlotIdentities(catalog:BroadcastSlotCatalog,history:Paid[]=[],placements:PriorPlacement[]=[]) {
  const slots=new Map(catalog.slots.map(slot=>[slot.id,slot]));
  const links=new Map(catalog.links.map(link=>[key(link.kind,link.reference),link.slotId]));
  const historyBySlot=new Map<string,Paid[]>();
  for(const record of history){
    const slotId=links.get(key('paid_rate',[record.id]));
    const slot=slotId&&slots.get(slotId);
    if(!slot||slot.medium!==record.payload.media||String(slot.spotSeconds)!==spotLength(record.payload.format))continue;
    const rates=historyBySlot.get(slot.id)??[];
    rates.push(record);
    historyBySlot.set(slot.id,rates);
  }
  const priorSlots=new Set(placements.flatMap(record=>{
    const slotId=links.get(key('prior_placement',[record.id]));
    return slotId&&slots.get(slotId)?.medium===record.payload.media?[slotId]:[];
  }));

  function resolve(kind:Kind,reference:(string|number)[],line:LineIdentity):Slot|undefined {
    const id=links.get(key(kind,reference));
    const slot=id?slots.get(id):undefined;
    if(!slot||slot.medium!==line.media)return undefined;
    if(String(slot.spotSeconds)===spotLength(line.format))return slot;
    // Review of this exact order revision can establish the format for a legacy blank.
    return (kind==='order'||kind==='draft')&&!line.format.trim()?slot:undefined;
  }

  return {
    revision:catalog.revision,
    latestOrderRevision(orderId:string) {
      return catalog.links.reduce((latest,{kind,reference:[id,version]})=>
        kind==='order'&&id===orderId&&typeof version==='number'?Math.max(latest,version):latest,0);
    },
    order(line:LineIdentity,version:BroadcastOrderRevision) {
      const {campaignId,orderId,revision}=version;
      return campaignId?resolve('draft',[campaignId,orderId,revision,line.id],line):resolve('order',[orderId,revision,line.id],line);
    },
    quote(line:OrderLine) {
      const reference=broadcastQuoteReference(line);
      return reference?resolve('quote',reference,line):undefined;
    },
    prior(slot:Slot|undefined) {
      const matches=slot?historyBySlot.get(slot.id):undefined;
      if(!matches||matches.length!==1)return null;
      const [{id,payload,source_ref:source}]=matches;
      const {rate,quantity,impressions}=payload;
      const impressionsPerSpot=quantity&&impressions?impressions/quantity:null;
      return {id,rate,source,impressionsPerSpot,cpm:payload.cpmCents??(impressionsPerSpot?rate*1000/impressionsPerSpot:null)};
    },
    onPriorOrder(slot:Slot|undefined) {
      return !!slot&&(historyBySlot.has(slot.id)||priorSlots.has(slot.id));
    },
  };
}

export type BroadcastSlotIdentities=ReturnType<typeof broadcastSlotIdentities>;

export function broadcastPlacementSlots(catalog:BroadcastSlotIdentities,lines:readonly OrderLine[],version:BroadcastOrderRevision) {
  return Object.fromEntries(lines.flatMap(line=>{
    const slot=catalog.order(line,version);
    return slot?[[line.id,slot.id]]:[];
  }));
}
