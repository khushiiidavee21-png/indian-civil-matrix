import {box,bbox,rect,flat,polygonArea,outline,edges,dist,mid,sub,add,mul,perp,inside,eps,distance,fmt,units} from './geometry.mjs'
import {job,roomTypes} from './office.mjs'
export const sum=(l,fn)=>l.reduce((s,v)=>s+fn(v),0)
export function records(d){
 return d.entities.flatMap((e,i)=>flat([e]).map(v=>({...v,i})))
}
export const area=e=>polygonArea(e.p),isRoom=e=>roomTypes.includes(e.role)&&rect(e)
const equal=(a,b)=>Math.abs(a-b)<1e-4
const contains=(p,A)=>p[0]>=A.a-eps&&p[0]<=A.c+eps&&p[1]>=A.b-eps&&p[1]<=A.d+eps
const overlap=(a,b)=>a.a<b.c-eps&&a.c>b.a+eps&&a.b<b.d-eps&&a.d>b.b+eps
export function extract(d){
 let es=records(d),rooms=es.filter(isRoom),lines=[],walls=[],openings=[],faults=[]
 let addIssue=(e,t)=>faults.push({i:e.i,text:t})
 for(let room of rooms)for(let [a,b] of edges(room))lines.push({a,b,room})
 for(let e of es.filter(x=>x.role==='Wall'&&x.k==='line'))lines.push({a:e.p[0],b:e.p[1],room:e})
 let groups=new Map()
 for(let {a,b,room} of lines){
 let axis=equal(a[1],b[1])?0:1,lo=Math.min(a[axis],b[axis]),hi=Math.max(a[axis],b[axis]),constant=a[1-axis],key=[room.floor,axis,constant.toFixed(5)].join('|')
 if(!equal(constant,b[1-axis])){addIssue(room,'Use horizontal or vertical wall runs for the model.');continue}
 if(!groups.has(key))groups.set(key,{axis,constant,floor:room.floor,members:[],cuts:new Set()})
 let g=groups.get(key);g.cuts.add(lo);g.cuts.add(hi);g.members.push({lo,hi,room})
 }
 for(let {axis,constant,floor,members,cuts} of groups.values()){
 let list=Array.from(cuts).sort((a,b)=>a-b)
 for(let j=1;j<list.length;j++){
 let lo=list[j-1],hi=list[j],owners=members.filter(m=>m.lo<=lo+eps&&m.hi>=hi-eps).map(m=>m.room)
 if(hi-lo>eps&&owners.length)walls.push({lo,hi,axis,constant,floor,owners,gaps:[]})
 }}
 if(d.n!==11)for(let e of es.filter(e=>['Door','Window'].includes(e.role))){
 if(e.k!=='line'){addIssue(e,'Use LINE for a door or window.');continue}
 let wall=walls.find(w=>w.floor===e.floor&&e.p.every(q=>equal(q[1-w.axis],w.constant)&&q[w.axis]>=w.lo-eps&&q[w.axis]<=w.hi+eps))
 if(!wall){addIssue(e,e.role+' must fit on a single continuous wall segment.');continue}
 let v=e.p.map(q=>q[wall.axis]),lo=Math.min(...v),hi=Math.max(...v)
 if(wall.gaps.some(x=>x.lo<hi-eps&&x.hi>lo+eps)){addIssue(e,'Overlapping door or window openings.');continue}
 if(e.role==='Window'&&wall.owners.length>1)addIssue(e,'Ventilation window faces another room.')
 let gap={lo,hi,e,owners:wall.owners,door:e.role==='Door',axis:wall.axis,constant:wall.constant,floor:wall.floor}
 wall.gaps.push(gap);openings.push(gap)
 }
 return {es,rooms,walls,openings,faults}
}
export function review(d){
 let j=d.generated||(d.n?job(d.n):null),{es,rooms,walls,openings,faults}=extract(d),issues=[...faults],missing=[],checks=0,passed=0
 const test=(ok,text,e,absent=false)=>{checks++;if(ok)passed++;else{let prob={i:e?.i??-1,text};issues.push(prob);if(absent)missing.push(prob)}}
 let of=k=>es.filter(e=>e.role===k),room=k=>rooms.filter(e=>e.role===k)
 test(es.length>0,'Add drawing geometry.',null,true)
 for(let e of es){
 if(!['dimension','text'].includes(e.k)&&d.site)test(outline(e).every(p=>inside(p,d.site)),e.role+' extends outside the surveyed plot.',e)
 if(roomTypes.includes(e.role)||['Parking','Courtyard','Solar'].includes(e.role))test(rect(e),e.role+' needs a closed axis-aligned rectangle.',e)
 for(let [x,y,r,k] of j?.obstacles||[])if(!['text','dimension'].includes(e.k))test(!((e.closed&&inside([x,y],e.p))||edges(e).some(([a,b])=>distance([x,y],a,b)<r-eps)),k+' exclusion zone infringed.',e)
 }
 let spaces=es.filter(e=>rect(e)&&(isRoom(e)||['Parking','Courtyard','Solar'].includes(e.role)))
 spaces.forEach((e,i)=>{let hit=spaces.slice(0,i).find(o=>o.floor===e.floor&&overlap(bbox(o.p),bbox(e.p)))
 test(!hit,'Overlap with '+hit?.role+'.',e)})
 let budgetArea=sum(rooms,area),estimate=budgetArea*Number(d.screenRate||18000)
 if(j){
 let dims=es.filter(e=>e.k==='dimension'),support=es.filter(e=>!['dimension','text'].includes(e.k)).flatMap(e=>edges(e))
 let valid=new Set(dims.filter(e=>support.some(([a,b])=>dist(e.p[0],a)<.001&&dist(e.p[1],b)<.001||dist(e.p[1],a)<.001&&dist(e.p[0],b)<.001)).map(e=>e.p.map(q=>q.map(v=>v.toFixed(4)).join(',')).sort().join('|')))
 test(valid.size>=j.dims,'Dimension '+j.dims+' distinct drawn edges. '+valid.size+' matched.',dims[0],valid.size<j.dims)
 for(let [k,[n,a,b]] of Object.entries(j.req)){
 let list=of(k)
 test(list.length>=n,k+' · need '+n+', found '+list.length+'.',list[0],list.length<n)
 for(let e of list){
 let B=bbox(e.p),ok=b?rect(e)&&Math.min(B.w,B.h)>=a-eps&&Math.max(B.w,B.h)>=b-eps:a?e.k==='line'&&dist(...e.p)>=a-eps:true
 test(ok,k+' · check type and minimum '+(a||'')+(b?' × '+b:'')+' m.',e)
 }}
 if(j.verified){
 const valid=!!d.source?.trim()&&d.schedule?.length&&Object.entries(j.req).every(([role,[n]])=>d.schedule.filter(x=>x[0]===role).length>=n)
 test(valid,'Attach an independently checked schedule with drawing number and revision.',null,true)
 if(valid){
 let remaining=es.filter(e=>Object.hasOwn(j.req,e.role))
 for(let [k,x,y,u,v,dia] of d.schedule){
 let index=remaining.findIndex(e=>e.role===k&&(k==='Rebar'?e.k==='line'&&equal(e.dia,+dia)&&((dist(e.p[0],[x,y])<.001&&dist(e.p[1],[u,v])<.001)||(dist(e.p[1],[x,y])<.001&&dist(e.p[0],[u,v])<.001)):rect(e)&&box([x,y],[u,v]).every(q=>e.p.some(p=>dist(p,q)<.001))))
 test(index>=0,'Unmatched '+k+' at '+x+', '+y+' m.',remaining.find(e=>e.role===k));if(index>=0)remaining.splice(index,1)
 }
 test(!remaining.length,'Extra unscheduled geometry.',remaining[0])
 }}
 if(j.n===1||j.n===11||j.n===12||j.n===18){
 let k={1:'Outline',11:'Elevation',12:'Section',18:'Tank'}[j.n],[,h,w]=j.req[k]
 let e=of(k).find(e=>rect(e)&&equal(bbox(e.p).w,w)&&equal(bbox(e.p).h,h))
 test(e,k+' must be '+w+' m wide and '+h+' m high.',of(k)[0])
 if(j.n===11&&e)for(let v of of('Window'))test(v.p.every(p=>contains(p,bbox(e.p))),'Window lies outside the facade.',v)
 if(j.n===12){let lines=es.filter(e=>e.k==='line'&&equal(e.p[0][1],e.p[1][1]));test(lines.some(a=>lines.some(b=>equal(Math.abs(a.p[0][1]-b.p[0][1]),3))),'Draw horizontal datums 3 m apart.')}
 if(j.n===18&&e)test(of('Pipe').some(v=>v.p.some(q=>edges(e).some(edge=>distance(q,...edge)<.001))),'Connect a pipe endpoint to the tank boundary.',of('Pipe')[0])
 }
 if(j.n===5){let stairs=room('Stair');test(room('Bedroom').some(e=>e.floor===1)&&room('Living').some(e=>!e.floor),'Living belongs on ground, at least one bedroom on floor 1.')
 test(stairs.some(a=>!a.floor&&stairs.some(b=>b.floor===1&&a.p.every(p=>b.p.some(q=>dist(p,q)<.001)))),'Align ground and first-floor stair rectangles.',stairs[0])}
 if(j.n===6){
 let stair=room('Stair')[0],lines=es.filter(e=>e.k==='line'&&stair&&e.p.every(p=>contains(p,bbox(stair.p)))&&equal(e.p[0][1],e.p[1][1])).map(e=>e.p[0][1]).sort((a,b)=>a-b)
 test(lines.length===10&&lines.slice(1).every((y,i)=>equal(y-lines[i],.28)),'Place ten horizontal tread lines at 280 mm pitch.',stair)}
 if(j.n===20)for(let road of of('Road'))test(!spaces.some(e=>overlap(bbox(e.p),bbox(road.p))),'Keep the road outside building and solar footprints.',road)
 if(j.n===16){let list=of('Road').map(e=>bbox(e.p)).sort((a,b)=>a.a-b.a)
 test(list.length===3&&list.every((e,i)=>equal(e.w,[1.5,7,1.5][i])&&(!i||equal(e.a,list[i-1].c)&&equal(e.b,list[0].b))),'Join shoulders and carriageway at a common datum.',of('Road')[0])}
 if(j.n===17){let e=of('Drain')[0],p=e?.p||[]
 test(p.length===4&&!e.closed&&equal(p[0][1]-p[1][1],1.5)&&equal(p[1][1],p[2][1])&&equal(p[3][1]-p[2][1],1.5)&&p.slice(1).every((q,i)=>equal(q[0]-p[i][0],[2.25,3,2.25][i])),'Use four open vertices from the left bank to the right bank.',e)}
 if([2,3,4,21].includes(j.n)){
 for(let e of rooms)test(e.floor===0,'Use the ground floor.',e)
 let doors=openings.filter(g=>g.door),reached=new Set()
 for(let g of doors.filter(g=>g.owners.length===1))reached.add(g.owners[0])
 for(let a of reached)for(let g of doors)if(g.owners.includes(a))for(let b of g.owners)reached.add(b)
 for(let e of rooms){
 test(reached.has(e),e.role+' has no connected door path to the exterior.',e)
 if((d.generated&&e.role!=='Toilet')||['Room','Bedroom','Accessible bedroom','Kitchen','Living'].includes(e.role))test(openings.some(g=>!g.door&&g.owners.length===1&&g.owners[0]===e),e.role+' needs a window on an external wall.',e)}
 for(let g of doors){
 let [a,b]=g.e.p,delta=sub(b,a),pivot=add(a,perp(delta))
 let items=es.filter(e=>e.role==='Furniture'&&e.floor===g.floor)
 test(!items.some(o=>Array.from({length:25},(_,i)=>{let t=i*Math.PI/48;let end=add(a,add(mul(delta,Math.cos(t)),mul(perp(delta),Math.sin(t))))
 return Array.from({length:16},(_,n)=>add(a,mul(sub(end,a),n/15))).some(p=>inside(p,o.p))}).some(Boolean)),'Door swing intersects a furniture footprint.',g.e)
 }
 }
 if(j.n===4){
 let access=room('Accessible bedroom')[0],park=of('Parking')[0]
 test(access&&openings.some(g=>g.door&&g.hi-g.lo>=.9-eps&&g.owners.includes(access)),'Give the parents’ bedroom a 0.9 m or wider doorway.',access)
 test(park&&equal(bbox(park.p).c,j.w)&&bbox(park.p).w>=4.8-eps&&park.floor===0,'Provide east-facing parking at the plot edge, 4.8 m deep.',park)
 if(d.request){
 let k=room('Kitchen')[0]
 test(k&&area(k)>=d.request.kitchen+d.request.delta-eps,'Revision · enlarge the kitchen by '+d.request.delta+' m².',k)
 for(let name of ['Bedroom','Accessible bedroom'])test(room(name)[0]&&area(room(name)[0])>=d.request[name]-eps,'Revision · restore the original '+name+' area.',room(name)[0])
 }
 }
 if(d.generated&&d.request){let e=room(d.request.role).sort((a,b)=>area(b)-area(a))[0];test(e&&area(e)>=d.request.target-eps,"Client revision · provide "+d.request.role+" area ≥ "+fmt(d.request.target)+" m².",e)}
 if(rooms.length&&!j.verified)test(estimate<=j.budget*100000+eps,'Area allowance exceeds the client budget. Revisit the area or documented rate.')
 }
 let status=issues.length?(missing.length?'INCOMPLETE DRAWING':'REVISE AND RESUBMIT'):'APPROVED FOR THE EXERCISE'
 return {status,issues,score:Math.round(100*passed/Math.max(1,checks)),checks,passed,estimate,budgetArea}
}
export function quantities(d){
 let {rooms,walls,openings,es,faults}=extract(d),v=d.rates,positive=k=>Number(v[k])>0?Number(v[k]):null
 let t=positive('thick'),h=positive('height'),sl=positive('slab'),width=positive('trench'),depth=positive('depth')
 let L=sum(walls,w=>w.hi-w.lo),B=sum(rooms,area),C=t&&rooms.length?sum(rooms,e=>{let a=bbox(e.p);return Math.max(0,a.w-t)*Math.max(0,a.h-t)}):null
 let gaps=sum(openings,g=>(g.hi-g.lo)*(positive(g.door?'door':'window')||0)),A=L&&h&&openings.every(g=>positive(g.door?'door':'window'))?L*h-gaps:null
 let rods=es.filter(e=>e.role==='Rebar'&&['line','polyline'].includes(e.k))
 let valid=!faults.length&&rooms.every(e=>{let a=bbox(e.p);return a.w>t&&a.h>t})&&rooms.every((e,i)=>!rooms.slice(0,i).some(o=>o.floor===e.floor&&overlap(bbox(o.p),bbox(e.p))))
 let gross=valid&&B?B:null,net=valid?C:null
 if(!valid||A<=0||openings.some(g=>positive(g.door?'door':'window')>h))A=null
 let rows=[
 ['Masonry','m³',A&&t?A*t:null,'(wall length × height − openings) × thickness'],
 ['Slab concrete','m³',gross&&sl?gross*sl:null,'room footprint sum × slab thickness'],
 ['Plaster','m²',A?2*A:null,'both net wall faces'],
 ['Flooring','m²',net,'Σ (width − thickness)(length − thickness)'],
 ['Paint','m²',A?2*A:null,'both net wall faces'],
 ['Excavation','m³',width&&depth&&positive('foundationRun')?v.foundationRun*width*depth:null,'supplied trench run × width × depth'],
 ['Shuttering','m²',sl&&gross?gross:null,'slab soffit only'],
 ['Reinforcement','kg',rods.length&&rods.every(e=>e.dia>0)?sum(rods,e=>sum(edges(e),p=>dist(...p))*Math.PI*(e.dia/1000)**2*7850/4):null,'Σ drawn bar length × πD²/4 × 7850'],
 ['Labour','days',positive('labour'),'supplied person-days']]
 let subtotal=0,priced=0
 for(let a of rows){let rate=positive(a[0]);if(rate&&a[2]!=null){a[4]=rate*a[2];subtotal+=a[4];priced++}}
 return {plot:d.site?area({p:d.site}):null,L,gross,net,rows,subtotal,priced,valid,gaps,bricks:A&&t&&positive('bricks')?Math.ceil(A*t*v.bricks):null}
}
