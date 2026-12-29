import {create,box,edges} from './geometry.mjs'
import {newDoc} from './office.mjs'
// Editable training project in metres. No structural schedule or career credit.
export function residence(code){
 const d=newDoc(code,'Lake Road • 2BHK walk-through')
 d.site=box([0,0],[15.24,9.144]);d.road=9.144;d.training=true
 d.rates={height:3.05,door:2.15,window:1.37,sill:.86,thick:.18,slab:.13}
 let rect=(role,x,y,w,h,name)=>{let e=create('rectangle',[[x,y],[x+w,y+h]],{role});if(name)e.name=name;d.entities.push(e)}
 let line=(role,x,y,dx,dy)=>d.entities.push(create('line',[[x,y],[x+dx,y+dy]],{role,layer:'Openings'}))
 for(let p of [['Bedroom',.8,.6,4,4],['Bedroom',.8,4.6,4,4],['Living',4.8,.6,5.2,4],['Dining',4.8,4.6,3.7,4],['Kitchen',8.5,4.6,3.6,4],['Toilet',10,.6,2,2],['Toilet',10,2.6,2,2],['Parking',12.2,.6,3,5.4]])rect(...p)
 for(let p of [[4.8,3.2,0,1],[4.8,5,0,1],[6,4.6,1.7,0],[8.5,5,0,1.3],[10,1.25,0,.9],[10,3.05,0,.9],[8.55,.6,1.1,0]])line('Door',...p)
 for(let p of [[.8,1.55,0,2],[.8,5.8,0,1.8],[2,8.6,1.5,0],[2,.6,1.45,0],[5.8,.6,2,0],[6,8.6,1.5,0],[9.7,8.6,1.6,0],[12.1,5.5,0,1.45],[12,1.2,0,.65],[12,3.2,0,.65]])line('Window',...p)
 for(let p of [[2,2.25,1.85,2.1,'Bed'],[2,6.25,1.85,2.1,'Bed'],[5.2,1.2,2.55,.91,'Sofa'],[5.65,2.65,1.55,.78,'Table'],[6,6.25,1.46,1.06,'Table'],[8.65,7.84,3.27,.58,'Counter'],[11.34,5.12,.58,2.71,'Counter'],[1.1,3.8,.5,.5,'Table'],[1.1,7.8,.5,.5,'Table']])rect('Furniture',...p)
 for(let x of [6.06,6.91])for(let y of [5.65,7.38])rect('Furniture',x,y,.46,.46,'Chair')
 for(let p of edges(d.entities[0]).slice(0,2))d.entities.push(create('dimension',p,{layer:'Notes'}))
 return d
}


// An independent master instance is built for each visit. No user drawings are read here.
export function signature(code){
 const d=residence(code)
 d.name='The Signature Residence'
 d.site=box([0,0],[15.24,11.8])
 function item(role,x,y,w,h,name){
 let e=create('rectangle',[[x,y],[x+w,y+h]],{role});e.name=name;d.entities.push(e);return e
 }
 function door(x,y,w){d.entities.push(create('line',[[x,y],[x+w,y]],{role:'Door',layer:'Openings'}))}
 item('Room',4.8,8.6,1.8,2.25,'Mandir')
 door(5.25,8.6,.9)
 item('Furniture',5.04,10.22,1.32,.45,'Shrine')
 item('Stair',6.6,8.6,5.5,1.5,'Terrace stair').steps=18
 door(6.85,8.6,1)
 item('Slab',12.1,8.6,2.6,1.5,'Balcony').floor=1
 item('Furniture',12.7,1,1.92,4.35,'Car')
 item('Furniture',1.1,.86,1.75,.52,'Wardrobe')
 item('Furniture',1.1,4.9,1.75,.52,'Wardrobe')
 item('Furniture',8.95,7.15,.72,.63,'Island')
 // Keep the stair, shrine and exterior circulation free of glazing at floor level.
 d.entities=d.entities.filter(e=>!(e.role==='Window'&&e.p[0][1]===8.6&&e.p[0][0]>4.8))
 d.entities.push(create('line',[[5.2,10.85],[6.2,10.85]],{layer:'Openings',role:'Window'}))
 // First floor. Both balcony decks are at the first-floor datum.
 function upper(...args){item(...args).floor=1}
 upper('Bedroom',.8,.6,4,4,'Principal bedroom')
 upper('Office',.8,4.6,4,4,'Library')
 upper('Living',4.8,.6,7.3,8,'Family lounge')
 upper('Slab',12.1,1,1.85,3.5,'Balcony')
 for(let [role,points] of Object.entries({
 Door:[[4.8,3,4.8,4],[4.8,5.2,4.8,6.2],[10.85,8.6,11.95,8.6],[12.1,2,12.1,3.1]],
 Window:[[.8,1.4,.8,3.3],[.8,5.6,.8,7.6],[2,8.6,3.8,8.6],[1.6,.6,3.9,.6],[6,.6,8,.6],[9.4,.6,11.5,.6],[12.1,5,12.1,7.6],[6,8.6,8.3,8.6]]
 }))for(let [x,y,X,Y] of points)d.entities.push(create('line',[[x,y],[X,Y]],{role,floor:1,layer:'Openings'}))
 for(let a of [[1.8,2.1,1.9,2.2,'Bed'],[1.1,3.7,.48,.5,'Table'],[3.9,3.7,.48,.5,'Table'],[1.2,.85,2.3,.55,'Wardrobe'],[1.65,7,2,.8,'Table'],[2.4,6.2,.56,.55,'Chair'],[1.1,4.9,2.6,.42,'Wardrobe'],[6,3.8,3.2,1,'Sofa'],[6.55,2.2,1.92,.92,'Table'],[9.55,2.45,.7,.74,'Chair'],[5.4,1,3.6,.45,'Counter'],[6.3,6.35,2.2,.85,'Table'],[6.5,5.6,.58,.54,'Chair'],[7.8,5.6,.58,.54,'Chair'],[12.55,3.5,.6,.6,'Chair'],[13.45,1.2,.38,1.8,'Planter'],[12.5,9.62,2,.38,'Planter']])upper('Furniture',...a)
 return d
}
