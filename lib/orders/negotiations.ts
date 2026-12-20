import { calculatedOrderCpm } from './metrics';
import { priorRateMatcher, type PriorRate } from './prior-broadcast';
import type { OrderDocument } from './store';

type History = PriorRate & { media: 'TV' | 'Radio' };

export function orderNegotiations(document: OrderDocument, history: History[]) {
  const match = {
    TV: priorRateMatcher('TV', history.filter(line => line.media === 'TV')),
    Radio: priorRateMatcher('Radio', history.filter(line => line.media === 'Radio')),
  };
  return document.lines.flatMap(line => {
    if (line.media === 'Digital' || line.noCharge || !line.rate ||
        (line.amount !== null && line.amount !== (line.quantity ?? 0) * line.rate) ||
        line.rateApproval?.rate === line.rate) return [];

    const fact = (label: string) => {
      const value = line.source?.facts?.find(item => item.label === label)?.value;
      return typeof value === 'string' ? value : '';
    };
    const slot = fact('Schedule') || fact('Daypart') || line.program;
    const prior = match[line.media](line.station, line.program, line.days, slot, line.format);
    if (!prior?.rate || line.rate <= prior.rate) return [];
    return [{
      id: line.id, station: line.station, program: line.program, medium: line.media, format: line.format,
      slot, days: line.days, start: line.start || document.start, end: line.end || document.end,
      spots: line.quantity, impressions: line.impressions, rate: line.rate, cpm: calculatedOrderCpm(line),
      priorRate: prior.rate, priorCpm: prior.cpm, priorSource: prior.source,
      difference: line.rate - prior.rate, quoteSource: line.source?.label, quoteLocator: line.source?.locator,
    }];
  });
}
