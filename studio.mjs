import {parts,buildPart,browser,finishes} from './bim.mjs'
import {guide} from './guide.mjs'
import {example,unpack,pack} from './projects.mjs'
import {remove} from './store.mjs'
import {editRules,inspection} from './inspector.mjs'
import {record,satisfaction} from './career.mjs'
import {labSheets,job,newDoc,jobsList,roles,titles,taskText,draftTerms} from './office.mjs'
import {clone,angle,polar,mul,add,sub,len,dist,distance,flat,units,fmt,num,need,box,bbox,rect,edges,outline,snapPoints,transform,create,mid,polygonArea} from './geometry.mjs'
import {groups,commands,execute,numeric,aliases,help} from './commands.mjs'
import {chart,frame,esc} from './draw.mjs'
import {list,load,put,uid,download} from './store.mjs'
const $=k=>document.getElementById(k),dlg=$('dialog'),map=$('map'),params=new URLSearchParams(location.search)
let code=params.get('doc')||'',d,j,docs=[],persist=true,undo=[],redo=[],picked=[],pending=[],command='',pan,hover,origin=[0,0],scale=30,issues=[],ghost=[],toolRole='Outline',busy=false,grid=.1,snap=true,osnap=true,ortho=false,tracking=false,multi=false,history=[],hist=0,lastSave=0,ref=null
const link=k=>'cad-office.html?doc='+encodeURIComponent(k),opt=(s,v)=>s.map(x=>'<option '+(String(x)===String(v)?'selected':'')+'>'+esc(x)+'</option>').join('')
const tip=(s,err=false)=>{$('prompt').textContent=s;$('prompt').className=err?'error':''}
function show(title,body,wide=false){
 dlg.className=wide?'fullview':'';dlg.innerHTML='<div class="spread"><h2>'+esc(title)+'</h2><button id="close">Close</button></div>'+body
 $('close').onclick=()=>dlg.close();if(!dlg.open)dlg.showModal()
}
function message(s){show('Studio', '<p>'+esc(s)+'</p>')}
window.addEventListener('unhandledrejection',e=>{if(!d)message(e.reason?.message||'Action unavailable.');else tip(e.reason?.message||'Action unavailable.',true)})
let pendingSave=false
window.addEventListener('beforeunload',e=>{if(pendingSave){e.preventDefault();e.returnValue=''}})
async function save(){
 if(!d)return
 pendingSave=true;let v=++lastSave;d.changed=Date.now();$('status').textContent='Saving…'
 try{await put(clone(d));if(v===lastSave){pendingSave=false;$('status').textContent='Saved on device'}}catch{$('status').textContent='Save failed · export JSON';persist=false}
}
async function go(k){if(d)await save();location.href=link(k)}
$('free').onclick=()=>go(uid())
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.querySelector('header').classList.toggle('mini')}}
$('open').onclick=async()=>{
 let files=await list()
 show('Local drawings','<p>Stored in this browser. Export a JSON backup before clearing site data.</p>'+files.map(x=>'<a class="job" href="'+link(x.code)+'">'+esc(x.name)+' · '+x.entities.length+' entities · '+esc(x.status)+'</a>').join('')+'<button id="loadjson">Import JSON backup</button>')
 files.forEach((x,i)=>{
 if(x.code===code||x.n||x.town)return
 let b=document.createElement('button');b.textContent='Delete '+x.name
 b.onclick=async()=>{if(confirm('Permanently delete '+x.name+' from this device?')){await remove(x.code);dlg.close();location.reload()}}
 dlg.append(b)
 })
 $('loadjson').onclick=()=>{$('file').accept='.json';$('file').click()}
}
async function start(){
 try{docs=await list()}catch{persist=false}
 docs.sort((a,b)=>b.changed-a.changed)
 if(params.has('free')&&!code){code=uid();window.history.replaceState(null,'',link(code))}
 if(!code){office();master32().catch(e=>message(e.message));return}
 if(!/^job-([1-9]|1\d|20)$|^free-[\w-]+$|^town-\d+-\d+$/.test(code))return message('Invalid drawing address.')
 let stored=docs.find(x=>x.code===code)
 d=stored||newDoc(code)
 if(d.n)j=d.generated||job(d.n)
 if(code.startsWith('town-')){
 let [,m,i]=code.split('-').map(Number),{use,address,init,elevation,river,road}=await import('./city.mjs')
 let s=JSON.parse(localStorage.getItem('icm.mahi.2.'+m))||init(m)
 need(m>=0&&m<=20&&i>=0&&i<192&&!river(i)&&!road(use(s,i))&&!['clinic','village'].includes(use(s,i)),'Choose a buildable parcel in Town Planning.')
 d.town={m,i};d.name='Mahi Nagar · '+address(i);d.site=box([0,0],[50,50]);d.rl=elevation(i)
 }else if(j){Object.assign(d,{site:j.site,road:j.road,obstacles:j.obstacles,rl:202+j.n*.3})}
 if(!stored&&!d.n&&!d.town){d.name='Drawing '+(docs.length+1)}
 $('plotSize').hidden=!!(j||d.town);$('office').hidden=true;$('desk').hidden=false;document.body.classList.add('dark')
 $('switch').hidden=false;$('plan').onclick=()=>{reset();fit()}
 grid=d.units==='ft'?.3048:.1
 $('tabs').innerHTML=[d,...docs.filter(o=>o.code!==code).slice(0,6)].map(x=>'<a class="'+(x.code===code?'here':'')+'" href="'+link(x.code)+'">'+esc(x.name)+'</a>').join('')
 $('tools').innerHTML=Object.entries(groups).map(([k,v])=>'<small>'+k+'</small>'+v.split(' ').map(t=>'<button data-tool="'+t+'">'+t.toUpperCase()+'</button>').join('')).join('')
 $('tools').insertAdjacentHTML('afterbegin','<button data-tool="select">↖ Select</button><button data-use="Wall">▥ Wall</button><button data-use="Door">◰ Door</button><button data-use="Window">▤ Window</button>')
 $('tools').onclick=e=>{let {tool,use}=e.target.dataset;if(use){toolRole=use;begin('line')}else if(tool)begin(tool)}
 ribbon();split32()
 $('submit').textContent=j?'Submit review':d.town?'Return to town':'Check drawing'
 if(d.ref)await loadRef();if(d.status!=='Draft')issues=d.rev.at(-1)?.issues||[]
 reset();fit();save();new ResizeObserver(()=>{if(!pan)draw()}).observe(map)
 if(j&&!d.started)brief()
 if(d.town&&!stored)message('Survey transfer · '+d.name+'\n50 × 50 m, north up. RL '+fmt(d.rl)+' m. Draw closed rectangular rooms and choose a room use. Return to town places a model on this parcel. Zoning and services are separate.')
 if(!j&&!d.town&&!stored)templates()
 if(d.training&&params.get('view')==='3d')requestAnimationFrame(()=>$('model').click())
}
function office(){
 let {wins:completed,money,rep,badges,title,unlocked}=record(docs,job,titles)
 $('office').innerHTML='<div class="spread"><div><small class="kicker">Mahi Civil Consultants · '+title+'</small><h1>Drawing office</h1></div><div><b>₹'+money.toLocaleString('en-IN')+' earned · '+completed.length+(completed.length===1?' approval':' approvals')+'</b><p>Approved work · '+rep+'% consultancy reputation</p><button id="portfolio">Export portfolio</button></div></div>'+
 '<div class="hero"><div><small>New enquiry · Banswara, Rajasthan</small><h2>Sharma Family Residence</h2><p>“My parents will live with us. Can you keep their bedroom on the ground floor and leave space for a future staircase?”</p><p>30 × 50 ft · East road · ₹25 lakh</p><a class="btn gold" href="'+link('job-4')+'">Open commission</a><a class="btn" style="color:white" href="town.html?mission=1">Town planning</a></div><img src="survey.svg" alt="Dimensioned east-facing plot on the survey sheet"></div>'+
 '<div class="tour"><div><small>Free CAD &nbsp; / &nbsp; Interactive model</small><h3>Lake Road residence</h3><p>Explore a furnished two-bedroom home, move an exterior wall or watch the build. This editable practice model earns no career credit.</p></div><button class="btn gold" id="tour">Explore in 3D ↗</button></div><div class="spread"><h2>Career assignments</h2><div class="row"><button id="newOffice">Free drawing</button><select id="filter">'+opt(['All projects','Available','In progress','Corrections','Completed'])+'</select></div></div><div id="jobs" class="jobs"></div><p>'+draftTerms+'</p>'
 $('tour').onclick=async()=>{
 let {residence}=await import('./residence.mjs'),key='free-lake-road'
 if(!await load(key))await put(residence(key))
 location.href=link(key)+'&view=3d'
 }
 $('office').insertAdjacentHTML('afterbegin','<div class="awards">'+badges.join(' · ')+'</div>')
 $('jobs').insertAdjacentHTML('beforebegin','<section class="card"><div class="spread"><h3>Contract desk · '+(unlocked?'Endless career':'Practice enquiries')+'</h3><button id="generate">New enquiry</button></div><p>Offers run locally. Finish the 20 core assignments to unlock ranked endless contracts. Practice jobs remain available now. Offers include a ground-floor drawing, access and daylight checks, then a possible client change.</p><div id="incoming"></div><div id="activeOffers"></div></section>')
 $('generate').onclick=()=>generate(unlocked)
 $('activeOffers').innerHTML=docs.filter(x=>x.generated).map(x=>'<a class="job" href="'+link(x.code)+'">'+esc(x.name)+' · '+esc(x.generated.place)+' · '+esc(x.status)+' · Rev '+x.rev.length+'</a>').join('')
 $('newOffice').onclick=$('free').onclick
 function render(){
 $('jobs').innerHTML=jobsList.map(m=>{
 let x=docs.find(x=>x.n===m.n),stage=!x?'Available':x.status.startsWith('APPROVED')?'Completed':x.status==='Draft'?'In progress':'Corrections'
 if($('filter').selectedIndex&&$('filter').value!==stage)return ''
 return '<a class="job" href="'+link('job-'+m.n)+'"><small>'+String(m.n).padStart(2,'0')+' / '+stage+' · '+m.due+' min</small><h3>'+esc(m.title)+'</h3><p>'+esc(m.client)+' · '+esc(m.place)+'</p><b>'+(m.verified?'Transcription lab':'Fee ₹'+m.fee)+' · Rev '+(x?.rev.length||0)+'</b></a>'
 }).join('')||'No projects in this group.'}
 $('filter').onchange=render;render()
 $('portfolio').onclick=()=>download('ICM-portfolio.json',JSON.stringify(completed,null,2),'application/json')
}
function templates(){
 show('Start a drawing','<label>Designed by<input maxlength="70" id="creditName"></label><p>Free CAD · no deadline or automatic approval.</p><label>Title <input id="name" value="'+esc(d.name)+'"></label><label>Sheet model<select id="template">'+opt(['Blank','Residential site · 15 × 10 m','Survey parcel · 50 × 50 m','A3 border · 420 × 297 mm'])+'</select></label><button class="gold" id="startFree">Create drawing</button>')
 $('startFree').onclick=()=>{d.author=$('creditName').value.trim();d.name=$('name').value||d.name;let i=$('template').selectedIndex;if(i)d.site=box([0,0],[[0,0],[15,10],[50,50],[.420,.297]][i]);if(i===3){d.units='mm';grid=.005}
 $('tabs').firstElementChild.textContent=d.name;dlg.close();reset();fit();save()}
}
function brief(){
 let u=d.units==='ft'?.3048:1,site=chart({...d,entities:[],contours:true},{w:540,h:258,...frame({...d,entities:[]},510,258),print:true})
 show('Enquiry · '+j.title,'<div class="kicker">'+esc(j.client)+' · '+esc(j.place)+'</div><p>'+esc(j.story)+'</p><div id="survey">'+site+'</div><p class="compact">Fictional field book · N up. East road, private boundaries on the other sides. RL in m, schematic 0.15 m intervals. No site-specific legal setbacks are assumed.</p><div class="notice">Budget ₹'+j.budget+' lakh · fee ₹'+j.fee+' · '+j.due+' minute target</div><pre>'+esc(taskText(j,u))+'</pre><p>'+(j.n===4?'Use rectangular rooms, 0.9 m accessible bedroom connection, an exterior entrance, a door into each room and exterior windows for both bedrooms, living and kitchen. Access through connected rooms is checked. Keep parking against the east edge. Cost review uses an editable training rate per square metre.':'Choose a use before drawing. Use rectangles for areas, lines for openings and bars.')+'</p>'+
 (j.verified?'<p class="warning">For project work obtain a verified issue schedule. For career training you can instead transcribe the synthetic practice sheet. Its coordinates and symbol sizes are drafting exercises only. No structural design has been supplied or verified. Supply [role, x1, y1, x2, y2, optional diameter in mm] arrays in metres. Use opposite corners for rectangles or endpoints for bars. This exercise checks transcription only.</p><button id="lab">Use drafting practice sheet</button><input id="source" placeholder="Drawing no. and revision" value="'+esc(d.source)+'"><textarea id="schedule" rows="4">'+esc(JSON.stringify(d.schedule||[]))+'</textarea>':'')+
 '<label>Practice setting<select id="mode">'+opt(['Beginner','Practice','Professional','Exam'],d.mode)+'</select></label><button class="gold" id="accept">Accept & open survey</button> <button id="negotiate">Request more time</button><p id="client"></p><p class="compact">'+draftTerms+'</p>')
 if(j.verified)$('lab').onclick=()=>{$('source').value='Training only / CAD-'+j.n+' R0';$('schedule').value=JSON.stringify(labSheets[j.n]);$('client').textContent='Draw these coordinates manually in metres. Use Apply properties for the bar diameter.'}
 $('negotiate').onclick=()=>{if(d.started){$('client').textContent='The contract is active. The deadline is fixed.';return}d.extra=10;$('client').textContent='Client agreed to ten additional minutes for this drawing.';save()}
 $('accept').onclick=()=>{try{
 if(j.verified){let schedule=JSON.parse($('schedule').value);need(Array.isArray(schedule)&&schedule.length<=200&&schedule.every(v=>Array.isArray(v)&&Object.hasOwn(j.req,v[0])&&v.slice(1,5).length===4&&v.slice(1,5).every(Number.isFinite)&&(v[0]!=='Rebar'||v[5]>0)),'Check the reference array.');if($('source').value.startsWith('Training only'))need(JSON.stringify(schedule)===JSON.stringify(labSheets[j.n]),'Restore the practice sheet before acceptance.')
 d.schedule=schedule;d.source=$('source').value}
 if(!d.started){d.mode=$('mode').value;d.started=Date.now()}
 dlg.close();d.contours=true;reset();save()
 }catch(e){$('client').textContent=e.message}}
 if(d.started)$('mode').disabled=true
}
function reset(){
 refreshSite()
 dockChoice=null
 for(let b of document.querySelectorAll('[data-part].active'))b.classList.remove('active')
 if($('levels31'))Array.from($('levels31').children).forEach((b,i)=>b.classList.toggle('active',i===d.floor))
 command='';pending=[];picked=[];hover=null;pan=null
 $('cmd').value='';props();draw();tip(d.mode==='Beginner'?'Pick a use, then RECTANGLE and two opposite corners. Type ? for help.':'Ready · ? for command reference.')
}
function fit(){
 let r=frame(d,map.clientWidth,map.clientHeight);origin=r.origin;scale=r.scale;draw()
}
function draw(){
 if(!d||!map.clientWidth)return
 let draft=pending.slice();if(hover&&draft.length)draft.push(hover)
 if(command==='rectangle'&&draft.length===2)draft=[...box(...draft),draft[0]]
 $('surface').innerHTML=chart(d,{w:map.clientWidth,h:map.clientHeight,scale,origin,grid,sel:picked,error:issues.map(x=>x.i),draft,ghost,reference:ref})
 $('stamp').textContent='F'+d.floor+' / '+d.units+' · '+(command.toUpperCase()||'SELECT')+' · '+picked.length+' selected'
 $('tools').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.tool===command))
 for(let [k,v] of Object.entries({grid:snap,osnap,ortho,polar:tracking,multi,pan:command==='pan'}))$(k).classList.toggle('active',v)
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
}
function stateSnapshot(){return clone({site:d.site,entities:d.entities,layers:d.layers,layer:d.layer,hidden:d.hidden,rates:d.rates,rules:d.rules||{},screenRate:d.screenRate||18000,spec:d.spec||''})}
function change(fn){
 let old=stateSnapshot()
 try{fn()
 for(let e of flat(d.entities))if(e.height)need(rect(e),'Component footprints must remain rectangular and axis aligned. Rotate by a multiple of 90 degrees.')
 }catch(e){Object.assign(d,old);tip(e.message,true);return false}
 undo.push(old);if(undo.length>60)undo.shift();redo=[];d.status='Draft';issues=[];reset();save();return true
}
function step(a,b){if(a.length){b.push(stateSnapshot());Object.assign(d,a.pop());d.status='Draft';issues=[];reset();save()}}
$('undo').onclick=()=>step(undo,redo);$('redo').onclick=()=>step(redo,undo)
$('save').onclick=save
$('duplicate').onclick=async()=>{let k=uid();await put({...d,code:k,name:d.name+' copy',n:0,generated:null,town:null,awarded:0,status:'Draft',started:null,rev:[]});go(k)}
function props(){
 notes()
 let e=picked.length===1?d.entities[picked[0]]:null,u=units[d.units]
 $('props').innerHTML='<small>Drawing settings</small><label>Use<select id="role">'+opt(roles,e?.role||toolRole)+'</select></label><label>Units<select id="units">'+opt(Object.keys(units),d.units)+'</select></label><label>Grid step<input type="number" id="step" value="'+fmt(grid/u)+'"></label><label>Floor<select id="floor">'+opt([0,1,2,3,4,5],d.floor)+'</select></label><label>Layer<select id="layer">'+opt(Object.keys(d.layers),e?.layer||d.layer)+'</select></label><div class="row"><button id="addLayer">New layer</button><button id="library">Components</button><button id="manual">How to Use</button></div>'+
 '<details><summary>Layers & survey</summary>'+Object.keys(d.layers).map((k,i)=>'<label><input type="checkbox" data-vis="'+i+'" '+(d.hidden.includes(k)?'':'checked')+'>'+esc(k)+'<input type="color" data-col="'+i+'" value="'+esc(d.layers[k])+'"></label>').join('')+(j?'<label>Contours<input id="contour" type="checkbox" '+(d.contours?'checked':'')+'></label>':'')+'</details>'+
 (e?'<h3>'+e.k+' · '+esc(e.layer)+'</h3>'+e.p.map((q,i)=>'<label>P'+(i+1)+'<input id="q'+i+'" value="'+q.map(x=>fmt(x/u)).join(',')+'"></label>').join('')+(e.r?'<label>Radius<input id="radius" value="'+fmt(e.r/u)+'"></label>':'')+(e.text?'<label>Text<input id="labelText" value="'+esc(e.text)+'"></label>':'')+(e.k==='dimension'?'<label>Offset<input id="offset" value="'+fmt(e.offset/u)+'"></label>':'')+
 (e.closed?'<p>Area '+fmt(polygonArea(e.p))+' m²</p>':'')+
 (parts[e.name]?.shape==='lamp'?'<label>Light <input type="checkbox" id="lit36" '+(e.power===0?'':'checked')+'></label><label>Brightness %<input type="number" min="1" max="100" id="lux36" value="'+(e.power||80)+'"></label><label>Tone<select id="tone36">'+opt(['Warm','Neutral','Cool'],e.tone)+'</select></label><small>Use Night to preview the effect. Illustrative lighting only.</small>':'')+
 (e.material?'<label>Material<select id="matEdit">'+opt(Object.keys(finishes),e.material)+'</select></label><label>Colour<input type="color" id="paint36" value="'+esc(e.color)+'"></label>':'')+
 (e.height?'<label>Height m<input id="editZ" value="'+e.height+'"></label><label>Level offset m<input id="editBase" value="'+e.base+'"></label>'+(e.layer==='Structure'?'<label>Load note kN<input id="loadNote" value="'+(e.load??'')+'"></label>':''):'')+
 (rect(e)&&e.role==='Stair'?'<label>Risers · set height in BOQ<input type="number" id="risers" min="2" max="60" value="'+(e.steps||'')+'"></label>':'')+'<label>Bar Ø mm<input id="dia" value="'+(e.dia||'')+'"></label><button id="apply">Apply properties</button> '+(rect(e)?'<button id="autoDim">Add dimensions</button>':''):'')+
 (ref?'<div class="row"><button id="calibrate">Calibrate</button><button id="refMove">Move trace</button><button id="clearRef">Clear trace</button></div>':'')+
 (j?'<h3>'+esc(j.title)+'</h3><button id="inbox">Client & survey</button> <span id="timer"></span><pre>'+esc(taskText(j,u===.3048?u:1))+'</pre>':'')+
 '<details><summary>Command history</summary><pre>'+esc(history.slice(-30).join('\n'))+'</pre></details>'
 $('role').onchange=e=>{toolRole=e.target.value;if(picked.length)change(()=>picked.forEach(i=>d.entities[i].role=toolRole))}
 $('units').onchange=e=>{d.units=e.target.value;props();draw();save()}
 $('floor').onchange=e=>{d.floor=+e.target.value;reset();save()}
 $('step').onchange=e=>{let v=+e.target.value*u;if(Number.isFinite(v)&&v>=1e-6)grid=v;else tip('Grid must be at least 0.000001 m.',true);draw()}
 $('layer').onchange=e=>{d.layer=e.target.value;save()}
 $('addLayer').onclick=()=>begin('layer')
 $('library').onclick=library
 $('manual').onclick=manual
 if(j){$('inbox').onclick=brief;$('contour').onchange=e=>{d.contours=e.target.checked;draw();save()}}
 for(let el of $('props').querySelectorAll('[data-vis]'))el.onchange=()=>{let k=Object.keys(d.layers)[+el.dataset.vis];d.hidden=el.checked?d.hidden.filter(x=>x!==k):[...d.hidden,k];reset();save()}
 for(let el of $('props').querySelectorAll('[data-col]'))el.onchange=()=>{d.layers[Object.keys(d.layers)[+el.dataset.col]]=el.value;draw();save()}
 if(e){
 if($('paint36'))$('matEdit').onchange=()=>{$('paint36').value=finishes[$('matEdit').value]}
 $('apply').onclick=()=>change(()=>{
 let pts=e.p.map((_,i)=>{let xy=$('q'+i).value.split(',');need(xy.length===2,'Enter x,y.');return xy.map(x=>num(x)*u)})
 if(e.r)e.r=num($('radius').value,true)*u
 if(e.k==='arc')for(let i of [1,2])pts[i]=add(pts[0],mul(unit(sub(pts[i],pts[0])),e.r))
 e.p=pts;e.layer=$('layer').value;if(e.text)e.text=$('labelText').value;if(e.k==='dimension')e.offset=num($('offset').value)*u
 if($('lit36')){let power=num($('lux36').value,true);need(power<=100,'Maximum brightness is 100%.');e.power=$('lit36').checked?power:0;e.tone=$('tone36').value}
 if($('matEdit')){e.material=$('matEdit').value;e.color=$('paint36')?.value||finishes[e.material]}
 if($('editZ')){e.height=num($('editZ').value,true);e.base=num($('editBase').value);need(e.height<50&&Math.abs(e.base)<50,'Use component heights and offsets below 50 m.')}
 if($('loadNote')){if($('loadNote').value)e.load=num($('loadNote').value);else delete e.load}
 if($('risers')){
 let n=+$('risers').value;need($('risers').validity.valid&&Number.isInteger(n),'Use 2–60 whole risers.')
 if(n)e.steps=n;else delete e.steps
 }
 if($('dia').value)e.dia=num($('dia').value,true)
 need(edges(e).every(([a,b])=>dist(a,b)>1e-6),'Zero-length edge.')})
 if(rect(e))$('autoDim').onclick=()=>change(()=>{for(let [a,b] of edges(e).slice(0,2))d.entities.push(create('dimension',[a,b],{floor:d.floor,layer:'Notes',offset:-.4}))})
 }
 if(ref){$('calibrate').onclick=()=>begin('calibrate');$('refMove').onclick=()=>begin('trace');$('clearRef').onclick=()=>{ref=null;delete d.ref;reset();save()}}
}

