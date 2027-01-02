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
import {parts,buildPart,finishes} from './bim.mjs'
// A concept model. No member schedule, foundation design or roof load rating.
export function signature(code){
 const d=newDoc(code,'The Signature Residence')
 d.training=true;d.author='Khushi Dave';d.site=box([0,0],[20,11]);d.road=7
 d.rates={height:3.05,door:2.15,window:1.37,sill:.86,thick:.18,slab:.13}
 const room=(role,x,y,w,h,name)=>{let e=create('rectangle',[[x,y],[x+w,y+h]],{role,floor:d.floor});e.name=name;d.entities.push(e);return e}
 function part(kind,x,y,material='Walnut',w,h,z,base){
 const a=parts[kind],e=buildPart(d,{kind,material,color:finishes[material],w:w??a.x,h:h??a.y,z:z??a.z,base:base??a.base},[[x,y],[x+1,y]])
 d.entities.push(e);return e
 }
 function gap(x,y,X,Y,role='Door'){d.entities.push(create('line',[[x,y],[X,Y]],{role,layer:'Openings',floor:d.floor}))}
 const win=(...p)=>gap(...p,'Window')
 for(let f=0;f<3;f++){
 d.floor=f
 room('Bedroom',3,1,3.5,4,['Parents suite','Main suite','Guest suite'][f])
 room('Toilet',1,1,2,2.2,'Bath')
 room('Room',1,3.2,2,1.8,f?'Dressing':'Mandir')
 room(['Kitchen','Bedroom','Office'][f],1,5,5.5,4,['Kitchen & dining','Bedroom','Design office'][f])
 room('Living',6.5,1,7,6,['Reception','Family lounge','Media room'][f])
 Object.assign(room('Stair',6.5,7,7,2,'Stair with landings'),{steps:18,landing:1.25})
 gap(3,1.6,3,2.5);gap(3,3.65,3,4.55);gap(6.5,3.65,6.5,4.7)
 gap(6.5,5.36,6.5,6.6);gap(6.68,7,7.66,7)
 if(f)gap(12.33,7,13.36,7)
 gap(13.5,5,13.5,6.48)
 if(f)gap(13.5,1.6,13.5,2.8)
 win(1,1.72,1,2.43);win(1,5.84,1,7.71);win(2.6,9,4.54,9);win(4.1,1,5.72,1)
 win(7.4,1,9.3,1);win(10.15,1,12.88,1);win(13.5,3.14,13.5,4.42);win(8.4,9,11.9,9)
 part('Bed',3.83,1.37,'Oak');part('Side table',3.25,2.85);part('Bedside lamp',3.34,2.93,'Marble')
 part('Toilet fixture',1.38,1.22,'Porcelain');part('Washbasin',1.24,2.56,'Marble')
 part(f?'Wardrobe':'Mandir',1.24,4.18,'Oak',1.48,.58)
 part('Sofa',8.18,3.35,'Sage',3.12);part('Rug',8.09,1.69,'Fabric',3.3,1.65)
 part('Coffee table',8.95,2.19,'Oak',1.54,.71,.43,.02)
 part('TV unit',8.52,1.12);part('Television',8.72,1.17,'Graphite')
 part('Chandelier',9.03,2.44,'Oak')
 part('Wall lamp',13.2,4.58,'Graphite')
 part('Planter',11.98,1.15,'Terracotta')
 if(!f){
 part('Counter',1.2,8.13,'Marble',4.93)
 part('Refrigerator',1.2,5.23,'Steel')
 part('Chimney',1.43,8.29,'Steel');part('Table',3.4,6.34)
 for(let x of [3.43,4.26])for(let y of [5.7,7.31])part('Dining chair',x,y,'Oak')
 }else if(f===1){
 part('Bed',2.3,6.47,'Walnut');part('Wardrobe',4.77,6.99,'Oak',1.35)
 }else{
 part('Office desk',2.43,7.35,'Oak');part('Computer',2.97,7.63,'Graphite')
 part('Office chair',2.95,6.49,'Fabric');part('Bookcase',1.27,5.33)
 }
 part('Ceiling light',3.15,6.61,'Marble')
 // Recessed east veranda. Posts and decks are editable architectural masses.
 for(let y of [1,4.36,8.68])part('Column',14.96,y,'Marble',.29,.3,2.86)
 part('Slab',13.5,1,'Marble',1.75,8,.19,2.86)
 part('Decorative panel',14.98,7,'Oak',.22,1.68,2.86)
 if(f===1){
 for(let y of [1,4.57])part('Balustrade',15.25,y,'Graphite',3.55,.09)
 part('Balustrade',18.7,1.1,'Graphite',.09,3.45)
 part('Garden bench',16.14,3.51,'Oak')
 part('Flower bed',18.08,1.23,'Terracotta',.49,2.98)
 }
 if(f){
 if(f===2)part('Balustrade',15.07,1.3,'Graphite',.1,3.06)
 part('Balustrade',15.07,4.66,'Graphite',.1,2.34)
 for(let y of [1,8.84])part('Balustrade',13.54,y,'Graphite',1.42,.09)
 part('Flower bed',14.46,5.65,'Terracotta',.46,1.28)
 }
 }
 d.floor=0
 room('Parking',13.66,1.39,5.44,2.89,'Carport')
 part('Car',14.02,1.88,'Marble')
 for(let y of [1,4.36])part('Column',18.51,y,'Graphite',.29,.3,2.86)
 part('Slab',15.25,1,'Marble',3.55,3.66,.19,2.86)
 for(let y of [.06,10.76])part('Boundary wall',.12,y,'Marble',19.6,.16,.88)
 part('Boundary wall',.12,.22,'Marble',.16,10.54,.88)
 for(let [y,h] of [[.22,.69],[4.7,.39],[6.86,3.9]])part('Boundary wall',19.55,y,'Marble',.17,h,1.23)
 part('Sliding gate',19.33,6.89,'Walnut',.18,3.75,1.46)
 part('Wood flooring',13.61,5.09,'Oak',6.09,1.74,.045,-.04)
 part('Bicycle',17.76,9.7,'Graphite',1.63,.51,1.05)
 part('Garden tree',16.09,8.31,'Oak')
 part('Flower bed',15.7,7.06,'Terracotta',2.9,.65)
 for(let x of [15.56,17.4,19.06])part('Garden light',x,6.87,'Graphite')
 d.floor=3
 room('Room',6.5,7,7,2,'Terrace access')
 gap(12.33,7,13.36,7);win(8.4,9,11.9,9);win(13.5,7.43,13.5,8.57)
 part('Flat roof',1,1,'Marble',12.5,6,.13,-.13)
 part('Flat roof',1,7,'Marble',5.5,2,.13,-.13)
 for(let [x,y,w,h] of [[1,1,12.5,.11],[1,1.11,.11,7.77],[1,8.88,5.5,.12],[13.39,1.11,.11,5.89]])part('Parapet',x,y,'Marble',w,h,1.04,0)
 part('Pergola',2,2,'Oak',4.8,3.6)
 part('Garden bench',2.62,4.48,'Sage');part('Coffee table',3.21,3.2,'Oak')
 for(let x of [7.23,9.62,11.94])part('Flower bed',x,1.36,'Terracotta',1.17,1.21)
 for(let y of [3.05,5.2])part('Flower bed',1.25,y,'Oak',.55,1.86)
 part('Garden tree',7.58,3.63,'Terracotta',1.69,1.69,2.27)
 part('Garden light',10.89,2.68,'Steel')
 d.floor=0
 for(let p of edges(d.entities[0]).slice(0,2))d.entities.push(create('dimension',p,{layer:'Notes'}))
 return d
}
