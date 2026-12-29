import {box,fmt} from './geometry.mjs'
export const roles=['Outline','Room','Bedroom','Accessible bedroom','Living','Dining','Kitchen','Toilet','Stair','Parking','Door','Window','Hall','Shop','Classroom','Office','Courtyard','Tank','Road','Drain','Solar','Column','Beam','Footing','Rebar','Furniture','Wall','Site','Section','Elevation','Pipe','Electrical','Fixture','Slab']
export const roomTypes=['Room','Bedroom','Accessible bedroom','Living','Dining','Kitchen','Toilet','Stair','Hall','Shop','Classroom','Office','Tank']
export const titles=['CAD Trainee','Junior Drafting Engineer','Civil CAD Designer','Structural Drafting Specialist','Senior Design Engineer','Design Consultancy Owner']
// Scenario figures are training constraints, not design specifications.
const jobs=[
 ['Survey control','Mahi survey team','Ganoda','Set out a 6 × 4 m instrument pad. The surveyor needs a closed outline and its two dimensions.',10,8,2,{Outline:[1,4,6]},2],
 ['Garden room','A. Jain','Banswara','A quiet study needs daylight and a measured entrance. Keep the protected tree.',12,10,5,{Room:[1,3,4],Door:[1,.9],Window:[1,1.2]},1],
 ['Starter home','R. Patel','Ghatol','Fit a compact starter home on a clipped corner plot. Give the bedroom, living room and kitchen exterior windows. Connect all rooms by doors to an outside entrance.',14,12,15,{Bedroom:[1,3,3],Kitchen:[1,2,2.5],Living:[1,3,3.5],Toilet:[1,1.2,1.8],Door:[4,.8],Window:[3,1]},2],
 ['Sharma Family Residence','Mr Sharma','Banswara, Rajasthan','Five of us will live here. My parents need a ground-floor bedroom with an accessible approach. We need daylight, natural ventilation, one car space and a stair reserve for a future upper floor. Please keep the cost within ₹25 lakh.',15.24,9.144,25,{'Accessible bedroom':[1,3,3.3],Bedroom:[1,2.7,3],Living:[1,3,3.3],Kitchen:[1,2.1,2.4],Dining:[1,2.2,2.4],Toilet:[2,1.2,1.8],Parking:[1,2.4,4.8],Stair:[1,1.6,3],Door:[9,.8],Window:[4,1]},2],
 ['Two-level residence','P. Rao','Kushalgarh','Plan ground and first floor rooms around matching stair reserves. Include at least one bedroom upstairs.',16,13,48,{Living:[1,3,4],Kitchen:[1,2.4,3],Bedroom:[2,3,3],Stair:[2,2,3.5]},3],
 ['Stair study','Campus estates','Udaipur','Reserve a stair enclosure and show ten evenly spaced parallel tread lines at 280 mm pitch on the plan. Dimension the enclosure.',6,6,3,{Stair:[1,2,3]},2],
 ['Column setting out','Structures lead','Dungarpur','Transfer the checked column schedule and location coordinates to a plan. No sizing decisions are authorised.',24,18,65,{Column:[4]},2],
 ['Beam framing','Structures lead','Udaipur','Draft the issued beam extents on the framing sheet. Match the checked coordinates.',24,18,60,{Beam:[3]},2],
 ['Isolated footing','Foundation team','Sagwara','Draft the approved footing footprint and column position. Check offsets against the issue sheet.',8,8,6,{Footing:[1],Column:[1]},2],
 ['Reinforcement detail','Detailing lead','Banswara','Trace the issued bar centreline schedule. Include the listed diameters. Do not infer reinforcement from architecture.',12,8,8,{Rebar:[3]},2],
 ['Street elevation','Heritage shop','Bundi','Show a 7 m wide frontage, a 3.6 m facade and two window outlines inside the facade.',12,8,12,{Elevation:[1,3.6,7],Window:[2,1,1.2]},2],
 ['Longitudinal section','Community trust','Pratapgarh','Show a full building section 9 m long by 4 m high. Indicate floor and ceiling datums 3 m apart.',13,7,10,{Section:[1,4,9]},2],
 ['Corner shop','Mahi Retail','Banswara','Keep the corner splay clear. Provide a shop, staff toilet and off-street parking.',15,12,25,{Shop:[1,4,6],Toilet:[1,1.4,2],Parking:[1,2.5,5]},2],
 ['Primary school','Learning trust','Partapur','Plan three classrooms and a safe open courtyard, clear of the existing building.',35,24,95,{Classroom:[3,5,7],Courtyard:[1,6,8],Toilet:[2,1.5,2]},3],
 ['Apartment court','Cooperative society','Udaipur','Arrange four units around a shared courtyard. Reserve two independent stair cores.',40,26,160,{Room:[4,5,7],Courtyard:[1,6,7],Stair:[2,2,4]},3],
 ['Highway section','Works division','Ghatol','Show a 7 m carriageway between 1.5 m shoulders in section. Use three adjacent Road rectangles and dimension all widths.',18,8,36,{Road:[3,.15,1.5]},3],
 ['Irrigation canal','Water users group','Garhi','Draw an open trapezoidal channel section. Bed 3 m, depth 1.5 m and side slopes 1.5 horizontal to 1 vertical.',14,7,32,{Drain:[1]},2],
 ['Rainwater storage','Housing society','Banswara','Reserve a 5 × 3 m tank footprint with an inlet pipe and two dimensions. This is a coordination drawing.',12,9,8,{Tank:[1,3,5],Pipe:[1,1]},2],
 ['Culvert general arrangement','Highways lead','Anandpuri','Reproduce the approved opening and roadway outlines from the issued general arrangement. No design loads are assumed.',20,10,55,{Section:[1],Road:[1]},3],
 ['Mahi township','District planning board','Mahi Nagar','Coordinate a residential group with a school, road corridor, drainage, rainwater tank and a solar zone outside building footprints.',60,50,240,{Room:[4,5,6],Road:[1,6,40],Drain:[1,18],Tank:[1,3,5],Solar:[1,4,5],Classroom:[2,5,6]},4]]
