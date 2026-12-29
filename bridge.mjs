import {btn,row,select,round} from './ui.mjs'
const materials=['Steel','Concrete','Cable','Pier','Remove'],vehicles=['Car','Truck','Hauler']
// EA (kN), tensile resistance (kN), compression resistance (kN), EI (kN m²), credits/m
const props=[[600000,600,600,1600,10],[900000,45,1050,6400,8],[380000,460,0,0,6],[1600000,900,1250,6400,0]]
export const step=.05,guide=[
 'Drag between white joints, or tap two in succession. The road is pinned at the left and rolls horizontally at the right. Build connected triangles to carry the vehicle.',
 'Join both feet of each road panel to the point above it, then tie the upper points together. Use the hint for one missing link. Crossings do not form joints.',
 'Test the crossing. Blue members stretch, orange members compress. After failure, repair the failed piece or undo the test. Replace long compression bars or shorten the unsupported span with a pier.'],
 info='Each panel is 4 m wide and 3 m high. Costs are in game credits. Steel 10/m, concrete 8/m, cable 6/m, fixed vertical pier 110. Deflections are enlarged 24×. The road only carries axial force between joints.'
function config(l){
 let n=3+Math.floor((l-1)/4),load=35+10*l+(l%4)*5
 return {n,load,budget:Math.ceil((2*n*Math.sqrt(13)+4*(n-1))*10)+(20-l)*9+10}
}
export const goal=l=>l?config(l).n*4+' m span · '+config(l).load+' kN':'Free build · choose a vehicle'
function node(s,i){return i<=s.n?[4*i,0]:[(i-s.n-.5)*4,3]}
function screen(s,i){let [x,y]=node(s,i);return [132+696*x/(4*s.n),284-174*y/s.n]}
function len(s,a,b){let [x,y]=node(s,a),[u,v]=node(s,b);return Math.hypot(u-x,v-y)}
export function template(s){let es=[];for(let i=0;i<s.n;i++){let p=s.n+1+i;es.push([i,p,0],[i+1,p,0]);if(i)es.push([p-1,p,0])}return es}
export function init(l){
 let cfg=config(l||9),s={l,...cfg,tool:0,edges:[],piers:[],pick:null,vehicle:l?Math.min(2,Math.floor(l/6)):1,pos:0,peak:0,def:0}
 if(!l){s.load=120;s.budget=3000}
 if(l>0&&l<=3)s.edges=template(s).slice(0,-l)
 return s}
