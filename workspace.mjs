import {frame,chart,esc} from './draw.mjs'
import {extract,review,quantities,records} from './review.mjs'
import {schedules} from './bim.mjs'
import {fmt,bbox,rect} from './geometry.mjs'
// Only explicitly selected local calculation snapshots are copied into a project.
export function savedCalculations(){
 try{let a=JSON.parse(localStorage.getItem('civimatrix-history-v1')||'[]');return Array.isArray(a)?a.filter(r=>r&&typeof r.id==='string').slice(0,30):[]}catch{return []}
}
function values(v){
 if(v==null)return '—'
 if(Array.isArray(v))return v.map(values).join(' · ')
 if(typeof v==='object')return Object.entries(v).map(([k,x])=>'<b>'+esc(k)+'</b> '+values(x)).join(' &nbsp; ')
 return esc(v)
}
export function dossier(d){
 const q=quantities(d),r=review(d),s=schedules(d,records(d)),levels=[...new Set(d.entities.map(e=>e.floor))].sort((a,b)=>a-b)
 const show=n=>n==null?'—':fmt(n)
 return '<article class="folio36"><small>INDIAN CIVIL MATRIX &nbsp; / &nbsp; PROJECT RECORD</small><h2>'+esc(d.name)+'</h2><p>'+esc(d.author)+' · '+new Date().toLocaleDateString('en-IN')+' · Educational concept</p>'+
 '<p>Plot '+show(q.plot)+' m² · Room footprint sum '+show(q.gross)+' m² · Wall axes '+show(q.L)+' m</p>'+
 '<h3>Review notes</h3>'+levelNotes(d).map(x=>'<p>'+esc(x)+'</p>').join('')+r.issues.map(e=>'<p>'+esc(e.text)+'</p>').join('')+
 '<p>'+r.issues.length+' flagged plan checks. Component envelope overlaps '+(s.conflicts.join(', ')||'none detected')+'. Inspect intentional joins and items under a pergola. No stability, foundation, roof loading or compliance certificate.</p>'+
 levels.map(f=>{let view={...d,floor:f,hidden:[]};return '<section><h3>Floor '+f+' · '+show(s.floors[f])+' m² of room rectangles</h3>'+chart(view,{w:900,h:500,...frame(view,900,500),print:true})+'</section>'}).join('')+
 '<h3>Quantity estimate</h3><p>Centreline approximation. Stairs counted as full rectangles. Separate exterior decks, fittings, supports, wall junction corrections and waste excluded. A dash means missing data.</p>'+
 '<table><tr><th>Item</th><th>Basis</th><th>Quantity</th><th>₹ / unit</th><th>₹</th></tr>'+q.rows.map(([k,u,v,b,m])=>'<tr><td>'+esc(k)+'</td><td>'+esc(b)+'</td><td>'+show(v)+' '+u+'</td><td>'+show(d.rates[k])+'</td><td>'+show(m)+'</td></tr>').join('')+'</table><p>'+(q.valid?'Priced subtotal ₹'+show(q.subtotal)+' · '+q.priced+' of '+q.rows.length+' items.':'Review invalid geometry before pricing.')+' Preliminary only.</p>'+
 '<h3>Calculation snapshots</h3>'+(d.linked36||[]).map(x=>'<section><h4>'+esc(x.title||x.module)+'</h4><small>'+esc(x.date)+'</small><p>'+values(x.inputs)+'</p><p>'+values(x.output??x.rows??x.summary)+'</p><p>'+values(x.checks??x.status)+'</p></section>').join('')+
 '<p>Attached calculations are independent snapshots. Recheck their inputs whenever the drawing changes.</p></article>'
}
// Elevation continuity only. A projecting floor is a review item, never a load check.
export function levelNotes(d){
 const {rooms,es}=extract(d),out=[],H=d.rates.height
 const slabs=es.filter(e=>e.role==='Slab'&&e.height&&rect(e)&&H>0)
 for(let e of rooms.filter(r=>r.floor>0)){
 const b=bbox(e.p)
 const lower=[...rooms.filter(r=>r.floor===e.floor-1),...slabs.filter(r=>Math.abs((r.floor-e.floor)*H+r.height+r.base)<.001)].map(r=>bbox(r.p)).filter(t=>t.c>b.a&&t.a<b.c&&t.d>b.b&&t.b<b.d)
 const edges=[...new Set([b.a,b.c,...lower.flatMap(t=>[t.a,t.c]).filter(x=>x>b.a&&x<b.c)])].sort((x,y)=>x-y)
 let uncovered=0
 for(let i=1;i<edges.length;i++){
 let x=(edges[i]+edges[i-1])/2,y=b.b,dy=0
 for(let t of lower.filter(t=>t.a<=x&&t.c>=x).sort((t,u)=>t.b-u.b)){
 if(t.b>y)dy+=t.b-y
 y=Math.max(t.d,y)
 }
 uncovered+=(Math.max(0,b.d-y)+dy)*(edges[i]-edges[i-1])
 }
 if(uncovered>1e-5)out.push('F'+e.floor+' · '+(e.name||e.role)+' projects '+fmt(uncovered)+' m² beyond the lower rooms or drawn decks. Check alignment and support.')
 }
 for(let e of rooms.filter(r=>r.landing&&r.role==='Stair')){
 if(!rooms.some(t=>t.floor===e.floor+1&&t.p.every((p,i)=>e.p[i]&&Math.hypot(p[0]-e.p[i][0],p[1]-e.p[i][1])<.001)))out.push('F'+e.floor+' stair · align the landing with the upper enclosure.')
 }
 return out
}
