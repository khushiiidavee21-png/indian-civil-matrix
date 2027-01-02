import {cells,X,Y,id,river,elevation,road,near,gate,clinic,out,dip,grade} from './city.mjs'
const rnd=n=>{let v=Math.sin(n*82.43+13)*14827;return v-Math.floor(v)}
const color=(a,v)=>'rgb('+a.map(x=>Math.max(0,Math.floor(x*v))).join(',')+')'
export function survey(canvas){
 let c=canvas.getContext('2d'),cache=document.createElement('canvas'),w,h,scale,co,si,tilt,vertical,proj,points={},order=[],a,view,clock=0
 const poly=(p,fill,stroke,width=1)=>{c.beginPath();for(let q of p)c.lineTo(...q);if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
 const line=(p,col,d)=>poly(p,null,col,d)
 function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const shape=(x,y,b,d,z)=>[[x-b,y-d],[x+b,y-d],[x+b,y+d],[x-b,y+d]].map(([u,v])=>proj(u,v,z))
 function solid(x,y,b,d,z,hue,height,roof,glass=false){
 let lo=shape(x,y,b,d,z),hi=shape(x,y,b,d,z+height)
 for(let i=0;i<4;i++){
 let j=(i+1)%4
 if(lo[j][0]>lo[i][0])continue
 poly([lo[i],hi[i],hi[j],lo[j]],color(hue,i%2?.64:.91))
 if(glass)for(let k=1;k<=3;k++)for(let m=.24;m<1;m+=.32){
 let p=lo[i].map((v,r)=>v+(lo[j][r]-v)*k/4+(hi[i][r]-v)*m)
 line([p,[p[0],p[1]-height*scale*.14]],'#264252',Math.max(.7,b*scale*.22))}
 }
 poly(hi,roof,'#26383b40',.5);if(!view.top&&height>.12){let p=hi[0],q=hi[1];line([p,q],'#fff7d6a0',Math.max(.5,scale*.015))}
 }
 function tree(x,y,z,r,seed){
 let [u,v]=proj(x,y,z),k=r*scale
 if(k<1)return
 c.fillStyle='#142d2840';c.beginPath();c.ellipse(u+k*.48,v,k*1.32,k*.54,-.28,0,7);c.fill()
 line([[u,v],[u,v-1.5*k]],'#524331',Math.max(k*.15,.5))
 let tone=[[58,88,45],[92,112,53],[45,80,61],[114,125,65]][Math.floor(rnd(seed)*4)]
 dot(u,v-k,k*.91,color(tone,.67));dot(u-k*.26,v-1.24*k,k*.74,color(tone,1.1))
 for(let j=0;j<9;j++)dot(u+k*(rnd(seed+j)-.65),v-k*(.86+rnd(seed+j+33)*.72),k*(.19+.23*rnd(seed+j+9)),color(tone,.68+.52*rnd(seed+j+7)))
 }
 function ribbon(x,y,i,dx,dy,r,hue){
 let start=proj(x,y,(river(i)?102:elevation(i))),j=i+dx+dy*16,end=proj(x+dx*.5,y+dy*.5,((river(i)?102:elevation(i))+(river(j)?102:elevation(j)))/2)
 let diff=proj(x+dy*r,y-dx*r,river(i)?102:elevation(i)).map((p,t)=>p-start[t])
 let edge=(p,n)=>p.map((v,k)=>v+n*diff[k])
 poly([edge(start,-1),edge(start,1),edge(end,1),edge(end,-1)],hue)
 line([edge(start,-.9),edge(end,-.9)],'#eee2b3',.7);line([edge(start,.9),edge(end,.9)],'#eee2b3',.7)
 if(scale>18){c.setLineDash([scale*.095,scale*.065]);line([start,end],'#e3dfd0',Math.max(.65,scale*.023));c.setLineDash([])}
 }
 function terrain(i){
 let x=X(i),y=Y(i),k=a.g[i],b=elevation(i)
 if(view.top){let p=points[i],col=river(i)?'#b5d7de':k==='park'?'#baccac':view.layer==='survey'?'#e4e3d9':'#edf0e7';poly(p,col,'#bfc9bd',.7);return}
 let p=points[i],seed=rnd(i*3),grn=[[143,158,102],[164,165,109],[176,163,105],[130,150,96],[164,177,125],[193,177,126]][Math.floor(rnd(Math.floor(x/2)+Math.floor(y/2)*19)*6)]
 if(x<4&&y<5)grn=[89,122,85]
 let hue=river(i)?'#266c77':k==='park'?'#739d58':view.layer==='survey'?color([170,171,137],.83+(b-101)*.021):color(grn,.93+.12*seed)
 poly(p,hue,hue,1.1)
 const lerp=(q,r,t)=>q.map((v,j)=>v+(r[j]-v)*t)
 if(!river(i)){
 for(let j=1;j<10;j++){
 let h=(i%5===2?j:10-j)/10,v=i%3
 line([lerp(p[v],p[v+1],h),lerp(p[(v+3)%4],p[(v+2)%4],h)],j%2?'#4f64241a':'#fffac91b',scale*.03)}
 for(let j=0;j<(view.quality==='Low'?10:28);j++){let [u,v]=lerp(lerp(p[0],p[1],rnd(i+j)),lerp(p[3],p[2],rnd(i+j)),rnd(i+100*j));dot(u,v,scale*(.009+.011*rnd(i+j+91)),j%3===0?'#ebe0b549':'#3e52283b')}
 }else{
 for(let j=0;j<8;j++){
 let u=11.54+rnd(i*7+j)*.89,v=y+rnd(i+j)-.5
 line([proj(u,v,100),proj(u,v+.13,100)],'#9bdfdf5c',1)}
 for(let j of [1,3]){line([p[j],p[(j+1)%4]],'#dac696',scale*.085);line([p[j],p[(j+1)%4]],'#548873',scale*.045)}
 }
 poly([...p,p[0]],null,view.layer==='survey'?'#37474055':'#36463025',.72)
 }
 function contents(i){
 let x=X(i),y=Y(i),k=a.g[i],z=elevation(i)
 if(view.top&&!view.designs?.[i]&&!road(k)&&!river(i)&&k!=='land'&&view.layer!=='survey'){
  let col={home:'#d8c2a4',village:'#ada493',clinic:'#a8666c',shop:'#ceb77b',park:'#b3c9a3',school:'#b6b0cc',water:'#96bdce',sewer:'#8fabaf'}[k]||'#c5c8c1'
  poly(shape(x,y,.43,.43,z),col,'#62706b',.8)
  if(scale>=17){let p=proj(x,y,z),text={home:'H',village:'V',clinic:'CL',shop:'M',park:'P',school:'SC',water:'W',sewer:'ST'}[k]||'';c.font='bold '+Math.min(12,scale*.38)+'px system-ui';c.fillStyle='#263e41';c.textAlign='center';c.fillText(text,p[0],p[1]+3);c.textAlign='left'}
  return
 }
 let project=view.designs?.[i]
 if(project&&!road(k)&&!['river','clinic','village'].includes(k)){
 poly(shape(x,y,.48,.48,z),'#d4cfa8','#9b4d36',1.5)
 for(let q of project.rooms)solid(x+q.o[0]/50-.5,y+.5-q.o[1]/50,q.w/100,q.h/100,z+q.floor*.16,[226,218,192],.16,'#ba633b')
 return
 }
 if(road(k)){
 let size=k==='ave'?.24:.141
 if(k==='bridge'){z=102;solid(x,y,.52,.20,100,[126,128,113],2*.058,'#475961')}
 for(let j of near(i))if(road(a.g[j]))ribbon(x,y,i,X(j)-x,Y(j)-y,size,'#4b5353')
 poly(shape(x,y,size,size,z),'#525a59')
 if(k==='bridge'){for(let r of [-.19,.19])line([proj(x-.51,y+r,z+.035),proj(x+.51,y+r,z+.035)],'#db902e',2.4)}
 for(let v of [-1,1])if(rnd(9*i+v)>.36)tree(x+v*.32,y-.32,z,.068,i+v)
 }else if(k==='land'||k==='park'){
 let n=k==='park'?10:x<4&&y<5?8:Math.abs(x-12)===1?5:rnd(i)>.37?2:0
 if(k==='park'){poly(shape(x,y,.34,.34,z),'#668d51','#f0d093',1.8);line([proj(x-.28,y-.28,z),proj(x+.3,y+.3,z)],'#ecd9aa',1.8)}
 if(view.layer!=='survey'||k==='park')for(let j=0;j<n;j++){
 let u=x+rnd(i*18+j)*.8-.4,v=y+rnd(i+j*49)*.8-.4
 tree(u,v,z,.063+.086*rnd(i*31+j),i+j)}
 }else if(!river(i)){
 poly(shape(x,y,.44,.43,z),'#cdbe9d','#867254',.65)
 if(k==='home'||k==='village'){
 let plots=[]
 for(let u of [-.21,.21])for(let v of [-.19,.19])plots.push([x+u,y+v])
 plots.sort((a,b)=>proj(...a,z)[1]-proj(...b,z)[1])
 for(let [u,v] of plots){
 let ht=k==='home'?.24:.105
 poly(shape(u+.06,v+.043,.145,.135,z),'#28383954')
 solid(u,v,.14,.12,z,[255,232,192],ht,k==='home'?'#e2dac7':'#a34e32',true)
 if(k==='village'){
 let roof=shape(u,v,.154,.135,z+ht),ridge=[proj(u-.12,v,z+ht+.1),proj(u+.12,v,z+ht+.1)]
 poly([roof[0],roof[1],ridge[1],ridge[0]],'#c07149');poly([roof[3],roof[2],ridge[1],ridge[0]],'#994a34')
 }else solid(u,v,.08,.05,z+ht,[180,184,168],.04,'#445c63')
 }
 tree(x,y,z,.106,i)
 }else if(k==='water'){
 for(let r of [-.11,.11])for(let s of [-.11,.11])solid(x+r,y+s,.026,.026,z,[205,207,191],.48,'#a1b8bc')
 solid(x,y,.2,.2,z+.48,[56,118,157],.2,'#b2d9e3')
 }else if(k==='sewer'){
 for(let j of [-.2,.2])solid(x+j,y,.16,.34,z,[179,184,164],.08,'#246d6f')
 }else{
 let ht=k==='clinic'?.38:.25
 solid(x,y,.35,.25,z,[242,226,198],ht,k==='shop'?'#c69453':k==='school'?'#a84c31':'#f3f1e7',true)
 if(k==='clinic'){poly(shape(x,y,.05,.18,z+ht),'#bd3734');poly(shape(x,y,.19,.05,z+ht),'#bd3734')}
 }
 }
 }
 function mark(i,label,col,off=0){
 let [x,y]=proj(X(i),Y(i),elevation(i));let u=Math.max(6,Math.min(w-41,x-24)),v=y-26-off
 c.font='bold 11px system-ui';let width=c.measureText(label).width+14
 u=Math.min(u,w-width-3)
 line([[x,y],[x,v+17]],col,1.4);dot(x,y,3,col)
 c.fillStyle=col;c.beginPath();c.roundRect(u,v,width,19,4);c.fill()
 c.fillStyle='white';c.fillText(label,u+7,v+13)
 }
 function update(state,report,v){
 view=v;a=report
 let rect=canvas.getBoundingClientRect();w=Math.max(96,rect.width);h=Math.max(96,rect.height)
 let dpi=Math.min(devicePixelRatio,v.quality==='High'?2:v.quality==='Low'?1:1.6)
 canvas.width=cache.width=Math.round(w*dpi);canvas.height=cache.height=Math.round(h*dpi)
 c=cache.getContext('2d');c.scale(dpi,dpi)
 let top=v.top,angle=top?0:(v.turn*Math.PI/2-.42)
 co=Math.cos(angle);si=Math.sin(angle);tilt=top?1:.69;vertical=top?0:.058
 scale=Math.min((w-32)/(Math.abs(co)*16+Math.abs(si)*12),(h-54)/((Math.abs(si)*16+Math.abs(co)*12)*tilt+1))*v.zoom
 proj=(x,y,z)=>[w/2+v.pan[0]+scale*((x-7.5)*co-(y-5.5)*si),h/2+v.pan[1]+scale*(((x-7.5)*si+(y-5.5)*co)*tilt-(z-104)*vertical)]
 let base=c.createLinearGradient(0,0,0,h);base.addColorStop(0,'#e0e2d9');base.addColorStop(1,'#b2bdb4');c.fillStyle=base;c.fillRect(0,0,w,h)
 if(top)for(let x=0;x<w;x+=36)for(let y=0;y<h;y+=36)dot(x,y,.72,'#41625e46')
 function corner(x,y){
 let r=0,n=0;for(let u of [x-1,x])for(let v of [y-1,y])if(u>=0&&u<16&&v>=0&&v<12){n++;r+=elevation(id(u,v))}
 return proj(x-.5,y-.5,x===12||x===13?100:r/n)
 }
 for(let i of cells){let x=X(i),y=Y(i);points[i]=[corner(x,y),corner(x+1,y),corner(x+1,y+1),corner(x,y+1)]}
 order=cells.slice().sort((i,j)=>si*(X(i)-X(j))+co*(Y(i)-Y(j)))
 if(!top)for(let i of order){
 let p=points[i]
 for(let j=0;j<4;j++){
 if(![Y(i)===0,X(i)===15,Y(i)===11,X(i)===0][j])continue
 let b=p[j],d=p[(j+1)%4]
 if(d[0]>=b[0])continue
 function bottom(k){
 let u=X(i)+[-.5,.5,.5,-.5][k],v=Y(i)+[-.5,-.5,.5,.5][k]
 return proj(u,v,95)
 }
 let low=bottom(j),other=bottom((j+1)%4)
 poly([b,d,other,low],j%2?'#665544':'#806a52')
 for(let m of [.25,.6,.82]){
 let cut=(p,q)=>p.map((v,k)=>v*(1-m)+q[k]*m)
 line([cut(b,low),cut(d,other)],'#584b3f55',1)}
 line([b,d],'#796342',3)}
 }
 for(let i of order)terrain(i)
 if(view.layer==='survey'){
 for(let i of cells){
 let x=X(i),y=Y(i);if(x===15||y===11)continue
 let ids=[i,i+1,i+17,i+16]
 for(let k=101;k<=119;k++){
 let ends=[]
 ids.forEach((j,m)=>{let f=ids[(m+1)%4],v=elevation(j),u=elevation(f)
 if((u>=k)!==(v>=k)){let a=(k-v)/(u-v);ends.push(proj(X(j)+(X(f)-X(j))*a,Y(j)+(Y(f)-Y(j))*a,k))}})
 if(ends.length>=2)line(ends,k%5?'#54452c99':'#54452c',k%5?.9:1.8)
 }
 }}
 for(let i of order)contents(i)
 for(let i of cells){
 if(a.stranded.includes(i))poly([...points[i],points[i][0]],null,'#b7382c',3)
 if(a.closed.includes(i)&&view.layer==='rain')poly(points[i],'#1661a99e','#9ee2ef',1)
 if(view.layer==='traffic'&&a.ratio[i])poly(points[i],a.ratio[i]>1?'#b32624b0':a.ratio[i]>.65?'#ef9d27ab':'#19725985')
 if(state.pipes.includes(i)){
 let col=report.drained.has(i)?'#86ffff':'#a92f48'
 for(let j of near(i))if(state.pipes.includes(j))line([center(i),center(j)],col,scale*.075)
 dot(...center(i),scale*.069,'#22454d');dot(...center(i),scale*.04,col)}
 }
 if(top){c.fillStyle='#173d3e';c.font='bold 11px monospace';c.textAlign='center'
 for(let x=0;x<16;x++){let [u,v]=proj(x,-.5,0);c.fillText(String.fromCharCode(65+x),u,v-5)}
 for(let y=0;y<12;y++){let [u,v]=proj(-.5,y,0);c.fillText(y+1,u-11,v+4)}c.textAlign='left'}
 if(view.layer==='survey'&&scale>30){c.fillStyle='#243e33';c.font='bold 10px monospace'
 for(let i of cells)if(X(i)%2===0&&Y(i)%2===0&&!road(a.g[i])){let [x,y]=center(i);c.fillText(elevation(i).toFixed(1),x-12,y)}}
 c=canvas.getContext('2d');c.scale(dpi,dpi)
 }
 function center(i){return proj(X(i),Y(i),elevation(i))}
 function pick(x,y){
 for(let i of order.slice().reverse()){
 let p=points[i],hit=false
 for(let k=0,j=3;k<4;j=k++){
 let [u,v]=p[k],[r,t]=p[j]
 if((v>y)!==(t>y)&&x<(r-u)*(y-v)/(t-v)+u)hit=!hit}
 if(hit)return i
 }return -1}
 function animate(t,path=[],hover=-1){
 clock=t;c.drawImage(cache,0,0,w,h)
 for(let i=0;i<60;i++){
 let v=((i*.84+t*.27)%11.9)-.4,x=11.6+rnd(i*17)*.78
 line([proj(x,v,100),proj(x,v+.15,100)],'#bcf3e999',1.1)}
 if(view.layer==='rain'&&!view.top){
 c.fillStyle='#16395529';c.fillRect(0,0,w,h)
 for(let j=0;j<(view.quality==='Low'?45:190);j++){
 let x=rnd(j)*w,y=(rnd(5*j)*h+t*390)%h
 line([[x,y],[x-3,y+11]],'#e2f9ff85',1.3)}
 }
 let route=view.layer==='rain'?a.route:Array.from({length:11},(_,x)=>id(x,6))
 if(view.layer==='rain'&&!route.length)route=Array.from({length:7},(_,x)=>id(x,6))
 if(view.layer==='rain')line(route.map(center),a.route.length?'#e0ff8b':'#ff9057',3)
 for(let j=0;j<(view.top?0:view.layer==='rain'?1:3);j++){
 let k=(t*1.45+3*j)%(route.length+1.5);k=Math.min(k,route.length-1)
 let n=Math.max(0,Math.min(route.length-2,Math.floor(k))),u=route[n],v=route[n+1]
 if(v==null)continue
 let p=center(u),q=center(v),x=p[0]+(q[0]-p[0])*(k-n),y=p[1]+(q[1]-p[1])*(k-n)
 c.save();c.translate(x,y);c.rotate(Math.atan2(q[1]-p[1],q[0]-p[0]));let r=Math.max(1,scale/55);c.scale(r,r)
 c.fillStyle='#152528';c.fillRect(-7,-3,15,8);c.fillStyle=['#fffcf0','#b96c33','#ffe2a1'][j];c.fillRect(-7,-4,14,7);c.fillStyle='#152c35';c.fillRect(2,-4,2,7)
 if(!j){c.fillStyle=Math.sin(16*t)>0?'#e13022':'#036ce3';c.fillRect(-3,-3,2,5);c.fillRect(-4.5,-1.5,5,2)}c.restore()
 }
 if(hover>=0)poly([...points[hover],points[hover][0]],null,'#fffbd8',2.5)
 if(view.tool==='home'&&view.suggest){for(let i of [83,84,85])if(a.g[i]==='land')poly([...points[i],points[i][0]],'#fffcbb48','#fff5af',2)}
 if(view.layer!=='survey'||scale>30){
 mark(gate,'West gate','#203a40');mark(clinic,'Clinic','#904030',Math.min(32,scale*.35))
 if(w>490||view.layer==='rain'||view.tool==='drain'){
 mark(dip,w<500?'H7':'H7 · Low point',a.closed.includes(dip)?'#a0402b':'#15645e',w<500?0:11);mark(out,w<500?'M7':'M7 · Outlet','#20596d',-48)}
 }
 for(let i of (view.guideCells||[]))if(points[i])poly(points[i],'#b58a492e','#843b50',2.5)
 for(let i of path)poly(points[i],'#fff5a875','#fffbd7',1.5)
 }
 return {update,pick,animate,center}
}
