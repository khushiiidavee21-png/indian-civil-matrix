import {audit,brief,build,cells,use,road,near,river,grade,id,X,Y,address,dip,out,footprint,cost} from './city.mjs'
const result=(tool,plots,title,detail)=>({tool,plots,title,detail})
export function townSuggestion(s,r=audit(s)){
 const b=brief(s.l),valid=(tool,plots)=>{const v=build(s,tool,plots);return v.next?{v:v.next,delta:cost(v.next)-cost(s),report:audit(v.next)}:null}
 const tryPlot=(tool,i,title,why)=>{let q=valid(tool,[i]);return q?result(tool,[i],title,why+' · '+address(i)+' · ₹'+q.delta+' lakh.'):null}
 const open=cells.filter(i=>r.g[i]==='land'&&!r.closed.includes(i)&&near(i).some(j=>r.net.has(j)))
 const select=(tool,list,title,why)=>{for(let i of list){let a=tryPlot(tool,i,title,why);if(a)return a}return null}
 if(!r.route.length){
  let p=footprint(dip,out,'drain'),q=valid('drain',p)
  if(q&&q.report.route.length)return result('drain',p,'Restore the clinic route','Select Storm drain; drag H7 → M7, or enter those coordinates. The continuous drain restores the dry route in the model. Cost ₹'+q.delta+' lakh.')
  let p2=footprint(id(6,6),id(8,5),'road'),v=valid('road',p2);if(v&&v.report.route.length)return result('road',p2,'Create a dry bypass','The drain proposal is unavailable. This road segment restores access.')
  return result('inspect',[dip,out],'Review flood access','Inspect H7 and the outlet M7. Restore drainage or connect a dry bypass before adding more housing.')
 }
 let fail=r.checks.filter(x=>!x.ok),f=name=>fail.find(x=>x.name===name)
 if(f('East bank')){
  const west=id(11,6),east=id(13,6),bridge=id(12,6)
  if(!road(r.g[west])){let a=tryPlot('road',west,'Extend the west-bank street','Extend the existing road towards the river');if(a)return a}
  if(!road(r.g[east])){let a=tryPlot('road',east,'Prepare the east-bank connection','Add a road on the opposite bank');if(a)return a}
  if(r.g[bridge]!=='bridge'){let a=tryPlot('bridge',bridge,'Connect the two river banks','Place a bridge between the two road ends');if(a)return a}
  let a=select('home',open.filter(i=>X(i)>12&&grade(i)<=8),'Provide east-bank housing','Each connected plot provides 20 families');if(a)return a
  let extension=cells.filter(i=>X(i)>12&&r.g[i]==='land'&&near(i).some(j=>r.net.has(j)))
  a=select('road',extension,'Extend the east-bank streets','Add frontage for additional housing');if(a)return a
 }
 if(f('Bridge closure')){
  const p=[id(11,7),id(11,8),id(13,8),id(14,8),id(15,8),id(15,7)]
  for(let i of p)if(!road(r.g[i])){let a=tryPlot('road',i,'Prepare the second crossing','Join a parallel road to the existing network on both banks');if(a)return a}
  const br=id(12,8);if(r.g[br]!=='bridge'){let a=tryPlot('bridge',br,'Add a second bridge','Provide an alternative crossing for the closure test');if(a)return a}
 }
 if(f('Families housed')){
  if(r.stranded.length){for(let h of r.stranded){const a=select('road',near(h).filter(i=>r.g[i]==='land'&&near(i).some(j=>r.net.has(j))),'Connect a stranded home','Provide access to the existing dry road network');if(a)return a}return result('inspect',r.stranded,'Connect isolated housing','Highlighted homes lack road frontage. Extend the dry street network to them before placing more homes.')}
  // Keep the starter plan's reserved facility plots free if possible.
  let priority=[id(3,5),id(4,5),id(5,5),id(7,5),id(8,5),id(9,5),id(9,7),...open],a=select('home',[...new Set(priority)].filter(i=>open.includes(i)&&grade(i)<=8),'Provide housing for '+Math.max(0,b.families-r.households)+' more families','Choose the indicated dry parcel with road frontage; 20 families per plot')
  if(a)return a
  a=select('road',open,'Extend a connected road','No suitable free housing plot is reachable; provide more frontage');if(a)return a
 }
 for(let [name,tool,desc] of [['Market jobs','shop','40 families per market'],['Water supply','water','100 families per tower'],['Wastewater','sewer','120 families per treatment facility']])if(f(name)){
  const a=select(tool,open,'Improve '+name.toLowerCase(),desc+' on a connected plot');if(a)return a
 }
 if(f('Peak V/C')){
  const i=r.ratio.indexOf(r.peak),a=tryPlot('ave',i,'Widen the busiest road','V/C '+r.peak.toFixed(2)+' exceeds 1.00');if(a)return a
 }
 for(let [name,tool,d] of [['Park access','park',200],['School access','school',350]])if(f(name)){
  let old=parseInt(f(name).value),best=null
  for(let i of open){let q=valid(tool,[i]);if(!q)continue;let check=q.report.checks.find(c=>c.name===name),now=parseInt(check?.value)
   if(now>old&&(!best||now>best.now))best={i,now,delta:q.delta}}
  if(best)return result(tool,[best.i],'Improve '+name.toLowerCase(),'This connected parcel increases covered households to '+best.now+' within '+d+' m. '+address(best.i)+' · ₹'+best.delta+' lakh.')
 }
 if(fail.length)return result('inspect',fail[0].focus!=null?[fail[0].focus]:[],fail[0].name,fail[0].fix+' Check the remaining budget and available parcels.')
 return result(s.tested?'submit':'storm',[],s.tested?'Submit the reviewed plan':'Run the monsoon test',s.tested?'All measured exercise requirements are met. Submit to the board.':'All current checks pass. Run the storm test and review the results before submitting.')
}
