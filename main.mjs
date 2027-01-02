import {art,cover} from './art.mjs'
import {fieldDraw} from './field40.mjs'
import {siteDraw,backgroundsReady} from './site42.mjs?v=42'
import {survey} from './survey.mjs?v=42'
import {hint,jointPoint,compareQuake,worksMetrics,gateAdvice} from './guide40.mjs'
import {cameraFor,drawWorld,pickJoint} from './world43.mjs?v=43'
import {assignment,checks,telemetry} from './mission43.mjs?v=43'
const fieldGuide={
 bridge:['A freight vehicle needs a reliable river crossing. You are responsible for completing the load path.',['Choose a member material. Tap or drag between two white joints.','Use Hint to locate a missing connection. Read the credits left.','Test the crossing. Blue = tension; orange = compression. Repair and retest if needed.']],
 quake:['A client needs a preliminary comparison of an original and strengthened frame.',['Choose columns, beams and strengthening within the game budget.','Run the same shaking on both frames.','Compare peak drift and base movement; revise the frame to meet the mission goal.']],
 dam:['A storm is approaching the valley. Maintain reservoir storage without flooding the downstream village.',['Inspect the inflow forecast and discharge limit.','Adjust the gate and turbine, then advance 12 minutes or run the clock.','Keep the level 5–16 m, finish at 9 m or more and avoid excess discharge.']],
 works:['You manage the contract from mobilisation to handover. Profit, deadline, quality and safety all matter.',['Accept a contract and buy materials.','Hire crews and plant if output is too low; work shifts and handle events.','Inspect quality and safety; deliver only after completing work.']]
}
const games=[
 ['bridge','Bridge Builder','Build a truss across the gorge and move freight safely to the far bank.'],
 ['quake','Earthquake Survival','Tune the frame and compare storey drift under the same shaking.'],
 ['dam','Dam and Flood Control','Route a storm through the reservoir while supplying the valley.'],
 ['works','Construction Tycoon','Bid for work, equip crews and deliver profitable projects.'],
 ['city','City Planner','Mahi Nagar · Restore ambulance access, zone housing and test the plan against monsoon flooding.']]
const $=id=>document.getElementById(id),app=$('app'),modal=$('modal')
let db
try{db=JSON.parse(localStorage.getItem('icm.arena.1'))}catch{}
db ||= {slots:{},best:{},last:{},quality:'Medium'}
if(typeof db!=="object"||Array.isArray(db))db={}
for(const k of ["slots","last","best"])if(!db[k]||typeof db[k]!=="object")db[k]={}
if(!["Low","Medium","High"].includes(db.quality))db.quality="Medium"
const save=()=>{try{localStorage.setItem('icm.arena.1',JSON.stringify(db))}catch{$('storage').textContent='Local saves unavailable. Keep this tab open.'}}
const tiers=['Beginner','Intermediate','Advanced','Expert'],button=(label,id,cls='')=>'<button id="'+id+'" class="'+cls+'">'+label+'</button>'
let flush,ctx,frame,session=0,dirty=true
function fx(f=400){
 if(!db.sound)return
 try{ctx ||=new AudioContext();ctx.resume();let o=ctx.createOscillator(),v=ctx.createGain();o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*1.5,ctx.currentTime+.12);o.connect(v);v.connect(ctx.destination);v.gain.value=.045;v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.19);o.start();o.stop(ctx.currentTime+.21)}catch{}
}
function sound(){$('sound').textContent=db.sound?'Sound on':'Sound off'}
sound();$('sound').onclick=()=>{db.sound=!db.sound;sound();fx();save()}
$('graphics').value=db.quality;$('graphics').onchange=e=>{db.quality=e.target.value;save();dirty=true}
function dialog(title,text,choices){modal.replaceChildren();let h=document.createElement('h2'),p=document.createElement('p'),r=document.createElement('div');h.textContent=title;p.textContent=text;r.className='row';modal.append(h,p,r)
 for(let [i,[label,fn]] of choices.entries()){let b=document.createElement('button');b.textContent=label;b.className=i?'':'primary';b.onclick=()=>{modal.close();fn?.()};r.append(b)}modal.showModal()}
