import {check,object} from '../domain/types';
import type {OrderDetail} from './store';
import {clientVersionNumber} from './client-version';

// A client PDF versions the saved order. Only Details can edit its contents.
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
  check(Object.keys(fields).every(key=>['base','version','externalFirst'].includes(key)),
    'Reload the order. Change order details separately before saving a PDF.');
  if(!externalFirst && number===doc.number)return doc;
  const next={...doc,number};
  // Keep the acknowledgement in the saved snapshot without inventing a PDF or a dated send.
  return externalFirst?{...next,externalFirstNumber:clientVersionNumber(fields.base,1)}:next;
}
