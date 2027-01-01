import {check,object} from '../domain/types';
import type {OrderDetail} from './store';
import {clientVersionNumber,unsentCopy} from './client-version';

// A client PDF versions the saved order. Only Details can edit its contents.
export function officialClientDocument(order:Pick<OrderDetail,'document'|'issues'|'currentIssue'|'revision'>,fields:unknown) {
  check(object(fields)&&typeof fields.base==='string','Enter the order number and version.');
  const externalFirst=fields.externalFirst===true;
  if(externalFirst){
    check(!order.issues.length && fields.version===2,
      'Use V2 for an original sent outside the app only when no PDF is already on file.');
  }else{
    check(order.issues.length || fields.version===1,'The first official order has no version suffix.');
  }
  const number=clientVersionNumber(fields.base,fields.version);
  const doc=order.document;
  if(fields.reissueId!==undefined){
    const previous=unsentCopy(order.issues,doc.number);
    check(!order.currentIssue && previous && previous.id===fields.reissueId &&
      previous.revision<order.revision && number===previous.number,
      'Only the latest unsent PDF can keep its number. Reload the order and review its history.');
  }else{
    check(!order.issues.some(issue=>issue.number.toLowerCase()===number.toLowerCase()),
      'That version is in PDF history. Choose a new version or confirm the latest copy is unsent.');
  }
  check(Object.keys(fields).every(key=>['base','version','externalFirst','reissueId'].includes(key)),
    'Reload the order. Change order details separately before saving a PDF.');
  if(!externalFirst && number===doc.number)return doc;
  const next={...doc,number};
  // Keep the acknowledgement in the saved snapshot without inventing a PDF or a dated send.
  return externalFirst?{...next,externalFirstNumber:clientVersionNumber(fields.base,1)}:next;
}