function progress(id){return Object.keys(db.best).filter(k=>k.startsWith(id+'-')).length}
async function home(){
 let n=Object.keys(db.best).length
 app.innerHTML='<div class="intro head studio-intro42"><div><h1>ICM Simulation Studio</h1><p>Take on engineering projects. Design, test, improve and deliver.</p></div><div class="studio-progress42"><h2>'+n+' / 100</h2><small>Challenges cleared</small></div></div><section class="cards">'+games.map(([id,name,d],i)=>'<article class="card"><div class="cover42"><canvas aria-label="'+name+' simulation preview"></canvas><span class="cover-label42">'+['Structural engineering','Seismic engineering','Water resources','Construction management','Urban infrastructure'][i]+'</span></div><div class="copy"><small>'+progress(id)+' of 20 missions cleared</small><h2>'+name+'</h2><p>'+d+'</p><progress value="'+progress(id)+'" max="20"></progress><div class="row"><a class="btn primary" href="#'+id+'/'+(db.last[id]??1)+'">'+(db.last[id]!=null?'Continue':'Play')+'</a><a class="btn" href="#'+id+'">Levels</a></div></div></article>').join('')+'</section><div class="intro rewards42"><h2>Achievements</h2><div class="awards">'+games.map(([id],i)=>'<span class="badge '+(progress(id)>=5?'earned':'')+'">'+(progress(id)>=5?'★ ':'☆ ')+['Span specialist','Frame analyst','River keeper','Site lead','Town architect'][i]+' · '+Math.min(5,progress(id))+'/5</span>').join('')+'</div><p>Clear five challenges in a discipline to earn its badge. Scores and saves stay in this browser.</p></div>'
 const covers=[...app.querySelectorAll('canvas')]
 const modules=await Promise.all(games.map(([id])=>import('./'+id+'.mjs')))
 covers.forEach((cv,i)=>{if(!cv.isConnected)return;let id=games[i][0],m=modules[i],state=m.init(1);
 if(id==='city'){
  const map=survey(cv);map.update(state,m.audit(state),{top:false,turn:0,pan:[0,0],zoom:1,layer:'site',quality:'Medium',designs:{}});map.animate(1);return
 }
 const A=art(cv,'Medium');if(id==='bridge')state.edges=m.template(state);if(id==='quake'){state.brace=1;state.wall=1}if(id==='works'){m.act(state,'accept');state.work=Math.round(state.size*.55);state.plant=1}
 drawWorld(A,id,state,0,cameraFor(id,state),'Low')
 })
 if(!app.querySelector('.card:last-child .copy'))return
 app.querySelector('.card:last-child .copy').insertAdjacentHTML('beforeend','<div class="row" style="margin-top:10px"><a class="btn" href="cad-office.html">CAD Career</a><a class="btn" href="cad-office.html?free=1">Free CAD</a></div>')
}
async function route(){
 flush?.();flush=null;let seq=++session;cancelAnimationFrame(frame);modal.close();app.className='';window.onkeydown=null;document.onvisibilitychange=null;window.onpagehide=null;window.scrollTo(0,0)
 let [id,num]=location.hash.slice(1).split('/'),game=games.find(g=>g[0]===id)
 if(!game)return home()
 let name=game[1]
 app.innerHTML='<div class="loading"><img src="mark.svg" width="60"><h2>Opening '+name+'…</h2></div>'
 let g
 try{g=await import('./'+id+'.mjs')}catch{app.innerHTML='<p>Game files unavailable. Check your connection and open this site over HTTPS.</p>';return}
 if(seq!==session)return
 let l=Number(num),key=id+'-'+l
 if(!Number.isInteger(l)||l<0||l>20){
 app.innerHTML='<div class="head"><h2>'+name+'</h2><div class="row"><a href="#">Studio</a><a class="btn primary" href="#'+id+'/0">Sandbox</a></div></div><p>All missions are open for practice. Clear each for a personal best.</p>'+tiers.map((t,i)=>'<h3 style="margin-top:22px">'+t+'</h3><div class="levels">'+Array.from({length:5},(_,j)=>{let a=i*5+j+1,k=id+'-'+a;return '<a class="btn" href="#'+id+'/'+a+'"><small>'+a+' · '+(db.best[k]?'★ '+db.best[k]:db.slots[k]?'Resume':'Play')+'</small><strong>'+g.goal(a)+'</strong></a>'}).join('')+'</div>').join('');if(g.guide?.length)app.querySelector('.head').insertAdjacentHTML('afterend','<details><summary>How to use</summary><ol>'+g.guide.map(t=>'<li>'+t+'</li>').join('')+'</ol></details>');if(id==='city')app.querySelector('.head').insertAdjacentHTML('afterend','<div class="row" style="margin-top:10px"><a class="btn" href="cad-office.html">CAD Career</a><a class="btn" href="cad-office.html?free=1">Free CAD</a></div>');return}
 if(id==='city'){location.replace('town.html?mission='+l);return}
 let s=db.slots[key]||g.init(l),history=[],paused=!!s.running,buffer=0,last=0,t=0,delay=0,ink,cursor=[480,250],down=null,tip=0,mode='3d',camera=cameraFor(id,s),lastModel=null,viewDirty=true,orbitTool=false,cameraDrag=null,keyJoint=0
 db.last[id]=l
 backgroundsReady.then(()=>{viewDirty=true});
 app.innerHTML='<div class="head"><div><div class="row"><a href="#">Studio</a> / <a href="#'+id+'">Levels</a><small>'+(l?tiers[Math.floor((l-1)/5)]+' · '+l+'/20':'Sandbox')+'</small></div><h2>'+name+'</h2></div><div class="actions">'+['Guide','Undo','Pause','Restart','Reset','Full','View40'].map(x=>button(x==='Guide'?'How to use':x==='View40'?'Engineering view':x,x)).join('')+'</div></div><div class="stage"><div><div class="visual"><div class="view-bar42"><span id="viewMode42">Interactive 3D model</span><span id="render43">Educational model</span></div><canvas id="world" tabindex="0" aria-label="'+name+' play field"></canvas><div class="camera43" id="camera43"><button id="orbit43" aria-pressed="false">Orbit drag</button><button id="left43" aria-label="Rotate left">↶</button><button id="right43" aria-label="Rotate right">↷</button><button id="up43" aria-label="Tilt up">↑</button><button id="down43" aria-label="Tilt down">↓</button><button id="plus43" aria-label="Zoom in">+</button><button id="minus43" aria-label="Zoom out">−</button><button id="fit43">Fit</button><button id="photo43">Site scenery</button></div><div class="stats" id="stats"></div></div><div class="telemetry43" id="telemetry43"></div><div class="note" role="status" id="note"></div></div><div class="panel"><small>Mission</small><h3 id="missionTitle43">'+g.goal(l)+'</h3><div id="check43" class="check43"></div><div id="coach" hidden></div><div id="controls"></div><div id="join40"></div><div id="compare40"></div><div id="finish"></div><details><summary>Controls & model</summary><p>'+g.info+'</p><p>Use Tab and Enter for controls. P pauses, Z undoes, R restarts. Arrow keys and Enter select map points.</p><a href="models.html#'+id+'" target="_blank">Read model notes ↗</a></details><small id="best"></small></div></div>'
 const [context,steps]=fieldGuide[id];const brief=assignment(id,s,g)
 const mission=document.createElement('section');mission.className='field-mission39';mission.innerHTML='<div><small class="client43">'+brief.client+' · '+brief.chapter+'</small><strong>'+brief.title+'</strong><p>'+brief.story+'</p><b>'+g.goal(l)+'</b><details><summary>Full instructions</summary><ol>'+steps.map(t=>'<li>'+t+'</li>').join('')+'</ol></details></div><div class="guided40"><div class="phase40" id="phase40"></div><strong id="hintTitle40"></strong><p id="hintDetail40"></p><button id="hintAction40" class="hint40" hidden></button></div>';app.querySelector('.stage').before(mission)
 $('coach').setAttribute('role','status');
 const canvas=$('world');$('missionTitle43').textContent=brief.title; if(id!=='bridge'){orbitTool=true;$('orbit43').setAttribute('aria-pressed','true');$('orbit43').textContent='Orbit drag: on'}
 function persist(){db.slots[key]=s;save()}
 function stats(){
 $('telemetry43').innerHTML=telemetry(id,s,g);$('stats').innerHTML=g.stats(s).map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join('')
 $('note').textContent=paused?'Paused. Resume when ready.':s.msg||g.guide[0];$('note').className='note'+(s.end==='loss'||s.failure?' fail':'');$('check43').innerHTML=checks(id,s,g).map(q=>'<div class="criterion43 '+q.status+'"><span>'+q.label+'</span><b>'+q.value+'</b><i aria-label="'+q.status+'">'+(q.status==='pass'?'✓':q.status==='fail'?'!':'–')+'</i></div>').join('')
 }
 let coaching=!s.end,currentHint
 function coach(){
  for(let b of $('controls').querySelectorAll('.prompt'))b.classList.remove('prompt');
  const h=hint(id,g,s);currentHint=h
  if($('phase40').dataset.stage!==String(h.stage)){
   $('phase40').dataset.stage=h.stage;
   $('phase40').innerHTML=['Plan / design','Run / build','Review'].map((v,i)=>'<span class="'+(i+1<=h.stage?'active40':'')+'">'+(i+1)+' · '+v+'</span>').join('')
  }
  $('hintTitle40').textContent=paused?'Paused':h.title
  $('hintDetail40').textContent=paused?'Select Resume to continue the saved simulation.':h.detail
  let b=$('hintAction40');b.hidden=!h.action||paused||!!s.end||!coaching
  const controls=[...$('controls').querySelectorAll('button,input,select')]
  const target=controls.find(el=>el.dataset.a===h.action&&(h.value==null||el.tagName!=='BUTTON'||+el.dataset.v===h.value))
  if(target&&!paused&&!s.end){target.classList.add('prompt');if(h.action==='resolve'||h.action==='buy')b.hidden=true}
  b.textContent=h.action==='hint'?'Highlight missing member':h.action==='gate'?'Apply '+h.value+'% gate':h.action==='tool'?'Select material':h.action==='power'?'Switch turbine':h.action==='one'?'Advance 12 minutes':h.action==='run'?(id==='dam'&&s.running?'Hold clock':'Run the test'):h.action==='repair'?'Repair & redesign':h.action==='test'?'Test crossing':target?.textContent?.trim()||h.title
 }
 $('hintAction40').onclick=()=>{if(currentHint?.action&&!paused&&!s.end)act(currentHint.action,currentHint.value??'')}
 function setMode(next){mode=next;viewDirty=true;down=null;cameraDrag=null;$('View40').textContent=mode==='diagram'?'3D model':'Engineering view';$('View40').setAttribute('aria-pressed',String(mode==='diagram'));$('viewMode42').textContent=mode==='3d'?'Interactive 3D model':mode==='photo'?'Illustrative site scenery':'Engineering diagram';$('photo43').textContent=mode==='photo'?'3D model':'Site scenery';for(let k of ['orbit43','left43','right43','up43','down43','plus43','minus43','fit43'])$(k).disabled=mode!=='3d';$('render43').textContent='Educational model';canvas.style.cursor=mode==='3d'&&orbitTool?'grab':'crosshair'}
 $('View40').onclick=()=>setMode(mode==='diagram'?'3d':'diagram');$('photo43').onclick=()=>setMode(mode==='photo'?'3d':'photo');
 $('orbit43').onclick=()=>{orbitTool=!orbitTool;$('orbit43').textContent=orbitTool?'Orbit drag: on':'Orbit drag';$('orbit43').setAttribute('aria-pressed',String(orbitTool));canvas.style.cursor=orbitTool?'grab':'crosshair'};
 const adjust=(key,delta,min=-Infinity,max=Infinity)=>{camera[key]=Math.max(min,Math.min(max,camera[key]+delta));viewDirty=true};
 $('left43').onclick=()=>adjust('yaw',-.3);$('right43').onclick=()=>adjust('yaw',.3);$('up43').onclick=()=>adjust('pitch',.13,.12,1.2);$('down43').onclick=()=>adjust('pitch',-.13,.12,1.2);$('plus43').onclick=()=>adjust('zoom',.15,.55,2.5);$('minus43').onclick=()=>adjust('zoom',-.15,.55,2.5);$('fit43').onclick=()=>{camera=cameraFor(id,s);viewDirty=true};setMode('3d');
 function inputTools(){
  const area=$('join40');area.replaceChildren()
  if(id==='bridge'&&!s.running&&!s.end&&!s.failure&&!paused){
   const d=document.createElement('details');d.open=true;d.innerHTML='<summary>Enter joint numbers</summary><p>Alternative to tapping the drawing. Select a material first.</p><div class="joint40"><label>From<select id="from40"></select></label><label>To<select id="to40"></select></label></div><button id="joinBtn40">Place / edit member</button>'
   area.append(d)
   for(let i=0;i<=s.n*2;i++)for(let k of ['from40','to40']){let op=document.createElement('option');op.value=i;op.textContent='J'+(i+1);$(k).append(op)}
   if(s.hint){$('from40').value=s.hint[0];$('to40').value=s.hint[1]}else $('to40').value=Math.min(1,2*s.n)
   $('joinBtn40').onclick=()=>{let a=Number($('from40').value),b=Number($('to40').value);act('point',[jointPoint(s,a),jointPoint(s,b)])}
  }
  if(id==='works'&&s.accepted&&!s.end){let m=worksMetrics(s),el=document.createElement('div');el.className='numbers40';el.textContent='Required '+m.required+' units/day · Current '+m.rate+' units/day · Crew '+m.crew+' · Plant '+m.plant;area.append(el)}
  if(id==='dam'&&!s.end){let h=gateAdvice(s),el=document.createElement('div');el.className='numbers40';el.textContent='Next level '+h.projected.toFixed(2)+' m · Planned discharge '+h.release.toFixed(1)+' m³/s';area.append(el)}
  const q=$('compare40');q.replaceChildren()
  if(id==='quake'&&!s.running){
   const b=document.createElement('button');b.textContent='Compare feasible upgrades';b.disabled=paused
   b.onclick=()=>{let best=compareQuake(s);if(!best){dialog('No feasible alternative','No tested combination fits the current budget.',[['Close']]);return}
    let a=best.config,title=best.pass?'One tested alternative meets the exercise limits':'Best tested alternative still needs revision',msg='Columns '+[350,450,550][a.col]+' mm; '+(a.beam?'deep':'light')+' beams; '+(a.mat?'steel':'RC')+' frame; '+['pads','raft','piles'][a.foundation]+'.\nShear wall '+(a.wall?'on':'off')+' · bracing '+(a.brace?'on':'off')+' · isolation '+(a.iso?'on':'off')+'.\nPredicted drift '+best.drift.toFixed(3)+'%, base travel '+best.base.toFixed(1)+' mm, cost '+best.cost+' credits. This is the educational simulation, not a code-verified design.'
    dialog(title,msg,[['Return to edit']])}
   q.append(b)
  }
 }
 function render(){
 viewDirty=true;
 $('Pause').textContent=paused?'Resume':'Pause';$('Undo').disabled=!history.length||paused
 $('controls').innerHTML=g.controls(s);$('controls').querySelectorAll('button,input,select').forEach(b=>{if(paused||s.end)b.disabled=true})
 coach();inputTools();$('finish').innerHTML=s.end?'<h3>'+(s.end==='win'?'Mission cleared · '+s.score:'Review the result')+'</h3><div class="tools">'+(s.end==='win'&&l&&l<20?'<a class="btn primary" href="#'+id+'/'+(l+1)+'">Next level</a>':'')+button('Try again','again')+'</div>':''
 if($('again'))$('again').onclick=restart
 if(id==='quake'&&s.end){let b=document.createElement('button');b.textContent='Revise same frame';b.onclick=()=>{history.push(structuredClone(s));s={...s,end:null,running:false,models:[],time:0,msg:'Revise the selected upgrades, then run shaking again.'};paused=false;buffer=0;render()};$('finish').append(b)}
 $('best').textContent=l?'Best score · '+(db.best[key]||'—'):'Practice · unranked'
 stats();persist()
 }
 function outcome(){if(!s.end)return false
 s.running=false;if(s.end==='win'){s.score=Math.max(1,Math.round(s.score||100));if(l)db.best[key]=Math.max(db.best[key]||0,s.score);fx(840)}else fx(112)
 render();return true}
 function act(a,v){
 if(paused||s.end)return
 let pre=structuredClone(s);g.act(s,a,v);if(JSON.stringify(pre)===JSON.stringify(s))return
 history.push(pre);if(history.length>45)history.shift();fx();if(!outcome()){let active=document.activeElement,focus=active.closest('#controls')&&active.matches(':focus-visible');render()
 if(focus){let next=Array.from($('controls').querySelectorAll('[data-a]')).find(b=>b.dataset.a===active.dataset.a&&b.dataset.v===active.dataset.v);next?.focus({preventScroll:true})}}
 }
 $('controls').onclick=e=>{let b=e.target.closest('button');if(b)act(b.dataset.a,b.dataset.v)}
 $('controls').onchange=e=>{let b=e.target;act(b.dataset.a,b.value)}
 function restart(){history=[];paused=false;s=g.init(l);camera=cameraFor(id,s);buffer=0;render()}
 $('Restart').onclick=restart
 $('Reset').onclick=()=>dialog('Reset this level?','Clear this mission’s saved state and personal best. Other levels stay unchanged.',[['Reset level',()=>{delete db.best[key];restart()}],['Cancel']])
 $('Undo').onclick=()=>{if(history.length){s=history.pop();buffer=0;render()}}
 $('Pause').onclick=()=>{paused=!paused;render()}
 $('Full').onclick=async()=>{if(document.fullscreenElement)return document.exitFullscreen();if(app.classList.contains('full'))app.classList.remove('full');else try{await app.requestFullscreen()}catch{app.classList.add('full')}$('Full').textContent=app.classList.contains('full')?'Exit':'Full'}
 document.onfullscreenchange=()=>{if($('Full'))$('Full').textContent=document.fullscreenElement?'Exit':'Full'}
 function help(){dialog(name+' · '+(tip+1)+'/'+g.guide.length,g.guide[tip],[[tip===g.guide.length-1?'Play':'Next',()=>{if(++tip<g.guide.length)help()}],['Try it now']])}
 $('Guide').onclick=()=>{coaching=true;render();tip=0;help()}
 function at(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*500/r.height]}
 canvas.onpointerdown=e=>{if(paused)return;try{canvas.setPointerCapture(e.pointerId)}catch{};let p=at(e);if(mode==='3d'&&(orbitTool||id!=='bridge')){cameraDrag={p,yaw:camera.yaw,pitch:camera.pitch,pan:[...camera.pan],shift:e.shiftKey};canvas.style.cursor='grabbing';return}if(id!=='bridge')return;cursor=down=p;viewDirty=true}
 canvas.onpointermove=e=>{let p=at(e);if(cameraDrag){let dx=p[0]-cameraDrag.p[0],dy=p[1]-cameraDrag.p[1];if(cameraDrag.shift)camera.pan=[cameraDrag.pan[0]+dx,cameraDrag.pan[1]+dy];else{camera.yaw=cameraDrag.yaw+dx*.008;camera.pitch=Math.max(.12,Math.min(1.2,cameraDrag.pitch-dy*.005))}viewDirty=true;return}if(down){cursor=p;viewDirty=true}}
 canvas.onpointerup=e=>{if(cameraDrag){cameraDrag=null;canvas.style.cursor='grab';return}if(down){cursor=at(e);if(mode==='3d'){let a=pickJoint(lastModel?.joints,down),b=pickJoint(lastModel?.joints,cursor);if(b!=null){if(a==null)a=b;act('point',[jointPoint(s,a),jointPoint(s,b)])}else{$('note').textContent='Tap or drag between the numbered joints. Enable Orbit drag to move the camera.'}}else act('point',[down,cursor]);down=null;viewDirty=true}}
 canvas.onpointercancel=()=>{down=null;cameraDrag=null;viewDirty=true}
 canvas.onwheel=e=>{if(mode==='3d'&&(orbitTool||e.ctrlKey)){e.preventDefault();adjust('zoom',e.deltaY<0?.10:-.10,.55,2.5)}}
 window.onkeydown=e=>{if(modal.open||/SELECT|INPUT/.test(e.target.tagName))return
 let key={p:'Pause',z:'Undo',r:'Restart'}[e.key.toLowerCase()];if(key){$(key).click();return}
 if(id==='bridge'&&e.target===canvas){if(e.key.startsWith('Arrow')){e.preventDefault();if(mode==='3d'){keyJoint=(keyJoint+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+s.n*2+1)%(s.n*2+1);cursor=lastModel?.joints?.[keyJoint]?.screen||[480,250];$('note').textContent='Joint J'+(keyJoint+1)+' selected. Press Enter to edit.';viewDirty=true}else{let i=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);cursor[i>>1]=Math.min(i<2?955:495,Math.max(5,cursor[i>>1]+(i%2?20:-20)));viewDirty=true}}
 if(e.key==='Enter'){let p=mode==='3d'?jointPoint(s,keyJoint):cursor;act('point',[p,p])}}}
 document.onvisibilitychange=()=>{if(document.hidden){paused=!!s.running;render()}}
 flush=persist;window.onpagehide=persist
 function loop(now){
 if(seq!==session)return
 let dt=last?Math.min(.45,(now-last)/1000):1/20,fps={Low:20,Medium:30,High:45}[db.quality]
 if(last&&dt<.99/fps){frame=requestAnimationFrame(loop);return}last=now
 if(dirty||!ink){ink=art(canvas,db.quality);dirty=false;viewDirty=true}
 if(!paused&&!modal.open){t+=dt;if(s.running){buffer+=dt;delay+=dt
 while(buffer>=g.step&&s.running){buffer-=g.step;g.tick(s);if(outcome())break;if(!s.running||s.failure&&s.age===0)render();else if(g.live){stats();coach()}}
 if(delay>.2){stats();delay=0;if(Math.floor(t*5)%5===0)persist()}}}
 if(viewDirty||(!paused&&s.running)||down||cameraDrag){
 if(mode==='3d'){lastModel=drawWorld(ink,id,s,t,camera,db.quality,down?{from:down,to:cursor}:null);$('render43').textContent=lastModel.renderer==='WebGL'?'WebGL · 3D geometry':'Canvas · 3D geometry'}else if(mode==='photo')siteDraw[id](ink,s,t,down,cursor);else fieldDraw[id](ink,s,t,down,cursor)
 if(document.activeElement===canvas&&canvas.matches(':focus-visible'))ink.dot(...cursor.slice(0,2),6,'#fbb640')
 if(paused){ink.rect(0,0,960,500,'#183239a6');ink.txt('Paused',480,258,44,'white','center')}
 viewDirty=false;
 }
 frame=requestAnimationFrame(loop)}
 render();frame=requestAnimationFrame(loop)
}
async function launch(){try{await route()}catch(error){console.error(error);app.replaceChildren();let p=document.createElement('p'),a=document.createElement('a');p.textContent='Simulation could not start · '+error.message;a.href='#';a.textContent='Return to Studio';app.append(p,a)}}
window.onhashchange=launch;launch()