function manual(){guide(show)}
$('how').onclick=manual
$('samples').onclick=()=>{
 show('Editable samples','<p>Open an independent editable drawing. Use 2D Plan to change room dimensions, 3D to inspect the model and Elevations to review the outside. All examples are architectural or drafting studies, not approved construction designs.</p><div class="sample39">'+[['Lake Road residence','Single-storey 2BHK · parking, kitchen and furnishings'],['Courtyard duplex','G+1 · connected stair and upper landing, bedrooms and furnished kitchen'],['Survey consultancy office','Reception, drafting desks, meeting and records rooms'],['RCC frame','Illustrative footings, columns, beams and slab'],['Signature Residence','Khushi Dave · G+2 with terrace garden and walk-through']].map(([v,desc],i)=>'<button data-sample="'+i+'"><strong>'+v+'</strong><small>'+desc+'</small><span>Open editable model ↗</span></button>').join('')+'</div>')
 for(let b of dlg.querySelectorAll('[data-sample]'))b.onclick=async()=>{let k=uid();await put(example(+b.dataset.sample,k));await go(k)}
}
$('browse').onclick=()=>browser(d,records(d),show,i=>{
 dlg.close();let e=d.entities[i];d.floor=e.floor;d.hidden=d.hidden.filter(k=>k!==e.layer);reset();picked=[i];props();fit()
})
$('plotSize').onclick=()=>{
 if(j||d.town)return message('This parcel is set by the site survey.')
 show('Site size','<p>Southwest corner is 0,0. Drawing geometry will keep its coordinates.</p><label>Width m<input type="number" id="pw"></label><label>Depth m<input type="number" id="ph"></label><button id="setSite">Apply boundary</button>')
 $('setSite').onclick=()=>{try{
 const size=[num($('pw').value,true),num($('ph').value,true)]
 need(Math.max(...size)<=10000,'Maximum site extent is 10 km.')
 if(change(()=>{d.site=box([0,0],size)})){dlg.close();fit()}
 }catch(e){message(e.message)}}
}
$('gridlines').onclick=()=>{
 show('Structural grids','<p>Enter 2–30 comma-separated coordinates on each axis in metres. Lines and labels are placed on Grids on this floor.</p><label>X axes<input id="axesX" value="0,4,8"></label><label>Y axes<input id="axesY" value="0,5,10"></label><button id="axesAdd">Add grid</button><p id="gridErr"></p>')
 $('axesAdd').onclick=()=>{try{
 let axis=['axesX','axesY'].map(k=>$(k).value.split(',').map(x=>num(x)).sort((a,b)=>a-b))
 need(axis.every(q=>q.length>1&&q.length<=30&&new Set(q).size===q.length),'Use distinct coordinates.')
 change(()=>{d.layers.Grids='#768aa4'
 axis.forEach((seq,i)=>seq.forEach((v,n)=>{let p=[axis[1-i][0],axis[1-i].at(-1)].map(t=>i?[t,v]:[v,t])
 let opt={floor:d.floor,layer:'Grids',text:(i?'Y':'X')+(n+1)}
 d.entities.push(create('line',p,opt),create('text',[p[0]],opt))}))});dlg.close()
 }catch(e){$('gridErr').textContent=e.message}}
}
let symbol=null
$('parts').onclick=library
function library(){
 show('Components','<p>Dimensions in metres. Structure and MEP components show geometry only. Opening heights use BOQ settings.</p><label>Type<select id="sym">'+opt(Object.keys(parts))+'</select></label><div class="ruleFields">'+[['bw','Length'],['bh','Depth'],['bz','Height'],['baseZ','Level offset'],['ox','X position'],['oy','Y position']].map(([k,t])=>'<label>'+t+'<input type="number" step="any" id="'+k+'"></label>').join('')+'</div><label>Finish<select id="finishPart">'+opt(Object.keys(finishes))+'</select></label><button id="place">Place with cursor</button> <button id="exact">Insert at X,Y</button><p id="partMsg"></p>')
 $('sym').onchange=()=>{
 let a=parts[$('sym').value]
 for(let [k,v] of Object.entries({bw:a.x,bh:a.y,bz:a.z,baseZ:a.base}))$(k).value=v
 $('bh').disabled=$('exact').disabled=a.shape==='line'
 $('baseZ').disabled=$('bz').disabled=!a.z
 $('finishPart').value=a.group==='Structure'?'Concrete':a.group==='MEP'?'Porcelain':a.role==='Window'||$('sym').value==='Glass door'?'Glass':a.shape==='seat'?'Fabric':'Timber'
 }
 $('sym').onchange()
 for(let k of ['place','exact'])$(k).onclick=()=>{try{
 let material=$('finishPart').value
 symbol={kind:$('sym').value,w:num($('bw').value,true),h:num($('bh').value),z:num($('bz').value),base:num($('baseZ').value),material,color:finishes[material]}
 if(k==='exact'){
 let a=[num($('ox').value),num($('oy').value)]
 if(change(()=>insert([a])))dlg.close();else $('partMsg').textContent=$('prompt').textContent
 }else{dlg.close();begin('insert')}
 }catch(e){$('partMsg').textContent=e.message}}
}
function insert(p){d.entities.push(buildPart(d,symbol,p))}
function begin(k){
 if(k==='select'){reset();return}
 if(groups.Draw.split(' ').includes(k)||['measure','pan','insert'].includes(k))picked=[]
 if((groups.Modify.split(' ').includes(k)||['block','explode'].includes(k))&&!picked.length){tip('Select one or more objects first. Use Multi for two lines.',true);return}
 pending=[];command=k;props();draw()
 tip(k==='pan'?'Drag to pan. Esc to select.':k==='calibrate'?'Pick two trace points, then type their known length.':k==='trace'?'Pick two points to shift the trace.':k==='insert'?'Pick insertion point. Doors and windows need a direction point too.':d.mode==='Exam'?k.toUpperCase():help[k])
 if(['erase','extend','explode','hatch'].includes(k))complete([])
 else if(['fillet','chamfer','offset','layer','array'].includes(k))$('cmd').focus()
}
function complete(args){
 let k=command,p=pending.slice(),u=units[d.units],tokens=p.map(q=>q.map(n=>n/u).join(',')).concat(args),result=''
 if(!k)return
 if(k==='catalogue'){try{need(args.length===1,'Enter one x,y point.');let q=args[0].split(',').map(x=>num(x)*u);need(q.length===2,'Use x,y.');putPart(q)}catch(e){tip(e.message,true)}return}
 if(k==='pan'){reset();return}
 if(k==='calibrate'||k==='trace'){
 try{need(p.length===2&&dist(...p)>.00001,'Pick two distinct points.');if(k==='trace'){let [dx,dy]=sub(p[1],p[0]);ref.x+=dx;ref.y+=dy}
 else{let f=num(args[0],true)*u/dist(...p);ref.w*=f;ref.h*=f;ref.x=p[0][0]+(ref.x-p[0][0])*f;ref.y=p[0][1]+(ref.y-p[0][1])*f}
 Object.assign(d.ref,{x:ref.x,y:ref.y,w:ref.w,h:ref.h});reset();save()}catch(e){tip(e.message,true)}return}
 if(k==='measure'){try{result=execute(d,k,picked,tokens,toolRole);reset();tip(result)}catch(e){tip(e.message,true)}return}
 if(change(()=>{if(k==='insert')insert(p);else result=execute(d,k,picked,tokens,toolRole)}))tip(result||'Placed.')
}
function parse(str){
 if(!str.trim()){complete([]);return}
 let a=str.trim().split(/\s+/),k=a[0].toLowerCase()
 if(k==='polygon'){
 need(a.length===4,'POLYGON sides x,y radius')
 let n=num(a[1]),q=a[2].split(',').map(t=>num(t)*units[d.units]),r=num(a[3],true)*units[d.units]
 need(q.length===2&&Number.isInteger(n)&&n>=3&&n<=128,'Use 3–128 sides and a centre.')
 change(()=>d.entities.push(create('polyline',Array.from({length:n+1},(_,i)=>add(q,polar(2*Math.PI*(i%n)/n,r))),{floor:d.floor,layer:d.layer,role:'Outline'})));return
 }
 if(k==='?')return manual()
 if(k==='undo'||k==='redo'||k==='fit'||k==='save')return $(k).click()
 if(k==='use'){let v=roles.find(r=>r.toLowerCase()===a.slice(1).join(' ').toLowerCase());need(v,'Unknown use.');toolRole=v;reset();return}
 k=aliases[k]||k
 if(commands.includes(k)){a.shift();begin(k);if(!a.length||!command||command!==k)return}
 need(command,'Choose a tool or enter a command. Type ? for help.')
 let required=numeric[command]
 if(a.length===1&&a[0].includes(',')&&pending.length+1<required){
 let v=a[0].replace(/^@/,'').split(',').map(x=>num(x)*units[d.units]);need(v.length===2,'Use x,y.')
 accept(a[0][0]==='@'?add(pending.at(-1)||[0,0],v):v);return}
 complete(a)
}
$('command').onsubmit=e=>{e.preventDefault();let s=$('cmd').value.trim();$('cmd').value=''
 if(s){history.push(s);hist=history.length}
 try{for(let q of s.split(';')){parse(q);if($('prompt').classList.contains('error'))break}}catch(err){tip(err.message,true)}}
