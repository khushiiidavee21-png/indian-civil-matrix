import {furniture} from './bim.mjs'
import {orbitPass} from './gpu.mjs'
import {flight} from './planning.mjs'
import {transform} from './geometry.mjs'
import {sunMap,finish} from './light.mjs'
import {extract} from './review.mjs'
import {bbox,rect,need,inside,units} from './geometry.mjs'
import {phases} from './office.mjs'
// Box list in metres, independent of camera. Vertical dimensions are preview inputs.
export function qualityLevel(){
 let setting='Auto'
 try{setting=localStorage.getItem('icm.quality32')||'Auto'}catch{}
 if(['Low','Medium','High'].includes(setting))return setting
 return (typeof innerWidth!=='undefined'&&innerWidth<900)||(globalThis.navigator?.deviceMemory||8)<=4||(globalThis.navigator?.hardwareConcurrency||8)<=4?'Low':'Medium'
}
export function scene(d,o){
 let {walls,rooms,es,faults}=extract(d),{H,T,D,S,W,stage,roof,open,floor}=o
 need(walls.length||es.some(e=>e.height&&rect(e)),'Assign a room use to a rectangle or draw Wall lines first.')
 need(!faults.length,faults[0]?.text)
 need(T>0&&H>1.7&&D>0&&D<=H&&S>=0&&W>0&&S+W<=H,'Check preview heights and thickness.')
 let boxes=[],on=f=>floor<0||floor===f
 function add(x,y,z,w,b,h,color,type){
 if(o.cutaway&&['wall','frame','door','panel','glass','trim','handle'].includes(type)){
 h=Math.min(h,(Math.floor((z+.00001)/H)+.0)*H+H*.54-z)
 }
 if(Math.min(w,b,h)>1e-6)boxes.push({x,y,z,X:x+w,Y:y+b,Z:z+h,color,type})}
 if(!o.hideSite&&d.site?.length===4&&floor<=0&&stage>=1){
 let {a,b,w,h}=bbox(d.site)
 add(a,b,-.15,w,h,.11,stage<19?0xa89479:0x84976c,'plot')
 if(d.road){add(a+w,b,-.14,d.road,h,.09,0x53565c,'road');for(let y=b;y<b+Math.min(h,500)-.9;y+=2.1)add(a+w+d.road*.5,y,-.05,.09,.9,.01,0xe0dabe,'paint')}
 }
 if(!o.hideSite&&d.training&&!es.some(e=>e.name==='Garden tree')&&stage>=19&&floor<=0){
 // Garden beds in the editable sample only. Do not populate an occupied footprint.
 const clear=(x,y,r)=>!es.some(e=>!e.floor&&rect(e)&&inside([x,y],e.p))
 function plant(x,y,r,t){
 if(!clear(x,y,r))return
 add(x-.04,y-.04,-.04,.08,.08,t,0x805437,'trunk')
 let N=o.detail===false?1:8
 for(let i=0;i<N;i++){
 let a=i*2.4,f=i/N,cx=x+Math.cos(a)*f*r*.7,cy=y+Math.sin(a)*f*r*.7,cz=t+.25*r-f*.6*r,cr=r*(N===1?1:.56)
 add(cx-cr,cy-cr,cz-cr,cr*2,cr*2,cr*2,[0x87a947,0x678c40,0x5a8034,0x47692f][i%4],'leaf')
 }}
 for(let n=0;n<9;n++)plant(12.6+n*.29,8.76,.19,.28)
 for(let n=0;n<10;n++)plant(.3,1+n*.77,.24,.31)
 plant(14.1,7.22,1.05,2.1)
 if(d.site?.[2]?.[1]>11){
 plant(2.4,10.4,1.18,3.45)
 plant(3.9,10.7,.72,2.3)
 for(let i=0;i<8;i++)plant(14.89,6.6+.55*i,.31,.43+.1*Math.sin(i))
 }
 plant(12.91,6.15,.38,.54)
 for(let n=0;n<5;n++)if(clear(12.55+n*.56,5.8,.2))add(12.31+n*.56,5.57,-.039,.49,.46,.04,0xcfbd9e,'paving')
 }
 if(stage===20&&!o.hideSite&&d.training&&floor<=0&&es.some(e=>e.name==='Garden tree')&&d.site?.length===4){
 let {a,b,w,h}=bbox(d.site)
 // Narrow planting beds and entry paving within the sample site.
 let edge=a+w
 for(let n=0;n<22;n++){
 let x=a+.6+n*(w-1.3)/21
 for(let y of [b+.52,b+h-.52]){
 if(!es.some(e=>!e.floor&&rect(e)&&inside([x,y],e.p))){
 add(x-.27,y-.22,-.03,.54,.44,.39+.08*Math.sin(n),[0x537443,0x758a3f,0x466338][n%3],'leaf')
 }}
 }
 for(let i=0;i<12;i++)add(edge-.24,1+i*.315,-.049,.24,.304,.02,0xbab7aa,'paving')
 }
 if(stage===20)for(let e of es.filter(e=>on(e.floor)&&rect(e)&&e.name==='Balcony'&&!e.height&&e.role==='Slab')){
 let {a,b,w,h}=bbox(e.p),z=Math.max(1,e.floor)*H
 // Projecting sunshade and timber privacy screen tied to the deck.
 if(e.floor===1&&d.training&&!o.cutaway){
 add(a,b-.08,z+H-.14,w+.12,h+.16,.24,0xf4e6cd,'trim')
 add(a,b-.08,z-.23,w+.12,h+.16,.09,0x463c35,'trim')
 for(let i=0;i<5;i++)add(a+w-.08,b+h-.12-i*.14,z,.12,.066,H-.14,0xad673b,'trim')
 }
 add(a,b,z-.14,w,h,.14,0xdecbaa,'slab')
 for(let y of [b,b+h-.04]){
 add(a,y,z+1,w,.04,.05,0x513b2f,'rail')
 for(let i=0;i<=10;i++)add(a+i*(w-.04)/10,y,z,.04,.04,1,0x494344,'rail')
 }
 add(a+w-.04,b,z+1,.04,h,.05,0x513b2f,'rail')
 for(let i=0;i<=7;i++)add(a+w-.04,b+i*(h-.04)/7,z,.04,.04,1,0x494344,'rail')
 }
 if(stage>=19)for(let e of es.filter(e=>on(e.floor)&&e.role==='Parking'&&rect(e))){let {a,b,w,h}=bbox(e.p);add(a,b,-.04,w,h,.04,0xbfbdb4,'paving')}
 for(let e of es.filter(e=>e.height&&rect(e)&&on(e.floor)&&stage===20&&!d.hidden?.includes(e.layer)))furniture(e,H,add)
 if(stage===20&&floor>0)for(let e of es.filter(t=>t.floor===floor-1&&t.name==='Slab'&&t.height&&Math.abs(t.base+t.height-H)<.001)){
 let b=bbox(e.p);add(b.a,b.b,floor*H-e.height,b.w,b.h,e.height,parseInt(e.color.slice(1),16),'slab')
 }
 if(stage>=7&&d.rates?.height>0)for(let e of es.filter(e=>on(e.floor)&&!e.height&&e.role==='Column'&&rect(e))){
 let {a,b,w,h}=bbox(e.p);add(a,b,e.floor*H,w,h,H,0xb8b1a3,'column')
 }
 for(let e of rooms.filter(e=>on(e.floor))){
 let {a,b,w,h}=bbox(e.p),z=e.floor*H
 if(stage>=2&&stage<12){
 for(let i of [0,1]){add(a,b+i*h,z-.036,w,.03,.04,0xf8edc9,'setout');add(a+i*w,b,z-.036,.03,h,.04,0xf8edc9,'setout')}
 }
 if(stage>=12&&e.floor===0)add(a,b,-.15,w,h,.125,0x9da2a5,'plinth')
 if(stage>=12&&e.floor>0&&rooms.some(r=>r.role==='Stair'&&r.landing&&r.floor===e.floor-1&&bbox(r.p).a===a&&bbox(r.p).b===b)){let prev=rooms.find(r=>r.role==='Stair'&&r.floor===e.floor-1&&bbox(r.p).a===a&&bbox(r.p).b===b);add(a,b,z-.13,prev.landing,h,.13,0xdbc29a,'surface');add(a+w-prev.landing,b,z-.13,prev.landing,h,.13,0xdbc29a,'surface')}else if(stage>=12)add(a,b,z-.025,w,h,.025,stage<16?0xb2b0a7:e.role==='Toilet'?0xa2bfbc:0xdfc7a6,'surface')
 if(stage>=16&&o.detail!==false){
 for(let i=1;i<w/.6&&i<55;i++)add(a+i*.6,b,z,.012,h,.002,0xb3a38b,'joint')
 for(let i=1;i<h/.6&&i<55;i++)add(a,b+i*.6,z,w,.012,.002,0xb3a38b,'joint')
 }
 if(stage>=12&&e.role==='Stair'&&d.rates?.height>0){
 let f=flight(e,H)
 if(f?.landing){
 add(a+(f.vertical?0:w-f.landing),b+(f.vertical?h-f.landing:0),z+H-.13,f.vertical?w:f.landing,f.vertical?f.landing:h,.13,0xd2b994,'tread')
 }
 if(f)for(let i=0;i<f.n-1;i++){
 let run=f.landing+i*f.going
 add(a+(f.vertical?0:run),b+(f.vertical?run:0),z,f.vertical?w:f.going,f.vertical?f.going:h,(i+1)*f.rise,i%2?0xc7b59b:0xe2d3bd,'tread')
 }
 }
 if(e.role!=='Stair'&&(roof||stage===12||(floor<0&&rooms.some(up=>up.floor===e.floor+1&&inside([a+w/2,b+h/2],up.p))))&&!es.some(t=>t.floor===e.floor+1&&t.name==='Flat roof'&&t.base<0&&inside([a+w/2,b+h/2],t.p))&&stage>=12&&d.rates?.slab>0)add(a,b,z+H-d.rates.slab,w,h,+d.rates.slab+(d.training&&e.floor===1?.007:0),0x9da2a5,'slab')
 }
 for(let e of es.filter(e=>on(e.floor)&&!e.height&&e.role==='Furniture'&&rect(e)&&stage===20)){
 let {a,b,w,h}=bbox(e.p),z=e.floor*H,kind=e.name||d.entities[e.i].name
 const part=(x,y,l,r,t,v,col)=>add(a+x*w,b+y*h,z+l,w*r,h*t,v,col,'furniture')
 if(kind==='Planter'){
 part(0,0,0,1,1,.39,0x985f42)
 for(let j=0;j<7;j++)part(w>h?j/7:0,h>w?j/7:0,.39,w>h?.14:1,h>w?.14:1,.23+j%3*.09,[0x698640,0x41623c,0x90a455][j%3])
 continue
 }
 if(kind==='Shrine'){
 part(0,0,0,1,1,.36,0xcda879);part(0,.85,.36,1,.15,1.36,0x763d25)
 for(let x of [.04,.9])part(x,.05,.36,.06,.08,1.25,0xa2753b)
 part(0,0,1.61,1,1,.12,0xe3ad55)
 for(let i=0;i<5;i++)part(.1+i*.07,.1+i*.06,1.73+i*.09,.8-i*.14,.8-i*.12,.09,0xc78446)
 for(let x of [.21,.73])part(x,.3,.36,.06,.15,.25,0xffc546)
 continue
 }
 if(kind==='Car'){
 part(.02,.02,.23,.96,.96,.58,0xeeeae2);part(.09,.23,.81,.82,.59,.44,0x273944);part(.13,.32,1.25,.74,.41,.07,0xf2f0e9)
 for(let x of [0,.93])for(let y of [.16,.71]){
 part(x,y,0,.07,.14,.48,0x252728)
 part(x-.006,y+.025,.07,.082,.09,.29,0xa5aab0)
 }
 for(let x of [.07,.89]){
 for(let y of [.27,.52,.77])part(x,y,.8,.04,.023,.48,0xe2ded6)
 part(x,.29,.92,.04,.05,.12,0x151a21)
 }
 part(.25,.975,.35,.5,.02,.08,0x27292a)
 for(let x of [.08,.74]){part(x,0,.53,.18,.03,.13,0xffefad);part(x,.98,.51,.18,.02,.15,0x9f262f)}
 continue
 }
 if(kind==='Wardrobe'||kind==='Island'){
 let top=kind==='Island'?.87:2.15
 part(0,0,0,1,1,top,0x875138);part(0,0,top,1,1,.04,0xd7ba93)
 for(let x of [.02,.51]){part(x,.97,.04,.47,.04,top-.09,0xae7652);part(x+.19,1,.55*top,.12,.04,.045,0xd5bd79)}
 continue
 }
 if(kind==='Chair'){
 add(a,b,z+.42,w,h,.085,0x916642,'wood')
 add(a,b+h-.065,z+.48,w,.055,.46,0x895a32,'wood')
 for(let x of [a,a+w-.045])for(let y of [b,b+h-.045])add(x,y,z,.045,.045,.42,0x5a412a,'wood')
 }else if(kind==='Counter'){
 add(a,b,z,w,h,.83,0x925e37,'wood');add(a-.025,b-.025,z+.83,w+.05,h+.05,.06,0x42464b,'counter')
 for(let x=.1;x<Math.min(w,100)-.18;x+=.5)add(a+x,b-.012,z+.68,.18,.023,.022,0xb9b7a7,'handle')
 if(w>1.5){add(a+.33,b+.055,z+.89,.82,.45,.015,0xb0bdc5,'sink');add(a+.38,b+.1,z+.905,.72,.35,.01,0x647987,'sink')}
 }else if(kind==='Table'){
 add(a,b,z+.67,w,h,.05,0x996236,'wood')
 for(let x of [a,a+w-.05])for(let y of [b,b+h-.05])add(x,y,z,.05,.05,.67,0x66402e,'furniture')
 }else{
 if(kind==='Bed'){
 add(a,b+.96*h,z,w,.06,1.03,0x6c4229,'wood')
 add(a-.03,b-.025,z+.48,w+.06,h*.58,.06,0xc1a282,'fabric')
 for(let i of [.09,.53])add(a+w*i,b+.69*h,z+.5,w*.38,h*.2,.135,0xfffbef,'fabric')
 }else if(kind==='Sofa'){
 for(let x of [a,a+w-.14])add(x,b,z+.28,.14,h,.39,0x3d6266,'fabric')
 for(let i=0;i<3;i++)add(a+.155+i*(w-.3)/3,b+.02,z+.48,(w-.3)/3-.025,h*.74,.085,0x87a3a1,'fabric')
 }
 add(a,b,z,w,h,.28,0x905d42,'furniture')
 add(a,b,z+.28,w,h,.2,kind==='Bed'?0xe3dac8:0x8aa6a6,'furniture')
 add(a,b+.8*h,z+.48,w,.2*h,kind==='Sofa'?.35:.12,kind==='Bed'?0xfffaf0:0x526e71,'furniture')
 }}
 if(stage>=13)for(let q of walls.filter(e=>on(e.floor))){
 let {lo,hi,constant:c,axis,floor:f}=q
 function run(a,b,z,h,col=stage<15?0xb46c4c:stage<17?0xbcb7a8:0xf4ecda,type='wall',t=T){
 if(stage===13&&type==='wall'&&o.progress!=null)h=Math.min(h,H*o.progress-z)
 let u=[a,c-t/2],r=[b-a,t];add(u[axis],u[1-axis],f*H+z,r[axis],r[1-axis],h,col,type)}
 // Visual finishes on the outside edges of the training house only.
 if(d.training&&stage===20&&!o.cutaway&&floor<0&&roof&&rooms.some(t=>t.floor===3)&&q.owners.length===1&&axis===0&&Math.abs(c-1)<.01){
 run(lo,hi,0,.16,0x594d43,'trim',T+.07)
 run(lo,hi,H-.17,.17,0xefe4cd,'trim',T+.24)
 for(let gap of q.gaps.filter(t=>!t.door)){
 for(let x of [gap.lo-.12,gap.hi+.04])run(x,x+.08,S-.08,W+.18,0x5e4538,'wood',T+.23)
 run(gap.lo-.13,gap.hi+.13,S+W+.09,.08,0x493932,'trim',T+.46)
 }
 }
 if(d.training&&stage===20&&!o.cutaway&&floor<0&&roof&&f>0){
 const same=rooms.filter(r=>r.floor===f)
 const bounds=bbox(same.flatMap(r=>r.p))
 const low=axis?bounds.a:bounds.b,high=low+(axis?bounds.w:bounds.h)
 if(Math.min(Math.abs(c-low),Math.abs(c-high))<1e-5){
 if(!rooms.some(r=>r.floor>f)){
 run(lo-.12,hi+.12,H-.2,.09,0x403630,'trim',T+.24)
 run(lo-.16,hi+.16,H-.11,.21,0xfff2dc,'trim',T+.43)
 if(!rooms.some(r=>r.floor>f))run(lo-.08,hi+.08,H+.1,.33,0xe2d4be,'trim',T)
 if(!rooms.some(r=>r.floor>f))run(lo-.11,hi+.11,H+.43,.06,0x605749,'trim',T+.07)
 }
 for(let gap of q.gaps.filter(t=>!t.door)){
 run(gap.lo-.12,gap.hi+.12,S-.07,.07,0x796659,'trim',T+.23)
 run(gap.lo-.12,gap.hi+.12,S+W,.085,0x604231,'wood',T+.32)
 }
 }
 }
 for(let g of q.gaps.sort((a,b)=>a.lo-b.lo)){
 run(lo,g.lo,0,H);lo=g.hi
 let s=g.door?0:S,h=g.door?D:W
 run(g.lo,g.hi,0,s);run(g.lo,g.hi,s+h,H-s-h)
 if(stage>=18&&!(open&&g.door)){
 run(g.lo,g.hi,s,h,g.e.color?parseInt(g.e.color.slice(1),16):g.door?0x875537:0x588699,g.door?'door':'glass',T*.35)
 if(g.door){
 if(g.e.name==='Double door')run((g.lo+g.hi)/2-.02,(g.lo+g.hi)/2+.02,0,h,0x362615,'frame',T*.65)
 if(g.e.name!=='Glass door'){
 run(g.lo+.07,g.hi-.07,.16,h*.38,0xac744b,'panel',T*.43)
 run(g.lo+.07,g.hi-.07,h*.52,h*.41,0xac744b,'panel',T*.43)
 }
 run(g.hi-.19,g.hi-.07,h*.47,.04,0xe6ba6b,'handle',T*.74)
 }else{run(g.lo,g.hi,s,h*.035,0x375561,'frame',T*1.16);run(g.lo,g.hi,s+h/2,.035,0x375561,'frame',T*.55);for(let x of [g.lo,g.hi-.034])run(x,x+.034,s,h,0x603c2e,'frame',T*.91);let mid=(g.lo+g.hi)/2;run(mid-.025,mid+.025,s,h,0x254552,'frame',T*.55)}
 }}
 run(lo,hi,0,H)
 if(stage>=17){let a=q.lo;for(let g of q.gaps.filter(g=>g.door)){run(a,g.lo,0,.12,0x796454,'trim',T+.025);a=g.hi}run(a,q.hi,0,.12,0x796454,'trim',T+.025)}
 }
 return boxes
}
// Depth-buffered software renderer. Clip in camera space before perspective division.
const buffers37=new WeakMap()
export function render(ctx,boxes,v){
 let {width:w,height:h}=ctx.canvas
 let cache=buffers37.get(ctx)
 if(!cache||cache.im.width!==w||cache.im.height!==h){
 const im=ctx.createImageData(w,h)
 cache={im,pixels:new Uint32Array(im.data.buffer),depth:new Float32Array(w*h),mat:new Uint32Array(w*h)}
 buffers37.set(ctx,cache)
 }
 let {im,pixels,depth,mat}=cache,id=0
 mat.fill(0);if(!v.ortho)depth.fill(0)
 let {yaw,pitch,eye,ortho,size,night,cut,ghost}=v,co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),k=ortho?Math.min(w,h)/size:w*.78*(v.focal||1)
 function color(c,f){let m=f*(night?.48:1);return 0xff000000|Math.min(255,(c>>16)*m)|Math.min(255,(c>>8&255)*m)<<8|Math.min(255,(c&255)*m+(night?18:0))<<16}
 for(let y=0;y<h;y++)pixels.fill(color(v.exterior?(night?0x23375e:0xc3d3d8):ortho?0x263644:y<h/2?0xc9deeb:0x91a593,v.exterior?.86+.34*y/h:.9+.1*y/h),y*w,(y+1)*w)
 function camera(p){let [x,y,z]=p.map((a,i)=>a-eye[i]),d=co*x+si*y;return [si*x-co*y,cp*z-sp*d,cp*d+sp*z]}
 function project([x,y,z]){let f=ortho?k:k/z;return [w/2+x*f,h/2-y*f,ortho?-z:1/z]}
 function tri(a,b,c,C,glass){
 let [x,y,z]=a,u=b[0]-x,r=b[1]-y,l=c[0]-x,t=c[1]-y,det=u*t-l*r
 if(Math.abs(det)<1e-8)return
 let L=Math.max(0,Math.ceil(Math.min(x,b[0],c[0]))),R=Math.min(w-1,Math.max(x,b[0],c[0])),Y=Math.min(h-1,Math.max(y,b[1],c[1]))
 for(let j=Math.max(0,Math.ceil(Math.min(y,b[1],c[1])));j<=Y;j++){
 for(let i=L;i<=R;i++){
 let A=((i-x)*t-(j-y)*l)/det,B=((j-y)*u-(i-x)*r)/det
 if(A< -1e-7||B< -1e-7||A+B>1.0000001)continue
 let d=z+A*(b[2]-z)+B*(c[2]-z),p=i+j*w
 if(d<=depth[p])continue
 if(glass)pixels[p]=0xff000000|((C&0xfefefe)+(pixels[p]&0xfefefe))>>>1
 else{depth[p]=d;pixels[p]=C;mat[p]=id}
 }}}
 if(ortho)depth.fill(-Infinity)
 for(let b of boxes){
 id++;if(b.Y<=cut)continue
 if(b.type==='leaf'&&b.y>=cut){
 let q=camera([(b.x+b.X)/2,(b.y+b.Y)/2,(b.z+b.Z)/2]),radius=(b.X-b.x)/2
 if(q[2]<=radius)continue
 let [x,y]=project(q),r=radius*(ortho?k:k/q[2])
 for(let j=Math.max(0,Math.floor(y-r));j<=Math.min(h-1,y+r);j++)for(let i=Math.max(0,Math.floor(x-r));i<=Math.min(w-1,x+r);i++){
 let u=(i-x)/r,t=(j-y)/r,g=1-u*u-t*t
 if(g<=0)continue
 let vz=Math.sqrt(g),z=q[2]-radius*vz,d=ortho?-z:1/z,p=j*w+i
 if(d>depth[p]){mat[p]=id;depth[p]=d;pixels[p]=color(b.color,.65+.4*vz-.36*t+.18*u)}
 }
 continue
 }
 let points=Array.from({length:8},(_,i)=>camera([i&1?b.X:b.x,i&2?b.Y:Math.max(cut,b.y),i&4?b.Z:b.z]))
 for(let [index,ids] of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]].entries()){
 if(ortho&&!ghost&&((index===0&&sp<=0)||(index===1&&sp>=0)||(index===2&&si<=0)||(index===3&&si>=0)||(index===4&&co<=0)||(index===5&&co>=0)))continue
 let poly=[]
 for(let i=0;i<4;i++){
 let a=points[ids[i]],b=points[ids[(i+1)%4]]
 if(a[2]>=.035)poly.push(a)
 if((a[2]>=.035)!==(b[2]>=.035))poly.push(a.map((q,j)=>q+(b[j]-q)*(.035-a[2])/(b[2]-a[2])))
 }
 let p=poly.map(project),C=b.type==='lamp'?0xff000000|((b.color&255)<<16)|(b.color&65280)|(b.color>>16):color(b.color,[.53,1,.85,.66,.72,.92][index])
 for(let i=2;i<p.length;i++)tri(p[0],p[i-1],p[i],C,ghost&&b.type==='wall')
 }}
 if(v.detail||v.night&&!v.moving&&boxes.some(o=>o.type==='lamp'))finish(im,depth,mat,boxes,v,k)
 ctx.putImageData(im,0,0)
}

