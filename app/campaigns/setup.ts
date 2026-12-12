export type Setup={name:string;clientId:string;year:string;budget:string;start:string;end:string};
export const empty:Setup={name:'',clientId:'',year:'',budget:'',start:'',end:''};

export function prepare(values:Setup){
 const {name,clientId,year,budget,start,end}=values;
 if(!name.trim()||name.length>120)throw Error('Enter a campaign name.');
 if(!clientId)throw Error('Choose a client.');
 if(!/^\d{4}$/.test(year)||+year<2020||+year>2100)throw Error('Enter a year from 2020 through 2100.');
 if([start,end].some(d=>d&&(!d.startsWith(year+'-')||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d)))
  throw Error('Choose flight dates within the campaign year.');
 if(start&&end&&end<start)throw Error('The end date must be on or after the start date.');
 const amount=budget.trim().replace(/^\$/,'');
 if(amount&&!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(amount))throw Error('Enter a budget in dollars with up to two decimal places.');
 const cents=amount?Math.round(Number(amount.replaceAll(',',''))*100):null;
 if(cents!==null&&cents>100000000000)throw Error('The maximum budget is $1,000,000,000.');
 return {id:null,revision:0,workflow:'broadcast',name:name.trim(),clientId,year:+year,budget:cents,start,end,regions:{},markets:[]};
}
