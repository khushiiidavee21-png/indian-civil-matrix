// ICM field model: original metric 3D meshes projected onto Canvas.
// Orthographic orbit camera; educational visualization, no new structural analysis.
// Model state remains owned by the existing independent games.
import {release,inflow} from './dam.mjs';
const R=i=>{const x=Math.sin(i*127.1+91.7)*43758.5453;return x-Math.floor(x)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),lerp=(a,b,f)=>add(a,mul(sub(b,a),f));
const C={steel:'#61757c',concrete:'#b6b9b0',pale:'#d4d1c3',road:'#475251',soil:'#a49577',grass:'#798a59',water:'#598f9a',tan:'#c4ad84',gold:'#c39951',glass:'#45636d',shadow:'#5c6157',white:'#ede9d8'};
const rgb=col=>{let n=parseInt(col.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
function color(col,f){return 'rgb('+rgb(col).map(x=>clamp(Math.round(x*f),0,255)).join(',')+')'}
export function cameraFor(id,s){const radius=id==='bridge'?s.n*4+26:id==='quake'?Math.max(42,s.n*3+26):id==='dam'?70:42;return {yaw:id==='dam'?.67:id==='quake'?-.27:-.43,pitch:.58,zoom:1,pan:[0,0],radius,center:id==='bridge'?[0,0,3]:id==='quake'?[0,0,s.n*1.2]:id==='dam'?[0,0,7]:[0,0,3]}}
export function projector(v){
 const right=[Math.cos(v.yaw),Math.sin(v.yaw),0],horizontal=[Math.sin(v.yaw),-Math.cos(v.yaw),0],up=add(mul(horizontal,-Math.sin(v.pitch)),[0,0,Math.cos(v.pitch)]),toward=add(mul(horizontal,Math.cos(v.pitch)),[0,0,Math.sin(v.pitch)]),scale=820/v.radius*v.zoom;
 return p=>{const d=sub(p,v.center);return [480+v.pan[0]+dot(d,right)*scale,252+v.pan[1]-dot(d,up)*scale,dot(d,toward),scale]}
}
function scene(){let faces=[],labels=[],joints=[];
 const face=(ps,col,lit=true,edge=false)=>{if(ps.length<3)return;
 // Subdivide large quadrilateral faces for reliable painter fallback.
 if(ps.length===4){let a=Math.hypot(...sub(ps[1],ps[0])),b=Math.hypot(...sub(ps[3],ps[0]));let nx=Math.ceil(a/3.6),ny=Math.ceil(b/3.6);
 if(nx*ny>1&&nx*ny<=250){for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){let p=(u,v)=>lerp(lerp(ps[0],ps[1],u),lerp(ps[3],ps[2],u),v);faces.push({ps:[p(i/nx,j/ny),p((i+1)/nx,j/ny),p((i+1)/nx,(j+1)/ny),p(i/nx,(j+1)/ny)],col,lit,edge:false})}return}}
 faces.push({ps,col,lit,edge});};
 const quad=(p,q,r,s,col,lit=true,edge=false)=>face([p,q,r,s],col,lit,edge);
 function box(x,y,z,w,d,h,col,edge=false){if(w<=0||d<=0||h<=0)return;const p=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z],[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]];
  for(let f of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])face(f.map(i=>p[i]),col,true,edge)}
 function prism(p,q,w,d,col,n=4){if(Math.hypot(...sub(q,p))<1e-6)return;const u=norm(sub(q,p)),ref=Math.abs(u[2])>.9?[0,1,0]:[0,0,1],a=norm(cross(u,ref)),b=norm(cross(a,u)),ring=x=>Array.from({length:n},(_,i)=>{let t=(i+.5)*2*Math.PI/n;return add(x,add(mul(a,Math.cos(t)*w),mul(b,Math.sin(t)*d)))});
  const A=ring(p),B=ring(q);face(A.slice().reverse(),col);face(B,col);for(let i=0;i<n;i++){let j=(i+1)%n;quad(A[i],A[j],B[j],B[i],col,true,n===4)}}
 function cylinder(x,y,z,r,h,col,n=10){prism([x,y,z],[x,y,z+h],r,r,col,n)}
 function cone(x,y,z,r,h,col,n=7){let p=[];for(let i=0;i<n;i++)p.push([x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),z]);for(let i=0;i<n;i++)face([p[i],p[(i+1)%n],[x,y,z+h]],col)}
 function tree(x,y,z,h,seed){cylinder(x,y,z,h*.055,h*.63,'#6d624b',5);for(let k=0;k<3;k++)cone(x+(R(seed+k)-.5)*h*.25,y+(R(seed+k+2)-.5)*h*.22,z+h*(.34+k*.14),h*(.34-k*.045),h*.47,['#5f7849','#738951','#849661'][k],7)}
 function shadow(x,y,z,w,d){quad([x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z],'#777b60',false)}
 function surface(x,y,z,w,d,col){quad([x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z],col,false)}
 function road(x,y,z,w,d,dir=0){box(x,y,z,w,d,.1,C.road);if(dir===0){for(let i=x+.7;i<x+w-.4;i+=2.4)surface(i,y+d/2-.045,z+.105,Math.min(1.15,x+w-i),.09,'#e9dec0');surface(x,y+.15,z+.106,w,.065,'#d3d4c8');surface(x,y+d-.215,z+.106,w,.065,'#d3d4c8')}else{for(let i=y+.7;i<y+d-.4;i+=2.4)surface(x+w/2-.045,i,z+.105,.09,Math.min(1.15,y+d-i),'#e9dec0')}}
 function car(x,y,z,type=1,col='#cfcea9'){let len=[2.9,4.6,6.0][type]||4.6,w=1.54;box(x-len/2,y-w/2,z+.24,len,w,.48,'#4e5555');const cab=x+len/2-1.2;
  if(type){box(x-len/2+.05,y-w/2+.04,z+.72,len-1.5,w-.08,1.35,col,true);for(let i=0;i<Math.floor(len-1.5);i++){box(x-len/2+.23+i*.75,y-w/2-.015,z+.86,.055,.035,1.08,'#898f87')}}
  else box(x-.65,y-w/2+.12,z+.65,1.35,w-.24,.63,col,true);
  box(cab,y-w/2,z+.65,1.15,w,1.02,type?'#b29152':col,true);box(cab+.98,y-w/2+.15,z+1.1,.04,w-.3,.41,C.glass);box(cab+.24,y-w/2-.016,z+1.16,.68,.034,.34,C.glass);
  for(let xx of [x-len/2+.61,x+len/2-.58,...(type===2?[x-len/2+1.37]:[])])for(let yy of [-1,1]){prism([xx,y+yy*w*.38,z+.34],[xx,y+yy*w*.57,z+.34],.34,.34,'#303a3b',9);prism([xx,y+yy*w*.57,z+.34],[xx,y+yy*w*.585,z+.34],.16,.16,'#a4a7a0',9)}}
 function house(x,y,z,w=3,d=2.5,h=2,col='#d1c9b3',roof='#806354'){
  box(x,y,z,w,d,h,col,true);let p=[x,y,z+h],q=[x+w,y,z+h],r=[x+w,y+d,z+h],s=[x,y+d,z+h],a=[x,y+d/2,z+h+.56],b=[x+w,y+d/2,z+h+.56];quad(p,q,b,a,roof);quad(s,a,b,r,roof);face([p,a,s],col);face([q,r,b],col);
  box(x+w*.41,y-.025,z,.6,.04,1.2,'#5e6358');for(let i of [.12,.72])box(x+w*i,y-.026,z+.83,.47,.035,.61,C.glass)}
 function worker(x,y,z,col='#dcb64f'){cylinder(x,y,z,.095,.10,'#354448',5);prism([x-.09,y,z],[x-.07,y,z+.72],.08,.07,'#47545a',4);prism([x+.09,y,z],[x+.07,y,z+.72],.08,.07,'#47545a',4);box(x-.16,y-.1,z+.7,.32,.2,.47,col);cylinder(x,y,z+1.17,.11,.19,'#b59270',6);cylinder(x,y,z+1.32,.16,.10,'#e8d18a',7)}
 return {faces,labels,joints,face,quad,box,prism,cylinder,cone,tree,shadow,surface,road,car,house,worker}
}
function base(M,w,d,z=-.4,land=C.grass){let a=[-w/2,-d/2,z],b=[w/2,-d/2,z],c=[w/2,d/2,z],e=[-w/2,d/2,z];for(let [p,q] of [[a,b],[b,c],[c,e],[e,a]])M.quad(p,q,add(q,[0,0,-.8]),add(p,[0,0,-.8]),'#867965');M.quad(a,b,c,e,land)}
function terrain(M,x,y,w,d,nx,ny,fn,col='#829062'){
 const ps=Array.from({length:ny+1},(_,j)=>Array.from({length:nx+1},(_,i)=>{let X=x+i*w/nx,Y=y+j*d/ny;return [X,Y,fn(X,Y)]}));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=ps[j][i],b=ps[j][i+1],c=ps[j+1][i+1],d0=ps[j+1][i];const shade=.88+.20*R(i+19*j);M.face([a,b,c],colorHex(col,shade));M.face([a,c,d0],colorHex(col,shade*.97))}
}
function colorHex(col,f){return '#'+rgb(col).map(x=>clamp(Math.round(x*f),0,255).toString(16).padStart(2,'0')).join('')}
function bridge(M,s,t,quality){
 const n=s.n,L=4*n,z=4.1,left=-L/2,depth=2.25;
 M.box(left-10,-11.5,-1.6,10,23,.8,'#867965');M.box(left+L,-11.5,-1.6,10,23,.8,'#867965');M.box(left,-11,-.77,L,22,.65,'#729eaa');
 const land=(x,y)=>.45+1.65*Math.exp(-(((Math.abs(y)-8)/3.7)**2))+.36*Math.sin(x*.6+y*.5);
 for(let dir of [-1,1]){let x=dir<0?left-10:left+L;terrain(M,x,-11,10,22,4,6,land,'#839260');M.box(dir<0?left-2.6:left,-2.5,-.35,2.6,5,4.23,C.concrete,true);M.box(dir<0?left-3.2:left,-2.7,3.9,3.2,5.4,.24,'#cac8bb');let start=dir<0?left-10:left+L;M.road(start,-1.9,z-.12,10,3.8);M.box(start,-2.1,.15,10,.22,3.75,'#a99c86');for(let k=0;k<(quality==='Low'?6:12);k++){let X=x+.65+R(k+dir*17)*8.8,Y=(k%2?1:-1)*(4+R(k+8)*6);M.tree(X,Y,land(X,Y),1.35+R(k+71)*1.6,k+dir*16)}}
 for(let i=0;i<16;i++){let X=left+R(i+96)*L,Y=-10+R(i+11)*20;M.surface(X,Y,-.095,Math.min(.8+R(i)*1.8,L/2+left-X+L),.04,'#a6c3c7')}
 function point(i,y=-depth){let x=i<=n?4*i:4*(i-n-.5),h=i<=n?0:3;if(s.fall){x=s.fall[i][0];h=s.fall[i][1]}else if(s.result?.d){x+=24*s.result.d[2*i];h+=24*s.result.d[2*i+1]}return [left+x,y,z+h]}
 for(let i of s.piers){const p=point(i,0);M.box(p[0]-.5,-1.75,-.38,1,3.5,Math.max(.05,p[2]+.38),C.concrete,true);M.box(p[0]-.86,-2.4,p[2]-.24,1.72,4.8,.3,C.pale)}
 let edges=[...s.edges,...Array.from({length:n},(_,i)=>[i,i+1,3])];
 for(let [j,[a,b,m]] of edges.entries()){
  if(s.failure&&s.broken===j)continue;
  const f=s.result?.forces?.[j],col=f==null?[C.steel,'#b1ad9d','#819797','#616969'][m]:Math.abs(f)<1e-3?'#a1aeaa':f>0?'#478ac7':'#c98242';
  if(m===3){let p=point(a,-depth),q=point(b,-depth),r=point(b,depth),v=point(a,depth);M.quad(p,q,r,v,'#535b5a');M.quad(add(p,[0,0,-.27]),add(q,[0,0,-.27]),q,p,'#667575');M.quad(add(v,[0,0,-.27]),add(r,[0,0,-.27]),r,v,'#6f7773');M.prism(lerp(p,v,.5),lerp(q,r,.5),.045,.04,'#d6d4ba',4)}
  for(let y of [-depth,depth])M.prism(point(a,y),point(b,y),[.115,.17,.045,.18][m],[.115,.17,.045,.14][m],col,m===2?6:4)
 }
 // The rear-side duplicate and transverse bracing are presentation only; solved truss remains planar.
 for(let i=0;i<=2*n;i++){if(i<=n)M.prism(point(i,-depth),point(i,depth),.10,.10,C.steel,4);if(i>n&&s.edges.some(e=>e[0]===i||e[1]===i))M.prism(point(i,-depth),point(i,depth),.07,.07,'#929e9b',4);M.joints.push({i,p:point(i,-depth),selected:s.pick===i,failed:s.result?.joint===i,hint:s.hint?.includes(i)})}
 if(!s.fall){let p=s.pos||0,truck=(pos,type)=>{let k=clamp(Math.floor(pos),0,n-1),pt=lerp(point(k,0),point(k+1,0),clamp(pos-k,0,1));if(pos<=0)pt=[left-3,0,z];if(pos>n)pt=[left+L+Math.min(5,(pos-n)*3),0,z];M.car(pt[0],pt[1],pt[2]+.07,type,'#d8d2bc')};truck(p,s.vehicle);if(s.l>=12&&p>=1.5)truck(p-1.5,0)}
 if(s.hint)M.labels.push({p:point(s.hint[1],-depth),txt:'',hint:[point(s.hint[0],-depth),point(s.hint[1],-depth)]});
 M.labels.push({p:[left+L/2,1,z-1],txt:n*4+' m span',kind:'sub'})
}
function quake(M,s,t,quality){
 let n=s.n; base(M,42,20,-.45,['#a29d87','#a99577','#ac8e70'][s.soil]);M.road(-21,-7,-.4,42,3.0);for(let k=0;k<8;k++)M.tree(-18+k*5.1,8,-.42,2.1+R(k)*.8,k);
 for(let j=0;j<2;j++){
  let x=j?10:-10,m=s.models[j],mov=m?.u||Array(n+1).fill(0),amp=Math.min(18,3.4/Math.max(.0001,...mov.map(Math.abs))),shift=k=>mov[k]*amp;
  let baseX=x+shift(0),y=-3.5,w=7,d=7;M.shadow(x-4.5,1,-.414,10,5.8);M.box(baseX-4,y-.5,-.3,8,8,.36,C.concrete,true)
  if(j&&s.foundation===2)for(let a of [-2.8,0,2.8])for(let b of [-2.8,2.8])M.cylinder(baseX+a,b,-1.2,.18,.9,'#8c9692',8)
  if(j&&s.iso)for(let a of [-2.65,0,2.65])for(let b of [-2.65,2.65]){M.cylinder(baseX+a,b,.06,.28,.34,'#39474b',10);for(let k=0;k<3;k++)M.cylinder(baseX+a,b,.1+k*.12,.30,.038,'#aa9d79',10)}
  const start=j&&s.iso?.41:.08;
  for(let k=1;k<=n;k++){let z=start+k*3,z0=z-3,u=x+shift(k),prev=x+shift(k-1),bad=m?.damage[k]>.03,cc=bad?'#b66b53':j&&s.mat?'#607783':'#a9b0a8',th=(j?.35+s.col*.10:.35)/2;
   for(let a of [-3.05,0,3.05])for(let b of [-3,3])M.prism([prev+a,b,z0],[u+a,b,z],th,th,cc,4);
   let beam=j&&s.beam?.42:.27;M.box(u-3.45,-3.45,z-.13,6.9,6.9,.14,'#c7c8bc',true);
   for(let b of [-3,3])M.prism([u-3.15,b,z-beam/2],[u+3.15,b,z-beam/2],.15,beam*.66,C.steel,4);
   for(let a of [-3.05,0,3.05])M.prism([u+a,-3,z-beam/2],[u+a,3,z-beam/2],.15,beam*.66,C.steel,4);
   if(j&&s.wall){for(let b of [-.17,.17])M.quad([prev-1.3,b,z0],[prev+1.3,b,z0],[u+1.3,b,z],[u-1.3,b,z],'#8ba7a0')}
   if(j&&s.brace)for(let b of [-3,3]){M.prism([prev-3,b,z0],[u+3,b,z],.075,.075,'#608b90',4);M.prism([prev+3,b,z0],[u-3,b,z],.075,.075,'#608b90',4)}
   if(bad)M.labels.push({p:[u+3.7,-2,z-.7],txt:'F'+k+' · drift damage',kind:'warn'});
  }
  M.labels.push({p:[x,-.2,start+n*3+1.1],txt:j?'PROPOSED FRAME':'REFERENCE FRAME',kind:'title'},{p:[x,-4.2,.1],txt:'Peak drift '+((m?.peak||0)*100).toFixed(2)+'%',kind:'sub'})
 }
}
function dam(M,s,t,quality){
 base(M,48,31,-.55,'#8d9a6b');const h=clamp(s.h,0,22),width=20,z=0;
 // Landscape and reservoir surface height are real scene coordinates; dam geometry is schematic.
 let side=8+Math.min(16,h)/16*3.5;
 M.surface(-23,-side,h,20,2*side,'#82aeb7');
 for(let sign of [-1,1]){
  // Stable valley banks, shown as an earth cutaway at the model boundary.
  let a=[-23,sign*8,0],b=[-3,sign*8,0],c=[-3,sign*12,17],d=[-23,sign*12,17];
  M.quad(a,b,c,d,'#8d9a6a');M.quad(d,c,[-3,sign*15.2,0],[-23,sign*15.2,0],'#73845c');
  M.face([a,d,[-23,sign*15.2,0]],'#8e8169');
 }
 M.quad([-23,-8,0],[-23,8,0],[-23,12,17],[-23,-12,17],'#8c9570');M.quad([-23,-12,17],[-23,12,17],[-24,15,0],[-24,-15,0],'#7a895e');
 for(let i=0;i<(quality==='Low'?12:30);i++){let x=-22+R(i+71)*18,y=-side+.2+R(i+91)*(2*side-.4);M.surface(x,y,h+.013,Math.min(1.1,-3-x),.035,'#bbd2d1')}
 // Sloping gravity dam, 16 m threshold plus crest, non-certified illustration.
 const a=[-3,-12,0],b=[5,-12,0],c=[0,-12,16],d=[-3,-12,16],A=[-3,12,0],B=[5,12,0],C0=[0,12,16],D=[-3,12,16];
 M.quad(a,b,c,d,C.concrete);M.quad(A,D,C0,B,'#b0b4a9');M.quad(b,B,C0,c,'#aaafa5');M.quad(d,c,C0,D,'#d0cec0');M.quad(a,d,D,A,'#adb7b0');
 for(let i=1;i<8;i++){let zz=i*2;M.prism([5-zz*5/16,-10,zz],[5-zz*5/16,10,zz],.027,.027,'#888f87',4)}
 M.box(-3.1,-12.3,16,3.3,24.6,.35,C.pale);for(let k=0;k<=16;k++){let y=-10+k*1.25;M.prism([-.02,y,16.34],[-.02,y,17.1],.035,.035,C.steel,4)}M.prism([-.02,-10,17.1],[-.02,10,17.1],.039,.039,C.steel,4);
 for(let k=-1;k<=1;k++){let y=k*3.0,open=s.gate/100*2.1;M.box(4.6,y-.98,.03,.48,1.96,2.4,'#354d52');M.box(4.92,y-.91,.10+open,.24,1.82,2.05-open*.92,'#b3b0a2',true)}
 const O=release(s),tail=Math.min(2.25,.22+Math.max(0,s.out||0)/s.cap*.6+s.damage/15000);M.box(5,-4,-.45,19,8,tail+.45,'#608f99');M.surface(5,-4,tail+.01,19,8,'#92b8bf');
 if(O>0){for(let k=-1;k<=1;k++){if(s.gate===0&&k!==0)continue;let y=k*3;for(let i=0;i<8;i++){let x=5+i*.8,zz=tail+1.5*Math.exp(-i/3);let yy=y*(1-i/12);M.surface(x,yy-.25,zz,.74,.5,'#c3d9d6');M.surface(x+(t*.6%1)*.35,yy-.10,zz+.012,.35,.13,'#e7e9dc')}}}
 for(let i=0;i<(quality==='Low'?8:14);i++){let x=8+R(i+42)*14,y=(i%2?1:-1)*(6+R(i+3)*6);if(i<7){M.house(x,y,0,2.2,1.75,1.6,'#cbbf9f','#956c53')}else M.tree(x,y,0,2.1,i)}
 for(let i=0;i<12;i++){let y=(i%2?1:-1)*(12+R(i+3)*2.8),x=-22+R(i+67)*18;M.tree(x,y,17*(1-(Math.abs(y)-12)/3.2),1.8+R(i)*1.4,i+31)}
 M.labels.push({p:[-14,-2,h+.8],txt:'Reservoir '+s.h.toFixed(2)+' m',kind:'title'},{p:[4.7,0,2.7],txt:'Gate '+s.gate+'%',kind:'sub'},{p:[17,-5,tail+1],txt:'Downstream · '+O.toFixed(1)+' m³/s',kind:O>s.cap?'warn':'sub'})
}
function crane(M,x,y,z,h){for(let a of [-.32,.32])for(let b of [-.32,.32])M.prism([x+a,y+b,z],[x+a,y+b,z+h],.055,.055,C.gold,4);for(let i=0;i<h-1;i+=1.1){for(let b of [-.32,.32])M.prism([x-.32,y+b,z+i],[x+.32,y+b,z+i+1.1],.035,.035,'#aa8246',4)}M.prism([x-3,y,z+h],[x+10,y,z+h],.09,.14,C.gold,4);M.prism([x-3,y,z+h],[x,y,z+h+1.9],.04,.04,C.steel,4);M.prism([x,y,z+h+1.9],[x+10,y,z+h],.04,.04,C.steel,4);M.box(x-.5,y-.45,z+h-.65,1.0,.9,.72,'#b79d65');M.box(x-2.8,y-.6,z+h-.36,1.2,1.2,.45,'#83867a');M.prism([x+7.8,y,z+h],[x+7.8,y,z+h-3.4],.025,.025,'#404b4b',4)}
function works(M,s,t,quality){
 let f=clamp(s.work/(s.size||1),0,1),tp=s.type; base(M,33,25,-.35,'#aa9d81');for(let i=0;i<(quality==='Low'?30:90);i++){let x=-16+R(i+11)*32,y=-10.5+R(i+5)*21;M.surface(x,y,-.342,.18+R(i)*.52,.04+R(i+9)*.13,i%2?'#b5aa91':'#998d73')}M.road(-16.5,-11,-.30,33,3);
 for(let a of [-1,1])for(let i=0;i<10;i++)M.box(-16+i*3,a*11.6,-.32,.09,.09,1.0,'#65716e');
 for(let i=0;i<10;i++){let x=-16+i*3;if(i!==5)M.box(x,-11.6,.02,2.7,.10,.62,i%2?'#bda87f':'#d1c8af')}
 if(tp===1){M.surface(-13,-5,-.29,26,10,'#b9a98a');if(f>0){M.road(-13,-3,-.27,26*f,6);for(let i=0;i<6;i++)M.box(-13+i*4.3,3.25,-.26,.13,.13,.8,'#aa804d')}}
 else if(tp===3){M.box(-13,-3,-.32,26,6,.16,C.water);for(let i=0;i<5;i++){let a=clamp(f*7-i,0,1);if(a)M.box(-12+i*6,-1.4,-.15,.7,2.8,3*a,C.concrete,true)}if(f>.22){let w=26*clamp((f-.22)/.78,0,1);M.box(-13,-1.8,2.9,w,3.6,.3,C.concrete);M.road(-13,-1.8,3.2,w,3.6)}}
 else {let n=tp===2?5:2,hh=tp===2?2.35:2.7,x=-5,y=-3.7,w=10,d=7.4;M.surface(x-.65,y-.65,-.29,w+1.3,d+1.3,'#726d58');if(f>.02)M.box(x-.3,y-.3,-.27,w+.6,d+.6,.28,'#bfc0b2',true);
 for(let k=0;k<n;k++){let z=k*hh,part=clamp(f*n-k,0,1);if(part<=0)continue;for(let a of [0,3.3,6.6,10])for(let b of [0,7.4])M.box(x+a-.12,y+b-.12,z,.25,.25,Math.min(hh,hh*part),C.concrete,true);
 if(part>.65){M.box(x-.15,y-.15,z+hh-.17,w+.30,d+.30,.17,C.concrete,true)}
 if(part>=.96){for(let i=0;i<3;i++){let xx=x+i*3.33;M.box(xx+.14,y+.08,z,.62,.18,hh-.2,'#c4b397');M.box(xx+2.32,y+.08,z,.89,.18,hh-.2,'#c4b397');M.box(xx+.76,y+.08,z,1.56,.18,.73,'#c4b397');M.box(xx+.76,y+.08,z+1.8,1.56,.18,hh-2,'#c4b397');M.box(xx+.78,y+.11,z+.75,1.50,.07,1.03,C.glass,true)}M.box(x+.1,y+d-.19,z,w-.2,.19,hh-.15,'#c4b397');M.box(x+w-.19,y+.13,z,.19,d-.26,hh-.15,'#b0a48e')}}
 if(f===1){M.box(x-.3,y-.3,n*hh-.04,w+.6,d+.6,.30,'#d5ceba');for(let a of [x-.23,x+w+.06])M.box(a,y-.25,n*hh+.26,.16,d+.50,.65,'#c1bba8');for(let b of [y-.25,y+d+.06])M.box(x-.23,b,n*hh+.26,w+.5,.16,.65,'#c1bba8')}
 }
 if(s.accepted||s.done){M.shadow(-10.6,5.35,-.34,9.3,.28);crane(M,-11,5,0,tp===2?17:10);if(s.plant)M.car(10,-6,0,2,'#b5a98e');for(let i=0;i<Math.min(s.workers,quality==='Low'?5:10);i++){let x=-8+i*1.7,y=-5.4+Math.sin(t*.8+i)*.30;M.worker(x,y,0,i%2?'#d7b352':'#bf9850')}for(let i=0;i<Math.min(8,Math.ceil(s.stock/6));i++){let x=7+(i%4)*.7,y=3+Math.floor(i/4)*.75;M.box(x,y,0,.56,.55,.28,'#b3ac95')}}
 M.labels.push({p:[0,0,tp===2?Math.max(1,Math.ceil(f*5)*2.35+1.1):tp===0?Math.max(1,Math.ceil(f*2)*2.7+1.1):4.2],txt:['Residence','Roadworks','Apartment block','Bridge contract'][tp],kind:'title'},{p:[0,-9,.1],txt:Math.round(f*100)+'% · '+s.work+' / '+(s.size||'—')+' work units',kind:'sub'})
}
const builders={bridge,quake,dam,works};
export function buildScene(id,s,t=0,quality='Medium'){let M=scene();builders[id](M,s,t,quality);return M}

