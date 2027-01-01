import { z } from 'zod/v4';

export const mediaOptions = ['TV', 'Radio', 'Digital'] as const;
const label = z.string().trim().min(1).max(120);
const option = z.string().trim().min(1).max(120);
const fieldKey = z.uuid();
const fieldBase = { id: fieldKey, label };
const extraField = z.discriminatedUnion('type', [
  z.strictObject({ ...fieldBase, type: z.literal('text'), value: z.string().trim().max(1000) }),
  z.strictObject({ ...fieldBase, type: z.literal('number'), value: z.number().min(-1e9).max(1e9).nullable() }),
  z.strictObject({ ...fieldBase, type: z.literal('boolean'), value: z.boolean().nullable() }),
  z.strictObject({ ...fieldBase, type: z.literal('choice'), value: option.nullable(), choices: z.array(z.string().trim().max(120)).max(20).transform(choices=>choices.filter(Boolean)).pipe(z.array(option).min(1)) }),
]);
const unique = (values: string[]) => new Set(values).size === values.length;
const market=z.string().trim().min(1).max(160);
const season=z.number().int().min(2000).max(2100);
const dollars=z.number().int().nonnegative().max(100000000000).nullable();
const intelligence=z.strictObject({
  marketId:market, station:label, kind:z.enum(['history','preference','exception','review']),
  detail:z.string().trim().min(1).max(600), source:label, recorded:z.iso.date(), year:season.nullable(),
});
const groupTerms=z.strictObject({
  marketId:market, group:label, stations:z.string().trim().max(300).regex(/^[a-z0-9-]+(?:[ ,]+[a-z0-9-]+)*$/i,'Enter call signs separated by commas.'),
  year:season, medium:z.enum(['TV','Radio']), prior:dollars, minimum:dollars,
  source:label, detail:z.string().trim().max(600),
});
export const clientSettingsSchema = z.strictObject({
  audience: z.string().trim().max(250),
  ratingProvider: z.string().trim().max(250),
  ratingPeriod: z.string().trim().max(250),
  allowedMedia: z.array(z.enum(mediaOptions)).max(3).refine(unique),
  minimumRadioMinutes: z.number().int().min(1).max(1440).nullable(),
  minimumRadioSpotsPerWeek: z.number().int().min(1).max(100000).nullable(),
  buyingPreferences: z.string().trim().max(4000),
  approvalNotes: z.string().trim().max(4000),
  broadcastPlanning: z.boolean().optional(),
  intelligence:z.array(intelligence).max(120).optional(),
  packages:z.array(groupTerms).max(60).optional(),
  extraFields: z.array(extraField).max(25),
}).superRefine(({extraFields}, ctx) => {
  if (!unique(extraFields.map(field => field.id)) || !unique(extraFields.map(field => field.label.toLowerCase()))) {
    ctx.addIssue({code:'custom',path:['extraFields'],message:'Give each additional field a unique name.'});
  }
  for (const [index, field] of extraFields.entries()) {
    if (field.type !== 'choice') continue;
    if (!unique(field.choices) || field.value !== null && !field.choices.includes(field.value)) {
      ctx.addIssue({code:'custom',path:['extraFields',index,'choices'],message:'Use distinct choices and select a value from the list.'});
    }
  }
});
export type ClientSettings = z.infer<typeof clientSettingsSchema>;
export type ExtraField = ClientSettings['extraFields'][number];
export const emptyClientSettings: ClientSettings = {
  audience:'',ratingProvider:'',ratingPeriod:'',allowedMedia:[],minimumRadioMinutes:null,
  minimumRadioSpotsPerWeek:null,buyingPreferences:'',approvalNotes:'',extraFields:[],
};

export const instructionSchema = z.strictObject({
  title: label,
  type: z.enum(['skill','connector']),
  body: z.string().trim().min(1).max(8000),
  retired: z.boolean(),
});
export type Instruction = z.infer<typeof instructionSchema>;
export const emptyInstruction: Instruction = {title:'',type:'skill',body:'',retired:false};

export const recordId = z.string().regex(/^(instruction|client):[a-zA-Z0-9-]{1,80}$/);
const revision = z.number().int().nonnegative().max(2147483646);
export const commandSchema = z.discriminatedUnion('action', [
  z.strictObject({action:z.literal('save'),id:recordId,expectedRevision:revision,content:z.unknown()}),
  z.strictObject({action:z.literal('publish'),id:recordId,expectedRevision:revision}),
  z.strictObject({action:z.literal('restore'),id:recordId,expectedRevision:revision,fromRevision:revision.min(1)}),
]);
export type LibraryCommand = z.infer<typeof commandSchema>;

export type LibraryVersion<T> = {
  revision:number; content:T; event:'save'|'publish'|'restore'; created_at:string; actor_id:string|null;
};
export type LibraryRecord<T> = {
  id:string; revision:number; draft:LibraryVersion<T>|null; published:LibraryVersion<T>|null;
  history:Omit<LibraryVersion<T>,'content'>[];
  selectedVersion:LibraryVersion<T>|null;
};

export type RecordSummary = {
  id:string;title:string;type:Instruction['type'];published:boolean;draft:boolean;retired:boolean;
};
