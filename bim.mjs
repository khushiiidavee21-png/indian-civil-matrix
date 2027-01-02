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
family('Furniture','Furniture','seat',[['Recliner',.87,.97,1.05],['Garden bench',1.8,.64,.93],['Dining chair',.5,.5,.92]])
family('Furniture','Furniture','cabinet',[['Dressing table',1.1,.47,.78],['Kitchen island',1.95,.91,.92],['File cabinet',1,.43,1.25]])
family('Furniture','Furniture','shelf',[['Bookcase',1.45,.34,2.1],['Mandir',1.15,.53,1.8]])
family('Furniture','Furniture','display',[['Computer',.6,.24,.48,.75],['Television',1.55,.11,.92,.85],['Mirror',.84,.05,.9,1]])
family('Furniture','Furniture','plant',[['Planter',.65,.65,.9],['Garden tree',1.9,1.9,3.5],['Flower bed',2,.5,.63]])
family('Furniture','Furniture','screen',[['Decorative panel',1.3,.1,2.7],['Sliding gate',3.6,.16,1.65],['Garage door',3,.12,2.45],['Balustrade',3,.09,1.05]])
family('Furniture','Furniture','pergola',[['Pergola',4,3,2.6]])
family('Furniture','Furniture','solid',[['Wood flooring',3,3,.018],['Marble tile',.6,.6,.015],['Rug',2.6,1.7,.02],['Wallpaper',2,.014,2.65]])
family('Furniture','Furniture','basin',[['Fountain',1.8,1.8,.52]])
family('MEP','Fixture','lamp',[['Ceiling light',.5,.5,.1,2.8],['Chandelier',1.32,.8,.87,2],['Spotlight',.14,.14,.1,2.77],['LED strip',2,.05,.05,2.6],['Wall lamp',.22,.17,.44,1.72],['Garden light',.19,.19,.87],['Diya stand',.16,.16,.45],['Bedside lamp',.31,.31,.47,.5]])
parts.Light.shape='lamp'
family('MEP','Fixture','fan',[['Ceiling fan',1.3,1.3,.35,2.5]])
family('MEP','Fixture','panel',[['Solar panel',1.11,2.1,.12]])
family('MEP','Fixture','cabinet',[['Chimney',.86,.5,.66,1.83]])
family('MEP','Fixture','shower',[['Shower',.9,.9,2.1]])
family('Furniture','Furniture','cycle',[['Bicycle',1.75,.55,1.1],['Motorbike',2.05,.75,1.14]])
family('Furniture','Furniture','auto',[['Car',4.45,1.85,1.5]])
export const finishes={Marble:'#efe8dc',Walnut:'#654030',Oak:'#c6925a',Graphite:'#353e45',Terracotta:'#a55336',Sage:'#778773',Timber:'#a16b45',Concrete:'#aba9a4',Porcelain:'#e9e9dd',Fabric:'#55767e',Steel:'#768794',Brick:'#b96b4d',Glass:'#69b1bd'}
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
 case 'cycle':{
 const motor=e.name==='Motorbike'
 for(let i of [.18,.82]){
 for(let j=0;j<12;j++){
 let t=Math.PI*j/6
 box(i-.032+.138*Math.cos(t),.4,.216+.21*Math.sin(t),.064,.2,.12,0x262b32)
 }
 box(i-.025,.46,.22,.05,.08,.37,trim)
 }
 box(.16,.42,.52,.68,.16,.055,c)
 box(.32,.37,.57,.055,.26,.18,trim)
 box(.24,.32,.74,.22,.36,.05,trim)
 box(.79,.45,.57,.06,.1,.37,c);box(.77,.05,.94,.11,.9,.06,trim)
 if(motor){box(.33,.24,.23,.35,.52,.3,0x343b47);box(.44,.16,.56,.28,.68,.21,c)}
 break}
 case 'auto':
 box(.01,.03,.19,.98,.94,.35,c);box(.19,.1,.54,.63,.8,.36,0x253944);box(.26,.15,.9,.46,.7,.06,c)
 for(let i of [.15,.72])for(let j of [0,.91]){box(i,j,0,.14,.09,.36,0x252425);box(i+.03,j-.006,.07,.08,.105,.22,0x959ca3)}
 for(let i of [.1,.75])box(.99,i,.37,.01,.15,.09,0xffeabd)
 break
 case 'shelf':
 for(let i of [0,.95])box(i,0,0,.05,1,1)
 for(let n=0;n<=4;n++){box(0,0,n*.24,1,1,.04);if(n<4&&e.name==='Bookcase')for(let i=0;i<8;i++)box(.08+i*.098,.16,n*.24+.04,.087,.7,.12+.025*((i+n)%3),[trim,0xa76342,0x737853,ivory][(i+n)%4])}
 break
 case 'display':
 box(.41,.36,0,.18,.37,.22,c);box(.04,.05,.2,.92,.84,.8,0x202c37);box(.065,0,.24,.87,.05,.72,e.name==='Mirror'?0x9ebcbf:0x415968);break
 case 'screen':{
 let wide=w>h
 for(let n=0;n<15;n++)box(wide?n/15:0,wide?0:n/15,0,wide?.042:1,wide?1:.042,1)
 for(let i of [0,.94])box(0,0,i,1,1,.06,trim)
 break}
 case 'fan':
 box(.44,.44,0,.12,.12,1,trim);box(0,.455,0,1,.09,.13);box(.455,0,0,.09,1,.13);break
 case 'panel':
 box(0,0,0,1,1,.4,c);for(let i=0;i<4;i++)for(let j=0;j<6;j++)box(.01+i/4,.01+j/6,.4,.23,.145,.6,0x283a57);break
 case 'plant':
 if(e.name!=='Garden tree')box(.06,.06,0,.88,.88,.39,c)
 box(.46,.46,0,.08,.08,.64,c)
 for(let i=0;i<12;i++){
 let a=i*2.4,r=.29*Math.sqrt(i/12)
 box(.29+r*Math.sin(a),.29+r*Math.cos(a),.58-.19*i/12,.42,.42,.42,[0x708442,0x587646,0x406342,0x90aa56][i%4],'leaf')
 }
 break
 case 'pergola':
 for(let i of [0,.956])for(let j of [0,.945])box(i,j,0,.044,.055,.94)
 for(let j of [0,.945])box(0,j,.94,1,.055,.03)
 for(let n=0;n<15;n++)box(n*.068,0,.97,.048,1,.03)
 break
 case 'lamp':{
 let tone=e.tone==='Cool'?0xb6e3ff:e.tone==='Neutral'?0xfff8e3:0xffc375
 let strength=(e.power??80)/100, bulb=strength?((Math.round((tone>>16)*strength)<<16)|(Math.round((tone>>8&255)*strength)<<8)|Math.round((tone&255)*strength)):0x514b43
 if(e.name==='Chandelier'){
 box(.47,.46,.4,.06,.08,.6,c);box(0,.45,.36,1,.1,.06,trim)
 for(let i of [0,.3,.6,.9])box(i,.35,0,.1,.3,.36,bulb,'lamp')
 }else{
 box(.34,.34,0,.32,.32,.6,c);box(0,0,.6,1,1,.4,bulb,strength?'lamp':'fixture')
 }
 break}
 case 'shower':
 box(0,0,0,1,1,.04);box(0,.95,.04,1,.05,.96,0x78a6ad);box(.45,.6,.93,.1,.35,.04,trim);break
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
