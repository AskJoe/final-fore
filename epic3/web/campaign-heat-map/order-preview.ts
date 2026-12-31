import {clientMarketName,topcoPrint} from '../../../lib/orders/topco-print';
import type {PrintOrder} from '../../../lib/orders/print-markup';
import {orderLineCharges} from '../../../lib/orders/metrics';
export {clientStation} from '../../../lib/orders/placement-label';

type BroadcastActions = {rate:number|null;spots:number|null;target:string|null;needsNegotiation?:boolean};

export function totalDue(lines: PrintOrder['lines']) {
  let amount = 0;
  let unpriced = false;
  for (const line of lines) {
    const {due} = orderLineCharges(line);
    amount += due ?? 0;
    if (line.quantity && due === null) unpriced = true;
  }
  return {amount, unpriced};
}

export function markup(order: PrintOrder, logo: string, market: string, style: string,
    actions: ReadonlyMap<string,BroadcastActions>, proposal = false, draft = false) {
  const name=clientMarketName(order.lines[0]?.marketId,market);
  const print = topcoPrint(order, logo, name, draft||proposal, proposal?'Frankie’s Proposed Order':undefined);
  const sheet = new DOMParser().parseFromString(print, 'text/html');
  sheet.title = proposal?'Frankie’s Proposed Order':'Client Media Order';
  sheet.body.className = '';

  if (totalDue(order.lines).unpriced) {
    for (const amount of sheet.querySelectorAll('header .accent, .due > span')) {
      amount.append(' + TBD');
    }
  }

  const stylesheet = sheet.createElement('style');
  stylesheet.textContent = style;
  sheet.head.append(stylesheet);

  const groups = [
    order.lines.filter(line => line.media === 'Radio'),
    order.lines.filter(line => line.media === 'TV'),
  ].filter(lines => lines.length);
  sheet.querySelectorAll<HTMLTableElement>('.air.buy').forEach((table, index) => {
    let unpriced = false;
    table.tBodies[0].querySelectorAll<HTMLTableRowElement>('tr:not(.subtotal,.broadcastComment)').forEach((row, rowIndex) => {
      const line = groups[index][rowIndex];
      const controls=actions.get(line.id);
      for (const {kind,column,label} of [
        {kind:'rate',column:2,label:'Edit rate'},
        {kind:'spots',column:5,label:'Edit scheduled weeks'},
        {kind:'spots',column:7,label:'Schedule spots'},
      ] as const) {
        const offer=controls?.[kind];
        if (offer==null) continue;
        const cell=row.cells[column];
        const button=sheet.createElement('button');
        button.type='button';
        button.className='order-edit';
        button.dataset.orderEdit=kind;
        button.dataset.orderOffer=String(offer);
        button.setAttribute('aria-label',label+' for '+line.station+' · '+line.program);
        button.append(...cell.childNodes);
        if (!button.textContent?.trim()) {
          const empty=sheet.createElement('span');
          empty.className='order-edit-empty';
          empty.textContent='Set';
          button.append(empty);
        }
        cell.append(button);
        if (kind==='rate' && (controls?.target || controls?.needsNegotiation)) {
          const info=sheet.createElement('button');
          info.type='button';
          info.className='order-negotiation';
          info.dataset.orderEdit=kind;
          info.dataset.orderOffer=String(offer);
          info.title=controls?.target?'Proposed negotiated rate '+controls.target+' · Pending approval':'Needs negotiation';
          info.setAttribute('aria-label',info.title+' for '+line.station+' · '+line.program+'. Open rate editor.');
          info.textContent='ⓘ';
          cell.append(info);
        }
      }
      if (line.quantity && orderLineCharges(line).due === null) {
        row.cells[row.cells.length - 2].textContent = 'TBD';
        unpriced = true;
      }
    });
    const subtotal = table.tBodies[0].rows[table.tBodies[0].rows.length - 1];
    if (unpriced) subtotal.cells[subtotal.cells.length - 2].append(' + TBD');
  });

  return '<!doctype html>' + sheet.documentElement.outerHTML;
}
