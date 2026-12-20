import type {SupabaseClient} from '@supabase/supabase-js';
import {z} from 'zod/v4';
import {AccessError} from '../access-error';
import {check,Conflict} from '../domain/types';
import {StorageError} from '../store';
import {clientSettingsSchema,instructionSchema,type ClientSettings,type Instruction,type LibraryCommand,
  type LibraryRecord,type RecordSummary} from './model';

type Database = Pick<SupabaseClient,'rpc'>;
const publishedEnvelope = z.strictObject({
  id:z.string(),
  revision:z.number().int().positive(),
  content:z.unknown(),
});
const runtimeSchema = z.strictObject({
  versions:z.record(z.string(),z.number().int().positive()),
  instructions:z.array(publishedEnvelope.extend({content:instructionSchema})),
  client:publishedEnvelope.extend({content:clientSettingsSchema}).nullable(),
});

function databaseError(error:{code?:string;message?:string}|null) {
  if (!error) return;
  if (error.code==='42501') throw new AccessError('You do not have permission to edit the instruction library.',403);
  if (error.code==='PT409' || error.code==='40001') throw new Conflict('This library record changed. Reload it before saving.');
  if (error.code==='PT400') {
    const messages=[
      'The library has reached its instruction record limit.',
      'Published instruction text is limited to 48 KB.',
      'Choose a saved draft or version.',
    ];
    check(false,messages.find(message=>message===error.message)??'Choose a valid library change.');
  }
  throw new StorageError('The instruction library is unavailable. Check whether the library migration has been applied.');
}

export function instructionLibrary(db:Database,actor:string) {
  return {
    async list() {
      const {data,error}=await db.rpc('ff_library_read',{p_actor:actor});
      databaseError(error);
      return data as {canEdit:boolean;records:RecordSummary[]};
    },
    async read(id:string,version?:number) {
      const {data,error}=await db.rpc('ff_library_read',{p_actor:actor,p_id:id,p_version:version??null});
      databaseError(error);
      return data as {canEdit:boolean;record:LibraryRecord<Instruction|ClientSettings>|null};
    },
    async change(input:LibraryCommand) {
      const schema=input.id.startsWith('client:')?clientSettingsSchema:instructionSchema;
      const parsed=input.action==='save'?schema.safeParse(input.content):null;
      if (parsed && !parsed.success) {
        const issue=parsed.error.issues[0];
        check(false,issue.path.length ? issue.path.join(' / ')+' — '+issue.message : issue.message);
      }
      const {error}=await db.rpc('ff_library_write',{
        p_actor:actor,p_id:input.id,p_action:input.action,p_expected:input.expectedRevision,
        p_content:parsed?.data??null,p_from:input.action==='restore'?input.fromRevision:null,
      });
      databaseError(error);
    },
  };
}

export async function publishedLibrary(db:Database,clientId:string,includeInstructions=true) {
  const {data,error}=await db.rpc('ff_library_published',{p_client:clientId,p_include_instructions:includeInstructions});
  databaseError(error);
  const parsed=runtimeSchema.safeParse(data);
  if (!parsed.success || parsed.data.client && parsed.data.client.id!=='client:'+clientId) {
    throw new StorageError('The published instruction records could not be verified.');
  }
  return parsed.data;
}

export type PublishedLibrary = Awaited<ReturnType<typeof publishedLibrary>>;
