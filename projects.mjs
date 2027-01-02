import {newDoc,roles} from './office.mjs'
import {clone,need,bbox,units,box,create,rect,dist} from './geometry.mjs'
import {buildPart,parts,finishes} from './bim.mjs'
import {residence,signature} from './residence.mjs'
import {fields} from './planning.mjs'
export function example(type,key){
 if(type===0)return residence(key)
 if(type===4)return signature(key)
 const d=newDoc(key,['Lake Road','Courtyard duplex · G+1','Survey consultancy office','RCC frame · drafting study'][type])
 d.site=box([0,0],[18,12]);d.road=6;d.rates={height:3,thick:.16,slab:.13,window:1.2,door:2.1,sill:.9}
 d.training=true
 function room(role,x,y,w,h,name){let e=create('rectangle',[[x,y],[x+w,y+h]],{role,floor:d.floor});e.name=name;d.entities.push(e);return e}
 function opening(role,x,y,X,Y){d.entities.push(create('line',[[x,y],[X,Y]],{role,floor:d.floor,layer:'Openings'}))}
 const door=(...a)=>opening('Door',...a),win=(...a)=>opening('Window',...a)
 function place(kind,x,y,size={},material='Oak'){
 let v=parts[kind];if(v.group==='Structure')material='Concrete'
 let e=buildPart(d,{kind,w:v.x,h:v.y,z:v.z,base:v.base,material,color:finishes[material],...size},[[x,y],[x+1,y]])
 d.entities.push(e);return e
 }
 if(type===3){
 for(let x of [2,6,10])for(let y of [2,6]){
 place('Isolated footing',x-.65,y-.6,{w:1.6,h:1.65})
 place('Column',x,y,{z:2.55})
 if(x<10)place('RCC beam',x,y,{w:4.3,h:.45})
 if(y===2)place('RCC beam',x,y,{w:.3,h:4.45})
 }
 place('Flat roof',2,2,{w:8.3,h:4.45,base:3})
 d.spec='Illustrative frame geometry only; member sizes and foundations are not designed.'
 } else if(type===1){
 d.site=box([0,0],[20,12]);
 for(let f=0;f<2;f++){
 d.floor=f
 room(f?'Bedroom':'Living',2,2,5,3.8,f?'Main bedroom':'Living room')
 room(f?'Bedroom':'Kitchen',7,2,7,3.8,f?'Guest bedroom':'Kitchen & dining')
 room('Hall',2,5.8,12,1.2,'Shared circulation')
 room('Toilet',2,7,2,2.5,'Bath')
 room('Hall',4,7,3,2.5,'Lobby')
 let stair=room('Stair',7,7,7,2.5,f?'Upper landing':'Stair flight')
 if(!f)Object.assign(stair,{steps:18,landing:1.15})
 if(!f)door(7,4.05,7,5.05);door(4.5,5.8,5.5,5.8);door(9,5.8,10,5.8);door(5,7,6,7);door(4,7.65,4,8.55)
 if(!f){door(7,7.45,7,8.45);door(5.15,2,6.25,2)}else door(13,7,13.9,7)
 win(2,3,2,4.5);win(2.8,2,4.2,2);win(8.5,2,10.3,2);win(14,3.4,14,5.05);win(2.3,9.5,3.3,9.5);win(8.3,9.5,11.3,9.5)
 place('Toilet fixture',2.25,7.25,{},'Porcelain');place('Washbasin',2.3,8.65,{},'Marble')
 if(f){place('Bed',3.1,3.55);place('Wardrobe',2.2,2.18);place('Bed',10.4,3.55);place('Wardrobe',7.4,2.2);place('Side table',5.15,4.75);place('Bedside lamp',5.22,4.8,{},'Marble')}
 else {place('Sofa',2.35,4.65,{},'Sage');place('Coffee table',2.9,3.35);place('TV unit',2.25,2.2);place('Counter',8.3,5.05,{w:4.9},'Marble');place('Refrigerator',13.07,4.15,{},'Steel');place('Table',9.3,3.25);for(let x of [9.4,10.25])for(let y of [2.6,4.32])place('Dining chair',x,y)}
 place('Ceiling light',4.2,4.2,{},'Marble');place('Ceiling fan',10.25,4.2,{},'Marble');place('Wall lamp',6.72,8.35,{},'Graphite')
 }
 d.floor=0;room('Parking',14.3,2.2,5.3,3,'Parking');place('Car',14.65,2.75,{},'Marble');place('Flower bed',14.4,8.1,{w:2.4},'Terracotta')
 }else{
 d.floor=0
 room('Living',2,2,5,4,'Client reception')
 room('Office',7,2,7,4,'Survey drafting office')
 room('Hall',2,6,5,1.5,'Circulation')
 room('Office',7,6,7,3.5,'Meeting room')
 room('Toilet',2,7.5,2,2,'Washroom')
 room('Room',4,7.5,3,2,'Records')
 door(4.4,2,5.55,2);door(5.15,6,6.15,6);door(7,4.15,7,5.2);door(7,6.25,7,7.25);door(2.55,7.5,3.45,7.5);door(5,7.5,5.95,7.5)
 win(2,3.2,2,4.8);win(8.2,2,10,2);win(14,3.2,14,4.75);win(14,7,14,8.5);win(8.7,9.5,11.3,9.5);win(2.35,9.5,3.35,9.5)
 place('Reception counter',2.3,5.1);place('Sofa',2.35,2.45,{},'Sage');place('Coffee table',3,3.7)
 for(let x of [7.65,10.5]){place('Office desk',x,3.1);place('Computer',x+.35,3.3,{},'Graphite');place('Office chair',x+.5,4.02,{},'Fabric')}
 place('Meeting table',8.5,7.15);for(let x of [8.6,9.7,10.75])for(let y of [6.5,8.4])place('Chair',x,y,{},'Fabric')
 place('File cabinet',4.15,8.85);place('Bookcase',5.35,9.05);place('Toilet fixture',2.3,7.75,{},'Porcelain');place('Washbasin',2.3,8.7,{},'Marble')
 for(let [x,y] of [[4,4],[10.5,4],[10,7.8]])place('Ceiling light',x,y,{},'Marble')
 place('Planter',13.08,8.65,{},'Terracotta')
 }
 d.floor=0;return d
}
// Import as a clean independent design. Never grant career credit from a file.
export function unpack(data,key){
 need(data.format==='ICM30'&&data.model,'Unknown drawing format.')
 let m=data.model,x=newDoc(key,String(m.name||'Imported drawing').slice(0,100)),count=0
 const number=n=>Number.isFinite(n)&&Math.abs(n)<=1e8
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(number)
 const level=n=>Number.isInteger(n)&&n>=0&&n<=5
 const color=s=>/^#[a-f0-9]{6}$/i.test(s)
 if(m.author)x.author=String(m.author).slice(0,70)
 if(number(m.road)&&m.road>0)x.road=m.road
 if(m.training===true)x.training=true
 if(m.site){need(m.site.length>=3&&m.site.length<=100&&m.site.every(point),'Invalid site.');x.site=m.site}
 for(let [k,v] of Object.entries(m.layers))if(/^[\w -]{1,40}$/.test(k)&&!Object.hasOwn(Object.prototype,k)&&color(v))x.layers[k]=v
 x.units=Object.hasOwn(units,m.units)?m.units:'m';x.floor=level(m.floor)?m.floor:0
 if(Object.hasOwn(x.layers,m.layer))x.layer=m.layer
 x.hidden=Object.keys(x.layers).filter(k=>m.hidden?.includes(k))
 for(let [k,v] of Object.entries(m.rates||{}))if(!Object.hasOwn(Object.prototype,k)&&(number(v)&&v>0||k==='blockwork'&&typeof v==='boolean'))x.rates[k]=v
 x.rules={}
 for(let [k,v] of Object.entries(m.rules||{})){
 if(Object.hasOwn(fields,k)&&number(v)&&v>=0)x.rules[k]=v
 if(['district','authority'].includes(k))x.rules[k]=String(v).slice(0,160)}
 if(number(m.screenRate)&&m.screenRate>0)x.screenRate=m.screenRate
 x.spec=String(m.spec||'').slice(0,300)
 function read(e,nested=false){
 need(++count<=5000&&Array.isArray(e.p)&&e.p.length<5000&&e.p.every(point)&&level(e.floor),'Invalid component geometry.')
 let a={k:e.k,p:e.p,role:roles.includes(e.role)?e.role:'Outline',floor:e.floor,layer:Object.hasOwn(x.layers,e.layer)?e.layer:'Plan'}
 if(e.name)a.name=String(e.name).slice(0,100)
 if(e.k==='block'){need(!nested&&e.children?.length,'Invalid group.');a.children=e.children.map(v=>read(v,true));return a}
 need(e.k==='polyline'?e.p.length>=(e.closed?3:2):['circle','arc','line','dimension','text'].includes(e.k)&&e.p.length===({circle:1,arc:3,line:2,dimension:2,text:1})[e.k],'Check entity type and vertices.')
 if(['circle','arc'].includes(e.k))need(number(e.r)&&e.r>0,'Invalid radius.')
 if(e.k==='line')need(dist(...e.p)>1e-6,'Coincident line points.')
 if(e.k==='text')a.text=String(e.text).slice(0,500)
 for(let k of ['size','offset','landing','steps','dia','base','height','r','load'])if(number(e[k]))a[k]=e[k]
 if(Number.isFinite(e.power)&&e.power>=0&&e.power<=100)a.power=e.power
 if(['Cool','Warm','Neutral'].includes(e.tone))a.tone=e.tone
 if(e.closed)a.closed=true
 if(e.hatch)a.hatch=true
 if(e.material)a.material=String(e.material).slice(0,60)
 if(color(e.color))a.color=e.color
 if(e.height)need(a.height>0&&a.height<50&&number(a.base)&&a.color&&Object.hasOwn(parts,a.name)&&rect(a),'Invalid component properties.')
 return a
 }
 x.entities=m.entities.map(e=>read(e))
 return x
}
export function pack(d){
 let {name,author,site,road,training,units,floor,layer,layers,hidden,rates,rules,screenRate,spec,entities}=d
 return JSON.stringify({format:'ICM30',model:{name,author,site,road,training,units,floor,layer,layers,hidden,rates,rules,screenRate,spec,entities}})
}