function accept(q){
 if(command==='catalogue')return putPart(q)
 if(!command){
 let min=12/scale,index=-1
 d.entities.forEach((e,i)=>{if(e.floor!==d.floor||d.hidden.includes(e.layer))return
 let gap=e.k==='text'?dist(q,e.p[0]):Math.min(...edges(e).map(([a,b])=>distance(q,a,b)))
 if(gap<=min){min=gap;index=i}})
 if(index<0&&!multi)picked=[]
 if(index>=0)picked=multi?picked.includes(index)?picked.filter(i=>i!==index):[...picked,index]:[index]
 props();draw();tip(picked.length+' selected. Select a modification or edit Properties.');return
 }
 pending.push(q)
 let count=command==='insert'?(parts[symbol.kind].shape==='line'?2:1):['trace','calibrate'].includes(command)?2:numeric[command]
 if(count===pending.length){
 if(['text','rotate','scale','calibrate'].includes(command)){tip('Type '+({text:'label text',rotate:'degrees',scale:'scale factor',calibrate:'the known length in '+d.units})[command]+' and press Enter.');$('cmd').focus()}
 else complete([])}
 else{tip(pending.length+' point(s) · '+(command==='polyline'?'pick next, repeat start to close and Finish.':'pick next point.'));draw()}
}
function coords(e){
 let r=map.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function at(e){
 let [x,y]=coords(e),q=[(x-origin[0])/scale,(origin[1]-y)/scale]
 if(!command||command==='pan'||command==='calibrate')return q
 if(osnap){
 let min=10/scale,hit
 for(let a of d.entities)if(a.floor===d.floor&&!d.hidden.includes(a.layer))for(let p of snapPoints(a)){let t=dist(q,p);if(t<min){min=t;hit=p}}
 if(hit)return hit}
 if(snap)q=q.map(x=>Math.round(x/grid)*grid)
 if(pending.length){let a=pending.at(-1),v=sub(q,a)
 if(ortho&&command!=='rectangle')q=Math.abs(v[0])>Math.abs(v[1])?[q[0],a[1]]:[a[0],q[1]]
 else if(tracking){let k=Math.PI/12;q=add(a,polar(Math.round(angle(v)/k)*k,len(v)))}}
 return q
}
map.onpointerdown=e=>{if(e.target.closest('button'))return;map.setPointerCapture(e.pointerId)
 if(command==='pan'||e.button===1)pan={p:coords(e),o:origin}}
map.onpointerup=e=>{if(e.target.closest('button'))return
 if(!pan&&e.button===0)accept(at(e));pan=null}
map.onpointercancel=()=>pan=null
map.onpointermove=e=>{if(pan){origin=add(pan.o,sub(coords(e),pan.p));draw();return}
 hover=at(e);let [x,y]=add(origin,[hover[0]*scale,-hover[1]*scale])
 Object.assign($('cross').style,{display:'block',left:(x-6)+'px',top:(y-6)+'px'})
 $('pos').textContent=hover.map(n=>fmt(n/units[d.units])).join(', ')+' '+d.units
 if(pending.length)draw()}
map.onpointerleave=()=>$('cross').style.display='none'
function zoom(f,p=[map.clientWidth/2,map.clientHeight/2]){let z=Math.min(1e6,Math.max(.001,scale*f));origin=add(p,mul(sub(origin,p),z/scale));scale=z;draw()}
map.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,coords(e))}
$('plus').onclick=()=>zoom(1.4);$('minus').onclick=()=>zoom(1/1.4);$('fit').onclick=fit
$('pan').onclick=()=>command==='pan'?reset():begin('pan')
$('grid').onclick=()=>{snap=!snap;draw()};$('osnap').onclick=()=>{osnap=!osnap;draw()}
$('ortho').onclick=()=>{ortho=!ortho;tracking=false;draw()}
$('polar').onclick=()=>{tracking=!tracking;ortho=false;draw()}
$('multi').onclick=()=>{multi=!multi;draw()}
$('cancel').onclick=reset;$('done').onclick=()=>complete([])
window.onkeydown=e=>{
 if(dlg.open||!d)return
 if(e.ctrlKey&&['z','y','s'].includes(e.key)){e.preventDefault();$(({z:'undo',y:'redo',s:'save'})[e.key]).click();return}
 if(e.key==='Escape')reset()
 if(e.key==='F8'){$('ortho').click();e.preventDefault()}
 if(e.target===$('cmd')&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();hist=Math.min(history.length,Math.max(0,hist+(e.key==='ArrowUp'?-1:1)));$('cmd').value=history[hist]||''}
 if(/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName))return
 if(e.key==='Delete')begin('erase')
 if(e.key==='Enter')complete([])
 if(/^[a-z]$/i.test(e.key)&&!e.ctrlKey)$('cmd').focus()
}
setInterval(()=>{if(j&&$('timer')&&d.started){let remain=(j.due+(d.extra||0))*60-(Date.now()-d.started)/1000;$('timer').textContent=remain<=0?'Overdue':Math.ceil(remain/60)+' min left'}},1000)

