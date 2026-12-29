import {create,box,edges,polygonArea} from './geometry.mjs'
import {review} from './review.mjs'
const roleWindow=k=>k!=='Toilet'
const types=[
 ['Joint family home','Three generations share this site. The grandparents want their own bedroom and the family hosts meals together.','Dining',['Bedroom','Bedroom','Living','Kitchen','Toilet','Toilet']],
 ['Artisan house','A potter works from home. Allow a separate sales room so customers can visit during studio hours.','Shop',['Bedroom','Room','Living','Kitchen','Toilet']],
 ['Reading room','An alumni trust needs a public reading hall and a smaller tutoring space.','Hall',['Classroom','Office','Toilet']],
 ['Guest annexe','Two visiting surveyors need independent sleeping spaces and a shared kitchen.','Kitchen',['Bedroom','Bedroom','Dining','Toilet']],
 ['Courtyard home','The family runs a tailoring business from home. Keep the living space generous for client visits.','Living',['Bedroom','Kitchen','Toilet','Office']],
 ['Market frontage','A cooperative needs room for festival stock. Reserve a separate staff office.','Shop',['Office','Toilet','Room']],
 ['Learning centre','The school is sharing space across two age groups until the new term. Keep one classroom available for community meetings.','Classroom',['Classroom','Office','Toilet']],
 ['Health outpost','A rural trust wants a consultation room and separate rooms for records and supplies.','Room',['Office','Toilet','Room']],
 ['Studio apartments','Young workers need separate rooms near the depot. Include a common dining area.','Dining',['Room','Room','Kitchen','Toilet']],
 ['Field office','A new canal survey team needs shared work space and dry equipment storage.','Office',['Room','Hall','Toilet']]]
const clients=['Vyas Trust','A. Trivedi','Mahi Cooperative','R. Khan','M. Rathore','S. Jain','Patel Foundation','J. Sen'],places=['Banswara','Dungarpur','Pratapgarh','Garhi','Bagidora','Udaipur','Kota','Chittorgarh','Bundi','Kushalgarh']
// Keep the feasibility witness separate from the player's blank drawing.
export function witness(j,revised=false){
 let entities=[],x=1
 for(let [k,[count,width,height]] of Object.entries(j.req)){
 for(let i=0;i<count;i++){
 let w=width+(revised&&k===j.focus&&!i?1:0)
 let e=create('rectangle',[[x,1],[x+w,1+height]],{role:k});entities.push(e)
 if(entities.length===1)for(let q of edges(e).slice(0,2))entities.push(create('dimension',q))
 entities.push(create('line',[[x+.2,1],[x+1.15,1]],{role:'Door'}))
 if(roleWindow(k))entities.push(create('line',[[x+.4,1+height],[x+1.6,1+height]],{role:'Window'}))
 x+=w
 }}
 return {generated:j,site:j.site,entities,screenRate:18000}
}
export function offer(history=[],seed=Date.now(),completed=[]){
 let state=seed>>>0,roll=n=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return Math.floor(state/4294967296*n)},pick=a=>a[roll(a.length)]
 for(let trial=0;trial<250;trial++){
 let [title,story,focus,extra]=pick(types),client=pick(clients),place=pick(places),req={},w=4,h=0,count=0
 for(let role of [focus,...extra,...(roll(2)?['Toilet']:[])]){
 if(!req[role]){let width=(role==='Toilet'?1.5:3)+.25*roll(5);req[role]=[0,width,width+1+roll(3)*.5]}
 let r=req[role];r[0]++;w+=r[1]+.25;h=Math.max(h,r[2]);count++}
 w=Math.ceil(w)+roll(6);h=Math.ceil(h)+5+roll(8)
 let site=box([0,0],[w,h]),condition=roll(3),obstacles=[]
 if(condition===1)site=[[0,0],[w,0],[w,h-3],[w-3,h],[0,h]]
 if(condition===2)obstacles.push([.5*w,h-2,1.5,'Protected tree'])
 let sig=[title,w,h,condition].join('/'),prior=history.slice(-15)
 if(completed.slice(-15).some(o=>o.sig===sig)||completed.slice(-2).some(o=>o.title===title)||prior.some(o=>o.sig===sig)||prior.slice(-2).some(o=>o.title===title)||prior.slice(-5).some(o=>o.client===client&&o.place===place))continue
 let j={n:21,client,place,story:story+' Ground floor only. Connect each space to an exterior door, directly or through other rooms. Every space except toilets needs an exterior window. '+['Preserve the rectangular boundary.','Keep the clipped north-east corner clear.','Retain the existing tree and its exclusion zone.'][condition],title,w,h,req,site,obstacles,focus,sig,road:6+roll(4)*2,fee:5500+roll(50)*250,due:count*14+roll(31),dims:2,budget:9999}
 let v=witness(j,true),e=v.entities[0]
 j.budget=Math.ceil(review(v).estimate/100000*(1.12+roll(25)/100))
 j.target=polygonArea(e.p);v.request={role:focus,target:j.target}
 if(review(v).issues.length||review(witness(j)).issues.length)continue
 return j
 }
 throw Error('No compatible assignment found. Please try a new enquiry.')
}
