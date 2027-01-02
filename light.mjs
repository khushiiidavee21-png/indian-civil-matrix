// Directional depth map. Bucketed along projected sunlight, independent of camera.
// For each point of a box footprint, compare the highest caster on its light ray.
export function sunMap(boxes,W=512){
 let lo=Infinity,bot=Infinity,right=-Infinity,top=-Infinity
 for(let b of boxes){lo=Math.min(lo,b.x-.54*b.Z);bot=Math.min(bot,b.y-.31*b.Z);right=Math.max(right,b.X-.54*b.z);top=Math.max(top,b.Y-.31*b.z)}
 let s=(W-4)/Math.max(right-lo,top-bot,.01),zbuf=new Float32Array(W*W).fill(-1e6)
 for(let b of boxes){
 if(['glass','joint','plot','road','paint'].includes(b.type))continue
 let l=(b.x-lo)*s+2,r=(b.X-lo)*s+2,k=(b.y-bot)*s+2,h=(b.Y-bot)*s+2
 let a=.54*s,c=.31*s
 for(let j=Math.ceil(k-c*b.Z);j<=h-c*b.z;j++)for(let i=Math.ceil(l-a*b.Z);i<=r-a*b.z;i++){
 let t=Math.min(b.Z,(r-i)/a,(h-j)/c)
 if(t>=Math.max(b.z,(l-i)/a,(k-j)/c))zbuf[j*W+i]=Math.max(t,zbuf[j*W+i])
 }}
 return (x,y,z)=>{
 let i=Math.round((x-.54*z-lo)*s)+2,j=Math.round((y-.31*z-bot)*s)+2,p=j*W+i,q=z+.025+2/s
 if(i<1||j<1||i>=W-1||j>=W-1)return 0
 return ((zbuf[p]>q)*2+(zbuf[p-1]>q)+(zbuf[p+1]>q)+(zbuf[p-W]>q)+(zbuf[p+W]>q))/6
 }
}
function noise(x,y){
 let v=Math.imul(Math.floor(x),374761393)+Math.imul(Math.floor(y),668265263)
 v=Math.imul(v^v>>>13,1274126177);return ((v^v>>>16)>>>0)/4294967296
}
export function finish(im,depth,mat,boxes,v,k){
 let {width:w,height:h,data:rgba}=im
 if(!w||!h)return
 let {eye,yaw,pitch,ortho,night,light}=v,c=Math.cos(yaw),s=Math.sin(yaw),a=Math.sin(pitch),b=Math.cos(pitch)
 // Local colour wash for the preview. Not a lux or energy calculation.
 const lamps=night?boxes.filter(q=>q.type==='lamp').slice(0,40).map(q=>[(q.x+q.X)/2,(q.y+q.Y)/2,(q.z+q.Z)/2,q.color]):[]
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let p=i+j*w,id=mat[p]
 if(!id)continue
 let type=boxes[id-1].type,z=ortho?-depth[p]:1/depth[p],f=(ortho?1:z)/k,u=(i-w/2)*f,vv=(h/2-j)*f
 let X=eye[0]+c*(b*z-a*vv)+s*u,Y=eye[1]+s*(b*z-a*vv)-c*u,Z=eye[2]+a*z+b*vv
 if(type==='lamp')continue
 let tint=noise((X+.37*Z)*150,(Y+.7*Z)*150)-.5,m=1+tint*.045
 if(type==='leaf')m+=tint*.30
 if(type==='fabric')m+=.045*Math.sin(170*(X+Y))+.024*Math.cos(100*Z)
 if(type==='wood')m+=.055*Math.sin((X+Y)*34+Math.sin(Z*3))
 if(type==='plot')m+=tint*.12+.1*noise(X*8,Y*8)
 if(type==='surface'||type==='paving')m+=.075*(noise(X/.6,Y/.6)-.5)+.018*Math.sin(21*X+12*Y+Math.sin(Y*5))
 if(type==='door'||type==='panel'||type==='wood')m+=Math.sin((X+Y)*160+3*Math.sin(Z*4+X+Y))*.064+tint*.08
 if(type==='glass'){
 const pane=Z%v.H
 if(!night&&v.exterior){
 let reflection=Math.max(0,Math.min(1,(pane-.7)/1.6))
 rgba[p*4]+=reflection*72;rgba[p*4+1]+=reflection*43;rgba[p*4+2]+=reflection*36
 }
 m*=.74+.49*Math.min(1,pane/2.25)+.065*Math.sin(3*(X+Y)+Z*2)
 if(!night)rgba[4*p+2]+=12
 }
 if(type==='road')m*=.92+.16*tint
 if(type==='slab')m*=.98+.06*noise(X*1.3,Y*1.3)
 if(type==='plot')m*=.9+.13*noise(X*38,Y*38)
 if(type==='wall'&&v.exterior&&((X>13.39&&Y>7&&Y<9)||(Y<1&&X>10&&X<13.5))&&Z<v.H*3){
 const row=Math.floor(Z/.21),joint=Z%.21<.011||(X+Y+.31*(row%2))%.64<.012
 m*=joint?.54:.72+.14*noise(Math.floor((X+Y+.31*(row%2))/.64),row)
 rgba[p*4+2]*=.84
 }
 if(type==='wall')m*=.88+.12*Math.min(1,Math.abs(Z%v.H)*2.8)
 if(!night&&light)m*=1.08-light(X,Y,Z)*.36
 let nn=0
 if(i>4&&i<w-5&&j>4&&j<h-5){
 for(let k=0;k<4;k++){let n=p+(k===0?-4:k===1?4:k===2?-4*w:4*w)
 let d=z-(ortho?-depth[n]:1/depth[n]);if(d>f*2&&d<1.4)nn++
 }}
 m*=1-nn*.065
 if(!night&&v.exterior){
 rgba[p*4]*=1.035
 rgba[p*4+2]*=.965
 }
 if(night)for(let n=0;n<lamps.length;n++){
 const l=lamps[n],dz=Z-l[2]
 if(Math.abs(dz)>3)continue
 const dd=(X-l[0])**2+(Y-l[1])**2+dz*dz
 if(dd>=9)continue
 const intensity=.49*(1-dd/9)/(1+dd*1.55)
 rgba[p*4]+=intensity*(l[3]>>16);rgba[p*4+1]+=intensity*(l[3]>>8&255);rgba[p*4+2]+=intensity*(l[3]&255)
 }
 let red=night&&type==='glass'?72:night?9:0
 rgba[p*4]=rgba[p*4]*m+red;rgba[p*4+1]=rgba[p*4+1]*m+red*.54;rgba[p*4+2]=rgba[p*4+2]*m+red*.1
 }
}