import {extract,review,quantities,records,isRoom,area} from './review.mjs'
import {offer} from './generator.mjs'
let offers=[]
async function generate(ranked){
 let signatures=docs.filter(x=>x.generated).reverse().map(x=>x.generated)
 try{signatures=JSON.parse(localStorage.getItem('icm.cad.recent')||'[]')}catch{}
 let m=offer(signatures,Date.now(),docs.filter(x=>x.generated&&x.finished).sort((a,b)=>a.finished-b.finished).map(x=>x.generated));offers.splice(0,offers.length,m)
 try{localStorage.setItem('icm.cad.recent',JSON.stringify([...signatures,m].slice(-15).map(({title,place,client,sig})=>({title,place,client,sig}))))}catch{}
 $('incoming').innerHTML='<div class="notice"><small>'+esc(m.client)+' · '+esc(m.place)+'</small><h3>'+m.title+'</h3><p>'+esc(m.story)+'</p><pre>'+taskText(m)+'</pre><p>₹'+m.budget+' lakh · '+m.due+' min · '+(ranked?'Fee ₹'+m.fee:'Unranked')+'</p><p id="deal">The client may ask for a larger '+m.focus.toLowerCase()+'.</p><div class="row"><button id="yes">Accept contract</button><button id="more">Negotiate scope</button><button id="no">Reject</button></div></div>'
 $('no').onclick=()=>{$('incoming').textContent='Offer declined. Your existing jobs are unchanged.'}
 $('more').onclick=()=>{m.target-=m.req[m.focus][2]/2;m.due+=10;m.fee=Math.round(m.fee*.9);$('more').disabled=true;$('deal').textContent='Client accepts a smaller expansion to '+fmt(m.target)+' m² and '+m.due+' minutes. Revised fee ₹'+m.fee+(ranked?'':' (practice only)')}
 $('yes').onclick=async()=>{let k=uid();await put({...newDoc(k,m.title),generated:m,n:21,practice:!ranked,site:m.site});location.href=link(k)}
}
function notes(){
 project()
 let prev=d.rev.at(-1)
 $('review').innerHTML=(prev?'<div class="notice" style="color:#16332f"><small style="color:#16332f">Desk review R'+d.rev.length+'</small><b>'+esc(prev.status)+'</b><p>'+esc(prev.feedback)+'</p><button id="oldRev">Revision log</button></div>':'')+(d.request?'<p>Client change · '+(d.generated?'Increase '+d.request.role+' to '+fmt(d.request.target)+' m²':'Kitchen ≥ '+fmt(d.request.kitchen+d.request.delta)+' m². Keep both bedrooms at their original areas or larger.')+'</p>':'')+
 issues.map((x,i)=>'<button class="error" data-issue="'+i+'">'+esc(x.text)+'</button>').join('')
 if($('oldRev'))$('oldRev').onclick=revisionLog
 for(let el of $('review').querySelectorAll('[data-issue]'))el.onclick=()=>{let a=issues[+el.dataset.issue],e=d.entities[a.i];if(e){d.floor=e.floor;picked=[a.i];props();fit()}tip(a.text,true)}
}
function revisionLog(){
 show('Saved submissions',d.rev.map((x,i)=>'<div class="card">R'+(i+1)+' · '+esc(x.status)+' · '+x.score+'%<p>'+esc(x.feedback)+'</p><button data-rev="'+i+'">Compare in pink</button> <button data-restore="'+i+'">Restore geometry</button></div>').join('')||'Submit a version to start the revision log.')
 for(let e of dlg.querySelectorAll('[data-rev]'))e.onclick=()=>{ghost=d.rev[+e.dataset.rev].entities;dlg.close();draw();tip('Pink = prior submission. Compare again to hide.')}
 for(let e of dlg.querySelectorAll('[data-restore]'))e.onclick=()=>{dlg.close();change(()=>{let v=d.rev[+e.dataset.restore];Object.assign(d,clone(v.settings||{}));d.entities=clone(v.entities)});fit()}
}
$('compare').onclick=()=>{if(ghost.length){ghost=[];draw()}else revisionLog()}
function submission(){
 if(j&&!d.started)return brief()
 let r=review(d),elapsed=d.started?Math.ceil((Date.now()-d.started)/60000):0,due=j?j.due+(d.extra||0):0
 issues=r.issues
 let feedback=issues.length?issues[0].text:'The checked drawing requirements are met.'
 if(j&&d.mode==='Exam'&&elapsed>due){r.status='REVISE AND RESUBMIT';feedback='Exam time elapsed. The geometry assessment is retained. Start a new attempt to qualify.'}
 let ask=!issues.length&&r.status.startsWith('APPROVED')&&!d.request&&(j?.n===4||d.generated)
 if(ask){
 let spaces=records(d).filter(isRoom),size=k=>Math.max(0,...spaces.filter(e=>e.role===k).map(area))
 if(d.generated&&size(j.focus)>=j.target)ask=false
 if(ask){
 d.request=d.generated?{role:j.focus,target:j.target}:{kitchen:size('Kitchen'),delta:1,Bedroom:size('Bedroom'),'Accessible bedroom':size('Accessible bedroom')}
 r.status='REVISE AND RESUBMIT'
 feedback=d.generated?'Client email · please enlarge the '+j.focus.toLowerCase()+' to '+fmt(j.target)+' m². Keep all other requirements.':'Mr Sharma · Can we add 1 m² to the kitchen? Please retain both bedroom areas and the ₹25 lakh budget.'
 }}
 if(d.town&&!r.issues.length&&!records(d).some(isRoom)){feedback='Draw at least one rectangular room and select its use.';r.status='INCOMPLETE DRAWING'}
 if(!j&&!d.town&&issues.length===0)r.status='Drawing check complete'
 d.status=r.status;d.score=r.score;if(j)d.rating=satisfaction(r,elapsed,due,r.status.startsWith('APPROVED'))
 if(j&&r.status.startsWith('APPROVED')){d.awarded=Math.max(d.awarded||0,r.score);d.bestRating=Math.max(d.bestRating||0,d.rating);d.finished=Date.now()}
 d.rev.push({settings:clone({rates:d.rates,rules:d.rules||{},layers:d.layers,layer:d.layer,hidden:d.hidden,screenRate:d.screenRate||18000,spec:d.spec||''}),rating:d.rating,source:d.source,entities:clone(d.entities),status:r.status,feedback,issues:clone(issues),score:r.score,time:Date.now()})
 notes();draw();save()
 show('Senior desk · revision '+d.rev.length,'<h3>'+esc(r.status)+'</h3><p>'+esc(feedback)+'</p><div class="notice">'+r.passed+' / '+r.checks+' automated checks · '+r.score+'%'+(j?' · Client '+d.rating+'/100 (70 checks, 15 on time, 15 approval) · '+elapsed+' / '+due+' min · '+(d.practice?'Practice contract':d.awarded?'Fee earned ₹'+j.fee:'Fee pending'):'')+'</div>'+
 (j?'<p>Area allowance ₹'+Math.round(r.estimate).toLocaleString('en-IN')+' at ₹'+(d.screenRate||18000)+'/m². A preliminary exercise estimate, separate from the detailed BOQ.</p>':'')+
 issues.map(x=>'<p class="warning">'+esc(x.text)+'</p>').join('')+
 '<p class="compact">Automated educational review. Check architectural adequacy, accessibility and structural safety independently.</p><button id="revise">Return to drawing</button>'+
 (ask&&!d.generated?' <button id="counter">Propose +0.5 m²</button>':'')+
 (j&&d.mode==='Exam'&&elapsed>due?' <button id="retry">Restart timed attempt</button>':'')+
 (d.town&&r.status.startsWith('APPROVED')?' <button class="gold" id="placeTown">Place on plot</button>':''))
 $('revise').onclick=()=>dlg.close()
 if($('counter'))$('counter').onclick=()=>{d.request.delta=.5;d.rev.at(-1).feedback='Mr Sharma accepted a 0.5 m² increase. Bedroom areas must be preserved.';notes();save();dlg.close()}
 if($('retry'))$('retry').onclick=()=>{d.started=Date.now();d.request=null;d.entities=[];undo=[];redo=[];issues=[];d.status='Draft';dlg.close();reset();save()}
 if($('placeTown'))$('placeTown').onclick=async()=>{
 let {m,i}=d.town,rooms=records(d).filter(isRoom).map(e=>({...bbox(e.p),floor:e.floor}))
 let key='icm.cad.parcels.'+m,o=JSON.parse(localStorage.getItem(key)||'{}');o[i]={code:d.code,rooms}
 localStorage.setItem(key,JSON.stringify(o));await save();location.href='town.html?mission='+m+'&plot='+i}
}
$('submit').onclick=submission
$('rules').onclick=()=>editRules(d,show,r=>{dlg.close();change(()=>{d.rules=r})})
function boq(){
 let q=quantities(d),fields={height:'Wall height m',thick:'Wall thickness m',door:'Door height m',window:'Window height m',sill:'Window sill m',slab:'Slab thickness m',foundationRun:'Trench length m',trench:'Trench width m',depth:'Trench depth m',bricks:'Units per m³',labour:'Labour days'}
 let amount=v=>v==null?'Input needed':fmt(v),rate=k=>'<input data-rate="'+k+'" type="number" min="0" step="any" value="'+esc(d.rates[k]??'')+'">'
 let rows=q.rows.map(([k,u,v,f,m])=>'<tr><td>'+k+'<div class="compact">'+f+'</div></td><td>'+amount(v)+' '+u+'</td><td>'+rate(k)+'</td><td>'+(m==null?'—':Math.round(m))+'</td></tr>').join('')
 show('Quantity take-off','<p>Plot '+amount(q.plot)+' m² · built-up proxy '+amount(q.gross)+' m² · carpet proxy '+amount(q.net)+' m² · wall axes '+fmt(q.L)+' m · masonry units '+amount(q.bricks)+'</p><p class="compact">Room rectangles use centreline dimensions. Shared walls count once. Quantities exclude intersections, waste, structural checks and unmodelled work. Enter independent local rates, excluding labour. Blank rows are excluded.</p>'+
 (!q.valid?'<p class="warning">Overlapping or narrow rooms. Resolve geometry before relying on quantities.</p>':'')+
 '<details open><summary>Measurements & specifications</summary><label>Wall material<select id="masonryChoice">'+opt(['Brick','Block'],d.rates.blockwork?'Block':'Brick')+'</select></label>'+Object.entries(fields).map(([k,label])=>'<label>'+label+rate(k)+'</label>').join('')+'<label>Specifications<input id="spec" value="'+esc(d.spec)+'"></label><label>Allowance ₹/m²<input id="allow" type="number" value="'+(d.screenRate||18000)+'"></label></details><table><tr><th>Work</th><th>Quantity</th><th>₹ / unit</th><th>₹</th></tr>'+rows+'</table><h3>Priced subtotal ₹'+Math.round(q.subtotal).toLocaleString('en-IN')+' · '+q.priced+' of '+q.rows.length+' items</h3><p>Missing items prevent a complete construction quote.</p><button id="compute" class="gold">Update estimate</button> <button id="csv">Export current BOQ</button>')
 $('compute').onclick=()=>{try{let rates={};for(let el of dlg.querySelectorAll('[data-rate]'))if(el.value)rates[el.dataset.rate]=num(el.value,true)
 let allowance=num($('allow').value,true);rates.blockwork=$('masonryChoice').value==='Block';let label=$('spec').value;if(!!d.rates.blockwork!==rates.blockwork){let k=rates.blockwork?'Masonry':'Blockwork';delete rates[k]}change(()=>{d.rates=rates;d.spec=label;d.screenRate=allowance});boq()}catch(e){message(e.message)}}
 for(let el of dlg.querySelectorAll('input,select'))el.oninput=()=>{$('csv').disabled=true}
 $('csv').onclick=()=>download('quantities.csv','Item,Unit,Quantity,Rate INR,Cost INR,Basis\n'+q.rows.map(([k,u,v,f,m])=>[k,u,v,d.rates[k],m,f].join(',')).join('\n'),'text/csv')
}
$('boq').onclick=boq



