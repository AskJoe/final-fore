import {z} from 'zod/v4';
import {validOrderDate} from './dates';
import type {OrderLine} from './store';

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
  z.object({kind:z.literal('rate'),lineId:z.string().min(1).max(100),
    rate:z.number().int().positive().max(100_000_000_000)}).strict(),
]);
export type BroadcastChange=z.infer<typeof broadcastChangeSchema>;

export function canSaveBroadcastSchedule(line:OrderLine){
  return line.media!=='Digital'&&!line.noCharge&&line.rate!==null&&line.rate>0&&
    (line.amount==null||line.amount===line.rate*(line.quantity??0));
}