export function viewer(d,show,commit){
 let {rooms,walls,es}=extract(d),objects=es.filter(e=>e.height&&rect(e))
 let B=bbox([...objects.flatMap(e=>e.p),...walls.flatMap(q=>[q.lo,q.hi].map(x=>q.axis?[q.constant,x]:[x,q.constant]))]),levels=[...new Set([...walls,...objects].map(q=>q.floor))].sort((a,b)=>a-b)
 need(walls.length||es.some(e=>e.height&&rect(e)),'Use RECTANGLE with a room use or LINE with Wall first.')
 let approved=d.status.startsWith('APPROVED')||d.training,defaults={H:['Floor height',d.rates.height||3],T:['Wall',d.rates.thick||.15],D:['Door',d.rates.door||2.1],S:['Sill',d.rates.sill||.9],W:['Window',d.rates.window||1.2]}
 show('Model inspection','<div id="modelUI"><div class="row"><label><input type="checkbox" id="hideSite">Hide terrain</label><select id="camera"><option>Cutaway</option><option>Isometric</option><option>Perspective</option><option>South elevation</option><option>East elevation</option><option>North elevation</option><option>West elevation</option><option>Top</option>'+(rooms.length?'<option>Walk</option>':'')+'</select><select id="fl"><option value="-1">All levels</option>'+levels.map(f=>'<option value="'+f+'">'+(['Ground floor','First floor','Second floor','Level 3'][f]||'Floor '+f)+'</option>').join('')+'</select><select id="quality"><option>Medium</option><option>Low</option><option>High</option></select><button id="night">Night</button><button id="doors">Open doors</button><button id="ghost">Fade walls</button>'+(d.rates.slab>0?'<button id="roof">Show slabs</button>':'')+'</div><canvas id="screen" style="width:100%;height:48vh;touch-action:none;display:block;margin:8px 0"></canvas><div class="row"><button data-k="a">←</button><button data-k="w">↑</button><button data-k="s">↓</button><button data-k="d">→</button><label>Zoom<input type="range" min=".3" max="5" step=".05" value="1" id="mag"></label><label>Section<input type="range" min="0" max=".99" step=".01" value="0" id="section"></label><label>Speed<input id="speed" type="range" min=".5" max="4" step=".25" value="1.5"></label></div><p id="sceneStatus"></p>'+
 (approved?'<div class="row"><button id="playstage">Build</button><input type="range" min="1" max="20" value="20" id="phase"><b id="phaseName"></b></div>':'<p>Construction sequence unlocks on exercise approval.</p>')+
 '<details><summary>Preview assumptions · metres</summary><div class="row">'+Object.entries(defaults).map(([k,[title,val]])=>'<label>'+title+'<input style="width:72px" type="number" step=".05" id="pv'+k+'" value="'+val+'"></label>').join('')+'</div></details><p>Drag to look or orbit. WASD or hold arrows to move. Select a floor to enter it. Illustrative vertical dimensions above, illustrative furniture and thin floor markers are excluded from quantities. Supply slab depth in BOQ for roof geometry. Unsupported construction stages retain the last model.</p></div>',true)
 let $=k=>document.getElementById(k),canvas=$('screen'),ctx=canvas.getContext('2d'),v={night:false,ghost:false},o={open:false,roof:false},center=B.o.slice(),yaw=1.91,pitch=-1.03,walk=false,eye,boxes=[],timer,raf,keys=new Set(),last=0,drag
 let gpu
 function motion(){
 if(gpu===undefined){try{gpu=orbitPass()}catch{gpu=null}}
 try{return gpu?.draw(ctx,boxes,v)}catch{gpu?.dispose();gpu=null;return false}
 }
 let idle,paintId,walkX=0,walkY=0
 function requestPaint(){if(!paintId)paintId=requestAnimationFrame(()=>{paintId=0;paint(true)})}
 $('quality').value=qualityLevel()
 let edits=rooms.filter(r=>rect(d.entities[r.i]))
 if(!commit&&edits.length){
 let label=document.createElement('label'),select=document.createElement('select')
 select.id='space';label.textContent='Walk to room ';label.append(select);canvas.before(label)
 for(let r of edits){let opt=document.createElement('option');opt.value=r.i;opt.textContent='F'+r.floor+' · '+(r.name||r.role);select.append(opt)}
 select.onchange=()=>{$('camera').value='Walk';$('fl').value=d.entities[+select.value].floor;$('camera').onchange()}
 }
 if(commit&&edits.length){
 $('screen').insertAdjacentHTML('beforebegin','<div class="row"><label>Room<select id="space">'+edits.map(r=>'<option value="'+r.i+'">'+r.role+' #'+(r.i+1)+'</option>').join('')+'</select></label><label>Wall<select id="side"><option>East</option><option>North</option><option>West</option><option>South</option></select></label><label>Outward Δ ('+d.units+')<input id="delta" type="number" step="any" style="width:80px"></label><button id="shift">Move wall</button></div>')
 if(d.training&&edits.some(e=>e.role==='Kitchen'))$('space').value=edits.find(e=>e.role==='Kitchen').i
 $('shift').onclick=()=>{try{commit(shiftWall(d,+$('space').value,$('side').selectedIndex,Number($('delta').value)*units[d.units]))}catch(e){$('sceneStatus').textContent=e.message}}
 $('space').onchange=()=>{let room=d.entities[+$('space').value];center=bbox(room.p).o;if(walk)$('fl').value=room.floor;update(walk)}
 }
 const options=d.entities.flatMap((e,i)=>['Furniture','Parking','Door','Window','Wall','Column','Stair','Fixture','Beam','Footing','Slab'].includes(e.role)&&['polyline','line'].includes(e.k)?['<option value="'+i+'">'+e.role+' #'+(i+1)+' · F'+e.floor+'</option>']:[])
 if(commit&&options.length){
 canvas.insertAdjacentHTML('afterend','<details><summary>Move a component · '+d.units+'</summary><div class="row"><select id="part">'+options.join('')+'</select><label>ΔX <input type="number" step="any" value="0" id="shiftX"></label><label>ΔY <input type="number" step="any" value="0" id="shiftY"></label><button id="placePart">Move in plan and model</button><span id="partIssue"></span></div></details>')
 $('placePart').onclick=()=>{try{
 let xy=['shiftX','shiftY'].map(k=>$(k).valueAsNumber*units[d.units])
 commit(movePart(d,+$('part').value,...xy))
 }catch(e){$('partIssue').textContent=e.message}}
 }
 function paint(moving=false){
 clearTimeout(idle)
 let size=Math.max(B.w,B.h,(levels.at(-1)+1)*o.H,2),M=+$('mag').value,aspect=canvas.width/canvas.height
 v.ortho=!walk&&$('camera').value!=='Perspective'
 v.size=size*(aspect>1.3?1.15:1.58)/M;v.yaw=yaw;v.pitch=pitch;v.cut=+$('section').value?B.b+$('section').value*B.h:-Infinity
 v.focal=walk?.77*M:1
 let radius=v.ortho?size*6:size*1.55*Math.max(1,aspect)/M
 v.eye=walk?eye:[center[0]-radius*Math.cos(yaw)*Math.cos(pitch),center[1]-radius*Math.sin(yaw)*Math.cos(pitch),(o.floor<0?(levels.at(-1)+1)/2:o.floor+.5)*o.H-radius*Math.sin(pitch)]
 v.detail=!moving&&!timer&&$('quality').value!=='Low'
 v.moving=moving;v.H=o.H
 if(v.detail&&!v.night&&!v.light)v.light=sunMap(boxes,$('quality').value==='High'?1024:512)
 if(!moving||!motion())render(ctx,boxes,v)
 if(moving)idle=setTimeout(()=>paint(),130)
 }
 function update(spawn=false){
 if(travel){cancelAnimationFrame(travel);travel=0}
 try{
 let width=Math.min(canvas.clientWidth*devicePixelRatio,({Low:480,Medium:840,High:1280})[$('quality').value])
 canvas.width=Math.max(1,width);canvas.height=Math.min(1600,Math.max(1,width*canvas.clientHeight/Math.max(1,canvas.clientWidth)))
 for(let k in defaults)o[k]=Number($('pv'+k).value)
 o.stage=+$('phase')?.value||20;o.floor=+$('fl').value
 walk=$('camera').value==='Walk';o.walk=walk
 if(walk&&(spawn||!eye)){
 let room=rooms.find(e=>(o.floor<0||e.floor===o.floor)&&e.i===+$('space')?.value)||rooms.find(e=>e.floor===o.floor)||rooms[0];o.floor=room.floor;$('fl').value=o.floor
 if($('space'))$('space').value=room.i
 let start=entryPoint(room,scene(d,{...o,cutaway:false}),o.H)
 eye=start.eye;yaw=start.yaw;pitch=-.28;$('section').value=0
 }
 o.cutaway=$('camera').value==='Cutaway'&&!o.roof&&o.stage===20
 o.detail=$('quality').value!=='Low'
 v.light=null;boxes=scene(d,o);if(v.ghost)boxes.sort((a,b)=>Number(a.type==='wall')-Number(b.type==='wall'))
 $('sceneStatus').textContent=(walk?'Eye '+eye.map(x=>x.toFixed(1)).join(', ')+' m':'Plan extent '+B.w.toFixed(2)+' × '+B.h.toFixed(2)+' m')+' · '+rooms.length+' room(s) · '+(o.open?'Doors open':'Doors shut')
 if(approved)$('phaseName').textContent=o.stage+' / 20 · '+phases[o.stage-1]+(shown().includes(o.stage)?'':' · not modelled without details')
 paint()
 }catch(e){$('sceneStatus').textContent=e.message}
 }
 canvas.insertAdjacentHTML('beforebegin','<div class="padWrap"><div id="stick" hidden aria-label="Walk direction"><b></b></div></div>')
 let stick=$('stick')
 function steer(e){
 let r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/32,y=(e.clientY-r.top-r.height/2)/32,n=Math.max(1,Math.hypot(x,y))
 if(!keys.size&&!walkX&&!walkY){last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(step)}
 walkX=x/n;walkY=-y/n;stick.firstChild.style.transform='translate('+walkX*30+'px,'+(-walkY*30)+'px)'
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)}
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)}
 stick.onlostpointercapture=()=>{walkX=walkY=0;stick.firstChild.style.transform='none'}
 $('hideSite').onchange=()=>{o.hideSite=$('hideSite').checked;update()}
 $('camera').onchange=()=>{stick.hidden=$('camera').value!=='Walk';let view=$('camera').value,elev=view.endsWith('elevation');yaw=elev?{'South elevation':Math.PI/2,'North elevation':-Math.PI/2,'East elevation':Math.PI,'West elevation':0}[view]:view==='Top'?Math.PI/2:$('camera').value==='Cutaway'?1.91:2.3;pitch=elev?0:view==='Top'?-Math.PI/2:$('camera').value==='Cutaway'?-1.03:-.615;center=B.o.slice();update(true)}
 $('fl').onchange=()=>update(true)
 for(let k of ['quality','mag','section',...Object.keys(defaults).map(k=>'pv'+k)])$(k).oninput=()=>update()
 for(let [k,a,t,label] of [['night',v,'night','Night'],['doors',o,'open','Open doors'],['roof',o,'roof','Show slabs'],['ghost',v,'ghost','Fade walls']])if($(k))$(k).onclick=()=>{a[t]=!a[t];$(k).textContent=a[t]?({night:'Day',doors:'Close doors',roof:'Hide slabs',ghost:'Solid walls'})[k]:label;update()}
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){yaw-=(e.clientX-drag[0])*.008;pitch=Math.max(-1.56,Math.min(1.56,pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY];requestPaint()}}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onwheel=e=>{e.preventDefault();$('mag').value*=(e.deltaY<0?1.15:.87);paint()}
 function step(t){
 if(!keys.size&&!walkX&&!walkY)return
 let delta=Math.min(.04,(t-last)/1000)*$('speed').value*(walk?1:3),u=keys.has('w')-keys.has('s')+walkY,r=keys.has('d')-keys.has('a')+walkX;last=t
 if(walk&&!eye){keys.clear();return}
 let p=walk?eye:center
 for(let [i,dx] of [u*Math.cos(yaw)+r*Math.sin(yaw),u*Math.sin(yaw)-r*Math.cos(yaw)].entries()){
 let q=p.slice();q[i]+=dx*delta
 if(!walk||!boxes.some(b=>b.type!=='leaf'&&q[0]>b.x-.15&&q[0]<b.X+.15&&q[1]>b.y-.15&&q[1]<b.Y+.15&&b.Z>eye[2]-1.4&&b.z<eye[2]+.12))p[i]=q[i]
 }
 if(walk){
 let room=rooms.find(r=>r.floor===o.floor&&inside(eye.slice(0,2),r.p))
 $('sceneStatus').textContent=(room?.role||'Outside')+' · Floor '+o.floor+' · '+eye[0].toFixed(2)+', '+eye[1].toFixed(2)+' m'
 }
 paint(true);raf=requestAnimationFrame(step)
 }
 function press(k){if(travel)return;if(!keys.size&&!walkX&&!walkY){cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(step)}keys.add(k)}
 let controls=new AbortController(),opts={signal:controls.signal}
 window.addEventListener('keydown',e=>{if(!/INPUT|SELECT/.test(e.target.tagName)&&/^[wasd]$/i.test(e.key))press(e.key.toLowerCase())},opts)
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()),opts)
 window.addEventListener('blur',()=>keys.clear(),opts)
 window.addEventListener('resize',()=>update(),opts)
 for(let b of document.querySelectorAll('[data-k]')){b.style.touchAction='none';b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.k)};b.onlostpointercapture=()=>keys.delete(b.dataset.k)}
 function shown(){return [1,2,...(d.rates.slab>0?[12]:[]),13,15,16,17,18,19,20]}
 function stop(){delete o.progress;clearInterval(timer);timer=null;$('playstage').textContent='Build'}
 if(approved){
 $('phase').oninput=()=>{stop();update()}
 $('playstage').onclick=()=>{
 if(timer){stop();return}
 if(+$('phase').value===20)$('phase').value=1
 $('playstage').textContent='Pause';update()
 let tick=0
 timer=setInterval(()=>{
 let phase=+$('phase').value
 if(phase===13&&tick<10){o.progress=++tick/10;update();return}
 if(phase!==13&&++tick<5)return
 tick=0
 let next=shown().find(k=>k>phase)||20
 o.progress=next===13?.025:1
 $('phase').value=next;if(next===20)stop();update()
 },200)
 }
 }
 // Guided camera path only for aligned landings with a matching opening above.
 const flights=rooms.filter(r=>r.role==='Stair'&&r.landing&&rooms.some(up=>up.floor===r.floor+1&&up.p.every((p,i)=>r.p[i]&&Math.hypot(p[0]-r.p[i][0],p[1]-r.p[i][1])<1e-5)))
 let travel=0
 if(flights.length){
 const navigation=document.createElement('div')
 navigation.className='row'
 canvas.before(navigation)
 for(let r of flights){
 let b=document.createElement('button')
 b.textContent='Walk F'+r.floor+' → F'+(r.floor+1)
 navigation.append(b)
 b.onclick=()=>{
 if(timer)stop()
 if($('phase'))$('phase').value=20
 $('camera').value='Walk';$('fl').value=r.floor;stick.hidden=false
 if($('space'))$('space').value=r.i
 o.open=true;$('doors').textContent='Close doors'
 update(true)
 const f=flight(r,o.H),a=bbox(r.p)
 if(!f||f.vertical||f.landing<.5){$('sceneStatus').textContent='Requires a horizontal flight and clear landings.';return}
 const path=scene(d,{...o,cutaway:false,roof:true,floor:-1})
 const mid=a.o[1],start=a.a+f.landing*.5,end=a.c-f.landing*.5
 if(path.some(g=>g.X>start&&g.x<end&&g.y<mid+.2&&g.Y>mid-.2&&g.Z>o.H*r.floor+.15&&g.z<o.H*(r.floor+1)+1.8&&!['surface','tread','joint'].includes(g.type))){
 $('sceneStatus').textContent='Inspect the flight for obstructions first.';return
 }
 boxes=path;v.light=null;keys.clear();walkX=walkY=0
 let begin
 function climb(t){
 if(begin==null)begin=t
 let u=Math.min(1,(t-begin)*.001*Number($('speed').value)/(end-start)),x=start+(end-start)*u
 let rise=Math.max(0,Math.min(1,(x-a.a-f.landing)/(f.going*(f.n-1))))
 eye=[x,mid,r.floor*o.H+1.55+rise*o.H]
 yaw=-Math.max(0,(u-.8)*5)*Math.PI/2;pitch=.16-.48*rise
 $('sceneStatus').textContent='Stair · '+(rise*o.H).toFixed(2)+' m rise · '+f.n+' risers'
 if(u<1){paint(true);travel=requestAnimationFrame(climb)}
 else{travel=0;$('fl').value=r.floor+1;update(false)}
 }
 travel=requestAnimationFrame(climb)
 }
 }
 }
 $('dialog').addEventListener('close',()=>{cancelAnimationFrame(travel);clearTimeout(idle);cancelAnimationFrame(paintId);clearInterval(timer);keys.clear();cancelAnimationFrame(raf);controls.abort();gpu?.dispose()},{once:true})
 update()
}

