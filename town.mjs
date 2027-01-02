import {brief,init,build,cost,audit,tools,address,dip,clinic,out,footprint,grade,elevation,road,near,river,id,X,Y,use,gate} from './city.mjs'
import {survey} from './survey.mjs?v=43'
import {townSuggestion} from './town-guide40.mjs'
const $=i=>document.getElementById(i),level=Number(new URLSearchParams(location.search).get('mission')),l=Number.isInteger(level)&&level>=0&&level<=20?level:1
const file='icm.mahi.2.'+l,b=brief(l),canvas=$('map'),map=survey(canvas),dialog=$('modal')
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
let db=get('icm.arena.1'),s=get(file)
if(!db||typeof db!=='object')db={}
for(let k of ['slots','best','last'])if(!db[k]||typeof db[k]!=='object')db[k]={}
if(!['Low','Medium','High'].includes(db.quality))db.quality='Medium'
if(!s||!s.plots||!Array.isArray(s.pipes)||s.l!==l){if(s){try{localStorage.setItem(file+'.recovery',JSON.stringify(s))}catch{}}s=init(l)}
let r=audit(s),recommendation
let view={designs:get("icm.cad.parcels."+l)||{},turn:0,pan:[0,0],zoom:1,top:false,layer:s.tested?'rain':'site',tool:'inspect',suggest:false,guideCells:[],quality:db.quality||'Medium'},undo=[],redo=[],down=null,hover=dip,drag=[],paused=false,ctx,clock=0,last=0,reporting=false
const palette=['#68868a','#6b6e69','#bb863a','#cbb8a1','#d08147','#ceaa59','#6fa546','#a65536','#4f90ad','#507270','#35c8c0','#c76a61']
const layers={site:'Site',survey:'Contours',rain:'Monsoon',traffic:'Traffic'}
function save(){
 try{db.last.city=l;db.slots['city-'+l]={version:25};localStorage.setItem(file,JSON.stringify(s));localStorage.setItem('icm.arena.1',JSON.stringify(db));$('saved').textContent='Saved locally'}catch{$('saved').textContent='Unsaved'}
}
function sound(hz=395){if(!db.sound)return
 try{ctx||=new AudioContext();ctx.resume();let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=hz;o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(.045,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.18);o.start();o.stop(ctx.currentTime+.19)}catch{}}
