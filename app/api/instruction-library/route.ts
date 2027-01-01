import {requireMember,AccessError} from '@/lib/access';
import {check} from '@/lib/domain/types';
import {failure,json,sameOrigin} from '@/lib/http';
import {MARKETS} from '@/lib/domain/catalogs';
import {commandSchema,recordId} from '@/lib/instruction-library/model';
import {instructionLibrary} from '@/lib/instruction-library/store';
import {orderRuntime} from '@/lib/orders/runtime';

const maxBodyBytes=100_000;
type Runtime=Awaited<ReturnType<typeof orderRuntime>>;

async function ensureClient(runtime:Runtime,id:string) {
  if (!id.startsWith('client:')) return;
  const {data}=await runtime.share.directory();
  check(data.clients.some(client=>client.id===id.slice(7)),'Choose an existing client.');
}

export async function GET(request:Request) {
  try {
    const runtime=await orderRuntime(await requireMember());
    const library=instructionLibrary(runtime.admin,runtime.user.id);
    const params=new URL(request.url).searchParams;
    const id=params.get('record');
    if (id!==null) {
      check(recordId.safeParse(id).success,'Choose a library record.');
      await ensureClient(runtime,id);
      const version=params.get('version'),revision=version===null?undefined:Number(version);
      check(revision===undefined||Number.isSafeInteger(revision)&&revision>0,'Choose a record version.');
      return json(await library.read(id,revision));
    }
    const [index,{data:directory}]=await Promise.all([library.list(),runtime.share.directory()]);
    return json({...index,clients:directory.clients.map(client=>({id:String(client.id),name:String(client.name),
      markets:(client.marketIds??[]).map((id:string)=>({id,name:String(MARKETS[id]?.name??id)}))}))});
  } catch(error) { return failure(error); }
}

export async function POST(request:Request) {
  try {
    if (!sameOrigin(request)) throw new AccessError('Open the instruction library in Final Fore to make changes.',403);
    if (request.headers.get('content-type')?.split(';')[0]!=='application/json') return json({error:'Expected JSON.'},415);
    const runtime=await orderRuntime(await requireMember());
    const reader=request.body?.getReader();
    if (!reader) return json({error:'Expected a request body.'},400);
    const chunks:Uint8Array[]=[];
    let length=0;
    while (true) {
      const {value,done}=await reader.read();
      if (done) break;
      length+=value.byteLength;
      if (length>maxBodyBytes) {
        await reader.cancel();
        return json({error:'The library change is too large.'},413);
      }
      chunks.push(value);
    }
    const parsed=commandSchema.safeParse(JSON.parse(Buffer.concat(chunks).toString()));
    check(parsed.success,'Choose a valid library change.');
    const change=parsed.data;
    await ensureClient(runtime,change.id);
    const library=instructionLibrary(runtime.admin,runtime.user.id);
    await library.change(change);
    return json(await library.read(change.id));
  } catch(error) { return failure(error); }
}
