import {z} from 'zod/v4';
import {validOrderDate} from './dates';
import {orderTime} from './order-time';
import {calculatedOrderCpm} from './metrics';
import type {OrderDocument,OrderLine} from './store';

const date=z.string().refine(validOrderDate);
const count=z.number().int().positive().max(100_000);
export const spotAssignmentsSchema=z.object({
  dated:z.record(date,count),
  weekly:z.record(date,count),
  pending:count.optional(),
}).strict().superRefine(({dated,weekly},ctx)=>{
  if(Object.keys(dated).length>371||Object.keys(weekly).length>53)
    ctx.addIssue({code:'custom',message:'Use at most 53 weeks of spot assignments.'});
  if(Object.keys(weekly).some(day=>new Date(day).getUTCDay()!==1))
    ctx.addIssue({code:'custom',message:'Weekly counts must start on a Monday.'});
});

export type SpotAssignments=z.infer<typeof spotAssignmentsSchema>;

export function assignmentCount(spots:SpotAssignments){
  return [...Object.values(spots.dated),...Object.values(spots.weekly)]
    .reduce((total,count)=>total+count,spots.pending??0);
}

export function weeklyAssignmentCounts(spots:SpotAssignments){
  const weekly={...spots.weekly};
  for(const [date,count] of Object.entries(spots.dated)){
    const day=new Date(date);
    day.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7);
    const week=day.toISOString().slice(0,10);
    weekly[week]=(weekly[week]??0)+count;
  }
  return weekly;
}

export const broadcastChangeSchema=z.discriminatedUnion('kind',[
  z.object({kind:z.literal('schedule'),lineId:z.string().min(1).max(100),spots:spotAssignmentsSchema}).strict(),
  z.object({kind:z.literal('add'),media:z.enum(['TV','Radio']),rowId:z.string().min(1).max(500),
    start:date,end:date,rate:z.number().int().positive().max(100_000_000_000),spots:spotAssignmentsSchema}).strict(),
  z.object({kind:z.literal('negotiation'),lineId:z.string().min(1).max(100),
    note:z.string().max(5000),target:z.number().int().positive().max(100_000_000_000).nullable()}).strict(),
  z.object({kind:z.literal('rate'),lineId:z.string().min(1).max(100),
    rate:z.number().int().positive().max(100_000_000_000),note:z.string().max(5000).optional()}).strict(),
]);
export type BroadcastChange=z.infer<typeof broadcastChangeSchema>;

export function canSaveBroadcastSchedule(line:OrderLine){
  return line.media!=='Digital'&&!line.noCharge&&line.rate!==null&&line.rate>0&&
    (line.amount==null||line.amount===line.rate*(line.quantity??0));
}

const dayMs=86_400_000;
const datePlus=(date:string,days:number)=>new Date(Date.parse(date)+days*dayMs).toISOString().slice(0,10);
const weekday=(date:string)=>(new Date(date).getUTCDay()+6)%7;
const monday=(date:string)=>datePlus(date,-weekday(date));

export function projectBroadcastSchedule(line:OrderLine,flight:Pick<OrderDocument,'start'|'end'>,spots:SpotAssignments){
  const start=line.start||flight.start,end=line.end||flight.end;
  if(!validOrderDate(start)||!validOrderDate(end)||start>end)
    return {error:'The placement is missing valid flight dates.'};
  const sourceSchedule=line.source?.facts?.find(fact=>fact.label==='Schedule'||fact.label==='Daypart')?.value;
  const {days}=orderTime(line.days,typeof sourceSchedule==='string'?sourceSchedule:'',line.program);
  if(!days.length)return {error:'The placement is missing run days.'};
  const eligible=(date:string)=>date>=start&&date<=end&&days.includes(weekday(date));
  if(Object.keys(spots.dated).some(date=>!eligible(date))||
     Object.keys(spots.weekly).some(date=>!days.some(day=>eligible(datePlus(date,day)))))
    return {error:'Use only the run days and dates covered by this placement.'};
  const totals=weeklyAssignmentCounts(spots);
  const total=assignmentCount(spots);
  const count=Math.floor((Date.parse(end)-Date.parse(monday(start)))/(dayMs*7))+1;
  if(count>53||total>1_000_000_000)return {error:'This placement exceeds the supported schedule range.'};
  const weekly=Array.from({length:count},(_,index)=>totals[datePlus(monday(start),index*7)]??0);
  const next:OrderLine={...line,amount:null,spotAssignments:spots,quantity:total,
    impressions:line.quantity===total?line.impressions:line.audience==null?null:line.audience*total,
    weeks:weekly.filter(Boolean).length,spotsPerDay:null,
    spotsPerWeek:weekly.length&&weekly[0]>0&&weekly.every(value=>value===weekly[0])?weekly[0]:null,
    workbook:{vendor:'',internalNotes:'',terms:'',fixedCPM:null,...line.workbook,weekly:weekly.join(' ')}};
  return {line:{...next,calculatedCpm:calculatedOrderCpm(next)},totals};
}