function modal(label,title,text,buttons,extra=''){
 dialog.innerHTML='<div class="seal">'+label+'</div><h2>'+title+'</h2><p></p>'+extra+'<section></section>'
 dialog.querySelector('p').textContent=text
 for(let [i,[caption,fn]] of buttons.entries()){let e=document.createElement('button');e.textContent=caption;e.className=i===0?'on':'';e.onclick=()=>{dialog.close();fn?.()};dialog.querySelector('section').append(e)}
 dialog.showModal()
}
function intro(){
 modal('DISTRICT PLANNING OFFICE   /   '+(l?'FILE '+String(l).padStart(2,'0'):'SANDBOX'),b.name,b.story+'\n\nYou are the junior town planner. The review board needs housing for '+b.families+' families, a dry route from the west gate to the clinic and a plan within '+(l?'₹'+(b.budget/100).toFixed(2)+' crore.':'the practice budget.'),[['Inspect the storm route',()=>{setLayer('rain');clock=0;choose('inspect');note('Follow the ambulance. Tap the flooded road to see why it closed.')}],['Open site plan',()=>setLayer('site')]],'<div class="file">MAHI NAGAR  ·  48 ha  ·  50 m survey plots<br>Design storm '+b.rain+' mm/h for 30 min · Fictional case study</div>')
}
function note(t,ok=false){$('note').className=ok?'good':'';$('note').textContent=t}
function next(){
 if(!r.route.length)return l===1?'First, restore access. Choose Storm drain and drag from H7 to M7. Or draw a bypass on higher ground.':'Restore access to the clinic. Inspect the flood layer or plan a bypass.'
 if(r.households<b.families)return 'Zone '+Math.ceil((b.families-r.households)/20)+' more housing plots beside dry roads. '+(l===1?'Try D6, E6 and F6.':'')
 return r.checks.find(q=>!q.ok)?.fix||(!s.tested?'Run the monsoon test before submission.':'The plan meets the brief. Submit it to the review board.')
}
function redraw(){map.update(s,r,view);map.animate(clock,drag,hover)}
function status(){
 $('readout').textContent=hover<0?'50 m × 50 m':address(hover)+' · RL '+elevation(hover).toFixed(1)+' m · '+(river(hover)?'River':grade(hover).toFixed(1)+'%')
 $('legend').textContent=({site:'50 m plots  /  0.25 ha each',survey:'1 m contour interval · RL in m',rain:'H7 water '+Math.round(r.depth*1000)+' mm · '+r.closed.length+' closed plots',traffic:'V/C · green <0.65 · amber ≤1 · red >1'})[view.layer]
}
function choose(k){
 view.tool=k
 for(let v of $('tools').children)v.classList.toggle('on',v.dataset.k===k)
 $('toolLabel').textContent=k==='pan'?'Pan':tools[k][0]+(tools[k][1]?' · ₹'+tools[k][1]+'L':'')
 $('hint').textContent=k==='pan'?'Drag the map. Fit restores the original view.':tools[k][2]
 canvas.style.cursor=k==='pan'?'grab':'crosshair'
 if(k==='home'&&l===1){$('hint').textContent='Drag across the three highlighted parcels above the road.'}
 if(k==='drain'){hover=dip;setLayer('rain')}
}
function refresh(){
 r=audit(s);save()
 $('mission').textContent=l?'Mission '+l+' / 20':'Sandbox'
 $('title').textContent=b.name
 recommendation=townSuggestion(s,r);$('task').textContent=next()
 $('townHintTitle40').textContent=recommendation.title;$('townHintDetail40').textContent=recommendation.detail
 $('townHintBtn40').textContent=recommendation.tool==='storm'?'Run monsoon test':recommendation.tool==='submit'?'Submit plan':'Highlight on plan'
 view.guideCells=recommendation.plots
 
 $('budget').innerHTML='<div class="line"><strong>₹'+(cost(s)/100).toFixed(2)+' cr</strong><span>of '+(b.budget/100).toFixed(2)+' cr</span></div><progress value="'+cost(s)+'" max="'+b.budget+'"></progress>'
 const passed=r.checks.filter(q=>q.ok).length;$('review43').textContent=passed+' / '+r.checks.length+' planning checks currently met';$('reviewBar43').max=r.checks.length;$('reviewBar43').value=passed;
 const c=r.service
 $('services').innerHTML='<p>Connected households '+r.households+' / '+c.planned+' planned</p><p>Capacity in households · water '+c.water+' · sewer '+c.sewer+'</p><p>Shortfall against planned homes · water '+Math.max(0,c.planned-c.water)+' · sewer '+Math.max(0,c.planned-c.sewer)+'</p><p>Parks '+c.green+' ha · '+c.park+' households within 200 m</p><p>School within 350 m · '+c.school+' households</p><small>Simulation capacities. Straight-line access for road-connected homes and facilities.</small>'
 $('results').replaceChildren()
 for(let q of r.checks){let el=document.createElement('button');el.innerHTML='<span>'+q.name+'</span><span class="'+(q.ok?'ok':'bad')+'">'+q.value+(q.ok?' ✓':' !')+'</span>'
 el.onclick=()=>{if(q.focus!=null)hover=q.focus;setLayer(q.name.includes('Peak')?'traffic':'rain');note(q.ok?q.name+' meets the target.':q.fix,q.ok);canvas.scrollIntoView({block:'nearest'})};$('results').append(el)}
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
 $('submit').hidden=!s.tested||!r.ok
 $('model').textContent='Field manual · '+(db.best['city-'+l]?'Best '+db.best['city-'+l]:'Model limits')
 sync()
}
function sync(){
 for(let v of $('layers').children)v.classList.toggle('on',v.dataset.k===view.layer)
 $('plan').textContent=view.top?'3D site':'2D plan';$('view42').textContent=view.top?'Survey plan':'Interactive site model';$('north').firstElementChild.style.transform='rotate('+(view.top?0:view.turn*45-24)+'deg)'
 status();redraw()
}
function setLayer(k){view.layer=k;sync()}
for(let [target,items,cb] of [['layers',layers,setLayer],['tools',{...tools,pan:['Pan']},choose]])Object.entries(items).forEach(([k,v],i)=>{
 let t=document.createElement('button');t.dataset.k=k;t.innerHTML=Array.isArray(v)?'<i style="--c:'+(palette[i]||'#879daa')+'"></i>'+v[0]:v
 t.onclick=()=>{if(!paused&&!reporting)cb(k)};$(target).append(t)})
