import {mediaOptions,type ClientSettings,type ExtraField} from '@/lib/instruction-library/model';

function fieldOfType(previous:ExtraField,type:ExtraField['type']):ExtraField {
  const {id,label}=previous;
  if (type==='choice') return {id,label,type,choices:[],value:null};
  if (type==='text') return {id,label,type,value:''};
  return {id,label,type,value:null};
}

export default function ClientFields({value,onChange,readOnly}:{
  value:ClientSettings;onChange:(value:ClientSettings)=>void;readOnly:boolean;
}) {
  const set=<K extends keyof ClientSettings,>(key:K,next:ClientSettings[K])=>onChange({...value,[key]:next});
  const editField=(field:ExtraField)=>set('extraFields',value.extraFields.map(item=>item.id===field.id?field:item));
  const appendField=()=>set('extraFields',[...value.extraFields,{id:crypto.randomUUID(),label:'',type:'text',value:''}]);
  const numeric=(text:string)=>text===''?null:Number(text);
  return <>
    <h3>Standard fields</h3>
    <div className="il-fields">
      <label>Target audience<input maxLength={250} readOnly={readOnly} value={value.audience} onChange={e=>set('audience',e.target.value)}/></label>
      <label>Ratings source<input maxLength={250} readOnly={readOnly} value={value.ratingProvider} onChange={e=>set('ratingProvider',e.target.value)}/></label>
      <label>Ratings period<input maxLength={250} readOnly={readOnly} value={value.ratingPeriod} onChange={e=>set('ratingPeriod',e.target.value)}/></label>
      <label>Minimum radio window (minutes)<input type="number" min={1} max={1440} readOnly={readOnly} value={value.minimumRadioMinutes??''} onChange={e=>set('minimumRadioMinutes',numeric(e.target.value))}/></label>
      <label>Minimum radio spots per active week<input type="number" min={1} max={100000} readOnly={readOnly} value={value.minimumRadioSpotsPerWeek??''} onChange={e=>set('minimumRadioSpotsPerWeek',numeric(e.target.value))}/></label>
    </div>
    <fieldset className="il-media"><legend>Allowed media</legend>
      {mediaOptions.map(media=><label key={media}><input type="checkbox" disabled={readOnly} checked={value.allowedMedia.includes(media)}
        onChange={e=>set('allowedMedia',e.target.checked?[...value.allowedMedia,media]:value.allowedMedia.filter(item=>item!==media))}/> {media}</label>)}
      <small>Leave all blank to use the applicable order rules.</small>
    </fieldset>
    <label>Buying preferences<textarea rows={3} maxLength={4000} readOnly={readOnly} value={value.buyingPreferences} onChange={e=>set('buyingPreferences',e.target.value)}/></label>
    <label>Approval notes<textarea rows={3} maxLength={4000} readOnly={readOnly} value={value.approvalNotes} onChange={e=>set('approvalNotes',e.target.value)}/></label>
    <fieldset className="il-media"><legend>Frankie broadcast planning</legend>
      <label><input type="checkbox" disabled={readOnly} checked={value.broadcastPlanning??false}
        onChange={e=>set('broadcastPlanning',e.target.checked)}/> Use audience-first TV negotiations and radio daypart limits</label>
      <small>Rank live TV news and sports by audience. For radio, allow one spot per hour, up to two in three hours or three in five hours.</small>
    </fieldset>
    <h3>Additional client fields</h3>
    {value.extraFields.map((field,index)=><fieldset key={field.id} className="il-extra">
      <legend>{field.label||'New client field'}</legend>
      <div className="il-fields">
        <label>Field name<input aria-label={'Field name '+(index+1)} required maxLength={120} readOnly={readOnly}
          value={field.label} onChange={e=>editField({...field,label:e.target.value})}/></label>
        <label>Field type<select disabled={readOnly} value={field.type}
          onChange={e=>editField(fieldOfType(field,e.target.value as ExtraField['type']))}>
          <option value="text">Text</option><option value="number">Number</option>
          <option value="boolean">Yes / No</option><option value="choice">Choice</option>
        </select></label>
        {field.type==='choice'&&<label>Choices (one per line)<textarea rows={3} required readOnly={readOnly}
          value={field.choices.join('\n')} onChange={e=>{
            const choices=e.target.value.split('\n');
            editField({...field,choices,value:field.value!==null&&choices.includes(field.value)?field.value:null});
          }} /></label>}
        {field.type==='text'?<label>Field value<input maxLength={1000} readOnly={readOnly}
          value={field.value} onChange={e=>editField({...field,value:e.target.value})}/></label>:
          field.type==='number'?<label>Field value<input type="number" step="any" readOnly={readOnly}
            value={field.value??''} onChange={e=>editField({...field,value:numeric(e.target.value)})}/></label>:
          <label>Field value<select disabled={readOnly} value={field.value===null?'':String(field.value)}
            onChange={e=>field.type==='boolean'?editField({...field,value:e.target.value===''?null:e.target.value==='true'}):
              editField({...field,value:e.target.value||null})}>
            <option value="">Choose</option>
            {field.type==='boolean'?<><option value="true">Yes</option><option value="false">No</option></>:
              Array.from(new Set(field.choices.map(choice=>choice.trim()).filter(Boolean))).map(choice=><option key={choice}>{choice}</option>)}
          </select></label>}
      </div>
      {!readOnly&&<button type="button" className="il-link" onClick={()=>set('extraFields',value.extraFields.filter(item=>item.id!==field.id))}>Remove field</button>}
    </fieldset>)}
    {!readOnly&&<button type="button" className="il-secondary" disabled={value.extraFields.length>=25} onClick={appendField}>Add client field</button>}
  </>;
}
