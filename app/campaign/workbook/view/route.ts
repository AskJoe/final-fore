import {usesMarketOrderWorkbook,workbookHeatMapEnabled} from '../local';
import {readWorkbookView} from './read';

export const dynamic='force-dynamic';

export async function GET(request:Request){
 const params=new URL(request.url).searchParams;
 if(!usesMarketOrderWorkbook(request.headers.get('host'))||params.get('part')!=='regions'&&!workbookHeatMapEnabled())
  return new Response('Not found',{status:404,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 return readWorkbookView(params,request.signal);
}
