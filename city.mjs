// Mahi Nagar. Metric survey, graph analysis and event hydrology are independent of the renderer.
export const W=16,H=12,id=(x,y)=>x+y*W,X=i=>i%W,Y=i=>Math.floor(i/W),cells=Array.from({length:W*H},(_,i)=>i),gate=id(0,6),clinic=id(10,5),dip=id(7,6),out=id(12,6)
export const address=i=>String.fromCharCode(65+X(i))+(Y(i)+1)
export const near=i=>[i-1,i+1,i-W,i+W].filter(j=>j>=0&&j<W*H&&Math.abs(X(j)-X(i))<=1)
export const river=i=>X(i)===12
export function z(x,y){
 const hill=10*Math.exp(-((x-1)**2+(y-1)**2)/17), hollow=3.3*Math.exp(-((x-7)**2+(y-6)**2)/4.5)
 return 101.8+Math.abs(x-12)*.52+hill+.19*Math.abs(y-6)-hollow
}
export const elevation=i=>river(i)?100:z(X(i),Y(i))
export const fixed=Object.fromEntries([...Array.from({length:11},(_,x)=>[id(x,6),'old']),[clinic,'clinic'],[id(1,5),'village'],[id(2,5),'village'],[id(1,7),'village'],[id(2,7),'village'],[id(3,7),'village']])
export const tools={
 inspect:['Survey',0,'Select any parcel for its elevation, gradient and access.'],
 road:['9 m street',12,'Drag a street from an existing road. New homes need road frontage.'],
 ave:['18 m avenue',23,'Widen a street or draw an arterial with twice the peak capacity.'],
 bridge:['Bridge',105,'Place on the river with a road on each bank.'],
 home:['Housing',36,'Zone 20 family dwellings per plot. Drag for a group of plots.'],
 shop:['Market',30,'Each market supports 40 household livelihoods.'],
 park:['Park',14,'Reduces runoff and serves homes within a 200 m radius.'],
 school:['School',62,'Keep homes within 350 m of a connected school.'],
 water:['Water tower',54,'Supply 100 families through the shared street corridor.'],
 sewer:['Treatment',70,'One treatment works serves 120 families via the street network.'],
 drain:['Storm drain',7,'Trace a buried drain from the flood hollow H7 to the river outlet M7.'],
 erase:['Remove',0,'Remove a proposed use. A second tap removes underlying drainage. Existing assets are protected.']}
export const stories=[
 ['The missing ambulance','Last July, an ambulance turned back at the flooded underpass. The district has offered land for 60 displaced families. Restore the clinic route before the next cloudburst.'],
 ['The temporary camp','Families are still living in a school courtyard. Move them to serviced housing while keeping the old village intact.'],
 ['The market petition','Vendors lost their shops to bank erosion. Put markets near the resettlement area and preserve the clinic route.'],
 ['A working neighbourhood','Residents need jobs as well as shelter. Plan market capacity before the housing tender closes.'],
 ['The summer shortage','The tanker route is closing. Commission enough local storage for every new household.'],
 ['The dry season','A second housing phase has been approved. Keep water supply accessible during the storm.'],
 ['The river inspection','Untreated discharge threatens the downstream intake. Add wastewater treatment to the master plan.'],
 ['The evening rush','More commuters are using the west gate. Recheck peak traffic and provide treatment capacity.'],
 ['The heat island','Residents report a lack of shaded public spaces. Bring parks within walking distance.'],
 ['Room to breathe','The district wants public space across the full housing layout. A single distant park cannot serve the town.'],
 ['The school walk','The village school is full. Site a new school close to every residential block.'],
 ['A safe term','The new term opens in July. Test whether the school and all essential services stay connected.'],
 ['Across the Mahi','The east bank has been released for housing. Link the first families across the river.'],
 ['The second bank','The bridge must carry a larger commuter peak while keeping the hospital accessible.'],
 ['The industrial shift','Shift workers need housing on both banks. Check bridge traffic before approval.'],
 ['The relief corridor','A stronger storm is forecast. Coordinate utilities and keep neighbourhood services connected.'],
 ['The second crossing','The first bridge needs a closure for repairs. Build an alternative route to every east-bank home.'],
 ['The evacuation drill','Test the plan after removing each bridge in turn. Maintain access to all occupied plots.'],
 ['The regional hub','The district hospital now serves both banks. Avoid an overloaded corridor and provide redundant access.'],
 ['The final hearing','Present a complete two-bank plan. The review board will close each bridge in turn and check storm access, facilities and cost.']]
