import { calculatedOrderCpm } from './metrics';
import { priorRateMatcher, type PriorRate } from './prior-broadcast';
import type { OrderDocument } from './store';
import type { BroadcastOrderRevision, BroadcastSlotIdentities } from './broadcast-slot-identities';

type History = PriorRate & { media: 'TV' | 'Radio' };

export function reviewOrderNegotiations(document: OrderDocument, history: History[],
  identity?: {catalog:BroadcastSlotIdentities;version:BroadcastOrderRevision}) {
  const match = {
    TV: priorRateMatcher('TV', history.filter(line => line.media === 'TV')),
    Radio: priorRateMatcher('Radio', history.filter(line => line.media === 'Radio')),
  };
  const needsVerification: { id: string; station: string; program: string; reason: string }[] = [];
  const negotiations = document.lines.flatMap(line => {
    if (line.media === 'Digital' || line.noCharge || (line.rateApproval && line.rateApproval.rate === line.rate)) return [];
    const verify = (reason: string) => {
      needsVerification.push({id:line.id,station:line.station,program:line.program,reason});
      return [];
    };
    if (!line.rate || (line.amount !== null && line.amount !== (line.quantity ?? 0) * line.rate))
      return verify('Verify the saved per-spot rate.');
    const linkedSlot=identity?.catalog.order(line,identity.version);
    if(identity&&!linkedSlot)return verify('Review the slot link for this saved placement.');
    const format=linkedSlot?':'+linkedSlot.spotSeconds:line.format;
    if(!format.trim())return verify('Verify the spot length.');

    const fact = (label: string) => {
      const value = line.source?.facts?.find(item => item.label === label)?.value;
      return typeof value === 'string' ? value : '';
    };
    const slot = fact('Schedule') || fact('Daypart') || line.program;
    const prior=identity?identity.catalog.prior(linkedSlot):match[line.media](line.station,line.program,line.days,slot,format);
    if(!prior?.rate)return verify(identity?'No unique verified prior-year rate is linked to this slot.':
      'No verified prior-year rate matches this station, program, schedule and spot length.');
    if (line.rate <= prior.rate) return [];
    return [{
      id: line.id, station: line.station, program: line.program, medium: line.media, format,
      slot, days: line.days, start: line.start || document.start, end: line.end || document.end,
      spots: line.quantity, impressions: line.impressions, rate: line.rate, cpm: calculatedOrderCpm(line),
      priorRate: prior.rate, priorCpm: prior.cpm, priorSource: prior.source,
      difference: line.rate - prior.rate, quoteSource: line.source?.label, quoteLocator: line.source?.locator,
    }];
  });
  return {negotiations,needsVerification};
}

export function orderNegotiations(document: OrderDocument, history: History[]) {
  return reviewOrderNegotiations(document,history).negotiations;
}
