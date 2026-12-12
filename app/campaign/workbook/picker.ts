import type {Placement} from './model';

export type PickRow=Partial<Placement>&{
 vendor:string;placement:string;terms:string;label:string;from?:string;through?:string;
 station?:string;show?:string;priorRate?:number;priorAudience?:number;displayCPM?:number;period?:string;basis?:string;
};
export function describe(o:PickRow){
 const rate=(o.rate||o.priorRate||0)/100;
 const audience=o.audience||o.priorAudience||0;
 const cpm=o.cpm||o.displayCPM||(rate&&audience?rate*1000/audience:0);
 return {Station:o.station||'',Show:o.show||o.placement,Vendor:o.vendor,Days:o.days||'',Format:o.format||'',
  Period:o.period||[o.from||o.start,o.through||o.end].filter(Boolean).join(' – '),
  Basis:o.basis||'',CPM:Math.round(cpm*100)/100,Rate:rate,Audience:Math.round(audience)};
}
export type Item=ReturnType<typeof describe>;
export type Field=keyof Item;
export type Filter={values?:string[];min?:string;max?:string};
export type Filters=Partial<Record<Field,Filter>>;
export function matches(item:Item,filters:Filters,query:string,skip?:Field){
 const text=Object.values(item).join(' ').toLowerCase();
 if(!query.toLowerCase().trim().split(/\s+/).every(word=>text.includes(word)))return false;
 return (Object.keys(filters) as Field[]).every(field=>{
  const f=filters[field],v=item[field];
  if(!f||field===skip)return true;
  if(typeof v==='number'&&(f.min||f.max)&&(!v||f.min&&v<+f.min||f.max&&v>+f.max))return false;
  return !f.values?.length||f.values.includes(String(v||'Unknown'));
 });
}
export function compare(a:Item,b:Item,key:Field,desc:boolean){
 const x=a[key],y=b[key];
 if(!x||!y)return Number(!x)-Number(!y);
 return (desc?-1:1)*(typeof x==='number'?x-Number(y):x.localeCompare(String(y), 'en',{numeric:true}));
}
