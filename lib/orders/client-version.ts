import {check} from '../domain/types';
import type {OrderDocument,OrderIssue} from './store';

type Version = Pick<OrderIssue,'number'|'revision'>;
type ClientOrder = {id:string;year:number;document:Pick<OrderDocument,'number'>;issues:readonly Version[]};
const prefix=/^(?:draft[\s-]+)+/i;
const suffix=/-V(\d+)$/i;

export function numberParts(number:string) {
  const clean=number.trim().replace(prefix,'');
  return {base:clean.replace(suffix,''),version:Number(clean.match(suffix)?.[1]||1)};
}

export function clientVersionNumber(base:string,version:number) {
  const clean=base.trim().replace(prefix,'').trim();
  check(clean && !/^draft\b/i.test(clean) && !suffix.test(clean) && !/[\r\n]/.test(clean),
    'Enter the order number without Draft or a version suffix. Use the Version field for the version.');
  check(Number.isSafeInteger(version)&&version>=1,'Enter a whole version number starting at 1.');
  const number=version===1?clean:clean+'-V'+version;
  check(number.length<=100,'Use an order number of at most 100 characters including the version.');
  return number;
}

export function lastClientIssue<T extends Version>(issues:readonly T[]) {
  return issues.reduce<T|undefined>((last,item)=>
    !last || item.revision>last.revision ? item : last, undefined);
}

// Repeated numbers must stay protected if any copy has been sent.
export function unsentCopy(issues:readonly Pick<OrderIssue,'id'|'number'|'revision'|'sent'>[],number:string) {
  const latest=lastClientIssue(issues);
  if(!latest || latest.number!==number || !number || /^draft\b/i.test(number))return;
  if(issues.some(i=>i.number.toLowerCase()===number.toLowerCase()&&i.sent!==false))return;
  return latest;
}

// Keep the current number until Finalize & Download creates another issue.
export function workingNumber(order:ClientOrder) {
  const last=lastClientIssue(order.issues);
  const number=order.document.number.trim();
  return last && (!number || /^draft\b/i.test(number)) ? last.number : number;
}

// Reprint a saved order using its original issue date, even if the editable
// header was left blank. A preview never proposes or reserves a new number.
export function clientPreviewHeader(order:ClientOrder & {
  document:{date:string};currentIssue?:Pick<OrderIssue,'number'|'issuedAt'>|null;
}) {
  const issue=order.currentIssue;
  const date=order.document.date||!issue?order.document.date:
    new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date(issue.issuedAt));
  return {number:issue?.number||workingNumber(order),date};
}

export function proposedNumber(order:ClientOrder) {
  const last=lastClientIssue(order.issues);
  const current=numberParts(workingNumber(order));
  const previous=last && numberParts(last.number);
  const base=current.base || String(order.year).slice(-2)+'-'+order.id.slice(0,8).toUpperCase();
  // A number explicitly edited in Details takes precedence over the suggestion.
  const version=!previous ? 1 : current.version===previous.version ? previous.version+1 : current.version;
  return {base,version};
}


export function clientPdfFilename(number:string) {
  return number.replace(/[^a-z0-9._-]+/gi,'-')+'.pdf';
}
