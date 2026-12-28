import assert from 'node:assert/strict';
import test from 'node:test';
import {orderLineCharges} from '../lib/orders/metrics';
import {cleanOrderDocument, validateOrderForIssue, type OrderDocument} from '../lib/orders/store';
import {checkWorkbookDigitalPlanAvailable, workbookDigitalPlan} from '../lib/orders/workbook-digital-plan';

const campaign = {id:'d4d1cf68-9534-4573-aa04-038badd64625',clientId:'epic3',year:2027};
const market = 'epic3-kansas-city';
const flight = {start:'2027-03-08',end:'2027-05-30'};

test('the workbook draft has the source amounts and stays in its approved campaign, market and flight', () => {
  const line = workbookDigitalPlan(campaign,market,flight);
  assert.ok(line);
  const charges = orderLineCharges(line);
  assert.equal(charges.media,695652);
  assert.equal(charges.fee,104348);
  assert.equal(charges.due,800000);
  assert.equal(line.impressions,126482);
  assert.equal(workbookDigitalPlan(campaign,'epic3-denver',flight),undefined);
  assert.equal(workbookDigitalPlan({...campaign,id:'other-campaign'},market,flight),undefined);
  assert.equal(workbookDigitalPlan(campaign,market,{...flight,end:'2027-04-01'}),undefined);
  assert.throws(() => checkWorkbookDigitalPlanAvailable(line,[line]),/already on the order/);
});

test('the workbook line can be saved in a draft and is held at issuance', () => {
  const line = workbookDigitalPlan(campaign,market,flight);
  assert.ok(line);
  const document: OrderDocument = {
    ...flight,number:'KC-2027',date:'2027-01-04',clientName:'Topco Weed Man',vendor:'',
    buyer:'Media Buyer',buyerEmail:'buyer@example.test',rep:'',billing:'Upon invoice',terms:'Net 30',
    notes:'',lines:[line],
  };
  const cleaned = cleanOrderDocument(document,{marketIds:[market],workflow:'broadcast'});
  assert.equal(orderLineCharges(cleaned.lines[0]).due,800000);
  assert.match(cleaned.lines[0].source?.locator??'',/Kansas City/);
  assert.throws(() => validateOrderForIssue(cleaned,true),/verified booking terms before issuing/);
});
