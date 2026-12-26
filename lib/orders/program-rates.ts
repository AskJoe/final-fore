// Some imported station lines contain several programs. Only display their
// spot prices when the saved breakdown reconciles to both order totals.
export function programRates(schedule:string|undefined,quantity:number|null,total:number|null){
 if(!schedule||quantity==null||total==null)return [];
 const rates:{spots:number;rate:number}[]=[];
 for(const row of schedule.trim().split(/\r?\n/)){
  const part=row.match(/\$([\d,]+)(?:\.(\d{2}))? per spot · (\d+) spots? · by week ([\d, ]+)$/);
  if(!part)return [];
  const rate=Number(part[1].replaceAll(',',''))*100+Number(part[2]||0);
  const spots=Number(part[3]);
  if(part[4].split(',').reduce((n,v)=>n+Number(v),0)!==spots)return [];
  rates.push({spots,rate});
 }
 return rates.reduce((n,p)=>n+p.spots,0)===quantity&&rates.reduce((n,p)=>n+p.spots*p.rate,0)===total?rates:[];
}
