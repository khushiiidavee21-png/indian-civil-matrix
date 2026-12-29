import {bbox,edges,dist,polygonArea} from './geometry.mjs'
const sum=(l,fn)=>l.reduce((s,v)=>s+fn(v),0),area=e=>polygonArea(e.p)
const overlap=(a,b)=>a.a<b.c-1e-6&&a.c>b.a+1e-6&&a.b<b.d-1e-6&&a.d>b.b+1e-6
export function takeoff(d,data){
 let {rooms,walls,openings,es,faults}=data,v=d.rates||{},positive=k=>Number(v[k])>0?Number(v[k]):null
 let t=positive('thick'),h=positive('height'),sl=positive('slab'),width=positive('trench'),depth=positive('depth')
 let L=sum(walls,w=>w.hi-w.lo),B=sum(rooms,area),C=t&&rooms.length?sum(rooms,e=>{let a=bbox(e.p);return Math.max(0,a.w-t)*Math.max(0,a.h-t)}):null
 let gaps=sum(openings,g=>(g.hi-g.lo)*(positive(g.door?'door':'window')||0)),A=L&&h&&openings.every(g=>positive(g.door?'door':'window'))?L*h-gaps:null
 let rods=es.filter(e=>e.role==='Rebar'&&['line','polyline'].includes(e.k))
 let valid=!faults.length&&rooms.every(e=>{let a=bbox(e.p);return a.w>t&&a.h>t})&&rooms.every((e,i)=>!rooms.slice(0,i).some(o=>o.floor===e.floor&&overlap(bbox(o.p),bbox(e.p))))
 let gross=valid&&B?B:null,net=valid?C:null
 if(!valid||A<=0||openings.some(g=>positive(g.door?'door':'window')+(g.door?0:v.sill||0)>h))A=null
 let rows=[
 [v.blockwork?'Blockwork':'Masonry','m³',A&&t?A*t:null,'(wall length × height − openings) × thickness'],
 ['Slab concrete','m³',gross&&sl?gross*sl:null,'room footprint sum × slab thickness'],
 ['Plaster','m²',A?2*A:null,'both net wall faces'],
 ['Flooring','m²',net,'Σ (width − thickness)(length − thickness)'],
 ['Paint','m²',A?2*A:null,'both net wall faces'],
 ['Excavation','m³',width&&depth&&positive('foundationRun')?v.foundationRun*width*depth:null,'supplied trench run × width × depth'],
 ['Shuttering','m²',sl&&gross?gross:null,'slab soffit only'],
 ['Reinforcement','kg',rods.length&&rods.every(e=>e.dia>0)?sum(rods,e=>sum(edges(e),p=>dist(...p))*Math.PI*(e.dia/1000)**2*7850/4):null,'Σ drawn bar length × πD²/4 × 7850'],
 ...['door','window'].map(k=>{
 let set=openings.filter(g=>g.door===(k==='door')),value=set.length&&valid&&positive(k)&&(!h||positive(k)+(k==='window'?v.sill||0:0)<=h)?sum(set,g=>g.hi-g.lo)*v[k]:null
 return [k==='door'?'Doors':'Windows','m²',value,'Σ opening width × supplied height']
 }),
 ['Labour','days',positive('labour'),'supplied person-days']]
 let subtotal=0,priced=0
 for(let a of rows){let rate=positive(a[0]);if(rate&&a[2]!=null){a[4]=rate*a[2];subtotal+=a[4];priced++}}
 let labour=rows.at(-1)[4]||0
 return {materials:subtotal-labour,labour,plot:d.site?area({p:d.site}):null,L,gross,net,rows,subtotal,priced,valid,gaps,bricks:A&&t&&positive('bricks')?Math.ceil(A*t*v.bricks):null}
}
