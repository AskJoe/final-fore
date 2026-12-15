import assert from 'node:assert/strict';
import { test } from 'node:test';
import { orderPdfMarkup, type PrintOrder } from '../lib/orders/print-markup';

const digitalPlacement = {
  media: 'Digital', marketId: 'austin', station: 'Jellyfish',
  format: ':30', days: 'M-Su', start: '', end: '', rate: null, quantity: null,
  amount: 100_000, impressions: 25_000, noCharge: false, notes: '',
  source: { kind: 'digital', id: 'research', label: 'Jellyfish quote', facts: [
    { label: 'Firm', value: 'Jellyfish' }, { label: 'Representative', value: 'Vendor rep' },
  ] },
} satisfies Omit<PrintOrder['lines'][number], 'id' | 'program'>;

const order: PrintOrder = {
  number: 'FFM-027', date: '2027-01-07', clientName: 'Weed Man', vendor: 'Jellyfish',
  rep: 'Vendor rep', buyer: 'Final Fore Media', buyerEmail: '', billing: '', terms: 'Net 30',
  start: '2027-02-01', end: '2027-03-01', notes: 'JELLYFISH will confirm delivery.',
  lines: [
    { ...digitalPlacement, id: 'video', program: 'Jellyfish · YouTube video', notes: 'Jellyfish to confirm <creative>.' },
    { ...digitalPlacement, id: 'tv', program: 'YouTube TV Sports', feeBasisPoints: 1500 },
    { ...digitalPlacement, id: 'tv-station', station: 'YouTube TV', program: 'Sports', feeBasisPoints: 0 },
    { ...digitalPlacement, id: 'ctv', station: 'MNTN', program: 'MNTN · Premium CTV',
      amount: 200_000, feeBasisPoints: 1500, impressions: 34_483, source: {
        kind: 'digital', id: 'ctv-quote', label: 'MNTN quote', facts: [{ label: 'Firm', value: 'MNTN' }],
      } },
    { ...digitalPlacement, id: 'display', program: 'ESPN In-App', source: {
      kind: 'digital', id: 'espn-quote', label: 'ESPN quote', facts: [{ label: 'Firm', value: 'ESPN' }],
    } },
  ],
};

for (const draft of [true, false]) {
  test(`${draft ? 'draft' : 'finalized'} client order shows placement names without internal vendors or a top stripe`, () => {
    const savedOrder = structuredClone(order);
    const html = orderPdfMarkup(savedOrder, '', { austin: 'Austin' }, draft, true);

    assert.match(html, /<strong>YouTube Video<\/strong>/);
    assert.equal(html.match(/<strong>YouTube TV<\/strong>/g)?.length, 2);
    assert.match(html, /<strong>Premium CTV<\/strong>/);
    assert.match(html, /<strong>ESPN In-App<\/strong>/);
    assert.doesNotMatch(html, /class="vendor"/);
    assert.equal(/jellyfish|\bmntn\b|Vendor rep/i.test(html), false);
    assert.equal(html.includes('class="mark"'), false);
    assert.doesNotMatch(html, /to confirm &lt;creative&gt;\./);
    assert.doesNotMatch(html, /will confirm delivery\./);
    assert.match(html, /\$150\.00/);
    assert.match(html, /TOPCO TOTAL DUE/);
    for (const item of ['$6,450.00','134,483','Topco Weed Man','FFM-027','Sarah@finalforemedia.com','Nicole@finalforemedia.com','15%','1YnEXqlw9dlk9BVd3jYuBDj4lErBohmjFa_uitNLdQp4']) assert.ok(html.includes(item),item);
    const display = orderPdfMarkup({...order,lines:[{...digitalPlacement,id:'core',program:'Core Display'}]},'',{},draft,true);
    assert.match(display, /<strong>Display<\/strong>/);
    assert.match(display, /Prospecting 80%, Retargeting 20%/);
    assert.deepEqual(savedOrder, order);
  });
}

test('vendor paperwork still uses the stored vendor and placement names', () => {
  const html = orderPdfMarkup(order, '');

  assert.match(html, /<strong>Media Vendor<\/strong><div>Jellyfish<\/div>/);
  assert.match(html, /<strong>Jellyfish · YouTube video<\/strong>/);
});
