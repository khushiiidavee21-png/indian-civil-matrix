import {btn,row,select,round} from './ui.mjs'
export const guide=['Pick a frame and keep its cost below the mission budget. Run a test to see the unmodified and upgraded buildings side by side.',
 'Columns and beams change storey stiffness. A wall or diagonal bracing adds another load path. The flexible base can reduce floor drift but needs movement clearance.',
 'Keep peak interstorey drift below the mission target and base travel under 300 mm. Compare the two traces and change one detail at a time.']
export const info='Two shear buildings receive the same synthetic acceleration. Displacements enlarged up to 18× to fit. The drift goal and damage thresholds are game rules. They are not code checks.'
export const step=1/30
export const goal=l=>l?(3+Math.floor(l/4))+' floors · drift ≤ '+round(1.6-.04*l)+'%':'Custom ground motion'
function frame(n){return {u:Array(n+1).fill(0),v:Array(n+1).fill(0),damage:Array(n+1).fill(0),peak:0,base:0,trace:[],floor:1}}
export function init(l){return {l,n:l?3+Math.floor(l/4):5,soil:l%3,motion:l%4,pga:l?12+2*l:30,col:0,beam:0,mat:0,wall:0,brace:0,foundation:0,iso:0,time:0,models:[]}}
const budget=s=>s.l?230+30*s.n-3*s.l:9999
const cost=s=>s.n*(10+5*s.col+4*s.beam+6*s.mat+13*s.wall+8*s.brace)+24*s.foundation+68*s.iso
export function controls(s){
 if(s.running||s.end)return ''
 return (s.l?'<p>'+['Rock','Firm soil','Soft soil'][s.soil]+' · '+s.pga+'% g input · '+['Pulse','Rapid','Long wave','Sweep'][s.motion]+'</p>':select({...s,floors:s.n-1},'floors','Storeys',Array.from({length:9},(_,i)=>i+1))+
 select(s,'soil','Ground',['Rock','Firm soil','Soft soil'])+select(s,'motion','Record',['Pulse','Rapid','Long wave','Sweep'])+'<label>Input '+s.pga+'% g<input type="range" data-a="pga" min="5" max="90" value="'+s.pga+'"></label>')+
 select(s,'col','Columns',['350 mm','450 mm','550 mm'])+select(s,'beam','Beams',['Light','Deep'])+select(s,'mat','Frame',['RC','Steel'])+select(s,'foundation','Foundation',['Pads','Raft','Piles'])+
 row(...['wall','brace','iso'].map((k,i)=>btn(k,['Shear wall','Bracing','Isolation'][i],'',s[k])))+row(btn('run','Run shaking','',true))
}
export function act(s,a,v){
 if(s.running||a==='point')return
 if(a==='run'){
 if(cost(s)>budget(s)){s.msg='Over budget. Try fewer upgrades.';return}
 s.models=[frame(s.n),frame(s.n)];s.time=0;s.running=true;s.msg='Watch the top floor and the red drift markers. Left is the baseline.';return}
 if(a==='floors')s.n=1+Number(v);else if(['wall','brace','iso'].includes(a))s[a]=1-s[a];else s[a]=+v
 s.msg='Frame updated. Compare after shaking.'
}
export function ground(s,t){
 let f=[1.25,3.2,.68,1.1+.18*t][s.motion]
 return 9.81*s.pga/100*[1,1.2,1.45][s.soil]*Math.sin(Math.PI*t/10)**2*Math.sin(2*Math.PI*t*f)
}
function integrate(m,s,up,a,h){
 let {u,v,damage}=m,n=s.n,acc=Array(n+1).fill(-a),mass=up&&s.mat?140:180
 let EI=(up&&s.mat?1.25:1)*25e6*(.35+(up?s.col*.1:0))**4/12
 let ks=4*12*EI/27*(up&&s.beam?1:.65)+(up?s.wall*160000+s.brace*90000:0)
 for(let i=0;i<=n;i++){
 let z=u[i]-(u[i-1]||0),dv=v[i]-(v[i-1]||0),ratio=Math.abs(z)/3
 if(i){if(ratio>m.peak){m.peak=ratio;m.floor=i}
 if(ratio>.008)damage[i]=Math.min(.8,damage[i]+h*4*(ratio/.008-1))}
 else m.base=Math.max(m.base,Math.abs(z))
 let iso=up&&s.iso,k=i?ks*(1-damage[i]):iso?mass*(n+1)*6:700000*(1+(up?s.foundation:0))/(1+s.soil)
 let c=2*(i?.05:iso?.2:.1)*Math.sqrt(k*mass*(i?1:n+1))
 let force=(k*z+c*dv)/mass
 acc[i]-=force;if(i)acc[i-1]+=force
 }
 for(let i=0;i<=n;i++){v[i]+=h*acc[i];u[i]+=h*v[i]}
}
export function tick(s){
 for(let i=0;i<10;i++){s.time+=step/10;let a=ground(s,s.time);s.models.forEach((m,j)=>integrate(m,s,j,a,step/10))}
 s.models.forEach(m=>m.trace.push(m.u.at(-1)))
 if(s.time<9.999)return
 let [b,m]=s.models,lim=s.l?round(1.6-.04*s.l):2
 s.end=m.peak*100<=lim&&m.base<=.3?'win':'loss'
 s.score=1000+budget(s)-cost(s)-m.peak*10000
 s.msg='Peak drift at storey '+m.floor+' was '+round(m.peak*100)+'%. Base travel '+round(m.base*1000)+' mm. '+(m.base>.3?'Travel exceeded 300 mm. Remove isolation or change foundation.':s.end==='loss'?'Drift exceeded the target. Try a deeper frame, walls or a different period.':'Within the mission limits. '+(b.peak<m.peak?'This upgrade increased drift. Check for resonance.':'Compare the roof traces below.'))
}
export const stats=s=>[['Credits',cost(s)+' / '+budget(s)],['Original',round((s.models[0]?.peak||0)*100)+'%'],['Upgraded',round((s.models[1]?.peak||0)*100)+'%'],['Time',round(s.time)+' s']]
export function draw(A,s,t){
 let {sky,line,poly,rect,block,txt,tree,dot}=A;sky(t,true)
 for(let i=0;i<16;i++)block(i*63,362,59,73+i*61%107,'#799392')
 rect(0,362,960,138,['#474653','#815e53','#a57c56'][s.soil]);for(let i=0;i<6;i++)tree(i*180,374,90)
 for(let j=0;j<2;j++){
 let m=s.models[j]||frame(s.n),X=235+j*482,h=282/s.n,w=158,base=354
 rect(X-171,10,342,38,'#233640dc');txt(j?'YOUR FRAME':'BASELINE',X,37,21,'white','center')
 let scale=Math.min(h*6,132/Math.max(.0001,...m.u.map(Math.abs))),x=k=>X+m.u[k]*scale
 for(let k=1;k<=s.n;k++){
 let y=base-h*k,l=x(k-1),u=x(k),col=m.damage[k]>.03?'#ac3728':s.mat&&j?'#364f64':'#805345'
 poly([[l-w/2,y+h],[u-w/2,y],[u+w/2,y],[l+w/2,y+h]],'#fff6d6bd')
 for(let i of [-1,0,1])line([l+w/2*i,y+h],[u+w/2*i,y],col,j?7+s.col*4:7)
 if(j&&s.brace)for(let i of [-1,1])line([l+w/2*i,y+h],[u-w/2*i,y],'#266365',5)
 if(j&&s.wall)line([l,y+h],[u,y],'#a46a36',37)
 line([u-88,y],[u+88,y],'#253942',j&&s.beam?13:7)
 if(m.damage[k]>.03)txt(Math.round(m.damage[k]*100)+'%',u+95,y+20,17,'#781722')
 }
 if(j&&s.iso)for(let i of [-58,58])dot(x(0)+i,359,10,'#e8a039')
 line([x(0)-96,354],[x(0)+96,354],'#293240',12)
 if(j&&s.foundation)rect(X-110,366,220,10,'#cdc3ae')
 if(j&&s.foundation===2)for(let i=-2;i<3;i++)rect(X+43*i,373,7,22,'#cec3ac')
 rect(X-216,399,432,91,'#173b42');line([X-209,447],[X+209,447],'#48787d')
 txt('Roof displacement · ±0.6 m',X-205,419,15)
 if(m.trace.length)poly(m.trace.map((u,i)=>[X-207+i*1.37,447-Math.max(-40,Math.min(40,u*66))]),'#ffc771',2)
 }
}
