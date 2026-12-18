(function(root){
'use strict';
const finite=(v,msg)=>{if(!Number.isFinite(v))throw Error(msg);return v},pos=(v,msg)=>{finite(v,msg);if(v<=0)throw Error(msg);return v},pow=(x,n)=>Math.max(0,x)**n;
function beam({L,E,I,support,loads}){
 pos(L,'Span must be positive.');pos(E,'Elastic modulus must be positive.');pos(I,'Moment of inertia must be positive.');if(!['simple','cantilever'].includes(support))throw Error('Unsupported support model.');if(!loads.length||loads.length>40)throw Error('Enter 1–40 loads.');
 const EI=E*I*1e-6;let W=0,Q=0,points=[0,L];
 for(const q of loads){finite(q.p,'Load must be a number.');finite(q.a,'Load position must be a number.');if(q.a<0||q.a>L)throw Error('Load position outside span.');if(q.type==='P'){W+=q.p;Q+=q.p*q.a;points.push(q.a)}else if(q.type==='U'){finite(q.b,'UDL end must be a number.');if(q.b<=q.a||q.b>L)throw Error('UDL requires 0 ≤ start < end ≤ span.');let w=q.p*(q.b-q.a);W+=w;Q+=w*(q.a+q.b)/2;points.push(q.a,q.b)}else throw Error('Use P or U load type.');}
 let RB=support==='simple'?Q/L:0,RA=W-RB,M0=support==='cantilever'?-Q:0;
 function value(x,after=true){
  let V=RA,M=M0+RA*x,S=M0*x+RA*x*x/2,Y=M0*x*x/2+RA*x*x*x/6;
  for(let q of loads){if(q.type==='P'){if(x>q.a||(x===q.a&&after))V-=q.p;M-=q.p*pow(x-q.a,1);S-=q.p*pow(x-q.a,2)/2;Y-=q.p*pow(x-q.a,3)/6;}else{V-=q.p*(pow(x-q.a,1)-pow(x-q.b,1));M-=q.p*(pow(x-q.a,2)-pow(x-q.b,2))/2;S-=q.p*(pow(x-q.a,3)-pow(x-q.b,3))/6;Y-=q.p*(pow(x-q.a,4)-pow(x-q.b,4))/24;}}
  return {x,V,M,S,Y};
 }
 let c=support==='simple'?-value(L).Y/L:0;
 function at(x,after=true){let z=value(x,after);return {x,V:z.V,M:z.M,theta:(z.S+c)/EI,dy:1000*(z.Y+c*x)/EI};}
 let spans=[...new Set(points)].sort((a,b)=>a-b),xs=[...spans];for(let i=1;i<spans.length;i++){let a=spans[i-1],b=spans[i],va=at(a).V,vb=at(b,false).V;if(va*vb<0)xs.push(a+(b-a)*va/(va-vb));}
 for(let i=0;i<=400;i++)xs.push(L*i/400);
 xs=[...new Set(xs)].sort((a,b)=>a-b);
 let roots=[];for(let i=1;i<xs.length;i++){let a=xs[i-1],b=xs[i],s=at(a).theta,t=at(b).theta;if(s*t<0){for(let k=0;k<45;k++){let m=(a+b)/2;if(at(m).theta*s>0)a=m;else b=m}roots.push((a+b)/2)}} xs.push(...roots);
 xs.sort((a,b)=>a-b);let data=[];for(let x of [...new Set(xs)]){data.push(at(x,false));if(loads.some(q=>q.type==='P'&&q.a===x))data.push(at(x,true))}
 const extreme=(k)=>data.reduce((a,b)=>Math.abs(b[k])>Math.abs(a[k])?b:a,data[0]);
 return{RA,RB,M0,EI,W,Q,forceResidual:RA+RB-W,momentResidual:support==='simple'?RB*L-Q:M0+Q,data,maxV:extreme('V'),maxM:extreme('M'),maxDy:extreme('dy'),at};
}
function solve(A,b){const n=b.length,mat=A.map((r,i)=>[...r,b[i]]),scale=Math.max(...A.flat().map(Math.abs));if(!scale)throw Error('Unstable or unconstrained model.');for(let j=0;j<n;j++){let p=j;for(let i=j+1;i<n;i++)if(Math.abs(mat[i][j])>Math.abs(mat[p][j]))p=i;if(Math.abs(mat[p][j])<scale*1e-12)throw Error('Singular stiffness matrix: mechanism, insufficient restraints or disconnected node.');[mat[j],mat[p]]=[mat[p],mat[j]];for(let i=j+1;i<n;i++){let k=mat[i][j]/mat[j][j];for(let col=j;col<=n;col++)mat[i][col]-=k*mat[j][col]}}let x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let z=mat[i][n];for(let j=i+1;j<n;j++)z-=mat[i][j]*x[j];x[i]=z/mat[i][i]}return x}
function truss(nodes,members){if(nodes.length<2||nodes.length>40||members.length<1||members.length>100)throw Error('Use 2–40 nodes and 1–100 members.');let n=nodes.length*2,K=Array.from({length:n},()=>Array(n).fill(0)),F=[],free=[],ids=new Set(),pairs=new Set();for(let [i,a] of nodes.entries()){for(let p of ['x','y','fx','fy'])finite(a[p],'Each node needs finite x, y, Fx and Fy.');if(ids.has(a.id))throw Error('Duplicate node ID.');ids.add(a.id);if(![0,1].includes(a.rx)||![0,1].includes(a.ry))throw Error('Restraints must be 0 (free) or 1 (fixed).');F.push(a.fx,a.fy);if(!a.rx)free.push(2*i);if(!a.ry)free.push(2*i+1)}
 let ms=members.map(m=>{let i=nodes.findIndex(x=>x.id===m.a),j=nodes.findIndex(x=>x.id===m.b);if(i<0||j<0||i===j)throw Error('Member endpoints must be two different existing nodes.');let key=[i,j].sort((a,b)=>a-b).join(',');if(pairs.has(key))throw Error('Duplicate member between same nodes.');pairs.add(key);pos(m.E,'Member E must be positive.');pos(m.A,'Member A must be positive.');let dx=nodes[j].x-nodes[i].x,dy=nodes[j].y-nodes[i].y,L=pos(Math.hypot(dx,dy),'Zero-length member.');let v=[-dx/L,-dy/L,dx/L,dy/L],d=[2*i,2*i+1,2*j,2*j+1],k=m.E*m.A/L;for(let a=0;a<4;a++)for(let b=0;b<4;b++)K[d[a]][d[b]]+=k*v[a]*v[b];return{...m,i,j,L,v,d,k}});
 let u=Array(n).fill(0);if(free.length){let uf=solve(free.map(i=>free.map(j=>K[i][j])),free.map(i=>F[i]));free.forEach((k,i)=>u[k]=uf[i])}let R=K.map((x,i)=>x.reduce((a,k,j)=>a+k*u[j],0)-F[i]),results=ms.map(m=>{let N=m.k*m.v.reduce((s,v,i)=>s+v*u[m.d[i]],0);return {...m,N,stress:N*1000/m.A}});
 return{members:results,nodes:nodes.map((a,i)=>({...a,ux:u[2*i]*1000,uy:u[2*i+1]*1000,Rx:R[2*i],Ry:R[2*i+1]})),resX:nodes.reduce((s,a,i)=>s+a.fx+R[2*i],0),resY:nodes.reduce((s,a,i)=>s+a.fy+R[2*i+1],0),resM:nodes.reduce((s,a,i)=>s+a.x*(a.fy+R[2*i+1])-a.y*(a.fx+R[2*i]),0),freeResidual:Math.max(0,...free.map(i=>Math.abs(R[i])))};
}
const api={beam,truss};if(typeof module==='object')module.exports=api;else root.ICMAnalysis=api;
})(typeof window==='object'?window:globalThis);
