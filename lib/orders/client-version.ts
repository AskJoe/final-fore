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

export function lastClientIssue(issues:readonly Version[]) {
  return issues.reduce<Version|undefined>((last,item)=>
    !last || item.revision>last.revision ? item : last, undefined);
}

// Show the current number until an explicit Save & Download creates another issue.
export function workingNumber(order:ClientOrder) {
  const last=lastClientIssue(order.issues);
  const number=order.document.number.trim();
  return last && (!number || /^draft\b/i.test(number)) ? last.number : number;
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

export function missingClientFields(fields:Record<string,unknown>) {
  const labels={base:'Order number',date:'Order date',buyer:'Buyer',buyerEmail:'Buyer email',billing:'Billing contact',terms:'Terms'};
  const missing=Object.entries(labels).filter(([key])=>!String(fields[key]??'').trim()).map(([,label])=>label);
  if(fields.buyerEmail && !/^\S+@\S+\.\S+$/.test(String(fields.buyerEmail).trim()))missing.push('Valid buyer email');
  return missing;
}

export function clientPdfFilename(number:string) {
  return number.replace(/[^a-z0-9._-]+/gi,'-')+'.pdf';
}
