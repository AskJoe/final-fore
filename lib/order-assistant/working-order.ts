import { Conflict, check } from '../domain/types';
import type { OrderDocument, OrderLine } from '../orders/store';
import { canonicalDigest } from './digest';
import type { SavedRationale } from './order-rationale';
import type { MarketProposal } from './types';

export type DraftNegotiations = Record<string,{active:boolean;target:number|null}>;

export type WorkingOrder = {
  revision: number;
  sourceRevision: number;
  document: OrderDocument;
  negotiations?: DraftNegotiations;
  rationale?: SavedRationale;
};

export function mergeFrankiePlacements(document: OrderDocument, proposal: Pick<MarketProposal,'before'|'after'>): OrderDocument {
  const before = new Map(proposal.before.lines.map(line => [line.id,line]));
  const after = new Map(proposal.after.lines.map(line => [line.id,line]));
  const current = new Map(document.lines.map(line => [line.id,line]));
  const same = (a: OrderLine | undefined, b: OrderLine | undefined) =>
    a === undefined || b === undefined ? a === b : canonicalDigest(a) === canonicalDigest(b);

  for (const id of new Set([...before.keys(),...after.keys()])) {
    const original = before.get(id);
    const replacement = after.get(id);
    if (same(original,replacement) || same(current.get(id),replacement)) continue;
    if (!same(current.get(id),original)) throw new Conflict('A placement in this Frankie proposal changed in the working draft. Review it before importing the proposal.');
    if (replacement) current.set(id,replacement);
    else current.delete(id);
  }
  check(current.size <= 200,'Use up to 200 placements in a proposed order.');
  return {...document,lines:[...current.values()]};
}
