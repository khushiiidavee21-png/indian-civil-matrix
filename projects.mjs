import {newDoc,roles} from './office.mjs'
import {clone,need,bbox,units,box,create,rect,dist} from './geometry.mjs'
import {buildPart,parts,finishes} from './bim.mjs'
import {residence} from './residence.mjs'
import {fields} from './planning.mjs'
export function example(type,key){
 if(type===0)return residence(key)
 const d=newDoc(key,['Lake Road','Courtyard duplex · massing','Survey office','RCC frame · drafting study'][type])
 d.site=box([0,0],[16,12]);d.rates={height:3,thick:.16,slab:.13,window:1.2,door:2.1,sill:.9}
 function room(role,x,y,w,h){d.entities.push(create('rectangle',[[x,y],[x+w,y+h]],{role,floor:d.floor}))}
 function place(kind,x,y,size={}){
 let v=parts[kind],material=v.group==='Structure'?'Concrete':'Timber'
 d.entities.push(buildPart(d,{kind,w:v.x,h:v.y,z:v.z,base:v.base,material,color:finishes[material],...size},[[x,y],[x+1,y]]))
 }
 if(type===3){
 for(let x of [2,6,10])for(let y of [2,6]){
 place('Column',x,y,{z:2.55})
 if(x<10)place('RCC beam',x,y)
 if(y===2)place('RCC beam',x,y,{w:.25,h:4})
 }
 place('Flat roof',2,2,{w:8.3,h:4.45})
 }else for(let f=0;f<(type===1?2:1);f++){
 d.floor=f
 room(type===2?'Office':f?'Bedroom':'Living',2,2,5,5)
 room(type===2?'Hall':f?'Bedroom':'Kitchen',7,2,5,5)
 for(let x of [2,7]){place('Window',x+1,7);place('Door',x+1,2)}
 place(type===2?'Office desk':f?'Bed':'Sofa',4,4)
 place(type===2?'Meeting table':f?'Bed':'Counter',8,5)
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
 for(let k of ['size','offset','steps','dia','base','height','r','load'])if(number(e[k]))a[k]=e[k]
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