function info(i){
 let k=r.g[i],u=({old:'Existing road',village:'Protected village',land:'Open land',river:'River',clinic:'District clinic'})[k]||tools[k]?.[0]
 let eligible=!road(k)&&!['river','village','clinic'].includes(k)
 $('parcel').textContent=address(i)+' · 50 × 50 m · N up in CAD'+(eligible?'':' · reserved')
 $('designCAD').hidden=!eligible
 $('designCAD').onclick=()=>location.href='cad-office.html?doc=town-'+l+'-'+i
 let reason=r.closed.includes(i)?'Flood closure. Water is above the 150 mm access threshold.':road(k)?(r.net.has(i)?'Connected to west gate. '+r.traffic[i]+' PCU/h.':'Road cut off from west gate.'):near(i).some(j=>r.net.has(j))?'Dry road frontage available.':'No dry street frontage.'
 let msg=address(i)+' · '+u+' · RL '+elevation(i).toFixed(2)+' m. '+reason
 if(i===dip)msg+=' The local hollow receives '+r.flow.toFixed(2)+' m³/s. Run a drain to M7 or route vehicles around it.'
 if(s.pipes.includes(i))msg+=r.drained.has(i)?' Connected to outfall.':' Drain is disconnected.'
 note(msg);$('hint').textContent=msg
}
function commit(p){
 if(!p.length||paused||reporting)return
 let k=view.tool
 if(k==='inspect'){info(p.at(-1));return}
 if(k==='pan')return
 let {next:v,msg,error}=build(s,k,p)
 if(error){note(error);$('hint').textContent=error;sound(120);return}
 undo.push(s);if(undo.length>80)undo.shift();redo=[];s=v;refresh();note(msg);$('hint').textContent=next();sound()
}
$('townHintBtn40').onclick=()=>{if(paused||reporting)return
 if(recommendation.tool==='storm'||recommendation.tool==='submit'){$(recommendation.tool).click();return}
 view.top=true;choose(recommendation.tool);view.guideCells=recommendation.plots;sync()
 if(recommendation.plots.length){$('plotFrom40').value=address(recommendation.plots[0]);$('plotTo40').value=address(recommendation.plots.at(-1))}
 note(recommendation.detail);canvas.scrollIntoView({block:'nearest'})
}
function parsePlot40(raw){let m=/^([A-P])(1[0-2]|[1-9])$/i.exec(raw.trim());return m?id(m[1].toUpperCase().charCodeAt(0)-65,+m[2]-1):null}
$('plotForm40').onsubmit=e=>{e.preventDefault();if(paused||reporting)return;let a=parsePlot40($('plotFrom40').value),b=parsePlot40($('plotTo40').value||$('plotFrom40').value);if(a==null||b==null){note('Enter a valid plot address A1–P12.');return}if(view.tool==='pan'){note('Choose a planning tool before entering coordinates.');return}commit(footprint(a,b,view.tool));hover=b;status()}
function move(e){let p=canvas.getBoundingClientRect();return [e.clientX-p.left,e.clientY-p.top]}
canvas.onpointerdown=e=>{
 if(paused||reporting)return
 let p=move(e),i=map.pick(...p)
 if(i<0&&view.tool!=='pan')return
 canvas.setPointerCapture(e.pointerId);down={i,p,pan:[...view.pan]};hover=i;drag=i<0?[]:[i];status()
}
canvas.onpointermove=e=>{
 let p=move(e)
 if(down&&view.tool==='pan'){view.pan=p.map((v,i)=>v-down.p[i]+down.pan[i]);redraw();return}
 hover=map.pick(...p);status()
 if(down&&hover>=0){drag=footprint(down.i,hover,view.tool);$('hint').textContent=address(down.i)+' to '+address(hover)+' · '+drag.length+' plots'}
}
canvas.onpointercancel=()=>{down=null;drag=[]}
canvas.onpointerup=e=>{if(!down)return;let i=map.pick(...move(e));let p=i>=0?footprint(down.i,i,view.tool):[];down=null;drag=[];hover=i;commit(p);status()}
canvas.onkeydown=e=>{if(hover<0)hover=gate
 let k={ArrowLeft:-1,ArrowRight:1,ArrowUp:-16,ArrowDown:16}[e.key]
 if(k){e.preventDefault();hover=Math.max(0,Math.min(191,hover+k));status()}
 if(e.key==='Enter')commit([hover])}