async function loadRef(){
 if(ref?.src)URL.revokeObjectURL(ref.src)
 ref={...d.ref,src:URL.createObjectURL(d.ref.blob)}
}
$('import').onclick=()=>{$('file').accept='.json,.dxf,.jpg,.jpeg,.png,.webp,.pdf';$('file').click()}
$('file').onchange=async()=>{
 let file=$('file').files[0];$('file').value=''
 if(!file)return
 try{
 need(file.size<16*1024*1024,'Import a file under 16 MB.')
 if(/\.json$/i.test(file.name)){
 let data=JSON.parse(await file.text()),k=uid()
 if(data.format==='ICM30'){await put(unpack(data,k));return go(k)}
 let x=newDoc(k,String(data.name||'Imported').slice(0,80))
 need(data.format==='ICM26'&&data.entities.length<=5000,'Choose an ICM drawing backup.')
 x.units=Object.hasOwn(units,data.units)?data.units:'m'
 for(let e of data.entities){
 need(['circle','arc','line','text','dimension','polyline'].includes(e.k)&&Array.isArray(e.p)&&e.p.length>0&&e.p.length<5000&&e.p.every(q=>Array.isArray(q)&&q.length===2&&q.every(n=>Number.isFinite(n)&&Math.abs(n)<1e8)),'Invalid geometry.')
 let pts=e.p
 if(e.k==='circle')pts=[...pts,add(pts[0],[num(e.r,true),0])]
 need(e.k==='polyline'||pts.length===({circle:2,arc:3,line:2,text:1,dimension:2})[e.k],'Invalid vertex count.')
 let a=create(e.k,pts,{floor:Number.isInteger(e.floor)&&e.floor>=0&&e.floor<=5?e.floor:0,role:roles.includes(e.role)?e.role:'Outline',text:String(e.text||''),size:num(e.size??.2,true),offset:num(e.offset??.4)})
 if(e.closed&&e.k==='polyline')a.closed=true
 if(e.dia)a.dia=num(e.dia,true)
 if(/^[\w -]{1,40}$/.test(e.layer)&&!Object.hasOwn(Object.prototype,e.layer)){a.layer=e.layer;x.layers[e.layer]??='#aad7d8'}
 a.hatch=!!e.hatch;x.entities.push(a)
 }
 await put(x);return go(k)
 }
 let io=await import('./io.mjs')
 if(/\.dxf$/i.test(file.name)){
 let {es,ignored}=io.parseDXF(await file.text(),d)
 change(()=>d.entities.push(...es));fit();tip(es.length+' imported on current layer · '+ignored+' unsupported entities skipped. Check scale and assign uses.')
 }else{d.ref=await io.trace(file);await loadRef();reset();save();tip('Trace width starts at 10 m. Use Calibrate with two points of known separation. PDF uses page 1.')}
 }catch(e){message(e.message)}
}
$('export').onclick=()=>{
 show('Plot drawing','<label>Title<input id="sheetTitle" maxlength="60" value="'+esc(d.name+(d.author?' · '+d.author:''))+'"></label><label>Paper<select id="paper">'+opt(['A3','A4'])+'</select></label><label>Scale<select id="ratio">'+opt(['Fit',10,20,25,50,75,100,125,200,500,1000])+'</select></label><p>Landscape · current floor · no reference image. Print at actual size. DXF uses metres and exports dimensions as lines. JSON saves all floors as editable geometry, flattening blocks. It opens as a new free drawing.</p><div class="row">'+['PDF','PNG','SVG','DXF','JSON'].map(k=>'<button data-out="'+k+'">'+k+'</button>').join('')+'</div><p id="ioMsg"></p>')
 for(let b of dlg.querySelectorAll('[data-out]'))b.onclick=async()=>{
 try{
 let io=await import('./io.mjs'),k=b.dataset.out,name=d.code+'.'+k.toLowerCase()
 if(k==='JSON')return download(name,pack(d),'application/json')
 if(k==='DXF')return download(name,io.dxf(d),'application/dxf')
 let sheet=io.sheet(d,$('paper').value,+$('ratio').value||0,$('sheetTitle').value)
 if(k==='SVG')return download(name,sheet.out,'image/svg+xml')
 let c=await io.raster(sheet)
 download(name,k==='PDF'?await io.pdf(c):await new Promise(r=>c.toBlob(r)))
 }catch(e){$('ioMsg').textContent=e.message}
 }
}
function project(){
 let el=$('clientCard')
 if(!j){let spaces=records(d).filter(isRoom)
 el.innerHTML='<small>'+esc(d.name)+'</small>'+(d.training&&d.site?.[1]?.[0]===15.24&&d.site?.[2]?.[1]===9.144?'<h3>Lake Road residence</h3><p>30 × 50 ft · Furnished study</p><p>Try the kitchen east wall. Enter 0.3 m and press Move wall. Compare the room areas, then undo in 2D.</p>':'')+spaces.map(e=>'<div class="spread"><span>'+esc(e.role)+'</span><b>'+area(e).toFixed(2)+' m²</b></div>').join('')+'<p>Room area · '+spaces.reduce((a,e)=>a+area(e),0).toFixed(2)+' m²</p>'+(d.mode==='Exam'?'':inspection(d));return}
 let spaces=records(d),gross=spaces.filter(isRoom).reduce((v,e)=>v+area(e),0),estimate=Math.max(gross*(d.screenRate||18000),quantities(d).subtotal)/1e5
 let msg=d.request?d.generated?'Please increase the '+d.request.role.toLowerCase()+' to '+fmt(d.request.target)+' m².':'Can we enlarge the kitchen without shrinking the bedrooms?':j.story
 let items=Object.entries(j.req).map(([role,[n,a,b]])=>{
 let count=spaces.filter(e=>e.role===role&&(!b?(a?e.k==='line'&&dist(...e.p)>=a-1e-6:true):rect(e)&&Math.min(bbox(e.p).w,bbox(e.p).h)>=a-1e-6&&Math.max(bbox(e.p).w,bbox(e.p).h)>=b-1e-6)).length
 return '<div class="'+(count>=n?'ok':'')+'">'+(count>=n?'✓':'○')+' '+role+' '+count+'/'+n+'</div>'
 }).join('')
 if(d.request){
 let role=d.generated?d.request.role:'Kitchen',target=d.generated?d.request.target:d.request.kitchen+d.request.delta,actual=Math.max(0,...spaces.filter(e=>isRoom(e)&&e.role===role).map(area))
 items+='<div style="grid-column:1/-1" class="'+(actual>=target-1e-6?'ok':'')+'">'+(actual>=target-1e-6?'✓':'○')+' '+role+' · '+actual.toFixed(2)+' / '+target.toFixed(2)+' m²</div>'
 }
 el.innerHTML='<small>CAREER &nbsp; / &nbsp; '+(j.n===21?'CONTRACT':'PROJECT '+String(j.n).padStart(2,'0'))+'</small><h3>'+esc(j.title)+'</h3><p>'+esc(j.place)+' · '+(j.n===4?'30 × 50 ft':j.w+' × '+j.h+' m')+'</p><details '+(d.request?'open':'')+'><summary>'+esc(j.client)+'</summary>'+esc(msg)+'</details>'+
 (d.mode==='Exam'?'':'<details open><summary>Design review · sizes</summary><div class="criteria">'+items+'</div></details>')+
 (j.verified||!gross&&![2,3,4,5,13,14,15,21].includes(j.n)?'<p>Brief budget ₹'+j.budget+'L</p>':'<b class="'+(estimate>j.budget?'error':'')+'">Budget screen &nbsp; ₹'+estimate.toFixed(2)+'L / ₹'+j.budget+'L</b><progress max="'+j.budget+'" value="'+estimate+'"></progress><small>'+gross.toFixed(2)+' m² × ₹'+(d.screenRate||18000)+'/m² or priced subtotal, whichever is higher</small>')+
 '<button class="gold" id="checkPlan">'+(d.rev.length?'Submit revision':'Send to senior')+'</button>'
 if(d.mode!=='Exam')el.insertAdjacentHTML('beforeend',inspection(d))
 $('checkPlan').onclick=submission
}
$('model').onclick=async()=>{
 try{
 let {viewer}=await import('./model.mjs')
 viewer(d,(title,body,wide)=>{
 show('ICM   /   CAD Design Studio', '<div class="modelGrid">'+body+'<aside id="modelReview">'+$('clientCard').innerHTML.replace('id="checkPlan"','id="checkModel"')+'</aside></div>',wide)
 $('close').textContent='2D Plan · Edit furniture'
 $('screen').insertAdjacentHTML('beforebegin','<div class="draftRail">'+['Select','Line','Wall','Door','Window','Column','Dimension','Undo','Redo'].map(k=>'<button title="Back to plan · '+k+'" data-draft="'+k+'">'+k+'</button>').join('')+'</div>')
 for(let b of dlg.querySelectorAll('[data-draft]')){
 const k=b.dataset.draft
 b.disabled=['Undo','Redo'].includes(k)&&$(k.toLowerCase()).disabled
 b.onclick=()=>{dlg.addEventListener('close',()=>{
 if(['Undo','Redo'].includes(k))return $(k.toLowerCase()).click()
 reset();toolRole=['Wall','Window','Door','Column'].includes(k)?k:'Outline'
 begin(k==='Column'?'rectangle':['Wall','Window','Door'].includes(k)?'line':k.toLowerCase())
 },{once:true});dlg.close()}
 }
 if($('checkModel'))$('checkModel').onclick=()=>{dlg.addEventListener('close',submission,{once:true});dlg.close()}
 },entities=>{
 if(change(()=>{d.entities=entities})){
 dlg.addEventListener('close',()=>$('model').click(),{once:true});dlg.close()
 }
 })
 }catch(e){message(e.message)}
}
// Docked object catalogue. Thumbnails use the same box geometry as the building.
let dockChoice=null
function pickPart(kind){
 const t=parts[kind],material=t.group==='Structure'?'Concrete':t.group==='MEP'?'Porcelain':t.role==='Window'||kind==='Glass door'?'Glass':t.shape==='seat'?'Fabric':'Timber'
 reset()
 dockChoice=kind
 symbol={kind,w:t.x,h:t.y,z:t.z,base:t.base,material,color:finishes[material]}
 command='catalogue'
 for(let b of document.querySelectorAll('[data-part]'))b.classList.toggle('active',b.dataset.part===kind)
 tip(kind+' · '+(t.shape==='line'?'Click near the centre of a wall opening.':'Pick the lower left corner in plan.')+' Esc cancels.')
 draw()
}
function putPart(q){
 const t=parts[symbol.kind]
 let p=[q]
 if(t.shape==='line'){
 const walls=extract(d).walls.filter(w=>w.floor===d.floor&&w.hi-w.lo>=symbol.w&&Math.abs(q[1-w.axis]-w.constant)<=Math.max(.12,16/scale)&&q[w.axis]>=w.lo&&q[w.axis]<=w.hi)
 walls.sort((a,b)=>Math.abs(q[1-a.axis]-a.constant)-Math.abs(q[1-b.axis]-b.constant))
 let w=walls[0]
 if(!w)return tip('Choose a longer horizontal or vertical wall. Zoom in and tap the edge.',true)
 let start=Math.max(w.lo,Math.min(w.hi-symbol.w,q[w.axis]-symbol.w/2))
 if(w.gaps.some(g=>start<g.hi-1e-6&&start+symbol.w>g.lo+1e-6))return tip('Another opening is here. Choose a clear wall segment.',true)
 if(t.role==='Window'&&w.owners.length!==1)return tip('Place the window on an exterior wall.',true)
 p=[start,start+symbol.w].map(x=>w.axis?[w.constant,x]:[x,w.constant])
 }
 if(change(()=>insert(p))){picked=[d.entities.length-1];props();draw();tip(symbol.kind+' placed · edit properties or choose another component.')}
}
function ribbon(){
 const tabs={Architecture:['Wall','Room','Bedroom','Living','Kitchen','Toilet','Door','Window','Stair','Parking'],Furniture:[],Structure:['Grids','Beam','Rebar'],MEP:['Pipe','Electrical'],Modify:groups.Modify.split(' '),Draft:[...groups.Draw.split(' '),...groups.Organise.split(' ')],View:['Fit','Pan','3D Site','Schedules','BOQ']}
 $('bar').insertAdjacentHTML('beforebegin','<div id="disciplines">'+Object.keys(tabs).map(k=>'<button>'+k+'</button>').join('')+'</div><div id="actions31"></div>')
 $('tools').insertAdjacentHTML('beforebegin','<aside id="dock"><div class="dockTitle">Project browser</div><div id="levels31"></div><div class="dockTitle">Component library</div><input id="findPart" type="search" placeholder="Search lights, sofa, plants…" aria-label="Find components"><p id="hint31">Click then place, or drag into plan</p><div id="catalogue"></div></aside>')
 const route={Fit:'fit',Pan:'pan','3D Site':'model',Schedules:'browse',BOQ:'boq',Grids:'gridlines'}
 let group='Furniture',cache={}
 function catalogue(){
 let term=$('findPart').value.trim().toLowerCase()
 let names=Object.keys(parts).filter(k=>term?(k+' '+parts[k].group+(parts[k].shape==='lamp'?' lights lighting lamps':'')).toLowerCase().includes(term):group==='Architecture'?['Plan','Openings'].includes(parts[k].group):group===parts[k].group)
 $('catalogue').innerHTML=names.map(k=>'<button draggable="true" data-part="'+k+'"><canvas width="144" height="94"></canvas><strong>'+k+'</strong><span>'+parts[k].x+' m'+(parts[k].y?' × '+parts[k].y:'')+'</span></button>').join('')||'<small>No matching components</small>'
 for(let b of $('catalogue').children){
 let k=b.dataset.part;if(!k)continue
 let t=parts[k],canvas=b.querySelector('canvas')
 b.onclick=()=>pickPart(k)
 b.ondragstart=e=>{e.dataTransfer.setData('text/plain',k);e.dataTransfer.effectAllowed='copy'}
 if(cache[k]){canvas.replaceWith(cache[k]);continue}
 preview(k,canvas).catch(()=>canvas.remove())
 }
 }
 async function preview(k,canvas){
 const {render,scene}=await import('./model.mjs')
 const t=parts[k],ctx=canvas.getContext('2d')
 if(!ctx)return
 let mock=newDoc('free-preview')
 let mat=t.group==='Structure'?'Concrete':t.group==='MEP'?'Porcelain':t.shape==='seat'?'Fabric':'Timber'
 let e=buildPart(mock,{kind:k,w:t.x,h:t.y,z:t.z,base:0,material:mat,color:finishes[mat]},[[0,0],[1,0]])
 if(t.shape==='line')mock.entities.push(create('line',[[-.16,0],[t.x+.16,0]],{role:'Wall'}))
 if(k==='Stair'){mock.rates.height=3;e.steps=17}
 mock.entities.push(e)
 let boxes=k==='Parking'?[{x:0,y:0,z:0,X:t.x,Y:t.y,Z:.08,color:0xc1bcae,type:'paving'}]:scene(mock,{H:3,T:.15,D:2.1,S:.85,W:1.35,floor:-1,stage:20,cutaway:k==='Stair'})
 let a=2.03,b=-.55,h=t.z||(k==='Parking'?.1:3),r=50
 render(ctx,boxes,{eye:[t.x/2-r*Math.cos(a)*Math.cos(b),t.y/2-r*Math.sin(a)*Math.cos(b),h/2-r*Math.sin(b)],yaw:a,pitch:b,ortho:true,size:1.35*Math.max(t.x,t.y,h),cut:-Infinity,detail:false})
 cache[k]=canvas
 }
 function activate(name){
 for(let b of $('disciplines').children)b.classList.toggle('active',b.textContent===name)
 if(['Furniture','Structure','MEP','Architecture'].includes(name)){group=name;$('findPart').value='';catalogue()}
 $('actions31').replaceChildren()
 for(let k of ['Select',...tabs[name],...(name==='Furniture'?['Components','move','rotate','copy','erase']:[])]){
 let b=document.createElement('button');b.textContent=k;b.onclick=()=>{
 if(route[k])return $(route[k]).click()
 if(k==='Components')return library()
 if(k==='Select'||commands.includes(k)){if(groups.Draw.split(' ').includes(k))toolRole='Outline';return begin(k.toLowerCase())}
 if(parts[k])return pickPart(k)
 toolRole=k;begin(['Pipe','Electrical','Wall','Rebar','Beam'].includes(k)?'line':'rectangle')
 }
 $('actions31').append(b)
 }
 }
 for(let b of $('disciplines').children)b.onclick=()=>activate(b.textContent)
 for(let i=0;i<6;i++){
 let b=document.createElement('button');b.textContent='F'+i;b.onclick=()=>{d.floor=i;reset();fit();save()};$('levels31').append(b)
 }
 $('findPart').oninput=catalogue
 map.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='copy'}
 map.ondrop=e=>{e.preventDefault();let k=e.dataTransfer.getData('text/plain');if(Object.hasOwn(parts,k)){pickPart(k);putPart(at(e))}}
 activate('Furniture')
}

