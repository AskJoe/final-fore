import {topcoPrint} from '../../../lib/orders/topco-print';
import type {PrintOrder} from '../../../lib/orders/print-markup';
import {orderLineCharges} from '../../../lib/orders/metrics';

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
    actions: ReadonlyMap<string,BroadcastActions>, proposal = false) {
  const print = topcoPrint(order, logo, market, proposal, proposal?'Frankie’s Proposed Order':undefined);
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

  for (const heading of sheet.querySelectorAll('header div:nth-child(3) b:last-of-type, .summary th:last-child, .buy th:last-child')) {
    heading.textContent = 'TOTAL IMPs';
  }

  function placementEditor(cell:HTMLTableCellElement,line:PrintOrder['lines'][number]) {
    if (!proposal) return;
    const button=sheet.createElement('button');
    button.type='button';
    button.className='order-edit';
    button.dataset.orderPlacement=line.id;
    button.setAttribute('aria-label','Edit placement '+line.program);
    button.append(...cell.childNodes);
    cell.append(button);
  }

  const groups = [
    order.lines.filter(line => line.media === 'Radio'),
    order.lines.filter(line => line.media === 'TV'),
  ].filter(lines => lines.length);
  sheet.querySelectorAll<HTMLTableElement>('.air.buy').forEach((table, index) => {
    table.tHead!.rows[0].cells[6].textContent = 'START / END';
    let unpriced = false;
    Array.from(table.tBodies[0].rows).slice(0, -1).forEach((row, rowIndex) => {
      const line = groups[index][rowIndex];
      const { start, end } = line;
      const format = (value: string) => value.replace(/^\d\d(\d\d)-(\d\d)-(\d\d)$/, '$2/$3/$1');
      row.cells[6].replaceChildren(format(start), sheet.createElement('br'), format(end));
      placementEditor(row.cells[1],line);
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

  const digitalWidths = [15, 19.1, 10.4, 8.6, 12.3, 8.4, 7.5, 9.2, 9.5];
  const digital=order.lines.filter(line=>line.media==='Digital');
  let digitalIndex=0;
  const digitalRows=[...digital.filter(line=>line.feeBasisPoints==null),...digital.filter(line=>line.feeBasisPoints!=null)];
  for (const table of sheet.querySelectorAll<HTMLTableElement>('table.buy:not(.air)')) {
    table.querySelectorAll('col').forEach((column, index) => {
      column.style.width = digitalWidths[index] + '%';
    });

    for (const row of table.tBodies[0].rows) {
      if (row.classList.contains('subtotal')) continue;
      const [placement, format] = row.cells;
      if (placement.textContent === 'YouTube TV') row.classList.add('youtube');
      if (placement.textContent === 'YouTube Video' && /^In-stream\s*[/,]/i.test(format.textContent ?? '')) {
        format.textContent = 'In-stream, in-feed + Shorts';
      }
      if (placement.textContent === 'Display' && /300[×x]250.*160[×x]600.*728[×x]90.*320[×x]50/.test(format.textContent ?? '')) {
        format.replaceChildren('Ad Sizes: 300×250, 160×600,', sheet.createElement('br'),
          '728×90, 320×50', sheet.createElement('br'), 'Prospecting 80%, Retargeting 20%');
      }
      const line=digitalRows[digitalIndex++];
      if (line) placementEditor(placement,line);
    }
  }

  return '<!doctype html>' + sheet.documentElement.outerHTML;
}