// Signed outward displacement. A shared edge may only move with its neighbour in 2D.
export function shiftWall(d,i,side,delta){
 let es=structuredClone(d.entities),e=es[i],b=bbox(e.p),axis=side%2,anchor=[b.c,b.d,b.a,b.b][side],step=delta*(side<2?1:-1)
 need(rect(e)&&Number.isFinite(delta)&&Math.abs(delta)>.000001&&Math.abs(delta)<100,'Enter a nonzero wall change.')
 need((axis?b.h:b.w)+delta>.1,'Room would collapse.')
 let on=p=>Math.abs(p[axis]-anchor)<1e-6&&p[1-axis]>=(axis?b.a:b.b)-1e-6&&p[1-axis]<=(axis?b.c:b.d)+1e-6
 let {walls}=extract(d)
 for(let q of walls.filter(q=>q.owners.some(r=>r.i===i)&&q.axis!==axis&&Math.abs(q.constant-anchor)<1e-6)){
 need(q.owners.length===1,'Shared edge. Edit adjacent spaces together in 2D.')
 for(let g of q.gaps){let x=es[g.e.i];need(x.k==='line','Explode grouped openings first.');for(let p of x.p)p[axis]+=step}
 }
 for(let x of es)if(x===e||x.floor===e.floor&&x.k==='dimension'&&x.p.every(p=>e.p.some(a=>Math.hypot(a[0]-p[0],a[1]-p[1])<1e-6)))for(let p of x.p)if(on(p))p[axis]+=step
 let next={...d,entities:es},m=extract(next)
 need(!m.faults.length,'An opening would lose its wall. Move the opening first.')
 let c=bbox(e.p)
 for(let r of m.rooms.filter(r=>r.i!==i&&r.floor===e.floor)){let q=bbox(r.p);need(c.a>=q.c-1e-6||c.c<=q.a+1e-6||c.b>=q.d-1e-6||c.d<=q.b+1e-6,'Room overlap. Adjust the neighbouring plan.')}
 need(!d.site||e.p.every(p=>inside(p,d.site)),'Wall would leave the site.')
 return es
}

