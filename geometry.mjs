// Cartesian model space, metres. Curves retain their mathematical parameters.
export const eps=1e-6,pi=Math.PI,tau=2*pi,clone=structuredClone
export const sub=([x,y],[a,b])=>[x-a,y-b],add=([x,y],[a,b])=>[x+a,y+b],mul=([x,y],n)=>[x*n,y*n],dot=(p,q)=>p[0]*q[0]+p[1]*q[1],cross=(p,q)=>p[0]*q[1]-p[1]*q[0],len=p=>Math.hypot(...p),dist=(p,q)=>len(sub(p,q)),mid=(p,q)=>mul(add(p,q),.5),unit=p=>mul(p,1/(len(p)||1)),perp=([x,y])=>[-y,x],polar=(a,r=1)=>[r*Math.cos(a),r*Math.sin(a)],angle=v=>Math.atan2(v[1],v[0]),wrap=a=>(a%tau+tau)%tau
export const fmt=x=>String(+x.toFixed(5)),units={m:1,mm:.001,cm:.01,ft:.3048,in:.0254}
export function need(ok,msg){if(!ok)throw Error(msg)}
export function num(x,positive=false){need(String(x??'').trim()!==''&&Number.isFinite(+x)&&Math.abs(+x)<=1e8&&(!positive||+x>0),'Enter a valid '+(positive?'positive ':'')+'number.');return +x}
export function point(token,u,last=[0,0]){
 let rel=token.startsWith('@'),[x,y]=token.replace(/^@/,'').split(/[,<]/)
 let p=token.includes('<')?polar(num(y)*pi/180,num(x)*u):[num(x)*u,num(y)*u]
 return rel?add(last,p):p
}
export const box=([x,y],[a,b])=>[[x,y],[a,y],[a,b],[x,b]]
export const pairs=p=>p.slice(1).map((q,i)=>[p[i],q])
export const polygonArea=p=>Math.abs(p.reduce((s,a,i)=>s+cross(a,p[(i+1)%p.length]),0)/2)
export function bbox(p){
 let x=p.map(q=>q[0]),y=p.map(q=>q[1]),a=Math.min(...x),b=Math.min(...y),c=Math.max(...x),d=Math.max(...y)
 return {a,b,c,d,w:c-a,h:d-b,o:[(a+c)/2,(b+d)/2]}
}
export const rect=e=>e.closed&&e.p.length===4&&Math.abs(polygonArea(e.p)-bbox(e.p).w*bbox(e.p).h)<eps&&edges(e).every(([a,b])=>Math.abs(a[0]-b[0])<eps||Math.abs(a[1]-b[1])<eps)
export function inside(q,p){
 let yes=false
 for(let [a,b] of pairs([...p,p[0]])){
 if(distance(q,a,b)<eps)return true
 if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<a[0]+(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1]))yes=!yes}
 return yes
}
export function project(p,a,b,limited=true){let v=sub(b,a),t=dot(sub(p,a),v)/(dot(v,v)||1);return add(a,mul(v,limited?Math.min(1,Math.max(0,t)):t))}
export const distance=(p,a,b)=>dist(p,project(p,a,b))
export function intersect([a,b],[c,d]){
 let u=sub(b,a),v=sub(d,c);need(Math.abs(cross(u,v))>eps*len(u)*len(v),'Lines are parallel or degenerate.')
 return add(a,mul(u,cross(sub(c,a),v)/cross(u,v)))
}
export function outline(e,n=80){
 if(e.k==='block')return e.children.flatMap(a=>outline(a,n))
 if(e.k==='circle'||e.k==='arc'){
 let [c,s,t]=e.p,start=s?angle(sub(s,c)):0,sweep=t?wrap(angle(sub(t,c))-start):tau
 return Array.from({length:n+1},(_,i)=>add(c,polar(start+i*sweep/n,e.r)))
 }
 return e.closed?[...e.p,e.p[0]]:e.p
}
export const edges=e=>e.k==='block'?e.children.flatMap(edges):pairs(outline(e))
export const flat=es=>es.flatMap(e=>e.children?flat(e.children):[e])
export function snapPoints(e){
 if(e.children)return e.children.flatMap(snapPoints)
 if(e.k==='circle')return [e.p[0],...Array.from({length:4},(_,i)=>add(e.p[0],polar(pi*i/2,e.r)))]
 if(e.k==='arc')return e.p
 return [...e.p,...edges(e).map(([a,b])=>mid(a,b))]
}
export function transform(e,fn,r=1,flip=false){
 let t=structuredClone(e)
 if(t.children)t.children=t.children.map(v=>transform(v,fn,r,flip))
 t.p=t.p.map(fn);if(t.r)t.r*=r;if(t.size)t.size*=r
 if(flip&&t.k==='arc')t.p=[t.p[0],t.p[2],t.p[1]]
 return t
}
export function create(cmd,p,args={}){
 let e={k:cmd,p,layer:args.layer||'Plan',floor:args.floor||0,role:args.role||''}
 if(cmd==='rectangle'){need(p.length===2&&bbox(p).w>eps&&bbox(p).h>eps,'Pick opposite corners of a rectangle.');e.k='polyline';e.p=box(...p);e.closed=true}
 if(cmd==='circle'||cmd==='arc'){
 e.r=dist(p[0],p[1]);need(e.r>eps,'Radius must be positive.')
 if(cmd==='circle')e.p=[p[0]]
 else {need(dist(p[0],p[2])>eps,'Pick an end direction.');e.p[2]=add(p[0],mul(unit(sub(p[2],p[0])),e.r));need(dist(e.p[1],e.p[2])>eps,'Arc endpoints coincide.')}
 }
 if(cmd==='text'){need(args.text?.trim(),'Enter text.');e.text=args.text;e.size=args.size||.2}
 if(cmd==='polyline'){if(dist(p[0],p.at(-1))<eps){e.closed=true;e.p=p.slice(0,-1)}need(e.p.length>=(e.closed?3:2),'More vertices required.')}
 if(cmd==='dimension')e.offset=args.offset??.4
 need(e.p.length&&pairs(e.p).every(([a,b])=>dist(a,b)>eps),'Coincident points.')
 return e
}
export function edit(es,cmd,ids,args,p=[]){
 const picked=ids.map(i=>es[i]),[a,b]=picked,other=es.filter((_,i)=>!ids.includes(i)),[v,t]=p
 need(a,'Select geometry first.')
 const replace=(...list)=>other.concat(list)
 const apply=(f,copy=false)=>(copy?es:other).concat(picked.map(f))
 const amount=()=>num(args[0],true)
 if(cmd==='erase')return other
 if(cmd==='block'){need(picked.every(e=>e.floor===a.floor&&!e.children),'Group objects on one floor. Explode nested blocks first.');return replace({k:'block',p:[],children:picked,layer:a.layer,floor:a.floor,name:args.join(' ')||'Group'})}
 if(cmd==='explode'){
 need(picked.every(e=>e.children||e.k==='polyline'),'Select blocks or polylines.')
 return replace(...picked.flatMap(e=>e.children||edges(e).map(q=>create('line',q,{layer:e.layer,floor:e.floor}))))
 }
 if(cmd==='copy'||cmd==='move'){let delta=sub(t,v);need(len(delta)>eps,'Use a nonzero displacement.');return apply(e=>transform(e,q=>add(q,delta)),cmd==='copy')}
 if(cmd==='mirror'){need(dist(v,t)>eps,'Choose two axis points.');return apply(e=>transform(e,q=>sub(mul(project(q,v,t,false),2),q),1,true))}
 if(cmd==='rotate'||cmd==='scale'){
 let r=cmd==='scale'?amount():1,theta=cmd==='rotate'?num(args[0])*pi/180:0
 return apply(e=>transform(e,q=>add(v,polar(angle(sub(q,v))+theta,len(sub(q,v))*r)),r))}
 if(cmd==='array'){
 let [m,n,dx,dy]=args.map(x=>num(x));need(Number.isInteger(m)&&Number.isInteger(n)&&m*n>1&&m>0&&n>0&&m*n*picked.length<=300&&(n===1||dy)&&(m===1||dx),'Use 2–300 distinct array elements with nonzero spacing.')
 let out=es.slice();for(let y=0;y<n;y++)for(let x=0;x<m;x++)if(x||y)out.push(...picked.map(e=>transform(e,q=>add(q,[x*dx,y*dy]))));return out}
 need(ids.length===1||['trim','extend','fillet','chamfer'].includes(cmd),'Select one object.')
 if(cmd==='stretch'){
 need(['polyline','line','dimension'].includes(a.k),'Stretch a line, dimension or polyline vertex.')
 let e=clone(a),index=e.p.map(q=>dist(q,v)).indexOf(Math.min(...e.p.map(q=>dist(q,v))))
 e.p[index]=t;need(edges(e).every(([x,y])=>dist(x,y)>eps),'Collapsed edge.');return replace(e)}
 if(cmd==='offset'){
 let d=num(args[0]);need(Math.abs(d)>eps,'Specify a signed distance.')
 if(a.k==='circle'){need(a.r+d>eps,'Offset exceeds radius.');return es.concat({...a,r:a.r+d})}
 need(['line','polyline'].includes(a.k),'Offset lines, polylines or circles.')
 let lines=edges(a).map(([p,q])=>{let m=mul(perp(unit(sub(q,p))),d);return [add(p,m),add(q,m)]})
 let points=a.p.map((q,i)=>!a.closed&&!i?lines[0][0]:!a.closed&&i===lines.length?lines.at(-1)[1]:intersect(lines[(i+lines.length-1)%lines.length],lines[i]))
 need(pairs(a.closed?[...points,points[0]]:points).every(([p,q],i)=>dot(sub(q,p),sub(lines[i][1],lines[i][0]))>0),'Offset would collapse an edge.')
 return es.concat({...a,p:points,role:''})}
 if(cmd==='hatch'){need(a.closed,'Choose a closed polyline.');return replace({...a,hatch:!a.hatch})}
 need(ids.length===2&&a.k==='line'&&b.k==='line'&&a.floor===b.floor,'Select two LINE entities. Use EXPLODE for polylines.')
 let I=intersect(a.p,b.p)
 if(cmd==='extend'||cmd==='trim'){
 let j=cmd==='trim'?(dist(v,a.p[0])<dist(v,a.p[1])?0:1):(dist(I,a.p[0])<dist(I,a.p[1])?0:1)
 if(cmd==='trim'){need(distance(I,...a.p)<eps&&a.p.every(x=>dist(x,I)>eps),'Cutting line must intersect inside the first line.');j=dot(sub(v,I),sub(a.p[0],I))>0?0:1}
 else need(distance(I,...a.p)>eps,'The line already intersects this boundary.')
 let e=clone(a);e.p[j]=I;return replace(e,b)}
 need(cmd==='chamfer'||cmd==='fillet','Unknown edit.')
 let far=e=>dist(e.p[0],I)>dist(e.p[1],I)?e.p[0]:e.p[1],u=unit(sub(far(a),I)),w=unit(sub(far(b),I))
 let half=Math.acos(Math.max(-1,Math.min(1,dot(u,w))))/2,r=amount(),d=cmd==='fillet'?r/Math.tan(half):r
 need([a,b].every(e=>dist(far(e),I)>d+eps),'Corner size exceeds available length.')
 let A=add(I,mul(u,d)),B=add(I,mul(w,d)),C=add(I,mul(unit(add(u,w)),r/Math.sin(half)))
 let edge=cmd==='chamfer'?create('line',[A,B],a):create('arc',cross(sub(A,C),sub(B,C))>0?[C,A,B]:[C,B,A],a)
 return replace({...a,p:[far(a),A]},{...b,p:[far(b),B]},edge)
}
