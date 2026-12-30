import {check,object} from '../domain/types';
import {cleanOrderDocument,type OrderDetail} from './store';
import {clientVersionNumber} from './client-version';

// Only accept the editable header. Placements always come from the saved revision.
export function officialClientDocument(order:OrderDetail,fields:unknown) {
  check(object(fields)&&typeof fields.base==='string','Enter the order number and version.');
  const externalFirst=fields.externalFirst===true;
  if(externalFirst){
    check(!order.issues.length && fields.version===2,
      'Use V2 for an original sent outside the app only when no PDF is already on file.');
  }else{
    check(order.issues.length || fields.version===1,'The first official order has no version suffix.');
  }
  const number=clientVersionNumber(fields.base,fields.version);
  check(!order.issues.some(issue=>issue.number.toLowerCase()===number.toLowerCase()),
    'That order number and version are already in the PDF history. Choose another version or download the existing PDF.');
  const doc=order.document;
  const header=cleanOrderDocument({
    ...doc,lines:[],number,date:fields.date??doc.date,
    buyer:fields.buyer??doc.buyer,buyerEmail:fields.buyerEmail??doc.buyerEmail,
    billing:fields.billing??doc.billing,terms:fields.terms??doc.terms,
  },order);
  const keys=['number','date','buyer','buyerEmail','billing','terms'] as const;
  if(!externalFirst && keys.every(k=>header[k]===doc[k]))return doc;
  const next={...doc};
  for(const key of keys)next[key]=header[key];
  // Keep the acknowledgement in the saved snapshot without inventing a PDF or a dated send.
  return externalFirst?{...next,externalFirstNumber:clientVersionNumber(fields.base,1)}:next;
}