let gpuAttempted=false,gpu=null;
function gpuPaint(A,faces,quality){
 if(!gpuAttempted){gpuAttempted=true;try{
   const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
   if(gl){let program=gl.createProgram();
    for(let [type,src] of [[gl.VERTEX_SHADER,'attribute vec3 p;attribute vec3 rgb;varying vec3 c;void main(){gl_Position=vec4(p,1.);c=rgb;}'],[gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}']]){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('shader unavailable');gl.attachShader(program,sh);gl.deleteShader(sh)}
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('program unavailable');gl.useProgram(program);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(let [i,a] of ['p','rgb'].entries()){let l=gl.getAttribLocation(program,a);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,i*12)}gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gpu={canvas,gl};
   }
 }catch{}}
 if(!gpu||gpu.gl.isContextLost())return false;
 try{let {canvas,gl}=gpu,w=quality==='Low'?720:960,h=quality==='Low'?375:500;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 let extent=1;for(let f of faces)for(let p of f.q)extent=Math.max(extent,Math.abs(p[2]));
 let data=[];for(let f of faces){let col=f.col.match(/\d+/g).map(Number).map(n=>n/255);for(let i=1;i<f.q.length-1;i++)for(let p of [f.q[0],f.q[i],f.q[i+1]])data.push(p[0]/480-1,1-p[1]/250,-p[2]/(extent+2),...col)}
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,data.length/6);
 if(gl.getError()!==gl.NO_ERROR)return false;A.c.drawImage(canvas,0,0,960,500);return true;
 }catch{return false}
}

