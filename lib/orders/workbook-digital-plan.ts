import {check} from '../domain/types';
import type {OrderLine} from './store';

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

export function isWorkbookDigitalPlan(line: OrderLine) {
  return line.media === 'Digital' && line.source?.id === sourceId;
}

export function checkWorkbookDigitalPlanAvailable(plan: OrderLine, lines: OrderLine[]) {
  check(!lines.some(line => line.media === 'Digital' &&
    (line.source?.id === plan.id ||
      (line.station.trim().toLowerCase() === plan.station.toLowerCase() &&
       line.program.trim().toLowerCase() === plan.program.toLowerCase() &&
       line.start <= plan.end && line.end >= plan.start))),
  'This workbook placement is already on the order.');
}
