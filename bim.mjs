import {bbox,rect,create,need,add,unit,mul,dist,polygonArea} from './geometry.mjs'
import {esc} from './draw.mjs'
// Dimensions in metres are editable starting values, never design specifications.
export const parts={}
function family(group,role,shape,rows){
 for(let [name,x,y,z=0,base=0] of rows)parts[name]={group,role,shape,x,y,z,base}
}
family('Openings','Door','line',[['Door',.9,0],['Double door',1.6,0],['Glass door',1,0]])
family('Openings','Window','line',[['Window',1.5,0],['Sliding window',1.8,0]])
family('Plan','Stair','room',[['Stair',1.2,4]])
family('Plan','Parking','room',[['Parking',2.6,5]])
family('Structure','Column','solid',[['Column',.3,.45,3]])
family('Structure','Beam','solid',[['RCC beam',4,.25,.45,2.55]])
family('Structure','Footing','solid',[['Isolated footing',1.6,1.6,.45,-1.2],['Combined footing',4,2,.55,-1.2],['Strip footing',5,1,.35,-1],['Raft',8,6,.4,-.8]])
family('Structure','Slab','solid',[['Slab',4,3,.15,-.15],['Flat roof',4,3,.15,3],['Balcony',3,1.2,.15,-.15],['Parapet',3,.15,1,3],['Boundary wall',5,.2,1.6],['Retaining wall stem',4,.25,2]])
family('Furniture','Furniture','bed',[['Bed',1.8,2,1],['Single bed',.95,2,.95]])
family('Furniture','Furniture','seat',[['Sofa',2.2,.85,.86],['Chair',.48,.52,.88],['Office chair',.58,.6,1],['Bench',1.6,.55,.83]])
family('Furniture','Furniture','table',[['Table',1.5,.9,.76],['Coffee table',1,.55,.43],['Study desk',1.3,.62,.74],['Office desk',1.6,.75,.75],['Meeting table',2.8,1.1,.75],['Side table',.5,.45,.5]])
family('Furniture','Furniture','cabinet',[['Wardrobe',1.8,.6,2.1],['TV unit',1.9,.4,.65],['Storage cabinet',1.1,.45,1.7],['Kitchen cabinet',1,.35,.7,1.5],['Counter',2,.65,.9],['Reception counter',2.2,.65,1.15],['Bathroom cabinet',.6,.2,.6,1.2],['Refrigerator',.75,.75,1.85]])
family('MEP','Fixture','basin',[['Sink',.85,.55,.9],['Washbasin',.55,.42,.8],['Bath',1.7,.8,.58],['Toilet fixture',.4,.7,.45]])
family('MEP','Fixture','solid',[['Electrical socket',.12,.06,.12,.4],['Switch',.09,.06,.12,1.2],['Light',.6,.25,.06,2.8],['Water tank',1.6,1.5,1.3,3],['Shower tray',.9,.9,.08],['Air conditioner',.9,.22,.3,2.2],['Vent duct',2,.35,.22,2.5]])
export const finishes={Timber:'#a16b45',Concrete:'#aba9a4',Porcelain:'#e9e9dd',Fabric:'#55767e',Steel:'#768794',Brick:'#b96b4d',Glass:'#69b1bd'}
export function buildPart(d,s,p){
 let a=parts[s.kind],v=p[0],line=a.shape==='line'
 need(!line||dist(...p)>1e-6,'Choose two distinct points on the host wall.')
 need(a&&s.w>0&&s.w<=150&&(line||s.h>0&&s.h<=150),'Check component dimensions.')
 need(!d.hidden.includes(a.group),'Show the component layer first.')
 let e=create(line?'line':'rectangle',[v,add(v,line?mul(unit([p[1][0]-v[0],p[1][1]-v[1]]),s.w):[s.w,s.h])],{floor:d.floor,layer:a.group,role:a.role})
 d.layers[a.group]??=s.color
 Object.assign(e,{name:s.kind,material:s.material,color:s.color})
 if(a.z){need(s.z>0&&s.z<50&&Math.abs(s.base)<50,'Check height and level offset.');e.height=s.z;e.base=s.base}
 return e
}
export function furniture(e,H,addBox){
 let a=parts[e.name]
 if(!a||!e.height||!rect(e))return false
 let {a:x,b:y,w,h}=bbox(e.p),z=e.floor*H+e.base,c=parseInt(e.color.slice(1),16),ivory=0xede4d6,trim=0x554137
 const box=(i,j,k,u,v,t,color=c,kind='wood')=>addBox(x+i*w,y+j*h,z+k*e.height,u*w,v*h,t*e.height,color,kind)
 switch(a.shape){
 case 'bed':
 box(0,0,0,1,1,.28);box(.015,.015,.28,.97,.94,.23,ivory,'fabric');box(0,.95,.28,1,.05,.72)
 box(.015,0,.51,.97,.6,.06,0xa19485,'fabric')
 for(let i of [.07,.53])box(i,.68,.51,.4,.22,.11,0xfffbef,'fabric')
 break
 case 'seat':
 box(0,0,.2,1,1,.27);box(0,.85,.47,1,.15,.53)
 for(let i=0;i<3;i++)box(i/3+.01,.02,.47,.31,.8,.1,c,'fabric')
 for(let i of [0,.92])box(i,0,.47,.08,.85,.27)
 for(let i of [.08,.85])for(let j of [.08,.85])box(i,j,0,.06,.06,.2,trim)
 break
 case 'table':
 box(0,0,.91,1,1,.09);for(let i of [.055,.88])for(let j of [.06,.87])box(i,j,0,.06,.07,.91,trim);break
 case 'cabinet':
 box(0,0,0,1,1,.94);box(0,0,.94,1,1,.06,trim)
 for(let i of [0,.5]){box(i+.01,-.025,.04,.48,.025,.89);box(i+.21,-.055,.78,.09,.03,.025,0xceb793)}
 break
 case 'basin':
 box(.13,.13,0,.74,.74,.7);box(0,0,.7,1,1,.23);box(.09,.1,.93,.82,.8,.02,0x95afae);box(.43,.88,.95,.1,.08,.05,trim);break
 default:box(0,0,0,1,1,1,c,e.role==='Fixture'?'fixture':'structure')
 }
 return true
}
export function schedules(d,es){
 let floors={},rows=[],conflicts=[],solids=[]
 for(let e of es){
 let b=bbox(e.p)
 if(e.closed&&rect(e)&&['Room','Living','Bedroom','Accessible bedroom','Dining','Kitchen','Toilet','Office','Stair','Hall','Shop','Classroom','Tank'].includes(e.role))floors[e.floor]=(floors[e.floor]||0)+polygonArea(e.p)
 if(!e.role||e.role==='Outline')continue
 let z=e.height||d.rates[e.role==='Door'?'door':e.role==='Window'?'window':'height']
 let size=e.k==='line'?dist(...e.p).toFixed(3):rect(e)?[b.w,b.h].map(v=>v.toFixed(3)).join(' × '):'—'
 rows.push([e.i+1,e.floor,e.name||e.role,e.layer,size,e.height||['Door','Window'].includes(e.role)?z||'—':'—',e.material||'—'])
 if(rect(e)&&e.height){
 for(let q of solids)if(e.floor===q.e.floor&&Math.min(b.c,q.b.c)>Math.max(b.a,q.b.a)+1e-6&&Math.min(b.d,q.b.d)>Math.max(b.b,q.b.b)+1e-6&&Math.min(e.base+e.height,q.e.base+q.e.height)>Math.max(e.base,q.e.base)+1e-6)conflicts.push('#'+(q.e.i+1)+' / #'+(e.i+1))
 solids.push({e,b})
 }}
 return {floors,rows,conflicts}
}
export function browser(d,es,show,focus){
 let {floors,rows,conflicts}=schedules(d,es)
 show('Project browser · model schedules','<p>'+Object.entries(floors).map(([k,v])=>'F'+k+' · '+v.toFixed(2)+' m²').join(' &nbsp; ')+'</p><p>Possible intersections of component envelopes on each level · '+(conflicts.join(', ')||'none detected')+'. Review intentional joins. Excludes wall hosts and non-parametric symbols.</p><p>Click an ID to inspect. IDs follow drawing order. Measurements in metres.</p><div style="overflow:auto"><table><tr><th>ID</th><th>Floor</th><th>Type</th><th>Layer</th><th>Plan</th><th>Height</th><th>Finish</th></tr>'+rows.map(([id,...v])=>'<tr><td><button data-object="'+(id-1)+'">#'+id+'</button></td>'+v.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</table></div>')
 document.querySelectorAll('[data-object]').forEach(b=>b.onclick=()=>focus(+b.dataset.object))
}