export function brief(l){
 let n=l||1
 return {name:l?stories[l-1][0]:'Free planning studio',story:l?stories[l-1][1]:'Explore every network without a budget or a scored review.',families:60+20*Math.floor((n-1)/2),rain:65+3*n,budget:l?380+n*94:99999,east:n>=13?20*(1+Math.floor((n-13)/3)):0}
}
export const goal=l=>brief(l).name
export const init=l=>({l,plots:{},pipes:[],tested:false})
export const use=(s,i)=>s.plots[i]||fixed[i]||(river(i)?'river':'land')
export function line(a,b){
 let x=X(a),y=Y(a),p=[a]
 function go(h){let t=h?X(b):Y(b);while((h?x:y)!==t){if(h)x+=Math.sign(t-x);else y+=Math.sign(t-y);p.push(id(x,y))}}
 let h=Math.abs(x-X(b))>=Math.abs(y-Y(b));go(h);go(!h);return p
}
export function footprint(a,b,k){
 if(['road','ave','drain','erase'].includes(k))return line(a,b)
 if(['home','park','shop'].includes(k))return cells.filter(i=>(X(i)-X(a))*(X(i)-X(b))<=0&&(Y(i)-Y(a))*(Y(i)-Y(b))<=0)
 return [b]
}
export function cost(s){return Object.entries(s.plots).reduce((v,[i,k])=>v+tools[k][1]-(fixed[i]==='old'?12:0),0)+s.pipes.length*7}
export function build(s,k,p){
 let next=structuredClone(s),n=0,why=''
 for(let i of p){
 let u=use(next,i)
 if(k==='erase'){if(next.plots[i])delete next.plots[i];else if(next.pipes.includes(i))next.pipes=next.pipes.filter(v=>v!==i);else continue}
 else if(k==='drain'){
 if(i!==out&&river(i)){why='The outfall permit is for M7 only.';continue}
 if(next.pipes.includes(i))continue
 next.pipes.push(i)}
 else if(k==='bridge'?!river(i):river(i)){why='Only a bridge may occupy a river plot.';continue}
 else if(u===k||k==='road'&&u==='old')continue
 else if(u!=='land'&&k!=='bridge'&&!(k==='ave'&&['road','old'].includes(u))){why='Occupied land. Remove proposed buildings first. The village is protected.';continue}
 else if(k==='home'&&grade(i)>8){why='Housing blocked on slopes above the 8% planning limit.';continue}
 else next.plots[i]=k
 n++
 }
 if(cost(next)>brief(s.l).budget)return {error:'Budget exceeded. Shorten the alignment or remove a proposal.'}
 if(!n)return {error:why||'No change. Select an open parcel.'}
 next.tested=false
 return {next,msg:n+' parcels changed · ₹'+(cost(next)-cost(s))+' lakh. '+why}
}
export function grade(i){return Math.max(...near(i).filter(j=>!river(j)).map(j=>Math.abs(elevation(i)-elevation(j))*2),0)}
export const road=k=>['old','road','ave','bridge'].includes(k)
function search(start,pass){
 let prev=new Map()
 if(!pass(start))return prev
 prev.set(start,null)
 for(let i of prev.keys())for(let j of near(i))if(!prev.has(j)&&pass(j))prev.set(j,i)
 return prev
}
function path(prev,i){
 let a=[];for(let j=i;j!=null&&prev.has(j);j=prev.get(j))a.push(j)
 return a.reverse()
}
export function audit(s){
 let b=brief(s.l),g=cells.map(i=>use(s,i)),drained=search(out,i=>s.pipes.includes(i)),up=path(drained,dip)
 let catchment=cells.filter(i=>X(i)>=4&&X(i)<=10&&Y(i)>=3&&Y(i)<=9)
 let C=catchment.reduce((v,i)=>v+({land:.29,park:.16,home:.62,old:.86,ave:.9,road:.78}[g[i]]??.72),0)/catchment.length
 let flow=C*b.rain*catchment.length*.25/360,cap=0
 if(up.length){let S=Math.max(0,(elevation(dip)-100-.4)/((up.length-1)*50));cap=Math.PI*.8**2*.4**(2/3)*Math.sqrt(S)/.015}
 let depth=Math.max(0,flow-cap)*1800/7100
 let closed=cells.filter(i=>Math.abs(X(i)-7)<=2&&Math.abs(Y(i)-6)<=2&&depth-(elevation(i)-elevation(dip))>.15)
 let reach=(skip=-1)=>search(gate,i=>road(g[i])&&!closed.includes(i)&&i!==skip)
 let net=reach(),front=(i,m=net)=>closed.includes(i)?undefined:near(i).find(j=>m.has(j))
 let route=path(net,front(clinic)),lots=k=>cells.filter(i=>g[i]===k),active=k=>lots(k).filter(i=>front(i)!=null)
 let homes=active('home'),households=homes.length*20,east=homes.filter(i=>X(i)>12).length*20
 let stranded=lots('home').filter(i=>!homes.includes(i)),traffic=cells.map(()=>0)
 for(let i of homes)for(let j of path(net,front(i)))traffic[j]+=12
 let ratio=traffic.map((v,i)=>v/(g[i]==='ave'?240:g[i]==='bridge'?180:120)),peak=Math.max(...ratio)
 let covered=(k,d)=>homes.filter(i=>active(k).some(j=>Math.hypot(X(i)-X(j),Y(i)-Y(j))*50<=d)).length*20
 let bridges=lots('bridge'),redundant=bridges.length>=2&&bridges.every(i=>{let m=reach(i);return homes.every(j=>front(j,m)!=null)})
 let checks=[],add=(name,value,ok,fix,focus)=>checks.push({name,value,ok,fix,focus})
 add('Clinic route',route.length?(route.length-1)*50+' m':'Closed',!!route.length,'H7 floods. Lay a continuous storm drain H7–M7 or draw a dry bypass from G7 to I7.',dip)
 add('Families housed',households+' / '+b.families,households>=b.families&&!stranded.length,stranded.length?'Connect the highlighted homes to a dry road.':'Place housing beside a connected road. Each plot accommodates 20 families.',stranded[0]??id(3,5))
 for(let [l,k,title,v] of [[3,'shop','Market jobs',40],[5,'water','Water supply',100],[7,'sewer','Wastewater',120]])if(s.l>=l||!s.l){
 let served=active(k).length*v;add(title,served+' / '+Math.max(b.families,households),served>=Math.max(b.families,households),'Place '+tools[k][0].toLowerCase()+' beside an accessible road. Each facility serves '+v+' families.')}
 if(s.l>=8||!s.l)add('Peak V/C',peak.toFixed(2),peak<=1,'Widen the busiest segment to an 18 m avenue.',ratio.indexOf(peak))
 for(let [l,k,title,d] of [[9,'park','Park access',200],[11,'school','School access',350]])if(s.l>=l||!s.l){
 let count=covered(k,d);add(title,count+' / '+households,count===households&&count>0,'Place a connected '+k+' within '+d+' m of each home.')}
 if(b.east)add('East bank',east+' / '+b.east,east>=b.east,'Span the river and connect housing east of column M.',id(12,5))
 if(s.l>=17)add('Bridge closure',redundant?'Pass':'At risk',redundant,'Connect a second bridge to the road network on both banks.')
 add('Tender cost','₹'+cost(s)+'L',cost(s)<=b.budget,'Reduce road length or revise facilities.')
 const service={planned:lots("home").length*20,water:active("water").length*100,sewer:active("sewer").length*120,green:lots("park").length*.25,park:covered("park",200),school:covered("school",350)}
 return {service,g,net,checks,flow,cap,depth,closed,route,stranded,traffic,ratio,peak,C,drained,up,households,ok:checks.every(v=>v.ok)}
}
