import {approvedPdf} from '@/lib/orders/approved-pdf';
import {reviewSavedBuy} from '@/lib/orders/review-runtime';
import {AccessError} from '@/lib/access';
import {loginPath} from '@/lib/login-errors';
import {orderRuntime} from '@/lib/orders/runtime';
import {failure,json,privateHeaders,sameOrigin} from '@/lib/http';
import {check} from '@/lib/domain/types';
import {campaign,readMarket,orderView} from './data';
import {catalogue,decisions,marketFor,negotiate} from './negotiations';
import {scheduleLinks} from './schedule-links';
import {loadMarkets} from './market-load';
import {publishedFields} from './negotiation-fields';
import {change} from './changes';
import {recoverSchedule} from './recover-schedule';
import {applyDigitalTerms} from './digital-terms';
import {saveDisplayEstimate} from './core-display';
import {applyBudgetFees,reviewBudgetFees} from './budget-fees';
import {importWorkbookDraft} from './workbook-drafts';
import {saveWork} from './work-state';
import template from './workspace.generated.mjs';

export const dynamic='force-dynamic';

function marketFlight(order:Awaited<ReturnType<typeof readMarket>>,market?:{start?:string;end?:string}){
 return {start:order.document.start||market?.start||'',end:order.document.end||market?.end||''};
}

export async function GET(request:Request){
 try{
  const query=new URL(request.url).searchParams;
  const feeReview=query.get('feeReview')==='1';
  const bundle=query.get('bundle');
  const review=query.get('buyingReview')==='1';
  const scheduling=review||(bundle?bundle!=='offers':query.get('schedule')==='1');
  const ctx=await orderRuntime(),c=await campaign(ctx,query.get('campaignId'),scheduling||feeReview);
  if(review){
   const market=marketFor(c,query.get('market')??'');
   const order=await readMarket(ctx,c,market.id);
   check(order.id===query.get('id')&&order.revision===Number(query.get('revision')),'The order changed. Refresh before reviewing.');
   const report=await reviewSavedBuy(ctx,order,market.available);
   if(order.currentIssue&&report.totals.fee&&/^ffm-media-order-v(?:[1-9]|1\d)$/.test(order.currentIssue.templateVersion)){
    const receipt=await approvedPdf(ctx.admin,order.id,order.currentIssue.id);
    if(!receipt||receipt.sha256===order.currentIssue.sha256)report.notes.unshift('This older issued PDF may include fees in MEDIA. Compare the exact file with the reviewed copy before approving.');
   }
   return json(report);
  }
  if(feeReview)return json(await reviewBudgetFees(ctx,c));
  if(bundle)return json(await loadMarkets(ctx,c,query,request.signal));
  const id=query.get('market');
  if(id){
   const m=marketFor(c,id);
   const [quotes,saved]=await Promise.all([catalogue(ctx,c,m,request.signal,undefined,publishedFields(c,[m])),decisions(ctx,c,m)]);
   return json({...quotes,saved});
  }
  if(scheduling){
   const markets=[];
   const selected=c.markets.filter(m=>m.region===query.get('region'));
   for(let i=0;i<selected.length;i+=5){
    markets.push(...await Promise.all(selected.slice(i,i+5).map(async m=>{
     if(!m.orderId)return {id:m.id,ambiguous:m.ambiguous};
     const order=await readMarket(ctx,c,m.id);
     return {id:m.id,orderId:order.id,...orderView(order),links:await scheduleLinks(ctx,c,order)};
    })));
   }
   return json(markets);
  }
  const boot=JSON.stringify(c).replaceAll('<','\\u003c');
  const nonce=crypto.randomUUID();
  const html=template.replace('<script>','<script nonce="'+nonce+'">').replace('/*BOOT*/null',()=>boot);
  return new Response(html,{headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8',
   'Content-Security-Policy':"default-src 'self'; script-src 'nonce-"+nonce+"'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'"}});
 }catch(e){
  if(e instanceof AccessError&&e.status===401&&request.headers.get('accept')?.includes('text/html'))
   return new Response(null,{status:303,headers:{...privateHeaders,Location:loginPath(e)}});
  return failure(e);
 }
}
export async function POST(request:Request){
 try{
  if(!sameOrigin(request))return json({error:'Open Final Fore to save changes.'},403);
  check(request.headers.get('content-type')==='application/json'&&Number(request.headers.get('content-length'))<=1000000,'Expected a JSON request.');
  const ctx=await orderRuntime(),input=await request.json();
  const query=new URL(request.url).searchParams;
  const proposal=query.get('negotiation')==='1';
  const work=query.get('work')==='1';
  const c=await campaign(ctx,query.get('campaignId'),!proposal&&!work);
  if(work)return json(await saveWork(ctx,c,input,request.signal));
  if(proposal)return json(await negotiate(ctx,c,input,request.signal));
  const order=await readMarket(ctx,c,input.market);
  if(order.id===input.id&&!order.currentIssue&&input.action==='save'&&order.revision!==input.revision){
   const recovered=await recoverSchedule(ctx,c,order,input);
   if(recovered)return recovered;
  }
  if(order.id!==input.id||order.revision!==input.revision||order.currentIssue)
   return json({error:'Order changed or locked. Review the latest saved copy before editing.'},409);
  if(input.action==='applyDigitalTerms')return json(await applyDigitalTerms(ctx,c,order,input.quotes));
  if(input.action==='recalculateDisplay')return json(orderView(await saveDisplayEstimate(ctx,c,order)));
  if(input.action==='applyBudgetFees')return json(await applyBudgetFees(ctx,c,order));
  if(input.action==='reviewWorkbookDraft'||input.action==='saveWorkbookDraft')
   return json(await importWorkbookDraft(ctx,c,order,input.plan,input.action==='saveWorkbookDraft'));
  return await change(ctx,order,input,marketFlight(order,c.markets.find(m=>m.id===input.market)),c);
 }catch(e){return failure(e)}
}