export function drawWorld(A,id,s,t,v,quality='Medium',drag=null){
 let M=buildScene(id,s,t,quality),P=projector(v),{c,rect,line,dot:circle,txt}=A;
 let g=c.createLinearGradient(0,0,0,500);g.addColorStop(0,'#c0ced0');g.addColorStop(.52,'#e7e7dc');g.addColorStop(1,'#c3cbc0');rect(0,0,960,500,g);
 // Face depths are derived from rotated 3D coordinates, not an image transform.
 let sun=norm([-0.45,-.60,.9]),render=M.faces.map(f=>{let q=f.ps.map(P),normal=norm(cross(sub(f.ps[1],f.ps[0]),sub(f.ps[2],f.ps[0])));let lum=f.lit?.69+.30*Math.abs(dot(normal,sun))+.09*Math.max(0,normal[2]):1;return {q,d:q.reduce((v,p)=>v+p[2],0)/q.length,col:color(f.col,lum),edge:f.edge}});
 render.sort((a,b)=>a.d-b.d); // Far to near.
 const usedGPU=gpuPaint(A,render,quality);if(!usedGPU)for(let f of render){c.beginPath();c.moveTo(f.q[0][0],f.q[0][1]);for(let p of f.q.slice(1))c.lineTo(p[0],p[1]);c.closePath();c.fillStyle=f.col;c.fill();if(f.edge&&quality!=='Low'){c.strokeStyle='#41514e26';c.lineWidth=.65;c.stroke()}}
 function tag(label,p,kind){if(!label)return;const x=clamp(p[0],60,900),y=clamp(p[1],25,473);c.font='600 13px system-ui';let w=c.measureText(label).width+18;rect(clamp(x-w/2,5,955-w),y-17,w,23,kind==='warn'?'#8e4236ed':'#233b42e8');txt(label,clamp(x,5+w/2,955-w/2),y-1,13,'#f7f5e9','center')}
 for(let a of M.labels){if(a.hint){let p=P(a.hint[0]),q=P(a.hint[1]);c.setLineDash([7,5]);line(p,q,'#f5bf58',4);c.setLineDash([])}else tag(a.txt,P(a.p),a.kind)}
 let joints=M.joints.map(a=>({...a,screen:P(a.p)}));if(id==='bridge'){
  if(drag)line(drag.from,drag.to,'#dca554',3);
  for(let a of joints){let [x,y]=a.screen;circle(x,y,12,a.failed?'#9e3c31':a.selected?'#b38b3b':a.hint?'#cda456':'#324b53');circle(x,y,9,a.selected?'#ffda86':'#fffdf3');txt(String(a.i+1),x,y+4,12,'#263d43','center')}
 }
 txt('ICM  /  3D SITE MODEL',14,21,12,'#33494e');
 txt('Illustrative environment  •  '+(id==='bridge'?'planar truss · deformation ×24':id==='quake'?'displacement enlarged ≤18×':id==='dam'?'schematic dam geometry':'work-unit progress'),946,486,11,'#344b4e','right');
 return {joints,faces:render.length,renderer:usedGPU?'WebGL':'Canvas'};
}
export function pickJoint(joints,point){let best=29,result=null;for(let j of joints||[]){const d=Math.hypot(j.screen[0]-point[0],j.screen[1]-point[1]);if(d<best){best=d;result=j.i}}return result}
