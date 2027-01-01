import {mediaOptions,type ClientSettings,type ExtraField} from '@/lib/instruction-library/model';

function fieldOfType(previous:ExtraField,type:ExtraField['type']):ExtraField {
  const {id,label}=previous;
  if (type==='choice') return {id,label,type,choices:[],value:null};
  if (type==='text') return {id,label,type,value:''};
  return {id,label,type,value:null};
}

export default function ClientFields({value,onChange,readOnly,markets}:{
  markets:{id:string;name:string}[];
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
      <small>Rank live TV news and sports by audience. Check one-hour separation and use the published client rotation preferences.</small>
    </fieldset>
    <BuyingFields value={value} markets={markets} onChange={onChange} readOnly={readOnly}/>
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

function BuyingFields({value,markets,onChange,readOnly}:Parameters<typeof ClientFields>[0]){
  const {intelligence=[],packages=[]}=value;
  type Insight=typeof intelligence[number];
  type Deal=typeof packages[number];
  const note=(i:number,patch:Partial<Insight>)=>onChange({...value,intelligence:intelligence.map((v,n)=>n===i?{...v,...patch}:v)});
  const deal=(i:number,patch:Partial<Deal>)=>onChange({...value,packages:packages.map((v,n)=>n===i?{...v,...patch}:v)});
  const market=(id:string,set:(key:string)=>void)=><label>Market<select required disabled={readOnly} value={id} onChange={e=>set(e.target.value)}>
    <option value="">Select market</option>
    {id&&!markets.some(m=>m.id===id)&&<option value={id}>{id}</option>}
    {markets.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
  </select></label>;
  return <>
    <h3>Client buying intelligence</h3>
    <p>Published notes follow this client and market into Frankie’s review. Leave the year blank for ongoing guidance. These notes stay off client orders.</p>
    {intelligence.map((row,i)=><fieldset className="il-extra" key={i}><legend>{row.station||'New station note'}</legend>
      <div className="il-fields">{market(row.marketId,marketId=>note(i,{marketId}))}
        <label>Station or group<input required maxLength={120} readOnly={readOnly} value={row.station} onChange={e=>note(i,{station:e.target.value})}/></label>
        <label>Context<select disabled={readOnly} value={row.kind} onChange={e=>note(i,{kind:e.target.value as Insight['kind']})}>
          <option value="history">Historical result</option><option value="preference">Buying preference</option>
          <option value="exception">Approved exception</option><option value="review">Check before buying</option>
        </select></label>
        <label>Source or buyer<input required maxLength={120} readOnly={readOnly} value={row.source} onChange={e=>note(i,{source:e.target.value})}/></label>
        <label>Recorded<input type="date" required readOnly={readOnly} value={row.recorded} onChange={e=>note(i,{recorded:e.target.value})}/></label>
        <label>Order year (optional)<input type="number" min="2000" max="2100" readOnly={readOnly} value={row.year??''} onChange={e=>note(i,{year:e.target.value?+e.target.value:null})}/></label>
      </div>
      <label>Buying rationale<textarea required rows={2} maxLength={600} readOnly={readOnly} value={row.detail} onChange={e=>note(i,{detail:e.target.value})}/></label>
      {!readOnly&&<button type="button" className="il-link" onClick={()=>onChange({...value,intelligence:intelligence.filter((_,n)=>n!==i)})}>Remove note</button>}
    </fieldset>)}
    {!readOnly&&<button type="button" className="il-secondary" disabled={intelligence.length>=120} onClick={()=>onChange({...value,intelligence:[...intelligence,
      {marketId:'',station:'',kind:'preference',source:'',recorded:new Date().toISOString().slice(0,10),detail:'',year:null}]})}>Add station note</button>}
    <h3>Station group packages</h3>
    <p>Enter a minimum only when the supplier confirms it for this season. Prior spend is for comparison. Include all eligible stations.</p>
    {packages.map((row,i)=><fieldset className="il-extra" key={i}><legend>{row.group||'New package'}</legend>
      <div className="il-fields">{market(row.marketId,marketId=>deal(i,{marketId}))}
        <label>Station group<input required maxLength={120} readOnly={readOnly} value={row.group} onChange={e=>deal(i,{group:e.target.value})}/></label>
        <label>Order year<input type="number" min="2000" max="2100" required readOnly={readOnly} value={row.year||''} onChange={e=>deal(i,{year:+e.target.value})}/></label>
        <label>Medium<select value={row.medium} disabled={readOnly} onChange={e=>deal(i,{medium:e.target.value as Deal['medium']})}><option>Radio</option><option>TV</option></select></label>
        <label>Station call signs<input required maxLength={300} readOnly={readOnly} value={row.stations} placeholder="KOA, KRFX" onChange={e=>deal(i,{stations:e.target.value})}/></label>
        <label>Source<input required maxLength={120} readOnly={readOnly} value={row.source} onChange={e=>deal(i,{source:e.target.value})}/></label>
        {(['prior','minimum'] as const).map(key=><label key={key}>{key==='prior'?'Prior spend ($)':'Confirmed minimum ($)'}
          <input readOnly={readOnly} type="number" min="0" step="0.01" value={row[key]===null?'':row[key]/100}
            onChange={e=>deal(i,{[key]:e.target.value===''?null:Math.round(+e.target.value*100)})}/></label>)}
      </div>
      <label>Eligibility and included inventory<textarea rows={2} maxLength={600} readOnly={readOnly} value={row.detail} onChange={e=>deal(i,{detail:e.target.value})}/></label>
      {!readOnly&&<button type="button" className="il-link" onClick={()=>onChange({...value,packages:packages.filter((_,n)=>n!==i)})}>Remove package</button>}
    </fieldset>)}
    {!readOnly&&<button type="button" className="il-secondary" disabled={packages.length>=60} onClick={()=>onChange({...value,packages:[...packages,
      {marketId:'',group:'',stations:'',year:new Date().getFullYear(),medium:'Radio',source:'',detail:'',prior:null,minimum:null}]})}>Add station package</button>}
  </>;
}
