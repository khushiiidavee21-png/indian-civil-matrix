import {experiments,subjects,defaults,evaluate,format} from './virtual-models44.mjs';
import {drawChart,drawSieveChart} from './virtual-apparatus47.mjs';
import {drawLabBench,sieveRows} from './virtual-bench47.mjs';
import {practical} from './virtual-practicals47.mjs';
import {operations,samples,sampleFor,apparatusName,graphDefaults} from './virtual-operations46.mjs';
const $=id=>document.getElementById(id),key='icm.virtual-lab.v44';
const labs=experiments.map(e=>({...e,original:e,steps:operations(e)}));
const byid=new Map(labs.map(e=>[e.id,e]));
const el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const blank=exp=>({version:46,mode:'guided',stage:0,operationCount:0,progress:0,pulse:0,marker:defaults(exp).p.height||300,p:defaults(exp).p,sample:sampleFor(exp,defaults(exp).m,0),sampleIndex:0,captured:{},observations:{},trials:[],recorded:false});
let storage={},exp=null,state=null,saveAvailable=true;
try{storage=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{storage={};saveAvailable=false}
function load(e){
 const d=blank(e),saved=storage[e.id];if(!saved||typeof saved!=='object')return d;
 let trials=[];for(const t of (Array.isArray(saved.trials)?saved.trials:[]).slice(-100)){try{trials.push({...t,results:evaluate(e,t.p,t.m)})}catch{}}
 const mode=['guided','independent','manual'].includes(saved.mode)?saved.mode:'guided';
 if(saved.version!==46)return {...d,mode,trials}; // preserve all valid V44 records; start an old unfinished workflow afresh
 try{
  let p={...d.p,...saved.p},sample={...d.sample,...saved.sample};let stage=Math.min(e.steps.length,Math.max(0,Math.trunc(+saved.stage||0)));
  if(stage>0||+saved.progress>0)evaluate(e,p,sample);
  let op=e.steps[stage],captured={};for(const x of e.obs){if(typeof saved.captured?.[x.id]==='number'&&Number.isFinite(saved.captured[x.id]))captured[x.id]=saved.captured[x.id];}
  if(!saved.recorded&&stage>0&&e.steps.slice(0,stage).flatMap(o=>o.read).some(k=>captured[k]===undefined))return {...d,mode,trials};
  return {...d,p,sample,mode,stage,trials,captured,progress:Math.min(99,Math.max(0,+saved.progress||0)),operationCount:Math.min(Math.max(0,(op?.count||1)-1),Math.max(0,Math.trunc(+saved.operationCount||0))),marker:Math.max(0,Math.min(p.height||300,+saved.marker||0)),observations:saved.observations||{},recorded:!!saved.recorded&&trials.length>0,sampleIndex:Math.max(0,Math.min(samples[e.id].length-1,Math.trunc(+saved.sampleIndex||0))),graphX:saved.graphX,graphY:saved.graphY};
 }catch{return {...d,mode,trials}}
}
function save(){if(!exp||!state)return;storage[exp.id]=state;try{localStorage.setItem(key,JSON.stringify(storage));$('save-status').textContent='Progress saved locally on this device.'}catch{$('save-status').textContent='Local saving unavailable. Download a report to keep your work.';saveAvailable=false}}
function theme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('icm-theme',t)}catch{}}
let themeValue='light';try{let value=localStorage.getItem('icm-theme');if(['light','dark'].includes(value))themeValue=value}catch{} theme(themeValue);
$('theme').addEventListener('click',()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
$('count').textContent=experiments.length;$('subject-count').textContent=subjects.length;
function renderCatalog(){
 const q=$('search').value.trim().toLowerCase(),list=$('lab-list');list.replaceChildren();
 for(const g of subjects){
  let items=labs.filter(e=>e.group===g&&(!q||(g+' '+e.title+' '+e.description).toLowerCase().includes(q)));if(!items.length)continue;
  let details=el('details',undefined,'lab-group'),summary=el('summary',g);summary.append(el('small',items.length+' experiment'+(items.length===1?'':'s')));details.append(summary);details.open=!!q||g===subjects[0];
  const grid=el('div',undefined,'experiment-grid');for(const e of items){let b=el('button',undefined,'experiment-card');b.type='button';b.append(el('strong',e.title),el('small',e.steps.length+' hands-on operations · '+(storage[e.id]?.trials?.length||0)+' recorded trials'));b.addEventListener('click',()=>open(e.id));grid.append(b)}details.append(grid);list.append(details);
 }
 if(!list.children.length)list.append(el('p','No experiments match your search.'));
}
$('search').addEventListener('input',renderCatalog);
function open(id){
 stopMotion();exp=byid.get(id);if(!exp)return;state=load(exp);
 $('catalog').hidden=true;$('workspace').hidden=false;$('crumb').textContent=exp.group;$('experiment-title').textContent=exp.title;$('experiment-description').textContent=exp.description;$('mode').value=state.mode;$('method').textContent=exp.standard;
 $('limits').textContent='Virtual readings come from prepared educational specimens or manual observations. Motion is procedural, accelerated where necessary, not a calibrated physical model. Check current method, equipment and sample preparation independently.';
 const info=practical(exp.id);
 $('aim').textContent=info.aim;$('equipment').textContent=apparatusName(exp);$('theory').textContent=info.principle;$('principle-formula').textContent=info.formula;$('interpretation').textContent=info.interpretation;$('overview-trial').textContent=info.trialPlan;$('trial-plan').textContent=info.trialPlan;
 $('precautions').replaceChildren(...info.precautions.map(x=>el('li',x)));
 $('overview-procedure').replaceChildren(...exp.steps.map(x=>{let li=el('li');li.append(el('strong',x.label),el('p',x.hint));return li}));
 $('tool-list').replaceChildren(...info.tools.map((x,i)=>{let b=el('button',undefined,'tool-card');b.type='button';b.append(el('strong',x.name),el('small',x.spec));b.addEventListener('click',()=>inspect(i));return b}));
 $('section-toggle').checked=true;$('inspect-section').checked=true;
 $('section-label').hidden=$('inspect-section-label').hidden=!['slump','sieve'].includes(exp.id);
 inspect(0);
 if(saveAvailable===false)$('save-status').textContent='Local storage is unavailable.';
 $('error').textContent='';$('pdf-status').replaceChildren();$('notebook-status').replaceChildren();renderFields();renderAll();showTab('overview');save();try{history.replaceState(null,'','#'+id)}catch{};window.scrollTo(0,0);
}
function close(){stopMotion();save();exp=null;state=null;$('workspace').hidden=true;$('catalog').hidden=false;renderCatalog();try{history.replaceState(null,'',location.pathname+location.search)}catch{}window.scrollTo(0,0)}
$('back').addEventListener('click',close);
function readField(input){return input.value.trim()===''?null:Number(input.value)}
function field(x,val,cb,disabled=false){
 let l=el('label',undefined,'field'),span=el('span',x.label),wrap=el('span',undefined,'num'),i=el('input');i.type='number';i.step='any';i.min=x.min;i.max=x.max;i.value=val??'';i.disabled=disabled;i.inputMode='decimal';i.dataset.field=x.id;i.addEventListener('input',()=>cb(readField(i)));wrap.append(i,el('span',x.unit,'unit'));l.append(span,wrap);return l;
}
function renderFields(){
 const manual=state.mode==='manual',locked=(!manual&&(state.stage>0||state.progress>0||busy))||state.recorded;
 $('params').replaceChildren(...exp.fields.map(x=>field(x,state.p[x.id],v=>{state.p[x.id]=v;if(x.id==='height')state.marker=v;clearError();save();if(v!==null&&Number.isFinite(v)&&v>=x.min&&v<=x.max)draw()},locked)));
 if(!exp.fields.length)$('params').append(el('p','No additional specimen dimensions required.','micro'));
 $('scenario').hidden=manual;$('sample-label').hidden=manual;$('sample-select').replaceChildren(...samples[exp.id].map((m,i)=>{let o=el('option','Specimen '+String(i+1).padStart(2,'0'));o.value=i;return o}));$('sample-select').value=String(state.sampleIndex);$('sample-select').disabled=locked;
 $('scenario-fields').replaceChildren(...exp.obs.map(x=>field(x,state.sample[x.id],v=>{state.sample[x.id]=v;clearError();save();draw()},locked)));
 $('setup-note').textContent=manual?'Enter measured values independently of the practice apparatus.':locked?'Setup locked for this trial. Start a new trial to change values.':'Choose a specimen and confirm setup. Read the measurements from the apparatus during the experiment.';
 const canRead=manual||state.stage>=exp.steps.length;
 const rows=exp.obs.map(x=>[x.label+' ('+x.unit+')',manual?'Manual entry':state.captured[x.id]===undefined?'Not captured':format(state.captured[x.id]),field(x,state.observations[x.id],v=>{state.observations[x.id]=v;clearError();renderSieve();save()},!canRead||state.recorded)]);
 const sheet=makeTable(['Measurement','Instrument reading','Record value'],rows,'obs-table');
 sheet.querySelectorAll('.field>span:first-child').forEach(x=>{x.className='sr'});$('obs-fields').replaceChildren(sheet);
 renderSieve();

}
function clearError(){ $('error').textContent='';$('error').className=''}
function message(msg,ok=false){$('error').textContent=msg;$('error').className=ok?'ok':''}
let busy=false,frame=0,repeatTimer=null,holding=false,token=0,drag=false,suppressClick=false;
const now=()=>performance.now();
const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const raf=cb=>window.requestAnimationFrame(cb),caf=id=>window.cancelAnimationFrame(id);
function draw(){if(!exp||!state)return;try{drawLabBench($('bench'),exp,{...state,section:$('section-toggle').checked})}catch(e){operationMessage('Check the specimen dimensions before operating the bench.',true)}}
function current(){return exp?.steps[state?.stage]}
function operationMessage(t,warning=false){$('operation-status').textContent=t;$('operation-status').classList.toggle('warning',warning)}
function capture(ops){for(const id of ops.read){state.captured[id]=ops.kind==='ruler'?state.marker:state.sample[id]}}
function renderCaptured(){
 $('capture-grid').replaceChildren(...exp.obs.filter(f=>state.captured[f.id]!==undefined).map(f=>{let d=el('div',undefined,'gauge');d.append(el('small',f.label),el('strong',String(state.captured[f.id])),el('span',f.unit));return d}));
}
function renderPhase(){
 const complete=state.stage>=exp.steps.length,manual=state.mode==='manual',op=current(),repeat=op?.kind==='repeat',ruler=op?.kind==='ruler',hold=op?.kind==='hold';
 $('phase').textContent=manual?'Manual observations':complete?'Ready to record':'Operation '+(state.stage+1)+' of '+exp.steps.length;
 $('completion').textContent=manual?'Manual calculation':state.stage+' / '+exp.steps.length+' operations completed';
 $('steps').replaceChildren(...exp.steps.map((x,i)=>el('li',x.label,i<state.stage?'done':i===state.stage?'active':'')));
 $('control').hidden=manual||complete;$('action-summary').hidden=manual||complete;$('bench').hidden=manual;$('gauges').hidden=manual||!complete;
 if(!manual&&complete){$('gauge-grid').replaceChildren(...exp.obs.map(x=>{let d=el('div',undefined,'gauge');d.append(el('small',x.label),el('strong',String(state.captured[x.id])),el('span',x.unit));return d}))}
 if(!complete&&!manual){
  $('action-title').textContent=op.label;$('hint').textContent=state.mode==='guided'?(exp.id==='sieve'?['Place the finest sieve above the collection pan, then progressively larger sieves above it.','Pour the weighed dry sample into the top sieve and secure the stack.','Start the shaker. Watch large grains remain on their sieve while smaller particles pass through the mesh.','Transfer the 4.75 mm fraction to the balance and record its mass.','Transfer the 2.00 mm fraction to the balance and record its mass.','Transfer the 0.425 mm fraction to the balance and record its mass.','Transfer the 0.075 mm fraction to the balance and record its mass.','Weigh fines collected in the bottom pan; the combined mass must match the original sample.'][state.stage]:op.hint):'Complete the named operation using the apparatus.';
  $('tool-help').textContent=ruler?'Move the ruler on the bench or use the precise height control.':repeat?'Tap the marked '+op.tool.toLowerCase()+' once for one stroke, or hold it for repeated strokes.':hold?'Tap the marked '+op.tool.toLowerCase()+' to start or pause the operation.':'Tap the marked '+op.tool.toLowerCase()+' on the bench, or use the button.';
  $('actuator-wrap').hidden=!ruler;$('tamp-wrap').hidden=!repeat;$('action').hidden=repeat;
  $('tamp-progress').max=op.count;$('tamp-progress').value=state.operationCount;$('tamp-value').textContent=state.operationCount+' / '+op.count;$('tamp').textContent=op.action;$('tamp').disabled=false;
  $('action').textContent=busy&&hold?'Pause operation':busy?'Operating…':state.progress>0&&hold?'Resume operation':op.action;
  $('action').disabled=busy&&!hold;
  $('run-meter').hidden=!hold;$('run-meter').value=state.progress;
  if(ruler){$('actuator-label').textContent='Measured height (mm)';$('actuator').min=0;$('actuator').max=state.p.height;$('actuator').step=1;$('actuator').value=state.marker;$('actuator-value').textContent=format(state.marker)+' mm'}
  renderCaptured();
 }
 const available=manual||complete;
 $('obs-status').textContent=state.recorded?'Trial recorded':available?'Awaiting readings':'Complete apparatus procedure';
 $('obs-hint').textContent=manual?'Use your measured values; these are not verified instrument measurements.':available?(state.mode==='guided'?'Transfer captured readings yourself or use the copy shortcut.':'Transfer the instrument readings without hints.'):'The observation sheet unlocks after all required operations.';
 $('go-observations').hidden=!available;
 $('calculate').disabled=!available||state.recorded;$('copy-readings').hidden=manual||state.mode==='independent';$('copy-readings').disabled=!complete||state.recorded;draw();
}
function stopRepeating(){holding=false;if(repeatTimer!==null)clearInterval(repeatTimer);repeatTimer=null}
function stopMotion(){token++;if(frame)caf(frame);frame=0;busy=false;stopRepeating();drag=false;suppressClick=false;if(state)state.pulse=0;}
function advance(){let op=current();if(!op)return;capture(op);state.stage++;state.operationCount=0;state.progress=0;state.pulse=0;busy=false;stopRepeating();if(state.stage>=exp.steps.length&&exp.obs.some(x=>state.captured[x.id]===undefined)){operationMessage('Exercise definition has an incomplete observation path. Please use manual mode.',true);return}operationMessage(op.read.length?'Captured '+op.read.map(k=>exp.obs.find(f=>f.id===k)?.label).join(', ')+'.':'Operation complete.');clearError();renderFields();renderPhase();save();}
function validSetup(){try{evaluate(exp,state.p,state.sample);return true}catch(e){operationMessage(e.message,true);message(e.message);return false}}
function animation(kind){
 if(busy||!validSetup())return;const op=current();if(!op)return;
 busy=true;let own=++token,start=null,initial=kind==='stroke'?0:state.progress/100,duration=reduced?1:kind==='stroke'?240:op.kind==='hold'?Math.max(900,Math.min(2400,op.label.includes('incubat')?2200:1700)):650;
 let loop=t=>{if(own!==token||!exp||!state)return;if(start===null)start=t;let q=Math.max(0,Math.min(1,initial+(t-start)/duration));if(kind==='stroke'){state.pulse=q;state.progress=100*q}else state.progress=q*100;
  $('run-meter').value=state.progress;draw();
  if(q>=1){frame=0;busy=false;state.pulse=0;if(kind==='stroke'){state.operationCount++;state.progress=0;if(state.operationCount>=op.count){advance()}else{renderPhase();save()}}else advance();}
  else frame=raf(loop);
 };
 renderFields();renderPhase();operationMessage(kind==='stroke'?'Compacting / operating tool…':'Operating apparatus…');frame=raf(loop);
}
function stroke(){if(current()?.kind==='repeat'&&!busy)animation('stroke')}
function startRepeating(){if(holding||current()?.kind!=='repeat')return;holding=true;stroke();repeatTimer=setInterval(()=>{if(holding&&current()?.kind==='repeat')stroke()},300)}
function perform(){
 if(!state||state.mode==='manual'||!current())return;let op=current();
 if(op.kind==='repeat'){stroke();return;}
 if(op.kind==='ruler'){
  const H=state.p.height,actual=state.sample.final;if(Math.abs(state.marker-actual)>Math.max(1.01,H/150)){operationMessage('The ruler is '+(state.marker>actual?'above':'below')+' the highest point. Align its lower edge with the specimen surface.',true);return}
  if(!validSetup())return;advance();return;
 }
 if(op.kind==='hold'&&busy){token++;if(frame)caf(frame);frame=0;busy=false;renderPhase();operationMessage('Paused. Resume to finish the operation.');save();return}
 if(!busy)animation('operation');
}
function marker(v){if(current()?.kind!=='ruler')return;state.marker=Math.max(0,Math.min(state.p.height,Math.round(v)));$('actuator').value=state.marker;$('actuator-value').textContent=format(state.marker)+' mm';operationMessage('Align the lower edge of the straightedge to the top of the specimen.');draw();save()}
function pointerPos(e){let r=$('bench').getBoundingClientRect();return {x:(e.clientX-r.left)*760/(r.width||760),y:(e.clientY-r.top)*420/(r.height||420)}}
function hit(p,op){return Math.hypot(p.x-op.x,p.y-op.y)<64}
$('bench').addEventListener('pointerdown',e=>{if(!current()||state.mode==='manual')return;let p=pointerPos(e),op=current();if(op.kind==='ruler'){drag=true;try{$('bench').setPointerCapture(e.pointerId)}catch{}marker((324-p.y)*state.p.height/203);return;}if(!hit(p,op)){operationMessage('Tap the marked '+op.tool.toLowerCase()+' to perform this operation.',true);return}if(op.kind==='repeat'){try{$('bench').setPointerCapture(e.pointerId)}catch{}startRepeating()}else perform()});
$('bench').addEventListener('pointermove',e=>{if(drag&&current()?.kind==='ruler'){let p=pointerPos(e);marker((324-p.y)*state.p.height/203)}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('bench').addEventListener(type,()=>{drag=false;stopRepeating()});
$('bench').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();perform()}});
$('tamp').addEventListener('pointerdown',e=>{if(current()?.kind==='repeat'){e.preventDefault();suppressClick=true;try{$('tamp').setPointerCapture(e.pointerId)}catch{}startRepeating()}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('tamp').addEventListener(type,()=>stopRepeating());
$('tamp').addEventListener('click',e=>{if(suppressClick&&e.detail>0){suppressClick=false;return}suppressClick=false;stroke()});
window.addEventListener('blur',stopRepeating);
function renderResult(t){const results=$('results');results.replaceChildren();if(!t)return;for(const x of t.results){let d=el('div',undefined,'result'),h=el('h3',x.label);h.append(el('strong',format(x.value)+(x.unit?' '+x.unit:'')));d.append(h,el('p',x.formula+' = '+format(x.value)+(x.unit?' '+x.unit:'')));results.append(d)}}
function renderHistory(){
 const a=state.trials,has=a.length>0;$('trial-count').textContent=a.length+' saved trial'+(a.length===1?'':'s');$('trials').replaceChildren();
 for(const id of ['csv','pdf','print','clear'])$(id).disabled=!has;$('plot-controls').hidden=!has;$('sieve-plot').hidden=true;$('trial-summary').textContent='';
 if(!has){$('trials').append(el('p','No trials recorded yet.','micro'));return}
 let wrap=el('div',undefined,'table-wrap'),table=el('table'),header=el('tr');let cols=['Trial','Specimen','Source',...exp.fields.map(f=>f.label+' ('+f.unit+')'),...exp.obs.map(f=>f.label+' ('+f.unit+')'),...a[0].results.map(r=>r.label+' ('+(r.unit||'—')+')')];cols.forEach(t=>header.append(el('th',t)));let head=el('thead');head.append(header);table.append(head);let body=el('tbody');a.forEach((t,i)=>{let tr=el('tr');[i+1,t.specimen??'—',t.source,...exp.fields.map(f=>format(t.p[f.id])),...exp.obs.map(f=>format(t.m[f.id])),...t.results.map(r=>format(r.value))].forEach(v=>tr.append(el('td',String(v))));body.append(tr)});table.append(body);wrap.append(table);$('trials').append(wrap);
 $('trial-summary').textContent='';
 if(exp.id==='proctor'){const best=a.reduce((u,t)=>t.results[1].value>u.results[1].value?t:u);$('trial-summary').textContent='Highest observed dry density: '+format(best.results[1].value)+' g/cm³ at '+format(best.m.w)+'% water content. This is a measured trial maximum, not a fitted optimum.'}
 if(exp.id==='jar'){const best=a.reduce((u,t)=>t.m.final<u.m.final?t:u);$('trial-summary').textContent='Lowest recorded settled turbidity: '+format(best.m.final)+' NTU at '+format(best.results[0].value)+' mg/L. Not a universal optimum dose.'}
 $('sieve-plot').hidden=exp.id!=='sieve';if(exp.id==='sieve')drawSieveChart($('sieve-curve'),a.at(-1).results);
 let oldX=state.graphX,oldY=state.graphY;const opt=(value,label)=>{let n=el('option',label);n.value=value;return n};
 $('x-choice').replaceChildren(opt('trial','Trial number'),...[...exp.fields,...exp.obs].map(f=>opt(f.id,f.label+' ('+f.unit+')')),...a[0].results.map((r,i)=>opt('result:'+i,r.label+' ('+(r.unit||'dimensionless')+')')));
 $('y-choice').replaceChildren(...a[0].results.map((r,i)=>opt(i,r.label+(r.unit?' ('+r.unit+')':''))),...exp.obs.map(f=>opt('obs:'+f.id,f.label+' ('+f.unit+')')));
 let preferred=graphDefaults[exp.id]||['trial',String(a[0].results.length-1)];
 $('x-choice').value=oldX!==undefined&&[...$('x-choice').options].some(o=>o.value===oldX)?oldX:preferred[0];
 $('y-choice').value=oldY!==undefined&&[...$('y-choice').options].some(o=>o.value===String(oldY))?String(oldY):preferred[1];plot();
}
function plot(){if(state.trials.length){state.graphX=$('x-choice').value;state.graphY=$('y-choice').value;drawChart($('plot'),exp,state.trials,state.graphX,state.graphY)}}
$('x-choice').addEventListener('change',plot);$('y-choice').addEventListener('change',plot);
function renderAll(){renderPhase();renderResult(state.recorded?state.trials.at(-1):null);renderHistory();renderNotebook();$('notebook-pdf').disabled=!state.trials.length;$('notebook-print').disabled=false;}
function restart(rotate=false){
 stopMotion();const ix=rotate?(state.sampleIndex+1)%samples[exp.id].length:state.sampleIndex;
 state={...blank(exp),mode:state.mode,p:{...state.p},sampleIndex:ix,sample:rotate?sampleFor(exp,defaults(exp).m,ix):{...state.sample},trials:state.trials,graphX:state.graphX,graphY:state.graphY};
 if(rotate)state.p={...defaults(exp).p};state.marker=state.p.height||300;
 clearError();operationMessage('');renderFields();renderAll();save();
}
$('restart').addEventListener('click',()=>restart(false));$('next').addEventListener('click',()=>{restart(true);showTab('experiment');$('workspace').scrollIntoView({block:'start'})});
$('mode').addEventListener('change',()=>{state.mode=$('mode').value;restart(false)});
$('sample-select').addEventListener('change',()=>{if(state.stage||busy||state.progress)return;state.sampleIndex=+$('sample-select').value;state.sample=sampleFor(exp,defaults(exp).m,state.sampleIndex);state.p={...defaults(exp).p};state.marker=state.p.height||300;renderFields();operationMessage('Specimen '+String(state.sampleIndex+1).padStart(2,'0')+' prepared. Its supplied readings will be captured as you operate.');draw();save()});
$('actuator').addEventListener('input',()=>marker(+$('actuator').value));
$('action').addEventListener('click',perform);
$('copy-readings').addEventListener('click',()=>{if(state.mode!=='guided'||state.stage<exp.steps.length)return;state.observations={...state.captured};renderFields();save()});
$('calculate').addEventListener('click',()=>{
 try{
 if(state.recorded||state.mode!=='manual'&&state.stage<exp.steps.length)throw Error('Complete the apparatus procedure before recording.');
 let p={...state.p},m={...state.observations};
 // A practice endpoint is a supplied observation; do not silently record transcription errors.
 if(state.mode!=='manual'){const mismatch=exp.obs.find(f=>typeof m[f.id]!=='number'||(!Number.isFinite(state.captured[f.id])||Math.abs(m[f.id]-state.captured[f.id])>Math.max(1e-7,Math.abs(state.captured[f.id])*1e-6)));if(mismatch)throw Error('Check your recorded value for '+mismatch.label+' against the instrument reading.')}
 let results=evaluate(exp,p,m);if(state.trials.length>=100)throw Error('100-trial local limit reached. Export your work and clear saved trials to continue.');
 state.trials.push({p,m,results,source:state.mode==='manual'?'User-entered':'Synthetic practice',specimen:state.mode==='manual'?null:state.sampleIndex+1,at:new Date().toISOString()});state.recorded=true;renderFields();renderAll();save();message('Trial recorded. Results are calculated from the observation sheet.',true)
 }catch(e){message(e.message)}
});
$('clear').addEventListener('click',()=>{if(!state.trials.length)return;if(!window.confirm('Clear all recorded trials for this experiment from this device? Export first if needed.'))return;state.trials=[];restart()});
const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
function csvText(){const a=state.trials;return [['Experiment','Trial','Specimen','Source','Timestamp',...exp.fields.map(f=>f.label+' ['+f.unit+']'),...exp.obs.map(f=>f.label+' ['+f.unit+']'),...(a[0]?.results||[]).map(r=>r.label+' ['+r.unit+']')],...a.map((t,i)=>[exp.title,i+1,t.specimen??'',t.source,t.at,...exp.fields.map(f=>t.p[f.id]),...exp.obs.map(f=>t.m[f.id]),...t.results.map(r=>r.value)])].map(row=>row.map(quote).join(',')).join('\n')}
function download(text,filename,type){let url=URL.createObjectURL(new Blob([text],{type}));let a=el('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('csv').addEventListener('click',()=>{if(state.trials.length)download(csvText(),'ICM-'+exp.id+'-observations.csv','text/csv;charset=utf-8')});
$('print').addEventListener('click',()=>{showTab('notebook');window.print()});
$('notebook-print').addEventListener('click',()=>window.print());
async function reportPDF(button){
 if(!state.trials.length)return;
 $('notebook-status').textContent='Preparing report…';
 const holder=$('pdf-status');holder.replaceChildren();
 holder.labReport44=true;holder.worksheet=[...notebookItems(),{type:'image',el:$('plot')},...(exp.id==='sieve'?[{type:'heading',text:'Particle-size distribution (latest trial)'},{type:'image',el:$('sieve-curve')}]:[])];
 await window.ICMReport.download(holder,exp.title+' — Laboratory record',[],button);
 $('notebook-status').textContent=holder.textContent;delete holder.worksheet;delete holder.labReport44;
}
$('pdf').addEventListener('click',()=>reportPDF($('pdf')));
$('notebook-pdf').addEventListener('click',()=>reportPDF($('notebook-pdf')));
let activeTab='overview',selectedTool=0;
function makeTable(head,rows,cls=''){
 let wrap=el('div',undefined,'table-wrap'),table=el('table',undefined,cls),th=el('thead'),tr=el('tr');head.forEach(x=>tr.append(el('th',x)));th.append(tr);table.append(th);let body=el('tbody');
 for(const row of rows){let tr=el('tr');for(const x of row){let td=el('td');if(x&&typeof x==='object'&&x.nodeType)td.append(x);else td.textContent=String(x??'—');tr.append(td)}body.append(tr)}table.append(body);wrap.append(table);return wrap;
}
function renderSieve(){
 let box=$('sieve-table');box.hidden=exp.id!=='sieve';box.replaceChildren();if(exp.id!=='sieve')return;
 const rows=sieveRows(state.p,state.observations);if(!rows){box.append(el('p','Enter all five retained masses to prepare the grading table.','micro'));return;}
 let total=rows.reduce((a,r)=>a+r[1],0),diff=state.p.mass-total;
 box.append(el('h3','Sieve analysis observation table'),makeTable(['Opening (mm)','Retained (g)','Retained (%)','Cumulative retained (%)','Passing (%)'],rows.map(r=>[r[0],...r.slice(1).map(format)])),el('p','Total retained: '+format(total)+' g · Original sample: '+format(state.p.mass)+' g · Mass difference: '+format(diff)+' g. '+(Math.abs(diff)<.001?'Mass balance closes.':'Check the retained masses before recording.'),'data-guidance'));
}
function inspect(i){
 if(!exp||!state)return;selectedTool=i;let tools=practical(exp.id).tools,x=tools[i];
 [...$('tool-list').children].forEach((b,j)=>{b.classList.toggle('selected',j===i);b.setAttribute('aria-pressed',String(j===i))});
 $('inspection-detail').replaceChildren(el('strong',x.name),el('p',x.spec),el('p',x.why));
 let match=exp.steps.findIndex(o=>{const tokens=x.name.toLowerCase().split(/[^a-z]+/).filter(t=>t.length>3);return tokens.some(t=>o.tool.toLowerCase().includes(t))});
 let d={...blank(exp),p:state.p,sample:state.sample,mode:'independent',inspect:true,section:$('inspect-section').checked};
 if(match>=0)d.stage=match;if(exp.id==='sieve')d.stage=0;
 try{drawLabBench($('inspection-bench'),exp,d)}catch{drawLabBench($('inspection-bench'),exp,{...blank(exp),mode:'independent',inspect:true,section:true})}
}
function showTab(tab){
 if(!exp)return;
 if(activeTab==='experiment'&&tab!=='experiment'&&busy){stopMotion();renderPhase();save()}
 activeTab=tab;document.querySelectorAll('[data-pane]').forEach(x=>x.hidden=x.dataset.pane!==tab);
 document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('selected',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'step':'false')});
 if(tab==='overview'){try{drawLabBench($('overview-bench'),exp,{...blank(exp),mode:'independent',inspect:true,section:true})}catch{}}
 if(tab==='apparatus')inspect(selectedTool);
 if(tab==='experiment')draw();
 if(tab==='observations'){renderSieve();plot()}
 if(tab==='notebook')renderNotebook();
}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{showTab(b.dataset.tab);window.scrollTo(0,0)}));
for(const [id,tab] of Object.entries({'overview-apparatus':'apparatus','overview-start':'experiment','apparatus-start':'experiment','go-observations':'observations','go-notebook':'notebook'}))$(id).addEventListener('click',()=>{showTab(tab);window.scrollTo(0,0)});
$('inspect-section').addEventListener('change',()=>inspect(selectedTool));$('section-toggle').addEventListener('change',draw);
function notebookItems(){
 const info=practical(exp.id),item=(type,text)=>({type,text}),a=state.trials;
 let items=[item('heading','Aim'),item('text',info.aim),item('heading','Apparatus'),...info.tools.map(x=>item('text',x.name+' — '+x.spec+'. '+x.why)),item('heading','Theory'),item('text',info.principle),item('formula',info.formula),item('heading','Procedure'),...exp.steps.map((x,i)=>item('text',(i+1)+'. '+x.label+'. '+x.hint)),item('heading','Observations and calculations'),item('text',info.trialPlan)];
 if(!a.length)items.push(item('text','No trial recorded yet. Complete the experiment and record observations to fill this section.'));
 for(let [i,t] of a.entries()){
  items.push(item('heading','Trial '+(i+1)+' · '+t.source),...exp.fields.map(x=>item('text',x.label+' = '+format(t.p[x.id])+' '+x.unit)),...exp.obs.map(x=>item('text',x.label+' = '+format(t.m[x.id])+' '+x.unit)));
  if(exp.id==='sieve'){let rows=sieveRows(t.p,t.m);if(rows)items.push(item('text','Sieve (mm) | Retained g | Retained % | Cumulative % | Passing %'),...rows.map(r=>item('text',[r[0],...r.slice(1).map(format)].join(' | '))))}
  items.push(...t.results.flatMap((r,j)=>[item('step',(j+1)+'. '+r.label),item('formula',r.formula),item('answer',format(r.value)+' '+r.unit)]));
 }
 items.push(item('heading','Result and interpretation'),item('text',a.length?a.at(-1).results.map(r=>r.label+' = '+format(r.value)+' '+r.unit).join('; '):'Result pending.'),item('text',info.interpretation));
 if($('trial-summary').textContent)items.push(item('text',$('trial-summary').textContent));
 items.push(item('heading','Precautions'),...info.precautions.map((x,i)=>item('text',(i+1)+'. '+x)),item('heading','Method reference & limitations'),item('text',exp.standard),item('text','Educational simulation. Supplied readings are synthetic and animation is illustrative, not a calibrated physical model. Verify the current standard, full test procedure, apparatus tolerances and acceptance criteria independently. No BIS certification or claim of full compliance.'));
 return items;
}
function renderNotebook(){
 const box=$('notebook');box.replaceChildren(el('h2',exp.title),el('p','Indian Civil Matrix · Virtual Laboratory · Created by Khushi Dave','report-meta'));
 const items=notebookItems(),a=state.trials;
 for(let x of items){
  const node=el(x.type==='heading'?'h3':'p',x.text,x.type==='formula'?'formula-card':x.type==='answer'?'report-answer':undefined);box.append(node);
  if(x.type==='heading'&&x.text==='Observations and calculations'&&a.length){
   let rows=[...exp.fields.map(f=>[f.label+' ('+f.unit+')',...a.map(t=>format(t.p[f.id]))]),...exp.obs.map(f=>[f.label+' ('+f.unit+')',...a.map(t=>format(t.m[f.id]))]),...a[0].results.map((r,j)=>[r.label+' ('+(r.unit||'—')+')',...a.map(t=>format(t.results[j].value))])];
   box.append(makeTable(['Observation / result',...a.map((t,i)=>'Trial '+(i+1))],rows));
  }
  if(x.type==='heading'&&x.text==='Result and interpretation'&&a.length){
   let v=el('canvas');v.width=680;v.height=260;if(exp.id==='sieve')drawSieveChart(v,a.at(-1).results);else {let [gx,gy]=graphDefaults[exp.id]||['trial',String(a[0].results.length-1)];drawChart(v,exp,a,state.graphX||gx,state.graphY??gy)}box.append(v);
  }
 }
}
$('copy-notebook').addEventListener('click',async()=>{let t=['Indian Civil Matrix · Virtual Laboratory',exp.title,...notebookItems().map(x=>x.text)].join('\n\n');try{await navigator.clipboard.writeText(t);$('notebook-status').textContent='Practical copied.'}catch{let n=el('textarea');n.value=t;n.setAttribute('readonly','');$('notebook-status').replaceChildren(el('p','Select and copy your practical below:'),n);n.focus();n.select();try{if(document.execCommand('copy'))$('notebook-status').textContent='Practical copied.'}catch{}}});
renderCatalog();let hash=location.hash.slice(1);if(byid.has(hash))open(hash);