function cost(s){return s.piers.length*110+s.edges.reduce((v,[a,b,m])=>v+Math.ceil(props[m][4]*len(s,a,b)),0)}
const same=(e,a,b)=>e[0]===a&&e[1]===b||e[1]===a&&e[0]===b
function nearest(s,p){let best=43,idx=null;for(let i=0;i<=2*s.n;i++){let [x,y]=screen(s,i),d=Math.hypot(x-p[0],y-p[1]);if(d<best){best=d;idx=i}}return idx}
function all(s){return [...s.edges,...Array.from({length:s.n},(_,i)=>[i,i+1,3])]}
export function act(s,a,v){
 if(a==='repair'){s.running=false;s.failure=null;s.broken=-1;s.result=null;s.fall=null;s.critical=null;s.pos=s.peak=s.def=0;s.msg='Review the failed joint or member, then test again.';return}
 if(s.running||s.failure)return
 s.msg=''
 if(a==='vehicle'){s.vehicle=+v;s.load=[45,120,220][v]}
 if(a==='tool'){s.tool=+v;s.pick=null}
 if(a==='hint'){let e=template(s).find(([a,b])=>!s.edges.some(k=>same(k,a,b)));s.hint=e||null;s.msg=e?'Follow the dashed guide between the two joints.':'All standard truss positions are connected. Check material choices.'}
 if(a==='test'){s.running=true;s.pos=0;s.critical=null;s.peak=s.def=0;s.hint=null;s.pick=null;s.msg='Testing from left to right. Blue indicates tension, orange indicates compression.'}
 if(a!=='point')return
 let i=nearest(s,v[0]),j=nearest(s,v[1])
 if(j==null){s.msg='Snap to a white joint.';return}
 if(s.tool===3){if(s.l&&s.l%3===0){s.msg='Navigation channel. Piers are prohibited.';return}if(s.l&&s.piers.length&&!s.piers.includes(j)){s.msg='Only one pier permit.';return}if(j===0||j>=s.n){s.msg='Choose an interior joint on the road.';return}
 if(s.piers.includes(j))s.piers=s.piers.filter(k=>k!==j);else if(cost(s)+110<=s.budget)s.piers.push(j);else s.msg='Insufficient credits for a pier.';return}
 if(i===j||i==null){if(s.pick==null||s.pick===j){s.pick=s.pick==null?j:null;return}i=s.pick}
 s.pick=null;s.hint=null
 let ix=s.edges.findIndex(k=>same(k,i,j))
 if(s.tool===4){if(ix>=0)s.edges.splice(ix,1);else s.msg='Choose the two ends of an existing member.';return}
 if(i<=s.n&&j<=s.n||i>s.n&&j>s.n&&Math.abs(i-j)>1){s.msg='The road is fixed. Join adjacent upper joints or connect to the deck.';return}
 if(s.l>=11&&s.l%2&&s.tool===0&&i>s.n&&j>s.n){s.msg='Steel shortage. Use concrete on the upper chord.';return}
 let prev=s.edges.slice()
 if(ix>=0)s.edges.splice(ix,1)
 s.edges.push([i,j,s.tool])
 if(cost(s)>s.budget){s.edges=prev;s.msg='Over budget. Remove a member or use a different material.'}
}
// Reduced stiffness matrix. Positive force stretches a bar.
export function solve(s,x){
 const es=all(s),N=4*s.n+2,slack=new Set()
 for(let iter=0;iter<=es.length;iter++){
 let active=new Set(),K=Array.from({length:N},()=>new Float64Array(N+1)),bars=[]
 for(let [j,[a,b,m]] of es.entries()){
 let [u,v]=node(s,a),[r,t]=node(s,b),L=len(s,a,b),q=[(u-r)/L,(v-t)/L,(r-u)/L,(t-v)/L],z=[2*a,2*a+1,2*b,2*b+1],k=props[m][0]/L
 bars.push({q,z,k,L,m});active.add(a);active.add(b)
 if(slack.has(j))continue
 for(let h=0;h<4;h++)for(let d=0;d<4;d++)K[z[h]][z[d]]+=k*q[h]*q[d]
 }
 for(let i=0;i<=s.n;i++)K[2*i+1][N]=-s.load*(Math.max(0,1-Math.abs(x-i))+(s.l>=12?.32*Math.max(0,1-Math.abs(x-1.5-i)):0))-(i===0||i===s.n?4:8)
 for(let i=0;i<N;i++)if(i<2||i===2*s.n+1||!active.has(i>>1)||(i%2&&s.piers.includes(i>>1))){
 K[i].fill(0);K[i][i]=1;for(let r=0;r<N;r++)if(r!==i)K[r][i]=0}
 for(let i=0;i<N;i++){
 if(K[i][i]<1e-6)return {error:'Unstable joint '+(1+(i>>1))+'. Close the open triangles or add a pier. A cable cannot brace compression.',joint:i>>1}
 for(let r=i+1;r<N;r++){let f=K[r][i]/K[i][i];if(f)for(let j=i;j<=N;j++)K[r][j]-=f*K[i][j]}
 }
 let d=Array(N).fill(0)
 for(let i=N-1;i>=0;i--){let y=K[i][N];for(let j=i+1;j<N;j++)y-=K[i][j]*d[j];d[i]=y/K[i][i]}
 let change=false,forces=[],worst=0,index=0,limit=0
 bars.forEach(({q,z,k,L,m},i)=>{
 let f=k*q.reduce((v,w,j)=>v+w*d[z[j]],0)
 if(m===2&&f<-.00001&&!slack.has(i)){slack.add(i);change=true}
 if(slack.has(i))f=0
 forces.push(f)
 let cap=f>=0?props[m][1]:Math.min(props[m][2],Math.PI**2*props[m][3]/L**2)
 if(Math.abs(f)>worst*cap){worst=Math.abs(f)/cap;index=i;limit=cap}
 })
 if(change)continue
 return {d,forces,worst,index,limit,def:Math.max(...d.filter((_,i)=>i%2&&i<=2*s.n+1).map(Math.abs))}
 }}
