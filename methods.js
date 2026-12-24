(function(root){
'use strict';
const C={},f=x=>Number(x.toPrecision(6)).toString();
function add(id,cat,name,terms,desc,fields,solve){
 C[id]={cat,name,desc,terms,fields:fields.map(([key,label,unit,d,min=.000001,max=1e9])=>({key,label,unit,d,min,max})),run(v){
 let out=[],steps=[];
 function step(title,formula,sub,x,u,why='',show=true){
 if(!Number.isFinite(x))throw Error('Check the input range for '+title);
 let result=f(x)+' '+u;
 steps.push({title,formula,sub,result,why});if(show)out.push({label:title,value:result});return x
 }
 solve(v,step);return {steps,out};
 }}
}
const speed=['V','Design speed','km/h',80,1,250],radius=['R','Radius','m',250],depth=['H','Depth','m',4],width=['b','Width','m',3],Q=['Q','Discharge','m³/s',.15],load=['P','Service load','kN',900],flow=['Q','Daily flow','m³/day',110];
add('delta','Irrigation','Duty and delta',['irrigation duty','irrigation delta','base period'],'Assumes continuous flow over the base period. Use duty and discharge at the same location.',[['B','Base period','days',120],['D','Duty','ha/cumec',1800],Q],({B,D,Q},s)=>{
s('Water depth','Δ = 8.64 B / D','8.64 × '+B+' / '+D,8.64*B/D,'m','One cumec supplies 86,400 m³ per day. One hectare covers 10,000 m².');
s('Irrigated area','A = D Q',D+' × '+Q,D*Q,'ha')});
add('pump','Hydraulics','Pump power',['pump power','pump input power'],'Water at 1,000 kg/m³. Total head must include static lift and losses. Use combined motor and pump efficiency.',[Q,['H','Total head','m',30],['e','Efficiency','%',75,.01,100]],({Q,H,e},s)=>{
let p=s('Hydraulic power','P = 9.81 Q H','9.81 × '+Q+' × '+H,9.81*Q*H,'kW');
s('Input power','Pin = P / (η/100)',f(p)+' / '+e+' × 100',100*p/e,'kW','Confirm the duty point against the manufacturer’s pump curve.')});
add('rankine','Geotechnical','Active earth pressure',['active earth pressure','rankine pressure'],'Rankine active state with dry cohesionless soil, horizontal backfill and smooth vertical wall. No surcharge or groundwater.',[depth,['g','Unit weight','kN/m³',18],['a','Friction angle','degrees',30,0,60]],({H,g,a},s)=>{
let t=Math.sin(a*Math.PI/180),k=s('Active coefficient','Ka = (1 − sin φ)/(1 + sin φ)','φ = '+a+'°',(1-t)/(1+t),'');
s('Resultant thrust','Pa = Ka γ H² / 2',f(k)+' × '+g+' × '+H+'² / 2',k*g*H*H/2,'kN/m','The pressure varies linearly with depth.');
s('Above base','z = H / 3',H+' / 3',H/3,'m')});
add('pad','Geotechnical','Square footing area',['footing area','required footing width'],'Concentric service loading only. Use gross allowable bearing pressure with a gross load including footing weight and overburden. Settlement and structural checks are separate.',[load,['q','Allowable pressure','kPa',180]],({P,q},s)=>{
let A=s('Bearing area','A = P/q',P+' / '+q,P/q,'m²');
s('Minimum side','B = √A','√'+f(A),Math.sqrt(A),'m','Round up before checking bearing stress again.')});
add('settle','Environmental','Sedimentation tank area',['sedimentation tank area','surface overflow rate'],'Ideal continuous-flow basin. Enter the design surface loading at the specified flow. Check short-circuiting, solids and peak flow separately.',[flow,['r','Surface overflow rate','m/day',25],depth],({Q,r,H},s)=>{
let A=s('Plan area','A = Q / SOR',Q+' / '+r,Q/r,'m²');
s('Water volume','V = A H',f(A)+' × '+H,A*H,'m³');
s('Detention time','t = 24 V / Q','24 × '+f(A*H)+' / '+Q,24*A*H/Q,'h')});
add('transition','Transportation','Transition curve length',['transition curve','rate of change of centrifugal acceleration'],'Comfort criterion from a tangent to a circular curve. Check runoff, minimum length and applicable IRC criteria separately.',[speed,radius,['j','Allowable jerk','m/s³',.5]],({V,R,j},s)=>{
let v=s('Travel speed','v = V / 3.6',V+' / 3.6',V/3.6,'m/s');
s('Comfort length','L = v³ / (R C)',f(v)+'³ / ('+R+' × '+j+')',v**3/(R*j),'m','C is the allowable rate of change of lateral acceleration.')});
add('earth','Surveying','Earthwork by average end area',['average end area','earthwork volume'],'Use two consecutive cross sections of like sign. Split cut and fill at the zero crossing.',[['A','Start area','m²',12,0],['B','End area','m²',18,0],['L','Interval','m',30]],({A,B,L},s)=>{
let a=s('Mean area','A = (A₁ + A₂)/2','('+A+' + '+B+') / 2',(A+B)/2,'m²');
s('Volume','V = A L',a+' × '+L,a*L,'m³')});
add('pert','Construction','PERT activity duration',['pert','optimistic time'],'One activity with three duration estimates. A full critical path requires network dependencies.',[['a','Optimistic time','days',2,0],['b','Most likely time','days',5,0],['c','Pessimistic time','days',8,0]],({a,b,c},s)=>{
if(a>b||b>c)throw Error('Expected optimistic ≤ most likely ≤ pessimistic. Check the three estimates.');
s('Expected duration','te = (a + 4m + b)/6','('+a+' + 4 × '+b+' + '+c+')/6',(a+4*b+c)/6,'days');
s('Variance','σ² = [(b − a)/6]²','[('+c+' − '+a+') / 6]²',((c-a)/6)**2,'days²')});
add('steelgross','Steel','Gross section yielding',['gross section yielding','gross yielding'],'Axial tension under IS 800:2007 clause 6.2. Verify the partial factor. Rupture, block shear and connections can govern.',[['A','Gross area','mm²',2200],['fy','Yield strength','MPa',250],['g','Partial factor','',1.1,1,5]],({A,fy,g},s)=>{
s('Yield resistance','Tdg = Ag fy / (1000 γm0)',A+' × '+fy+' / (1000 × '+g+')',A*fy/(1000*g),'kN','Division by 1,000 converts N to kN.')});
add('boqline','Estimation','Rate analysis',['rate analysis','unit cost'],'One BOQ item. Enter costs for a single unit. Markup is applied to the direct subtotal and excludes tax.',[['m','Material cost','₹',4500,0],['l','Labour cost','₹',800,0],['p','Plant cost','₹',350,0],['r','Markup','%',10,0],['n','Quantity','',12]],({m,l,p,r,n},s)=>{
let d=s('Direct cost','D = M + L + P',[m,l,p].join(' + '),m+l+p,'₹');
let u=s('Unit rate','U = D (1 + r/100)',d+' × (1 + '+r+'/100)',d*(1+r/100),'₹');
s('Item amount','C = U N',f(u)+' × '+n,u*n,'₹')});
add('filters','Environmental','Filter area',['filter area','filtration rate'],'Uniform loading on operating filters. Enter hours online per day excluding downtime. Standby units and backwash demand are separate.',[flow,['r','Filtration rate','m/h',5],['t','Operating hours','h',20,.1,24]],({Q,r,t},s)=>{
let q=s('Hourly demand','q = Q / t',Q+' / '+t,Q/t,'m³/h');
s('Online area','A = q / v',f(q)+' / '+r,q/r,'m²')});
add('canal','Irrigation','Trapezoidal canal flow',['canal flow','trapezoidal canal'],'Steady uniform open-channel flow in SI units. Enter side slope as horizontal distance per unit vertical rise.',[width,depth,['z','Side slope','',1.5,0],['n','Manning roughness','',.025,.001,.5],['S','Bed slope','m/m',.0004,.00000001,1]],({b,H,z,n,S},s)=>{
let A=s('Flow area','A = (b + zy)y','('+b+' + '+z+' × '+H+') × '+H,(b+z*H)*H,'m²');
let P=s('Wetted perimeter','P = b + 2y√(1 + z²)',b+' + 2 × '+H+' × √(1 + '+z+'²)',b+2*H*Math.hypot(1,z),'m','',false);
let v=s('Velocity','v = (A/P)^(2/3) √S / n','('+f(A)+' / '+f(P)+')^(2/3) × √'+S+' / '+n,(A/P)**(2/3)*Math.sqrt(S)/n,'m/s');
s('Discharge','Q = A v',f(A)+' × '+f(v),A*v,'m³/s','Check freeboard, erosion and silting criteria independently.')});
if(typeof module==='object')module.exports=C;else root.MoreMethods=C;
})(globalThis);