let refreshSite=()=>{}
function qualityMenu(){
 let mode='Auto'
 try{mode=localStorage.getItem('icm.quality32')||mode}catch{}
 return '<select aria-label="Graphics quality" id="resolution32">'+opt(['Auto','Low','Medium','High'],mode)+'</select>'
}
async function mini(model,home){
 const canvas=$('live32'),msg=$('notice32'),res=$('resolution32')
 let ctx=canvas.getContext('2d')
 if(!ctx){msg.textContent='Preview unavailable. Use 2D Plan.';return}
 const {scene,render,qualityLevel}=await import('./model.mjs')
 const {sunMap}=await import('./light.mjs')
 let dark36=false,view34=-1,angle=home?2.71:1.9,zoom=1,drag=null,timer,raf,dirty=true,sun37=null,items,midpoint,size
 function paint(fast=false){
 if(!home&&$('split32').hidden)return
 let level=res.value==='Auto'?qualityLevel():res.value
 try{
 const v=model.rates||{},H=v.height||3
 const floor=home?Math.max(-1,view34):model.floor
 const elevation=home&&view34===-2
 if(dirty){
 sun37=null;items=scene(model,{stage:20,floor,H,T:v.thick||.15,W:v.window||1.2,S:v.sill??.9,D:v.door||2.1,roof:floor<0,cutaway:floor>=0,detail:level!=='Low'})
 const pts=records(model).filter(e=>(floor<0||e.floor===floor)&&['Wall','Room','Bedroom','Accessible bedroom','Kitchen','Dining','Stair','Living','Parking','Toilet','Hall','Shop','Office','Classroom','Tank','Furniture','Slab','Column','Beam','Fixture','Footing'].includes(e.role)).flatMap(e=>e.p)
 need(pts.length,'Draw a room on this floor first.')
 let b=bbox(pts);midpoint=b.o;size=Math.max(b.w,b.h,3);dirty=false
 }
 let ratio=Math.max(.62,Math.min(2,canvas.clientWidth/Math.max(1,canvas.clientHeight)))
 let width=fast?Math.min(320,canvas.clientWidth):Math.min(canvas.clientWidth*(devicePixelRatio||1),({Low:home?510:340,Medium:home?860:520,High:home?1180:740})[level])
 const cw=Math.max(1,Math.round(width)),ch=Math.max(1,Math.round(width/ratio))
 if(canvas.width!==cw)canvas.width=cw
 if(canvas.height!==ch)canvas.height=ch
 let pitch=elevation?0:floor<0?-.36:-1.04,r=size*6,detail=!fast&&level!=='Low'&&(home||level==='High')
 render(ctx,items,{night:dark36,moving:fast,exterior:home&&floor<0,yaw:angle,pitch,eye:[midpoint[0]-r*Math.cos(angle)*Math.cos(pitch),midpoint[1]-r*Math.sin(angle)*Math.cos(pitch),(floor<0?1.78*H:floor*H+1)-r*Math.sin(pitch)],ortho:true,size:(elevation?Math.max(15,14/ratio):size*(floor<0?Math.max(1.08,1.2/ratio):1.24))/zoom,cut:-Infinity,H,detail,light:detail&&!dark36?(sun37??=sunMap(items,512)):null})
 msg.textContent=(elevation?'East elevation':home?'Drag to orbit':'Live · F'+model.floor)+'  /  '+(level==='Low'?'Lite':level)
 }catch(err){ctx.clearRect(0,0,canvas.width,canvas.height);msg.textContent=model.entities.length?err.message:'Choose Architecture → Room, then pick two corners.'}
 }
 function queue(){clearTimeout(timer);if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint(true)});timer=setTimeout(()=>paint(),180)}
 refreshSite=()=>{dirty=true;clearTimeout(timer);timer=setTimeout(()=>paint(),90)}
 canvas.onpointerdown=e=>{if(home&&view34===-2)return;drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag==null)return;angle-=(e.clientX-drag)*.012;drag=e.clientX;queue()}
 canvas.onlostpointercapture=()=>{drag=null}
 $('bigger32').onclick=()=>{zoom=Math.min(4,zoom*1.18);queue()}
 $('smaller32').onclick=()=>{zoom=Math.max(.4,zoom/1.18);queue()}
 res.onchange=()=>{try{localStorage.setItem('icm.quality32',res.value)}catch{}refreshSite()}
 if(home){
 $('night36').onclick=()=>{dark36=!dark36;$('night36').textContent=dark36?'Day view':'Night view';refreshSite()}
 const choices=document.querySelectorAll('[data-f34]')
 for(let b of choices)b.onclick=()=>{
 view34=+b.dataset.f34
 for(let el of choices)el.setAttribute('aria-pressed',String(el===b))
 angle=view34===-2?Math.PI:view34===-1?2.71:1.9
 zoom=1;refreshSite()
 }
 }
 new ResizeObserver(refreshSite).observe(canvas)
 paint()
}
function stage32(){
 return '<canvas id="live32" aria-label="Interactive building preview"></canvas><div id="float32"><span id="notice32">Preparing model…</span>'+qualityMenu()+'<button id="smaller32" aria-label="Zoom out">−</button><button id="bigger32" aria-label="Zoom in">+</button></div>'
}
async function master32(){
 $('office').insertAdjacentHTML('afterbegin','<section id="showcase32"><div class="site32">'+stage32()+'</div><div id="story32"><small>ICM &nbsp; / &nbsp; FEATURED DESIGN</small><h2>The Signature Residence</h2><p>G + 2 · Four bedrooms · Design office · Rooftop garden</p><div class="author32">Designed by Khushi Dave<small>Founder, Indian Civil Matrix</small></div><div id="floors34"><button data-f34="-1" aria-pressed="true">Exterior</button><button data-f34="-2">East elevation</button><button data-f34="0">Ground floor</button><button data-f34="1">First floor</button><button data-f34="2">Second floor</button><button data-f34="3">Terrace</button></div><button id="night36">Night view</button><button id="walk32">Explore Residence ↗</button><button id="copy32">Edit a Copy</button><button id="blank32">Create New Project</button></div></section>')
 $('blank32').onclick=$('free').onclick
 const {signature}=await import('./residence.mjs')
 const house=signature('master')
 $('walk32').onclick=async()=>{try{
 const {viewer}=await import('./model.mjs')
 viewer(house,(title,body)=>show('The Signature Residence · Designed by Khushi Dave','<div class="modelGrid">'+body+'<aside id="modelReview"><h3>Signature Residence</h3><p>Designed by Khushi Dave</p><p>Founder, Indian Civil Matrix</p><p>Concept tour. Switch floors to inspect interiors. Slabs, posts, roof garden and stairs require structural design.</p><button id="tourCopy">Edit a Copy</button></aside></div>',true))
 const chosen=+document.querySelector('[data-f34][aria-pressed="true"]').dataset.f34
 if(chosen>=0)$('fl').value=chosen
 else $('camera').value=chosen===-2?'East elevation':'Isometric'
 $('camera').dispatchEvent(new Event('change'))
 if(chosen<0)$('roof')?.click()
 if($('night36').textContent==='Day view')$('night').click()
 $('tourCopy').onclick=$('copy32').onclick
 }catch(e){message(e.message)}}
 $('copy32').onclick=async()=>{
 let key=uid(),copy=signature(key);copy.name='Residence study · '+(docs.length+1)
 try{await put(copy);location.href=link(key)}catch{message('Local storage is unavailable. Enable browser storage to save a copy.')}
 }
 await mini(house,true)
}
function split32(){
 $('switch').insertAdjacentHTML('beforeend','<button id="dual32">Live 3D</button>')
 $('bar').insertAdjacentHTML('afterbegin','<button id="by32">Designer</button>')
 $('by32').onclick=()=>{
 show('Drawing credit','<label>Designer name<input maxlength="70" id="author32" value="'+esc(d.author||'')+'"></label><p>Appears in your drawing title on export.</p><button id="credit32">Save credit</button>')
 $('credit32').onclick=()=>{d.author=$('author32').value.trim();save();dlg.close()}
 }
 let views=document.createElement('div');views.id='views32'
 map.before(views);views.append(map)
 views.insertAdjacentHTML('beforeend','<div id="split32" class="site32" hidden>'+stage32()+'</div>')
 let loaded=false
 function toggle(on){
 $('split32').hidden=!on
 $('dual32').classList.toggle('active',on)
 $('plan').classList.toggle('active',!on)
 if(on&&!loaded){loaded=true;mini(d,false).catch(()=>{$('notice32').textContent='3D unavailable. Keep working in 2D.'})}
 requestAnimationFrame(()=>{fit();refreshSite()})
 }
 $('dual32').onclick=()=>toggle($('split32').hidden)
 $('plan').onclick=()=>toggle(false)
 toggle(true)
}

