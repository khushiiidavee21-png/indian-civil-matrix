import {experiments,subjects,defaults,evaluate,format} from './virtual-models44.mjs';
import {drawApparatus,drawChart,drawSieveChart} from './virtual-apparatus44.mjs';
const $=id=>document.getElementById(id),key='icm.virtual-lab.v44';
const byid=new Map(experiments.map(e=>[e.id,e]));
const el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const blank=exp=>({mode:'guided',stage:0,strokes:0,progress:0,...defaults(exp),observations:{},trials:[],recorded:false});
let storage={},exp=null,state=null,saveAvailable=true;
try{storage=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{storage={};saveAvailable=false}
function load(e){
 const d=blank(e),saved=storage[e.id];if(!saved||typeof saved!=='object')return d;
 try{
  let p={...d.p,...saved.p},sample={...d.m,...saved.sample};if(saved.stage>0)evaluate(e,p,sample);
  let trials=(Array.isArray(saved.trials)?saved.trials:[]).slice(-100).map(t=>({...t,results:evaluate(e,t.p,t.m)}));
  let mode=['guided','independent','manual'].includes(saved.mode)?saved.mode:'guided';
  return {...d,p,sample,mode,stage:Math.min(e.steps.length,Math.max(0,Math.trunc(+saved.stage||0))),progress:Math.max(0,Math.min(100,+saved.progress||0)),strokes:Math.min(75,Math.max(0,Math.trunc(+saved.strokes||0))),observations:saved.observations||{},recorded:!!saved.recorded,trials};
 }catch{return d}
}
function save(){if(!exp||!state)return;storage[exp.id]=state;try{localStorage.setItem(key,JSON.stringify(storage));$('save-status').textContent='Progress saved locally on this device.'}catch{$('save-status').textContent='Local saving unavailable. Download a report to keep your work.';saveAvailable=false}}
function theme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('icm-theme',t)}catch{}}
let themeValue='light';try{let value=localStorage.getItem('icm-theme');if(['light','dark'].includes(value))themeValue=value}catch{} theme(themeValue);
$('theme').addEventListener('click',()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
$('count').textContent=experiments.length;$('subject-count').textContent=subjects.length;
function renderCatalog(){
 const q=$('search').value.trim().toLowerCase(),list=$('lab-list');list.replaceChildren();
 for(const g of subjects){
  let items=experiments.filter(e=>e.group===g&&(!q||(g+' '+e.title+' '+e.description).toLowerCase().includes(q)));if(!items.length)continue;
  let details=el('details',undefined,'lab-group'),summary=el('summary',g);summary.append(el('small',items.length+' experiment'+(items.length===1?'':'s')));details.append(summary);details.open=!!q||g===subjects[0];
  const grid=el('div',undefined,'experiment-grid');for(const e of items){let b=el('button',undefined,'experiment-card');b.type='button';b.append(el('strong',e.title),el('small',e.steps.length+' procedures · '+(storage[e.id]?.trials?.length||0)+' recorded trials'));b.addEventListener('click',()=>open(e.id));grid.append(b)}details.append(grid);list.append(details);
 }
 if(!list.children.length)list.append(el('p','No experiments match your search.'));
}
$('search').addEventListener('input',renderCatalog);
function open(id){
 exp=byid.get(id);if(!exp)return;state=load(exp);state.sample??={...defaults(exp).m}; delete state.m;
 $('catalog').hidden=true;$('workspace').hidden=false;$('crumb').textContent=exp.group;$('experiment-title').textContent=exp.title;$('experiment-description').textContent=exp.description;$('mode').value=state.mode;$('method').textContent=exp.standard;
 $('limits').textContent='Readings are supplied by the exercise or entered manually, not estimated by a predictive material model. Real test validity, calibration, sample preparation, units and current standards require independent verification.';
 if(saveAvailable===false)$('save-status').textContent='Local storage is unavailable.';
 $('error').textContent='';$('pdf-status').replaceChildren();renderFields();renderAll();save();try{history.replaceState(null,'','#'+id)}catch{};window.scrollTo(0,0);
}
function close(){save();exp=null;state=null;$('workspace').hidden=true;$('catalog').hidden=false;renderCatalog();try{history.replaceState(null,'',location.pathname+location.search)}catch{}window.scrollTo(0,0)}
$('back').addEventListener('click',close);
function readField(input){return input.value.trim()===''?null:Number(input.value)}
function field(x,val,cb,disabled=false){
 let l=el('label',undefined,'field'),span=el('span',x.label),wrap=el('span',undefined,'num'),i=el('input');i.type='number';i.step='any';i.min=x.min;i.max=x.max;i.value=val??'';i.disabled=disabled;i.inputMode='decimal';i.dataset.field=x.id;i.addEventListener('input',()=>cb(readField(i)));wrap.append(i,el('span',x.unit,'unit'));l.append(span,wrap);return l;
}
function renderFields(){
 const manual=state.mode==='manual',locked=(!manual&&state.stage>0)||state.recorded;
 $('params').replaceChildren(...exp.fields.map(x=>field(x,state.p[x.id],v=>{state.p[x.id]=v;clearError();save();draw()},locked)));
 if(!exp.fields.length)$('params').append(el('p','No additional specimen dimensions required.','micro'));
 $('scenario').hidden=manual;
 $('scenario-fields').replaceChildren(...exp.obs.map(x=>field(x,state.sample[x.id],v=>{state.sample[x.id]=v;clearError();save();draw()},locked)));
 $('setup-note').textContent=manual?'Enter measured values independently of the practice apparatus.':locked?'Setup locked for this trial. Start a new trial to change values.':'Set dimensions and, optionally, supplied practice observations before operating the apparatus.';
 const canRead=manual||state.stage>=exp.steps.length;
 $('obs-fields').replaceChildren(...exp.obs.map(x=>field(x,state.observations[x.id],v=>{state.observations[x.id]=v;clearError();save()},!canRead||state.recorded)));
}
function clearError(){ $('error').textContent='';$('error').className=''}
function message(msg,ok=false){$('error').textContent=msg;$('error').className=ok?'ok':''}
function draw(){drawApparatus($('bench'),exp,state)}
const measuringSlump=()=>exp.id==='slump'&&state.stage===3;
function readyToConfirm(){if(exp.id==='slump'&&state.stage===1)return state.strokes>=75;if(measuringSlump()){const h=state.p.height||300;return Math.abs(state.progress/100*h-state.sample.final)<=Math.max(1,h*.0051)}return state.stage===0||state.progress>=100}
function controlValue(){if(measuringSlump())return format(state.p.height*state.progress/100)+' mm';if(exp.id==='cbr'&&state.stage>=2)return format(state.stage===2?2.5*state.progress/100:2.5+2.5*state.progress/100)+' mm';const z=exp.id==='cube'||exp.id==='split'||exp.id==='brick-strength'?'load':exp.id==='tensile'?'peak':null;if(z&&state.stage===2)return format(state.sample[z]*state.progress/100)+' kN';return state.progress+'%'}

function renderPhase(){
 const complete=state.stage>=exp.steps.length,manual=state.mode==='manual',tamp=exp.id==='slump'&&state.stage===1;
 $('phase').textContent=manual?'Manual observations':complete?'Ready to record':'Stage '+(state.stage+1)+' of '+exp.steps.length;
 $('steps').replaceChildren(...exp.steps.map((x,i)=>el('li',x.label,i<state.stage?'done':i===state.stage?'active':'')));
 $('control').hidden=manual||complete;
 $('bench').hidden=manual;
 $('gauges').hidden=manual||!complete;
 if(!manual&&complete){$('gauge-grid').replaceChildren(...exp.obs.map(x=>{let d=el('div',undefined,'gauge');d.append(el('small',x.label),el('strong',String(state.sample[x.id])),el('span',x.unit));return d}))}
 if(!complete&&!manual){const step=exp.steps[state.stage];$('action-title').textContent=step.label;$('hint').textContent=state.mode==='guided'?step.hint:'Complete the operation, then confirm the stage.';$('action').textContent=step.action+' · confirm';$('actuator-wrap').hidden=tamp||state.stage===0;$('tamp-wrap').hidden=!tamp;$('tamp-progress').value=state.strokes;$('tamp-value').textContent=state.strokes+' / 75';$('tamp').disabled=state.strokes>=75;
 let label=/sight|orient|turn/i.test(step.action)?'Telescope adjustment':/load|press|penetrat|indent|twist|shear|pull/i.test(step.action)?'Virtual loading control':/weigh|read|measure/i.test(step.action)?'Reading control':/open|inject/i.test(step.action)?'Valve control':'Operation progress';$('actuator-label').textContent=measuringSlump()?'Measuring ruler position':exp.id==='cbr'&&state.stage>=2?'Plunger displacement':label;$('actuator').value=state.progress;$('actuator-value').textContent=controlValue();$('action').disabled=!readyToConfirm();
 if(measuringSlump()&&state.mode==='guided')$('hint').textContent='Slide the horizontal cursor until it touches the highest point of the settled sample; then confirm the measurement.';
 }
 const available=manual||complete;
 $('obs-status').textContent=state.recorded?'Trial recorded':available?'Awaiting readings':'Complete apparatus procedure';
 $('obs-hint').textContent=manual?'Use observed values from your own data; these are not verified instrument measurements.':available?(state.mode==='guided'?'Enter the instrument readings manually or use Copy instrument readings.':'Transfer the instrument readings without hints.'):'Operate the apparatus to unlock observations.';
 $('calculate').disabled=!available||state.recorded;$('copy-readings').hidden=manual||state.mode==='independent';$('copy-readings').disabled=!complete||state.recorded;
 draw();
}
function renderResult(t){const results=$('results');results.replaceChildren();if(!t)return;for(const x of t.results){let d=el('div',undefined,'result'),h=el('h3',x.label);h.append(el('strong',format(x.value)+(x.unit?' '+x.unit:'')));d.append(h,el('p',x.formula+' = '+format(x.value)+(x.unit?' '+x.unit:'')));results.append(d)}}
function renderHistory(){
 const a=state.trials,has=a.length>0;$('trial-count').textContent=a.length+' saved trial'+(a.length===1?'':'s');$('trials').replaceChildren();
 for(const id of ['csv','pdf','print','clear'])$(id).disabled=!has;$('plot-controls').hidden=!has;$('sieve-plot').hidden=true;$('trial-summary').textContent='';
 if(!has){$('trials').append(el('p','No trials recorded yet.','micro'));return}
 let wrap=el('div',undefined,'table-wrap'),table=el('table'),header=el('tr');let cols=['Trial','Source',...exp.fields.map(f=>f.label+' ('+f.unit+')'),...exp.obs.map(f=>f.label+' ('+f.unit+')'),...a[0].results.map(r=>r.label+' ('+(r.unit||'—')+')')];cols.forEach(t=>header.append(el('th',t)));let head=el('thead');head.append(header);table.append(head);let body=el('tbody');a.forEach((t,i)=>{let tr=el('tr');[i+1,t.source,...exp.fields.map(f=>format(t.p[f.id])),...exp.obs.map(f=>format(t.m[f.id])),...t.results.map(r=>format(r.value))].forEach(v=>tr.append(el('td',String(v))));body.append(tr)});table.append(body);wrap.append(table);$('trials').append(wrap);
 $('trial-summary').textContent='';
 if(exp.id==='proctor'){const best=a.reduce((u,t)=>t.results[1].value>u.results[1].value?t:u);$('trial-summary').textContent='Highest observed dry density: '+format(best.results[1].value)+' g/cm³ at '+format(best.m.w)+'% water content. This is a measured trial maximum, not a fitted optimum.'}
 if(exp.id==='jar'){const best=a.reduce((u,t)=>t.m.final<u.m.final?t:u);$('trial-summary').textContent='Lowest recorded settled turbidity: '+format(best.m.final)+' NTU at '+format(best.results[0].value)+' mg/L. Not a universal optimum dose.'}
 $('sieve-plot').hidden=exp.id!=='sieve';if(exp.id==='sieve')drawSieveChart($('sieve-curve'),a.at(-1).results);
 let oldX=$('x-choice').value,oldY=$('y-choice').value;const opt=(value,label)=>{let n=el('option',label);n.value=value;return n};$('x-choice').replaceChildren(opt('trial','Trial number'),...[...exp.fields,...exp.obs].map(f=>opt(f.id,f.label+' ('+f.unit+')')));$('y-choice').replaceChildren(...a[0].results.map((r,i)=>opt(i,r.label+(r.unit?' ('+r.unit+')':''))));let desired=oldX&&[...$('x-choice').options].some(o=>o.value===oldX)?oldX:({proctor:'w',shear:'n',jar:'dose',reynolds:'q'}[exp.id]||'trial');$('x-choice').value=desired;$('y-choice').value=oldY&&Number(oldY)<a[0].results.length?oldY:String(a[0].results.length-1);plot();
}
function plot(){if(state.trials.length)drawChart($('plot'),exp,state.trials,$('x-choice').value,+$('y-choice').value)}
$('x-choice').addEventListener('change',plot);$('y-choice').addEventListener('change',plot);
function renderAll(){renderPhase();renderResult(state.recorded?state.trials.at(-1):null);renderHistory()}
function restart(){state.stage=0;state.strokes=0;state.progress=0;state.observations={};state.recorded=false;clearError();renderFields();renderAll();save()}
$('restart').addEventListener('click',restart);$('next').addEventListener('click',()=>{restart();$('workspace').scrollIntoView({block:'start'})});
$('mode').addEventListener('change',()=>{state.mode=$('mode').value;restart()});
$('actuator').addEventListener('input',()=>{state.progress=Number($('actuator').value);$('actuator-value').textContent=controlValue();$('action').disabled=!readyToConfirm();draw();save()});
$('tamp').addEventListener('click',()=>{if(exp.id!=='slump'||state.stage!==1)return;state.strokes=Math.min(75,state.strokes+5);state.progress=state.strokes*100/75;renderPhase();save()});
$('action').addEventListener('click',()=>{
 if(state.mode==='manual'||state.stage>=exp.steps.length||$('action').disabled)return;
 try{if(state.stage===0)evaluate(exp,state.p,state.sample);state.stage++;state.progress=0;clearError();renderFields();renderPhase();save()}catch(e){message(e.message);$('error').scrollIntoView({block:'nearest'})}
});
$('copy-readings').addEventListener('click',()=>{if(state.mode!=='guided'||state.stage<exp.steps.length)return;state.observations={...state.sample};renderFields();save()});
$('calculate').addEventListener('click',()=>{
 try{
 if(state.recorded||state.mode!=='manual'&&state.stage<exp.steps.length)throw Error('Complete the apparatus procedure before recording.');
 let p={...state.p},m={...state.observations};
 // A practice endpoint is a supplied observation; do not silently record transcription errors.
 if(state.mode!=='manual'){const mismatch=exp.obs.find(f=>typeof m[f.id]!=='number'||Math.abs(m[f.id]-state.sample[f.id])>Math.max(1e-7,Math.abs(state.sample[f.id])*1e-6));if(mismatch)throw Error('Check your recorded value for '+mismatch.label+' against the instrument reading.')}
 let results=evaluate(exp,p,m);if(state.trials.length>=100)throw Error('100-trial local limit reached. Export your work and clear saved trials to continue.');
 state.trials.push({p,m,results,source:state.mode==='manual'?'User-entered':'Synthetic practice',at:new Date().toISOString()});state.recorded=true;renderFields();renderAll();save();message('Trial recorded. Results are calculated from the observation sheet.',true)
 }catch(e){message(e.message)}
});
$('clear').addEventListener('click',()=>{if(!state.trials.length)return;if(!window.confirm('Clear all recorded trials for this experiment from this device? Export first if needed.'))return;state.trials=[];restart()});
const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
function csvText(){const a=state.trials;return [['Experiment','Trial','Source','Timestamp',...exp.fields.map(f=>f.label+' ['+f.unit+']'),...exp.obs.map(f=>f.label+' ['+f.unit+']'),...(a[0]?.results||[]).map(r=>r.label+' ['+r.unit+']')],...a.map((t,i)=>[exp.title,i+1,t.source,t.at,...exp.fields.map(f=>t.p[f.id]),...exp.obs.map(f=>t.m[f.id]),...t.results.map(r=>r.value)])].map(row=>row.map(quote).join(',')).join('\n')}
function download(text,filename,type){let url=URL.createObjectURL(new Blob([text],{type}));let a=el('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('csv').addEventListener('click',()=>{if(state.trials.length)download(csvText(),'ICM-'+exp.id+'-observations.csv','text/csv;charset=utf-8')});
$('print').addEventListener('click',()=>window.print());
$('pdf').addEventListener('click',async()=>{
 if(!state.trials.length)return;
 const holder=$('pdf-status');holder.replaceChildren();const item=(type,text)=>({type,text});
 holder.labReport44=true;holder.worksheet=[item('heading','ICM Virtual Laboratory · '+exp.group),item('text','Created by Khushi Dave · Founder'),item('text',exp.description),item('heading','Procedure'),...exp.steps.map((s,i)=>item('text',(i+1)+'. '+s.label+': '+s.hint)),item('heading','Method and limitations'),item('text',exp.standard),item('text','Synthetic practice observations or user-provided data. This is educational, not a calibrated laboratory test or certified result.'),...state.trials.flatMap((t,i)=>[item('heading','Trial '+(i+1)+' · '+t.source),item('text',t.at),...exp.fields.map(f=>item('text',f.label+' = '+format(t.p[f.id])+' '+f.unit)),...exp.obs.map(f=>item('text',f.label+' = '+format(t.m[f.id])+' '+f.unit)),...t.results.flatMap((r,j)=>[item('step',(j+1)+'. '+r.label),item('formula',r.formula),item('answer',format(r.value)+' '+r.unit)])]),{type:'image',el:$('plot')},...(exp.id==='sieve'?[item('heading','Particle-size distribution (latest trial)'),{type:'image',el:$('sieve-curve')}]:[])];
 await window.ICMReport.download(holder,exp.title+' — Laboratory record',[],$('pdf'));delete holder.worksheet;delete holder.labReport44;
});
renderCatalog();let hash=location.hash.slice(1);if(byid.has(hash))open(hash);
