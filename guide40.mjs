// Actionable hints derived from the existing game state and model, no random feedback.
import * as dam from './dam.mjs'
import * as quake from './quake.mjs'
const n=(v,d=1)=>Number(v).toFixed(d)
const cue=(stage,title,detail,action=null,value=null)=>({stage,title,detail,action,value})
export function jointPoint(s,i){return [132+(i<=s.n?i:i-s.n-.5)*696/s.n,i<=s.n?284:284-522/s.n]}
export function gateAdvice(s){
 let Q=dam.inflow(s,Math.min(119,s.k)),D=s.farm+s.drink,a=12.4*Math.sqrt(19.62*Math.max(.01,s.h)),target=Math.max(0,Math.min(s.cap-2,Q-D+60*(s.h-11)))
 let power=target>=30?1:0,gate=Math.max(0,Math.min(100,Math.floor((target-30*power)/a*100)))
 let projected=s.h+(Q-dam.release(s)-D)*720/450000
 return {Q,D,power,gate,projected,release:dam.release(s),target}
}
function bridgeHint(g,s){
 if(s.failure)return cue(2,'Review the failure',s.msg||'Inspect the failed joint or member; repair before editing.','repair')
 if(s.running)return cue(2,'Load test in progress','Follow the vehicle across the span. Blue means tension, orange compression. The force and deflection displays update from the solver.')
 let missing=g.template(s).find(([a,b])=>!s.edges.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a)))
 if(!missing)return cue(2,'Test the complete truss','The standard member positions are connected. Start the crossing; the solver will check resistance and stability.','test')
 let [a,b]=missing,steel=!(s.l>=11&&s.l%2&&a>s.n&&b>s.n),material=steel?'Steel':'Concrete',tool=steel?0:1
 if(s.tool!==tool)return cue(1,'Select '+material,'For this suggested member, choose '+material+'. Then join J'+(a+1)+' and J'+(b+1)+'.','tool',tool)
 if(s.pick===a||s.pick===b)return cue(1,'Tap joint J'+((s.pick===a?b:a)+1),'You have selected J'+(s.pick+1)+'. Tap the other numbered joint to place the member.')
 return cue(1,'Join J'+(a+1)+' → J'+(b+1),s.hint?'The dashed line marks these two joints. Tap each in turn or drag between them. You can also enter their numbers below.':'Select Hint to highlight this missing member, then tap both numbered joints.','hint')
}
function quakeHint(s){
 if(s.running)return cue(2,'Compare the two frames','Observe the maximum relative movement of each floor and its neighbour. The test runs for 10 seconds.')
 if(s.end)return cue(3,s.end==='win'?'Exercise criteria satisfied':'Revise the frame',s.msg||'Review the measured drift and base travel.')
 const [,cost]=quake.stats(s)[0],v=String(cost).split('/').map(Number);if(v[0]>v[1])return cue(1,'Reduce upgrade cost','Your selected frame exceeds its exercise budget. Remove an upgrade or reduce member sizes. The motion will not run while over budget.')
 if(!s.brace&&!s.wall&&!s.iso)return cue(1,'Add diagonal bracing','Select Bracing to add a lateral load path. Then run shaking and compare the drift results.','brace')
 return cue(2,'Run the comparison','The same synthetic ground motion is applied to both frames. Check peak drift and base travel against the mission limits.','run')
}
function damHint(s){const a=gateAdvice(s)
 if(s.end)return cue(3,'Review reservoir operation',s.msg)
 if(s.running)return cue(2,'Monitor the live water level','Hold the clock before adjusting a setting. Next inflow '+n(a.Q)+' m³/s; proposed outflow '+n(a.release)+' m³/s; next level '+n(a.projected,2)+' m.','run')
 if(a.release>s.cap)return cue(1,'Release is above the channel limit','Lower the gate or switch off the turbine before advancing. Planned '+n(a.release)+' m³/s exceeds '+s.cap+' m³/s.','gate',a.gate)
 if(s.power!==a.power)return cue(1,a.power?'Switch the turbine on':'Switch the turbine off','The next interval inflow is '+n(a.Q)+' m³/s. This operating suggestion targets storage near 11 m while staying below the channel limit.','power')
 if(s.gate!==a.gate)return cue(1,'Set gate to '+a.gate+'%','A suggested setting from the next flow balance. Forecast inflow '+n(a.Q)+' m³/s; demand '+n(a.D)+' m³/s. Adjust using the slider, then check planned release.','gate',a.gate)
 return cue(2,'Advance 12 minutes','Expected next reservoir level '+n(a.projected,2)+' m. Review the new inflow before advancing again.','one')
}
export function worksMetrics(s){let remaining=Math.max(0,(s.size||0)-s.work),days=Math.max(0,(s.days||0)-s.day);let crew=s.workers*2+s.engineers,plant=6+s.plant*5,rate=Math.max(0,Math.min(crew,plant,s.stock,remaining)),required=days?Math.ceil(remaining/days):remaining;return {remaining,days,crew,plant,rate,required,wages:s.workers*2+s.engineers*4+s.plant*2+3}}
function worksHint(s){
 const m=worksMetrics(s)
 if(s.end)return cue(3,'Review contract result',s.msg||'Review the handover criteria.')
 if(!s.accepted)return s.done?cue(3,'Bank the completed contract','A project was delivered profitably. Bank the score or accept another contract.','finish'):cue(1,'Accept the contract','Read the offered work units, payment and deadline. The mobilisation advance funds materials and labour.','accept')
 if(s.event!=null)return cue(2,'Respond to the site event','Read the event and its consequence. Mitigation costs ₹16k; decide whether the cost is preferable to the impact.','resolve')
 if(s.q<80)return cue(2,'Inspect workmanship','Quality is '+s.q+' / 100. Handover requires at least 80. Inspection costs ₹12k and improves quality.','qa')
 if(s.safe<80)return cue(2,'Schedule a safety briefing','Safety is '+s.safe+' / 100. Handover requires at least 80. A briefing costs ₹9k.','safety')
 if(!m.remaining)return cue(3,'Deliver the completed project','All '+s.size+' work units are complete. Both ratings meet the 80-point handover target.','deliver')
 if(s.stock<Math.min(m.remaining,Math.max(m.required,m.rate,1)))return cue(1,'Buy material stock','You need at least '+m.required+' units per day; current stock '+s.stock+'. 1 material unit is consumed per work unit.','buy',Math.min(30,m.remaining-s.stock))
 if(m.rate<m.required){
  if(m.crew<m.required&&m.crew<=m.plant)return cue(1,'Increase crew output','Current crew capacity '+m.crew+' units/day; required '+m.required+'. Hire a worker (+2 units/day) or an engineer (+1 and better supervision).','lab')
  if(m.plant<m.required&&s.plant<Math.min(3,1+s.type+s.done))return cue(1,'Upgrade equipment','Plant capacity '+m.plant+' units/day; required '+m.required+'. Upgrading adds 5 capacity at ₹42k.','plant')
  if(m.crew<m.required)return cue(1,'Review staffing','Crew capacity '+m.crew+' versus '+m.required+' required. Additional engineers also improve quality and safety.','eng')
  return cue(1,'Review the programme','Current output '+m.rate+' is below '+m.required+' needed per day. Increase resources where possible or revise the bid after restarting.')
 }
 if(s.engineers===0&&m.remaining>m.rate)return cue(1,'Hire site supervision','An engineer increases production and reduces quality and safety losses during shifts.','eng')
 return cue(2,'Complete the next shift','Planned output '+m.rate+' units; target '+m.required+' units/day; shift cost ₹'+m.wages+'k. Check both ratings after each shift.','work')
}
export function hint(id,g,s){return id==='bridge'?bridgeHint(g,s):id==='quake'?quakeHint(s):id==='dam'?damHint(s):worksHint(s)}
// Runs the same educational model against selected upgrades; never awards game credit.
export function compareQuake(s){
 const baseline=structuredClone(s),opts=[{}, {brace:1},{wall:1},{col:2,wall:1,brace:1},{iso:1,wall:1},{col:2,foundation:2,wall:1},{col:2,mat:1,beam:1,brace:1},{wall:1,brace:1,iso:1},{col:2,beam:1,iso:1}]
 let tested=[]
 for(let o of opts){let a=Object.assign(quake.init(s.l),baseline,o,{models:[],running:false,time:0,end:null});quake.act(a,'run');if(!a.running)continue
 for(let i=0;i<310&&!a.end;i++)quake.tick(a)
 if(a.end)tested.push({config:{col:a.col,beam:a.beam,mat:a.mat,wall:a.wall,brace:a.brace,foundation:a.foundation,iso:a.iso},drift:a.models[1].peak*100,base:a.models[1].base*1000,pass:a.end==='win',cost:quake.stats(a)[0][1]})
 }
 return tested.filter(x=>x.pass).sort((a,b)=>a.drift-b.drift)[0]||tested.sort((a,b)=>a.drift-b.drift)[0]
}
