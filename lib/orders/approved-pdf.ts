import {createHash} from 'node:crypto';
import {AccessError} from '../access-error';
import {check, Conflict} from '../domain/types';
import {StorageError} from '../store';
import {isMarketOrder} from './market-order';
import type {OrderRuntime} from './runtime';
import type {OrderIssue, RegionalOrder} from './store';

type Approval = {issueId:string;number:string;revision:number;at:string;sha256:string};
type Receipt = {issue_id:string;number:string;revision:number;approved_at:string;sha256:string};
type ApprovalTarget = {issueId:string;expectedRevision:number;sha256:string};

function approval(row:Receipt):Approval {
  return {issueId:row.issue_id,number:row.number,revision:row.revision,at:row.approved_at,sha256:row.sha256};
}

// The browser hashes the exact file displayed. A preview, older V1, or stale
// review cannot be silently substituted for the current issued PDF.
export function reviewTarget(order:Pick<RegionalOrder,'clientId'|'marketIds'|'originKey'|'year'|'revision'|'currentIssue'>,
  input:ApprovalTarget) {
  check(isMarketOrder(order),'Only a client market PDF can be approved.');
  const issue=order.currentIssue;
  if(!issue||issue.id!==input.issueId||order.revision!==input.expectedRevision||
     issue.revision!==order.revision||issue.sha256!==input.sha256)
    throw new Conflict('The order or file changed. Review the current issued PDF before approving.');
  return issue;
}

export function verifyIssuedFile(issue:OrderIssue, bytes:Uint8Array, approved?:Approval|null) {
  if(approved!==undefined&&(!approved||approved.issueId!==issue.id||approved.revision!==issue.revision||
    approved.number!==issue.number||approved.sha256!==issue.sha256))
    throw new Conflict('This file does not match an approved PDF. Reopen the approval.');
  if(bytes.byteLength!==issue.bytes||createHash('sha256').update(bytes).digest('hex')!==issue.sha256)
    throw new StorageError('The issued PDF failed its integrity check.');
}

export async function approvedPdf(admin:OrderRuntime['admin'],orderId:string,issueId?:string):Promise<Approval|null> {
  let query=admin.from('ff_order_pdf_approvals')
    .select('issue_id,number,revision,approved_at,sha256').eq('order_id',orderId);
  if(issueId)query=query.eq('issue_id',issueId);
  const {data,error}=await query.order('revision',{ascending:false}).limit(1).maybeSingle();
  if(error)throw new StorageError('Could not load PDF approval history.');
  return data?approval(data):null;
}

// Only service-side verified member identity is accepted. The DB rechecks the
// current issue while holding the draft lock and retains the first reviewer.
export async function recordPdfApproval(ctx:Pick<OrderRuntime,'admin'|'user'>,orderId:string,issue:OrderIssue) {
  const {data,error}=await ctx.admin.rpc('ff_approve_order_pdf',{
    p_order:orderId,p_issue:issue.id,p_revision:issue.revision,p_sha256:issue.sha256,p_actor:ctx.user.id,
  });
  if(error?.code==='42501')throw new AccessError('Orders access denied.',403);
  if(error?.code==='PT409')throw new Conflict('The order changed. Review the current issued PDF.');
  if(error||!data)throw new StorageError('The PDF approval could not be confirmed.');
  return approval(data);
}

// A reviewed copy can differ from an older print template. Resolve it only
// through a server-authorized mapping. Never trust a path supplied by a client.
type ImportFile={issued_sha256:string;sha256:string;bytes:number};
export function importedIssue(orderId:string,issue:OrderIssue,entry:ImportFile|null,digest:string){
  if(!entry||entry.issued_sha256!==issue.sha256||entry.sha256!==digest||
    !/^[0-9a-f]{64}$/.test(digest)||!Number.isSafeInteger(entry.bytes)||entry.bytes<1||entry.bytes>10485760)
    throw new Conflict('No matching reviewed file for this issued PDF.');
  return {...issue,sha256:digest,bytes:entry.bytes,
    storageKey:orderId+'/approved/'+issue.id+'/'+digest+'.pdf'};
}

export async function authorizedImport(admin:OrderRuntime['admin'],orderId:string,issue:OrderIssue,digest:string){
  const {data,error}=await admin.from('ff_order_pdf_imports').select('issued_sha256,sha256,bytes')
    .eq('order_id',orderId).eq('issue_id',issue.id).maybeSingle();
  if(error)throw new StorageError('Could not verify the reviewed PDF source.');
  return importedIssue(orderId,issue,data,digest);
}

export async function downloadTarget(admin:OrderRuntime['admin'],orderId:string,issue:OrderIssue,
  receipt:Approval|null,requireApproval:boolean){
  if(!receipt){
    if(requireApproval)throw new Conflict('This PDF has not been approved.');
    return issue;
  }
  if(receipt.issueId!==issue.id||receipt.revision!==issue.revision||receipt.number!==issue.number)
    throw new Conflict('This approval is for another issue.');
  if(receipt.sha256===issue.sha256)return issue;
  return authorizedImport(admin,orderId,issue,receipt.sha256);
}
