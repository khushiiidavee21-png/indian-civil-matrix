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