function fall(s){
 const es=all(s),f=s.fall
 for(let i=0;i<f.length;i++){let p=f[i];p[3]+=9.81*step;for(let j=0;j<2;j++)p[j]+=p[j+2]*step}
 for(let h=0;h<8;h++){
 es.forEach(([a,b,m],i)=>{if(i===s.broken)return
 let p=f[a],q=f[b],L=len(s,a,b),ratio=.5*(1-L/(Math.hypot(p[0]-q[0],p[1]-q[1])||1))
 if(m===2&&ratio<0)return
 for(let j=0;j<2;j++){let d=(p[j]-q[j])*ratio;p[j]-=d;q[j]+=d}})
 f.forEach((p,i)=>{if(i===0||i===s.n||s.piers.includes(i)){p[1]=0;if(!i)p[0]=0}p[1]=Math.max(-s.n*3,p[1])})
 }
 f.forEach(p=>{for(let j=0;j<2;j++){p[j+2]=(p[j]-p[j+4])/step*.988;p[j+4]=p[j]}})
 if(++s.age>=45)s.running=false
}
export function tick(s){
 if(s.fall)return fall(s)
 let x=s.pos,r=solve(s,x);s.result=r
 if(!r.error){if(r.worst>s.peak){let [a,b]=all(s)[r.index];s.critical={a:a+1,b:b+1,f:r.forces[r.index],cap:r.limit,x:x*4}}
 s.peak=Math.max(s.peak,r.worst);s.def=Math.max(s.def,r.def*1000)}
 if(r.error||r.worst>1){
 s.failure=true;s.broken=r.error?-1:r.index
 if(r.error)s.msg=r.error
 else{let [a,b,m]=all(s)[r.index],F=r.forces[r.index]
 s.msg=(m===3?'Deck':materials[m])+' '+(a+1)+'–'+(b+1)+' failed in '+(F<0?'compression':'tension')+' at '+round(Math.abs(F))+' kN, limit '+round(r.limit)+' kN. '+(F<0?'Shorten the compression path or use concrete.':'Use steel or share the load with a second path.')}
 let reduced=structuredClone(s);if(s.broken>=0&&s.broken<s.edges.length)reduced.edges.splice(s.broken,1)
 if(r.error||solve(reduced,x).error){s.age=0;s.fall=Array.from({length:s.n*2+1},(_,i)=>[...node(s,i),0,0,...node(s,i)])}
 else s.running=false
 return}
 if(x>=s.n+(s.l>=12?1.5:0)){s.end='win';s.score=1000+s.budget-cost(s)+100*(1-s.peak);s.msg='Crossing complete. Peak demand '+round(100*s.peak)+'% of resistance. Try a lighter layout to improve your score.'}
 else s.pos=Math.min(s.n+(s.l>=12?1.5:0),x+.05)
}
export function controls(s){
 let k=s.critical,report=k?'<p>Critical member '+k.a+'–'+k.b+' · '+(k.f>0?'tension':'compression')+' '+round(Math.abs(k.f))+' / '+round(k.cap)+' kN. Lead load at '+round(k.x)+' m.</p>':''
 if(s.end)return report;if(s.failure||s.running)return report+row(btn('repair',s.failure?'Repair & redesign':'Stop test','',true))
 return '<p>'+(s.l&&s.l%3===0?'Keep the channel clear of piers. ':s.l?'One pier permitted. ':'')+(s.l>=11&&s.l%2?'No steel on the upper chord. ':'')+(s.l>=12?'Convoy with a second '+round(s.load*.32)+' kN car.':'')+'</p>'+row(...materials.map((m,i)=>btn('tool',m,i,s.tool===i)))+(s.l?'':select(s,'vehicle','Vehicle',vehicles))+'<p>'+vehicles[s.vehicle]+' · '+s.load+' kN. '+(s.pick==null?'Choose two joints.':'Joint '+(s.pick+1)+' selected.')+'</p>'+row(btn('hint','Hint'),btn('test','Test crossing','',true))
}
export const stats=s=>[['Credits',s.budget-cost(s)+' / '+s.budget],['Peak demand',round(s.peak*100)+'%'],['Deck deflection',round(s.def)+' mm']]
export function draw(A,s,t,down,cursor){
 let {line,dot,txt,banks,car,rect,c}=A;banks(t)
 function xy(i){let [x,y]=screen(s,i),d=s.result?.d,k=174/s.n
 if(s.fall){let p=s.fall[i];return [132+p[0]*k,284-p[1]*k]}
 return d?[x+24*d[2*i]*k,y-24*d[2*i+1]*k]:[x,y]}
 for(let i of s.piers){let [x,y]=xy(i);rect(x-11,y,22,168,'#beb9ab');rect(x-16,y,32,15,'#716962')}
 all(s).forEach(([a,b,m],i)=>{let p=xy(a),q=xy(b),f=s.result?.forces?.[i]
 if(s.failure&&s.broken===i){dot(...p,19,'#d63838aa');dot(...q,19,'#d63838aa');return}
 let color=f!=null?Math.abs(f)<.01?'#909698':f>0?'#1364b3':'#ec6327':['#934323','#ddd8bf','#4d6669','#38434b'][m]
 line(p,q,'#26303c',[13,18,5,16][m]);line(p,q,color,[8,13,3,11][m])
 })
 if(s.hint){c.setLineDash([10,7]);line(xy(s.hint[0]),xy(s.hint[1]),'#fbe382',7);c.setLineDash([])}
 if(down)line(down,cursor,'#fff',4)
 for(let i=0;i<=s.n*2;i++){
 if(s.fall&&i>s.n&&!s.edges.some(([a,b])=>a===i||b===i))continue
 let [x,y]=xy(i);dot(x,y,16,s.result?.joint===i?'#ff5128':s.pick===i?'#f6b040':'#263a44');dot(x,y,13,i===s.pick?'#ffca73':'#fff8df');txt(i+1,x,y+6,16,'#233740','center')}
 function vehicle(p,type){
 let j=Math.min(s.n-1,Math.floor(p)),a=xy(j),b=xy(j+1),u=Math.min(1,p-j)
 if(p>s.n){car(Math.min(898,828+(p-s.n)*150),275,type);return}
 car(p?a[0]*(1-u)+b[0]*u:62,a[1]*(1-u)+b[1]*u-9,type)}
 vehicle(s.pos,s.vehicle)
 if(s.l>=12&&s.pos>=1.5)vehicle(s.pos-1.5,0)
 rect(16,13,342,38,'#162b35d9');txt('Tension',30,39,20,'#7dc3ff');txt('Compression',122,39,20,'#ffb178');txt('×24',277,39,20)
}