// Prefer a standing location with clearance to both fittings and walls.
export function entryPoint(room,boxes,H){
 let a=bbox(room.p),z=room.floor*H,best=null,score=-Infinity
 let obstacles=boxes.filter(b=>b.Z>z+.13&&b.z<z+1.7&&b.type!=='leaf')
 for(let i=1;i<12;i++)for(let j=1;j<12;j++){
 let x=a.a+a.w*i/12,y=a.b+a.h*j/12
 let space=Math.min(x-a.a,a.c-x,y-a.b,a.d-y)
 for(let b of obstacles)space=Math.min(space,Math.hypot(Math.max(0,b.x-x,x-b.X),Math.max(0,b.y-y,y-b.Y)))
 if(space<.23)continue
 let distance=Math.hypot(x-a.o[0],y-a.o[1])
 let s=Math.min(space,.58)+distance*.18-(x+y)*.007
 if(s>score){score=s;best=[x,y,z+1.55]}
 }
 need(best,'No walkable space here. Select a larger room or move furniture.')
 return {eye:best,yaw:Math.atan2(a.o[1]-best[1],a.o[0]-best[0])}
}

export function movePart(d,i,x,y){
 need(Number.isFinite(x+y)&&Math.hypot(x,y)>1e-6&&Math.hypot(x,y)<1000,'Enter a valid displacement.')
 let entities=structuredClone(d.entities),e=entities[i]
 need(['Furniture','Parking','Door','Window','Wall','Column','Stair','Fixture','Beam','Footing','Slab'].includes(e.role),'Select a supported component.')
 let moved=entities[i]=transform(e,([a,b])=>[a+x,b+y])
 if(d.site)need(moved.p.every(p=>inside(p,d.site)),'Keep the component within the site.')
 let model=extract({...d,entities})
 need(!model.faults.length,model.faults[0]?.text)
 if(rect(moved)){
 let a=bbox(moved.p)
 for(let other of entities)if(other!==moved&&other.floor===e.floor&&rect(other)&&(other.role===e.role||(['Stair','Parking'].includes(e.role)&&model.rooms.some(r=>r.i===entities.indexOf(other))))){
 let b=bbox(other.p)
 need(a.c<=b.a+1e-6||a.a>=b.c-1e-6||a.d<=b.b+1e-6||a.b>=b.d-1e-6,'Footprints overlap. Reduce the displacement.')
 }}
 return entities
}