$('undo').onclick=()=>{if(undo.length&&!reporting&&!paused){redo.push(s);s=undo.pop();refresh();note('Last plan edit undone.')}}
$('redo').onclick=()=>{if(redo.length&&!reporting&&!paused){undo.push(s);s=redo.pop();refresh();note('Plan edit restored.')}}
function zoom(n){view.zoom=Math.max(.7,Math.min(3,view.zoom*n));sync()}
$('plus').onclick=()=>zoom(1.22);$('minus').onclick=()=>zoom(.82)
$('rotate').onclick=()=>{view.top=false;view.turn=(view.turn+1)%8;sync()}
$('rotateLeft43').onclick=()=>{view.top=false;view.turn=(view.turn+7)%8;sync()}
$('fit').onclick=()=>{view.zoom=1;view.pan=[0,0];sync()}
$('plan').onclick=()=>{view.top=!view.top;sync()}
$('brief').onclick=intro
$('brief').insertAdjacentHTML('afterend','<button id="help36">How to use</button>')
$('help36').onclick=()=>modal('MAHI NAGAR','Plan a district','1. Inspect survey plots and follow the ambulance in the rain layer. 2. Restore a dry route to the clinic with drains or a bypass. 3. Add housing and services within the brief. Select an eligible site to design in CAD. 4. Run the storm and check the review before submitting.',[['Inspect rain',()=>{setLayer('rain');choose('inspect')}],['Return to plan']])
function reset(scores){if(scores)delete db.best['city-'+l];undo=[];redo=[];s=init(l);view.pan=[0,0];view.zoom=1;view.layer='site';choose('inspect');refresh();note(next())}
$('restart').onclick=()=>modal('START AGAIN','Discard this plan?','Your best score will be retained.',[['Restart',()=>reset(false)],['Cancel']])
$('pause').onclick=()=>{paused=true;modal('PLAN SAVED','Paused','The site clock is stopped.',[['Resume']])}
dialog.onclose=()=>{paused=false}
$('settings').onclick=()=>{
 modal('DISPLAY & STORAGE','Site settings','This plan stays in your current browser.',[['Done'],['Reset level & score',()=>modal('CONFIRM','Delete this plan and best score?','This clears the current mission only.',[['Delete',()=>reset(true)],['Cancel']])]],'<label>Graphics<select id="quality"><option>Low</option><option>Medium</option><option>High</option></select></label><button id="audio"></button>')
 $('quality').value=view.quality;$('quality').onchange=e=>{db.quality=view.quality=e.target.value;save();sync()}
 const label=()=>$('audio').textContent=db.sound?'Sound on':'Sound off'
 label();$('audio').onclick=()=>{db.sound=!db.sound;sound();label();save()}
}
$('full').onclick=async()=>{if(document.fullscreenElement)return document.exitFullscreen()
 try{if(document.body.classList.contains('wide'))throw Error();await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('wide');$('full').textContent=document.body.classList.contains('wide')?'Exit':'Full screen'}}
document.onfullscreenchange=()=>$('full').textContent=document.fullscreenElement?'Exit':'Full screen'
$('storm').onclick=()=>{
 s.tested=true;clock=0;view.layer='rain';refresh();canvas.scrollIntoView({block:'nearest'})
 let fail=r.checks.filter(q=>!q.ok)
 let msg='Storm · '+b.rain+' mm/h for 30 min\nRunoff '+r.flow.toFixed(2)+' m³/s · drain '+r.cap.toFixed(2)+' m³/s\nH7 ponding '+Math.round(r.depth*1000)+' mm. '+(r.route.length?'The ambulance can reach the clinic.':'Ambulance stopped. No dry route.')+'\n'+(fail.length?fail[0].fix:'Ready for board review.')
 note(msg,r.ok);$('hint').textContent=r.route.length?'Dry route shown in green. '+next():'The ambulance has no dry route. '+next()
 sound(r.ok?680:140)
}
$('submit').onclick=()=>{
 if(!r.ok||!s.tested)return
 let score=1000+Math.max(0,b.budget-cost(s))-Math.max(0,r.route.length-11)*10-Math.round(r.peak*100)
 if(l){db.best['city-'+l]=Math.max(score,db.best['city-'+l]||0);save()}
 modal('PLANNING BOARD   /   '+(l?'SCORE '+score:'PRACTICE'),'Plan accepted',r.households+' families can move into connected housing. The ambulance has a '+(r.route.length-1)*50+' m dry approach. Your proposal costs ₹'+(cost(s)/100).toFixed(2)+' crore.\n\n'+(r.depth>.15?'You routed around the low point. The underpass still needs a flood closure.':'The underpass stayed within the mission access limit.'),[...(l&&l<20?[['Next mission',()=>location.href='town.html?mission='+(l+1)]]:[]),['Review plan'],['All missions',()=>location.href='simulation.html#city']])
 refresh();sound(740)
}
new ResizeObserver(redraw).observe(canvas)
function animate(now){
 if(!paused&&!dialog.open&&(now-last)>1000/({Low:16,Medium:30,High:55}[view.quality])){
 clock+=Math.min(.2,(now-last)/1000);last=now;map.animate(clock,drag,hover)}
 requestAnimationFrame(animate)
}
let fresh=!get(file)
choose('inspect');refresh();note(next());requestAnimationFrame(animate)
let returned=new URLSearchParams(location.search).get('plot')
if(returned!==null&&view.designs[+returned]){info(+returned);hover=+returned}
else if(fresh)intro()
