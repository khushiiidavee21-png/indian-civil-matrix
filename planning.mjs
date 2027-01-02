import {bbox,rect,polygonArea,dist,distance,eps,fmt,edges} from './geometry.mjs'
export const fields={east:'East setback (m)',west:'West setback (m)',north:'North setback (m)',south:'South setback (m)',diagonal:'Clipped edge setback (m)',coverage:'Max ground coverage (%)',far:'Max FAR / FSI',room:'Minimum occupied room area (m²)',entry:'Minimum door line (m)',air:'Minimum operable window area (% of room)',fraction:'Operable fraction (0–1)',flight:'Minimum stair width (m)',riser:'Maximum riser (mm)',going:'Minimum going (mm)',bay:'Parking width (m)',depth:'Parking depth (m)'}
export function flight(e,height){
 if(!rect(e)||!Number.isInteger(e.steps)||e.steps<2||e.steps>60||!(height>0))return null
 let a=bbox(e.p),n=e.steps
 let landing=e.landing||0,run=Math.max(a.w,a.h)-2*landing
 if(run<=0||landing<0)return null
 return {n,landing,rise:height/n,going:run/(n-1),width:Math.min(a.w,a.h),vertical:a.h>=a.w}
}
export function planning(d,{es,rooms,walls,openings},test){
 const p=d.site,r=d.rules||{},v=d.rates||{},A=p?.length?polygonArea(p):null
 const ground=rooms.filter(e=>!e.floor).reduce((a,e)=>a+polygonArea(e.p),0),total=rooms.reduce((a,e)=>a+polygonArea(e.p),0)
 const coverage=A?ground*100/A:null,far=A?total/A:null
 if(A){
 if(r.coverage)test(coverage<=r.coverage+eps,'Reduce the ground floor by '+fmt(Math.max(0,ground-A*r.coverage/100))+' m² to meet coverage.')
 if(r.far)test(far<=r.far+eps,'Reduce counted area by '+fmt(Math.max(0,total-A*r.far))+' m² to meet FAR.')
 let B=bbox(p)
 for(let e of [...rooms,...es.filter(e=>e.role==='Wall'||e.role==='Column')]){
 let pad=e.role==='Column'?0:(v.thick||0)/2
 for(let i=0;i<p.length;i++){
 let a=p[i],b=p[(i+1)%p.length],key=a[0]===b[0]?(a[0]===B.a?'west':'east'):a[1]===b[1]?(a[1]===B.b?'south':'north'):'diagonal'
 if(r[key]==null)continue
 let span=dist(a,b),clear=Math.min(...e.p.map(q=>((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))/span))-pad
 test(clear+eps>=r[key],e.role+' · '+key+' clearance '+fmt(clear)+' m. Move inward by '+fmt(Math.max(0,r[key]-clear))+' m.',e)
 }}
 }else if(['coverage','far','north','south','east','west','diagonal'].some(k=>r[k]!=null))test(false,'Site limits need a plot. Use a surveyed project or a site template.',null,true)
 for(let e of es){
 if(e.role==='Column')test(rect(e),'Draw the column footprint as a closed rectangle.',e)
 if(e.role==='Wall'&&e.k!=='line')test(false,'Use a line for each wall axis.',e)
 if(e.role==='Parking'&&rect(e)){let a=bbox(e.p)
 if(r.bay||r.depth)test(Math.min(a.w,a.h)+eps>=(r.bay||0)&&Math.max(a.w,a.h)+eps>=(r.depth||0),'Increase the parking rectangle to the configured bay dimensions.',e)}
 }
 for(let e of es.filter(e=>e.role==='Wall'&&e.k==='line')){
 for(let p of e.p)test(walls.some(w=>w.floor===e.floor&&w.owners.some(o=>o!==e)&&Math.abs(p[1-w.axis]-w.constant)<1e-4&&p[w.axis]>=w.lo-eps&&p[w.axis]<=w.hi+eps),'Unconnected wall at '+p.map(fmt).join(', ')+' m. Snap to a wall or room edge.',e)
 }
 for(let w of walls)test(w.owners.filter(e=>e.role==='Wall').length<2,'Two wall axes coincide. Remove the duplicate.',w.owners.at(-1))
 for(let g of openings){
 if(g.door&&r.entry)test(g.hi-g.lo+eps>=r.entry,'Widen door line to at least '+r.entry+' m.',g.e)
 if(v.height&&v[g.door?'door':'window'])test(v[g.door?'door':'window']+(g.door?0:v.sill||0)<=v.height+eps,'Opening exceeds the floor height. Check BOQ dimensions.',g.e)
 }
 for(let e of rooms){
 if(e.role==='Stair'){
 let f=flight(e,v.height)
 if(e.steps||r.flight||r.riser||r.going)test(f,'Set BOQ floor height and stair riser count in Properties.',e,true)
 if(f){
 if(r.flight)test(f.width+eps>=r.flight,'Increase stair width to '+r.flight+' m.',e)
 if(r.riser)test(f.rise*1000<=r.riser+eps,'Rise '+fmt(f.rise*1000)+' mm. Increase the riser count.',e)
 if(r.going)test(f.going*1000+eps>=r.going,'Going '+fmt(f.going*1000)+' mm. Lengthen the stair run.',e)
 }
 }
 if(['Toilet','Stair','Tank'].includes(e.role))continue
 let area=polygonArea(e.p)
 if(r.room)test(area+eps>=r.room,'Increase '+e.role+' to '+r.room+' m².',e)
 if(r.air){
 let supported=v.window>0&&r.fraction>0
 test(supported,'Supply window height in BOQ and an operable fraction in Site rules.',e,true)
 if(supported){let W=openings.filter(g=>!g.door&&g.owners.length===1&&g.owners.includes(e)).reduce((x,g)=>x+g.hi-g.lo,0)
 let ratio=100*W*v.window*r.fraction/area
 test(ratio+eps>=r.air,e.role+' · operable area '+ratio.toFixed(2)+'%. Increase exterior openings to reach '+r.air+'%.',e)}
 }}
 return {coverage,far,ground,total}
}