export function job(n){
 let [title,client,place,story,w,h,budget,req,dims]=jobs[n-1]
 let site=box([0,0],[w,h]);if([3,13,20].includes(n))site=[[0,0],[w-3,0],[w,3],[w,h],[0,h]]
 return {title,client,place,story,w,h,budget,req,dims,n,site,verified:[7,8,9,10,19].includes(n),due:30+5*n,fee:2000+n*850,road:n===4?9.144:6,obstacles:n===2?[[2,8,1,'Tree']]:n===14?[[7,7,3,'Existing structure']]:[]}
}
export const jobsList=jobs.map((_,i)=>job(i+1))
export const phases=['Site clearance','Survey & setting out','Excavation','PCC','Foundation reinforcement','Foundation concrete','Columns','Plinth beams','Backfill','Formwork','Slab reinforcement','Concrete & curing','Masonry','Services','Plaster','Flooring','Painting','Openings','External development','Completion']
export function taskText(j,u=1){
 let unit=u===.3048?'ft':'m',c=v=>fmt(v/u)
 return Object.entries(j.req).map(([k,[n,a,b]])=>n+' × '+k+(a?' · ≥ '+c(a)+(b?' × '+c(b):'')+' '+unit:'')).concat(j.dims+' measured dimensions').join('\n')
}
export function newDoc(code,name){
 let n=code.startsWith('job-')?Number(code.slice(4)):0,j=n?job(n):null
 return {code,name:name||j?.title||'Untitled',n,site:j?.site||null,units:n===4?'ft':'m',floor:0,layer:'Plan',layers:{Plan:'#eaf3ff',Openings:'#75dec4',Notes:'#f2b66f',Structure:'#c9a0fd'},hidden:[],entities:[],rev:[],rates:{},mode:'Beginner',status:'Draft',score:0}
}
export const draftTerms='Work in metres unless display units differ. All dimensions on the assignment are exercise minima unless an exact value is stated. Survey, deadlines, fees, and tender budgets are fictional. Check local bylaws and current standards independently.'


// Synthetic reference coordinates for optional drafting-only labs.
// No design loads, capacities, detailing rules or construction specifications.
export const labSheets={
 7:[[1,1],[1,5],[6,1],[6,5]].map(([x,y])=>['Column',x,y,x+.4,y+.4]),
 8:[1,5,9].map(y=>['Beam',1,y,8,y+.3]),
 9:[['Footing',2,2,4,4],['Column',2.8,2.8,3.2,3.2]],
 10:[1,2,3].map(y=>['Rebar',1,y,5,y,10]),
 19:[['Section',4,1,7,3],['Road',1,4,11,4.5]]
}

