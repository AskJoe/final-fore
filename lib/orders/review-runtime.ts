import {check} from '../domain/types';
import {publishedLibrary} from '../instruction-library/store';
import {buyingReview} from './buying-review';
import type {OrderRuntime} from './runtime';
import type {OrderDetail} from './store';

type Draft=Pick<OrderDetail,'document'|'marketIds'|'clientId'|'year'>;
export async function reviewSavedBuy(ctx:OrderRuntime,draft:Draft,budget?:number|null){
  const {clientId,year,marketIds,document}=draft;
  const settings=(await publishedLibrary(ctx.admin,clientId,false)).client?.content;
  return buyingReview(document,{clientId,year,marketId:marketIds[0]},settings,budget);
}
export async function assertBuyingReview(ctx:OrderRuntime,draft:Draft){
  const {errors}=await reviewSavedBuy(ctx,draft);
  check(!errors.length,errors.join(' '));
}
