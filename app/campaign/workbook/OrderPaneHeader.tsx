import type {ReactNode} from 'react';
import {money} from './model';

export type OrderPaneBudget = {available:number;otherOrders:number;shared:boolean};

export default function OrderPaneHeader({title,revision,budget,total,unpriced,actions}:{
  title:string;revision?:string;budget:OrderPaneBudget;total?:number;unpriced?:boolean;actions?:ReactNode;
}) {
  const remaining=total==null||unpriced?null:budget.available-budget.otherOrders-total;
  return <>
    <div className="wb-order-pane-title">
      <h3>{title}</h3>
      {revision&&<small>{revision}</small>}
    </div>
    <dl className="wb-market-costs wb-order-pane-costs" aria-label={title+' costs'}>
      <div><dt>{budget.shared?'Shared available':'Available'}</dt><dd>{money(budget.available)}</dd></div>
      <div><dt>Order total</dt><dd>{total==null?'—':money(total)+(unpriced?' + TBD':'')}</dd></div>
      <div><dt>{budget.shared?'Shared remaining':'Remaining'}</dt><dd>{remaining==null?'—':money(remaining)}</dd></div>
    </dl>
    <div className="wb-order-pane-actions" role="group" aria-label={title+' actions'}>{actions}</div>
  </>;
}