import {savedCalculations,dossier} from './workspace.mjs'
$('boq').insertAdjacentHTML('beforebegin','<button id="project36">Project workspace</button>')
$('project36').onclick=function project(){
 const all=new Map([...(d.linked36||[]),...savedCalculations()].map(x=>[x.id,x]))
 const rows=[...all.values()]
 show('Project workspace','<div class="row"><button id="link36">Save selection</button><button id="rates36">Edit BOQ</button><button id="print36">Print / Save PDF</button></div><p>Select calculator records saved in this browser. Copies stay in this local drawing until detached. Save selection before printing.</p>'+
 (rows.length?rows.map((x,i)=>'<label><input type="checkbox" data-link36="'+i+'" '+(d.linked36?.some(t=>t.id===x.id)?'checked':'')+'>'+esc(x.title||x.module)+' · '+esc(String(x.date).slice(0,10))+'</label>').join(''):'<p>Use Save in a calculator such as Design Lab, then reopen this workspace on the same website.</p>')+dossier(d),true)
 $('link36').onclick=async()=>{d.linked36=[...dlg.querySelectorAll('[data-link36]:checked')].map(el=>rows[+el.dataset.link36]);await save();if(!persist)return message('Local saving unavailable.');project()}
 $('rates36').onclick=boq
 $('print36').onclick=()=>{
 let win=window.open('','_blank')
 if(!win)return message('Allow a new tab to print the project report.')
 win.document.write('<!doctype html><meta charset="utf-8"><title>ICM Project Record</title><style>@page{size:A4;margin:16mm}body{font:14px/1.55 system-ui;color:#17313b;max-width:900px;margin:auto;overflow-wrap:anywhere}small{color:#805332}section,tr{break-inside:avoid}h3{border-top:2px solid #147366;padding-top:12px;break-after:avoid}svg,table{width:100%;height:auto}td,th{padding:6px;border-bottom:1px solid #ccc;text-align:left}</style>'+dossier(d))
 win.document.close();win.focus();win.print()
 }
}

if('serviceWorker' in navigator)navigator.serviceWorker.register('./offline.js').catch(()=>{})
start()

