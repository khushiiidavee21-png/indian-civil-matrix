
(function(root){
const S=typeof module==='object'?require('./smart-engine'):root.SmartCivil;
const old={...S},topics={},f=n=>Number(n.toPrecision(7)).toString(),out=(label,n,u)=>({label,value:f(n)+' '+u}),step=(title,why,formula,sub,result)=>({title,why,formula,sub,result});
const field=(key,label,unit,pattern,min=.000001,max=1e9)=>({key,label,unit,pattern,min,max});
function add(key,name,sample,desc,fields,run,cat='Engineering Mechanics'){
 topics[key]={name,fields,desc,cat,run};S.samples[key]=sample;S.C[key]=topics[key]
}
const windCat='Wind & earthquake',W=field('W','Total seismic weight W','kN','seismic weight|total weight|W'),speed=field('V','Wind speed at height Vz','m/s','wind speed|speed|Vz|V_z',0,200);
function pressure(V){
 const p=.6*V*V;
 return {steps:[step('Calculate wind pressure','The velocity pressure varies with the square of speed. The factor 0.6 corresponds to an assumed air density of 1.2 kg/m³.','p(z) = 0.6 × V(z)²',`0.6 × ${f(V)}² = 0.6 × ${f(V*V)}`,`${f(p)} N/m²`),step('Convert to engineering units','One kilonewton equals 1,000 newtons. The loaded area unit stays the same.','p (kN/m²) = [p (N/m²)|1000]',`[${f(p)}|1000]`,`${f(p/1000)} kN/m²`)],out:[out('Wind pressure',p/1000,'kN/m²')]}
}
add('velocityP','Wind pressure at height','Calculate wind pressure at a design wind speed of 40 m/s.','Use the speed at the required height. This is velocity pressure before design factors or surface coefficients.',[speed],v=>pressure(v.V),windCat);
add('windFactors','Wind pressure from basic speed','Find wind pressure for basic wind speed 44 m/s, k1 = 1, k2 = 1.05, k3 = 1 and k4 = 1.','Enter verified site factors. Use Advanced Design for pressure factors and net surface forces.',[field('Vb','Basic wind speed Vb','m/s','basic wind speed|basic speed|Vb',1,150),...['Risk','Terrain and height','Topography','Importance'].map((x,i)=>field('k'+(i+1),x+' factor k'+(i+1),'','k'+(i+1),.01,5))],({Vb,k1,k2,k3,k4})=>{
 const V=Vb*k1*k2*k3*k4,r=pressure(V);r.steps.unshift(step('Find wind speed at height','Apply the supplied site factors to basic speed before calculating pressure.','Vz = Vb × k₁ × k₂ × k₃ × k₄',`${Vb} × ${k1} × ${k2} × ${k3} × ${k4}`,f(V)+' m/s'));return r
},windCat);
function base(A,W){return {steps:[step('Compute horizontal base shear','The horizontal coefficient gives the fraction of seismic weight acting as the equivalent lateral force. Use weight in kN, not mass in kg.','Vᵦ = Aₕ × W',`${f(A)} × ${W}`,f(A*W)+' kN')],out:[out('Base shear',A*W,'kN')]}}
add('baseAh','Base shear from coefficient','Calculate base shear for seismic weight 8000 kN and Ah = 0.06.','Equivalent static calculation with a given horizontal coefficient. Check its applicability separately.',[W,field('Ah','Horizontal coefficient Ah','','horizontal coefficient|seismic coefficient|Ah|A_h',.000001,5)],v=>base(v.Ah,v.W),windCat);
add('baseSpec','Base shear from spectrum','Find seismic base shear for seismic weight 8000 kN, Z = 0.16, I = 1.5, R = 5 and Sa/g = 2.5.','Illustrative equivalent static method. Verify the applicable seismic standard, spectrum, period, minimum forces and method eligibility independently.',[W,field('Z','Zone factor Z','','zone factor|Z',.001,1),field('I','Importance factor I','','importance factor|I',.01,5),field('R','Response reduction factor R','','response reduction factor|R',.01,10),field('Sa','Spectral ratio Sa/g','','spectral ratio|Sa/g|Sa',.001,20)],({W,Z,I,R,Sa})=>{
 const A=Z*I*Sa/(2*R),r=base(A,W);r.steps.unshift(step('Find the horizontal coefficient','Combine the zone factor, importance, response reduction and spectral acceleration ratio. All four factors are dimensionless.','Aₕ = [Z × I × (Sa/g)|2 × R]',`[${Z} × ${I} × ${Sa}|2 × ${R}] = [${f(Z*I*Sa)}|${f(2*R)}]`,f(A)));return r
},windCat);
const L=field('L','Span L','m','effective span|span|length|L'),P=field('P','Downward point load P','kN','point load|central load|P'),uniform='Simply supported beam with a full-span downward UDL only. Positive moment denotes sagging.';
add('udlSimple','Beam with full-span UDL','A simply supported beam of span 5 m carries a UDL of 20 kN/m. Find reactions and maximum bending moment.',uniform,[L,field('w','Uniform load w','kN/m','UDL|uniformly distributed load|w')],({L,w})=>{
 let F=w*L,R=F/2,M=w*L*L/8;
 return {out:[out('Each reaction',R,'kN'),out('Maximum moment',M,'kN·m')],steps:[
 step('Replace the distributed load','For equilibrium, replace the rectangular load diagram by its area acting at midspan.','W = w × L',`${w} × ${L}`,`${f(F)} kN at ${f(L/2)} m from A`),
 step('Calculate support reactions','The load is symmetric. Each support carries half of the total vertical load.','Rₐ = Rᵦ = [wL|2]',`[${w} × ${L}|2] = [${f(F)}|2]`,f(R)+' kN upward at each support'),
 step('Locate the maximum moment','The shear changes sign where the upward reaction equals the accumulated load wx.','V(x) = Rₐ − wx = 0',`x = [${f(R)}|${w}]`,f(L/2)+' m from A'),
 step('Calculate the maximum bending moment','At the centre, take moments of the reaction and the UDL on the left half. This gives the full-span UDL formula.','Mₘₐₓ = [wL²|8]',`[${w} × ${L}²|8] = [${f(w*L*L)}|8]`,f(M)+' kN·m at midspan')]}
});
add('pointSimple','Beam with a point load','A simply supported beam of span 6 m carries a point load of 30 kN at 2 m from A. Find reactions and maximum bending moment.','One vertical point load between simple supports. Measure a from the left support A.',[L,P,field('a','Distance a from A','m','at|distance|a')],({L,P,a})=>{
 if(a>=L)throw Error('Distance from A must be greater than zero and shorter than the beam span.');
 const B=P*a/L,A=P-B;
 return {steps:[step('Take moments about A','The reaction at A has no lever arm about A. Balance the moment of the load with the right reaction.','Rᵦ = [Pa|L]',`[${P} × ${a}|${L}] = [${f(P*a)}|${L}]`,f(B)+' kN upward'),step('Balance vertical forces','The two reactions together must carry the entire applied load.','Rₐ = P − Rᵦ',`${P} − ${f(B)}`,f(A)+' kN upward'),step('Find peak bending moment','Shear changes sign at the point load, so take moments there.','Mₘₐₓ = Rₐ × a',`${f(A)} × ${a}`,f(A*a)+' kN·m')],out:[out('Reaction at A',A,'kN'),out('Reaction at B',B,'kN'),out('Maximum moment',A*a,'kN·m')]}
});
const angle=field('theta','Angle θ','°','angle|inclination|theta|θ',0,180);
add('forces','Resultant of two forces','Find the resultant of two forces F1 = 30 N and F2 = 40 N with angle 90° between them.','Two concurrent forces. Take F₁ as the positive x axis and measure the included angle anticlockwise.',[field('F1','First force F₁','N','F1|first force'),field('F2','Second force F₂','N','F2|second force'),angle],({F1,F2,theta})=>{
 const t=theta*Math.PI/180,x=F1+F2*(theta===90?0:Math.cos(t)),y=theta===180?0:F2*Math.sin(t),R=Math.hypot(x,y),a=Math.atan2(y,x)*180/Math.PI;
 return {steps:[step('Resolve horizontally','The first force lies entirely along x. Add the horizontal part of the second force.','ΣFx = F₁ + F₂ cos θ',`${F1} + ${F2} cos ${theta}°`,f(x)+' N'),step('Resolve vertically','Only the second force has a vertical component.','ΣFy = F₂ sin θ',`${F2} sin ${theta}°`,f(y)+' N'),step('Combine the perpendicular components','Use the Pythagorean theorem for the magnitude.','R = √(ΣFx² + ΣFy²)',`√((${f(x)})² + (${f(y)})²)`,f(R)+' N'),...(R?[step('Find direction','The two-argument inverse tangent preserves the quadrant.','α = atan2(ΣFy, ΣFx)',`atan2(${f(y)}, ${f(x)})`,f(a)+'° from F₁')]:[])],out:[out('Resultant',R,'N'),R?out('Direction from F₁',a,'°'):{label:'Direction',value:'Undefined for zero force'}]}
});
add('slopeF','Friction on an inclined plane','A block of weight 500 N rests on an inclined plane at angle 30° with coefficient of static friction 0.4. Check whether it slips.','Block initially at rest under its own weight, with no other applied forces. This checks onset of sliding only.',[field('G','Block weight W','N','weight|W'),{...angle,max:89.99},field('mu','Static friction coefficient μ','','coefficient of static friction|coefficient of friction|μ|mu',0,5)],({G,theta,mu})=>{
 const N=G*Math.cos(theta*Math.PI/180),T=G*Math.sin(theta*Math.PI/180),F=mu*N,verdict=Math.abs(T-F)<=G*1e-12?'At limiting equilibrium':T>F?'Slides down the plane':'Static friction holds';
 return {steps:[step('Calculate normal reaction','Only the weight component perpendicular to the plane presses the surfaces together.','N = W cos θ',`${G} cos ${theta}°`,f(N)+' N'),step('Find the downslope pull','The parallel component tends to slide the block downhill.','T = W sin θ',`${G} sin ${theta}°`,f(T)+' N'),step('Check available resistance','Static friction adjusts up to this limit. Sliding begins if the downslope pull exceeds it.','Fₘₐₓ = μN',`${mu} × ${f(N)}`,f(F)+' N'),step('Compare demand and resistance','Positive reserve means static friction can balance the downslope force.','Reserve = Fₘₐₓ − T',`${f(F)} − ${f(T)}`,f(F-T)+' N')],out:[{label:'Sliding check',value:verdict}]}
});
add('momentF','Moment of a force','Find the moment of a force of 200 N acting at a perpendicular distance of 0.75 m from pivot O.','Magnitude only. Use the shortest distance from the pivot to the line of action.',[field('F','Force F','N','force|F'),field('d','Perpendicular distance d','m','perpendicular distance|lever arm|d',0)],({F,d})=>({steps:[step('Take moments about O','The turning effect equals force times the perpendicular lever arm.','|Mₒ| = F × d',`${F} × ${d}`,f(F*d)+' N·m')],out:[out('Moment magnitude',F*d,'N·m')]}));

const dim=(k,name)=>field(k,name,'m',name.toLowerCase()),length=dim('length','Length'),breadth=dim('breadth','Width'),depth=dim('depth','Depth'),height=dim('height','Height');
const areaStage=(a,b,labels)=>step('Calculate the net face area','Multiply the perpendicular dimensions of the rectangular face.','A = '+labels,`${a} × ${b}`,f(a*b)+' m²');
for(const tank of [true,false]){
 const key=tank?'rectTank':'excavation';
 add(key,tank?'Rectangular tank capacity':'Excavation volume',tank?'Find tank capacity for internal length 4 m, width 3 m and water depth 2 m.':'Find excavation volume for length 10 m, width 2 m and depth 1.5 m.',tank?'Use internal dimensions and working water depth. Exclude freeboard.':'Uniform rectangular excavation with vertical sides. Allow separately for slopes and bulking.',[length,breadth,depth],({length:a,breadth:b,depth:d})=>{
 const V=a*b*d;
 return {steps:[areaStage(a,b,'L × B'),step('Calculate volume','The cross-section is constant throughout the depth.','V = A × D',`${f(a*b)} × ${d}`,f(V)+' m³'),...(tank?[step('Convert to litres','One cubic metre contains 1,000 litres.','Capacity = V × 1000',`${f(V)} × 1000`,f(V*1000)+' L')]:[])],out:[out('Volume',V,'m³'),...(tank?[out('Capacity',V*1000,'L')]:[])]}
 },'Estimation')
}
add('plasterQty','Plaster quantity','Calculate plaster volume for length 6 m, height 3 m and thickness 12 mm.','One rectangular face without openings. Reports wet volume only.',[length,height,field('thickness','Plaster thickness','mm','thickness',.1,200)],({length:a,height:b,thickness:t})=>({steps:[areaStage(a,b,'L × H'),step('Convert thickness to metres','All dimensions must use the same unit.','t = [thickness in mm|1000]',`[${t}|1000]`,f(t/1000)+' m'),step('Calculate wet mortar','Spread the specified thickness over the face.','V = A × t',`${f(a*b)} × ${f(t/1000)}`,f(a*b*t/1000)+' m³')],out:[out('Wet mortar volume',a*b*t/1000,'m³')]}),'Estimation');
add('brickQty','Brick quantity','Estimate brick quantity for length 5 m, height 3 m, wall thickness 0.2 m, brick rate 500 and wastage 5%.','Use net wall dimensions and a verified laid-brick count per cubic metre including joints. No opening deductions.',[length,height,dim('thick','Wall thickness'),field('count','Bricks per m³','','bricks per m³|brick rate',1,5000),field('waste','Wastage','%','wastage',0,100)],({length:a,height:b,thick:t,count:c,waste:w})=>{
 const V=a*b*t,N=V*c,T=N*(100+w)/100;
 return {steps:[step('Find wall volume','Use the net masonry dimensions.','V = L × H × t',`${a} × ${b} × ${t}`,f(V)+' m³'),step('Estimate laid bricks','The consumption rate already includes mortar joints.','N = V × rate',`${f(V)} × ${c}`,f(N)+' bricks'),step('Allow for waste','Add the specified percentage, then round up to a whole brick.','Order = N × (1 + wastage / 100)',`${f(N)} × ${f(1+w/100)} = ${f(T)}`,Math.ceil(Number(T.toPrecision(14)))+' bricks')],out:[out('Order quantity',Math.ceil(Number(T.toPrecision(14))),'bricks')]}
},'Estimation');


function detect(s){
 if(/brick quantity|brick count/i.test(s))return 'brickQty';
 if(/plaster volume|plaster quantity/i.test(s))return 'plasterQty';
 if(/tank capacity|rectangular tank/i.test(s)&&!/circular|cylindrical/i.test(s))return 'rectTank';
 if(/excavation volume/i.test(s))return 'excavation';

 if(/wind (?:pressure|speed)/i.test(s)&&!/wind force|net pressure|Cpe|Cpi|Kd\b|Ka\b|Kc\b/i.test(s))return /basic|Vb\b|k[1-4]/i.test(s)?'windFactors':'velocityP';
 if(/base shear/i.test(s)&&!/storey|floor distribution/i.test(s))return /A_?h\b|horizontal coefficient|seismic coefficient/i.test(s)?'baseAh':'baseSpec';
 if(/simply supported/i.test(s)&&!/design|reinforc|RCC|deflection|partial|varying|cantilever|multiple|two point|overhang/i.test(s)){
 let u=/UDL|uniformly distributed/i.test(s),p=/point load|central load/i.test(s);if(u!==p)return u?'udlSimple':'pointSimple'}
 if(/resultant.*(?:forces|F1)/i.test(s))return 'forces';
 if(/inclined plane/i.test(s)&&/friction/i.test(s))return 'slopeF';
 if(/moment of (?:a |the )?force|lever arm/i.test(s))return 'momentF'
}
function extract(k,s){
 if(!topics[k])return old.extract(k,s);
 s=s.replace(/−/g,'-').replace(/₁/g,'1').replace(/₂/g,'2').replace(/₃/g,'3').replace(/₄/g,'4').replace(/ₕ/g,'h').replace(/(\d),(?=\d{3}\b)/g,'$1');
 let values={};for(const a of topics[k].fields){
 const re=new RegExp('(?:^|[^a-z0-9])(?:'+a.pattern+')(?![a-z0-9])\\s*(?:(?:of|is|=|:)\\s*)?([+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+))\\s*(kN\\s*\\/\\s*m|N\\s*\\/\\s*m|kN|N|km\\/h|m\\/s|mm|cm|m|°|degrees?|deg|%)?(?![a-z])','gi');
 const hits=[...s.matchAll(re)],source=hits[0]?.[0]?.trim()||'';let val=null;
 if(!hits.length&&a.unit&&a.key!=='a'){
 const pattern=a.unit==='°'?'°|degrees?':a.unit==='m'?'m(?![a-z²³/])':a.unit==='kN'?'kN(?![a-z/])':a.unit;
 const match=[...s.matchAll(new RegExp('([+-]?[0-9]*[.]?[0-9]+)\\s*(?:'+pattern+')\\s*(?:of\\s+)?(?:'+a.pattern+')(?![a-z])','gi'))];
 if(match.length===1)val=Number(match[0][1])
 }
 if(hits.length===1){
 const unit=(hits[0][2]||'').toLowerCase().replace(/\s/g,''),target=a.unit.toLowerCase(),x=Number(hits[0][1]);
 if(unit===target||target==='°'&&/^deg/.test(unit))val=x;
 else if(unit==='kn'&&target==='n')val=x*1000;else if(unit==='n'&&target==='kn'||unit==='n/m'&&target==='kn/m'||unit==='mm'&&target==='m')val=x/1000;
 else if(unit==='cm'&&target==='m')val=x/100;else if(unit==='km/h'&&target==='m/s')val=x/3.6;
 }
 values[a.key]={value:val,status:val===null?'Enter or verify manually':'Detected',source}
 }return values
}
function classify(s){const k=detect(s);return k?{kind:'tool',key:k,candidates:[k],values:extract(k,s)}:old.classify(s)}
function evaluate(k,v){if(!topics[k])return old.evaluate(k,v);for(const a of topics[k].fields)if(!Number.isFinite(v[a.key])||v[a.key]<a.min||v[a.key]>a.max)throw Error(`${a.label} must be between ${a.min} and ${a.max} ${a.unit}.`);return topics[k].run(v)}
Object.assign(S,{detect,classify,extract,evaluate,topics});
if(typeof module==='object')module.exports=S;else root.Worked=S;
})(typeof window==='object'?window:globalThis);


if(typeof window!=='undefined'){
window.writeSolution=function(sol,key,c,q,v,r){
 const S=window.SmartCivil,items=sol.worksheet=[],data=S.topics[key],n=val=>Number(val.toPrecision(6)),box=document.createElement('section');box.className='paperSheet';sol.append(box);
 function line(type,text){
 if(!text)return;
 const el=document.createElement(({step:'h4',heading:'h3'})[type]||'p');el.className='sheet-'+type;el.textContent=text;box.append(el);items.push({type,text})
 }
 function graphic(svg,label){
 const wrap=document.createElement('div');wrap.className='sheetArt';wrap.innerHTML=svg;
 let el=wrap.firstElementChild;el.setAttribute('aria-label',label);el.setAttribute('role','img');box.append(wrap);items.push({type:'image',el})
 }
 function equation(t,type){
 if(!t)return;if(!data||!t.includes('[')){line(type,t);return}
 const ctx=document.createElement('canvas').getContext('2d');ctx.font='18px Georgia,serif';
 let x=12,body='';for(let part of t.split(/(\[[^\]]+\])/).filter(Boolean)){
 let frac=part.startsWith('['),str=frac?part.slice(1,-1).split('|'):[part],w=Math.max(...str.map(s=>ctx.measureText(s).width))+14;
 const put=(s,y)=>`<text x="${x+w/2}" y="${y}" text-anchor="middle">${s}</text>`;
 body+=frac?put(str[0],21)+`<path d="M${x} 29h${w}" stroke="#6e233e" stroke-width="1.4"/>`+put(str[1],49):put(part,35);x+=w+2
 }
 graphic(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 60" width="580" height="60"><rect width="580" height="60" fill="#fff7eb" rx="6"/><g font-family="Georgia,serif" font-size="18" fill="#491a30">${body}</g></svg>`,t.replaceAll('[','(').replaceAll(']',')').replaceAll('|',' / '))
 }
 const fig=()=>{
 if(!data)return;
 const path=(d,fill='none',w=2)=>`<path d="${d}" fill="${fill}" stroke="#702844" stroke-width="${w}" stroke-linejoin="round"/>`,label=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="15" fill="#4f2032" font-family="Arial,sans-serif">${t}</text>`,arrow=(x,y,X,Y)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="#b85828" stroke-width="2.6" marker-end="url(#tip)" fill="none"/>`;
 let d='';
 if(data.cat==='Estimation'){
 let a=v.length,b=v.height||v.breadth,d1=v.depth||v.thick;
 d=path('M151 55H356V137H151Z','#f5dcc8')+path('M151 55l68-33h205l-68 33Z','#fff2d9')+path('M356 55l68-33v82l-68 33Z','#db9e82')+label(252,158,a+' m')+label(109,99,(v.height||d1)+' m')+label(466,64,v.thickness?v.thickness+' mm':(v.breadth||d1)+' m');
 if(key==='brickQty')d+=path('M151 76H356 M151 97H356 M151 118H356 M190 55V76 M250 55V76 M310 55V76 M215 76V97 M275 76V97 M335 76V97 M190 97V118 M250 97V118 M310 97V118 M215 118V137 M275 118V137 M335 118V137','none',1);
 }else if(v.L){
 const b=85+410*(v.a?v.a/v.L:.5);
 d=path('M85 85H495', 'none',6)+path('M85 88l-11 16h22z M495 88l-11 16h22z','#e9b994')+path('M69 105h32 M479 110h32 M85 142H495 M85 136v12 M495 136v12')+label(290,163,`L = ${v.L} m`)+label(56,85,'A')+label(524,85,'B')+arrow(65,132,65,95)+arrow(515,132,515,95);
 if(v.w)d+=path('M85 34H495')+Array.from({length:11},(_,i)=>arrow(85+41*i,34,85+41*i,78)).join('')+label(290,22,`w = ${v.w} kN/m`);
 else d+=arrow(b,33,b,80)+label(b,22,`${v.P} kN`)+label(290,130,`Load at ${v.a} m from A`);
 }else if(key.startsWith('base')||key==='velocityP'||key==='windFactors'){
 const wind=key.startsWith('wind')||key==='velocityP';
 d=path('M283 141V25H401V141Z','#f4e3d4')+path('M255 142H450 M283 61H401 M283 101H401 M342 25V141')+label(344,162,'Ground');
 if(wind)d+=[42,82,122].map(y=>arrow(148,y,274,y)).join('')+label(207,23,'Wind at height');else d+=arrow(342,37,342,123)+label(470,84,`W = ${v.W} kN`)+arrow(283,136,118,136)+label(190,118,'Base shear');
 }else if(key==='forces'){
 let t=v.theta*Math.PI/180,x=250+98*Math.cos(t),y=133-98*Math.sin(t);
 d=arrow(250,133,420,133)+arrow(250,133,x,y)+label(433,154,`F₁ = ${v.F1} N`)+label(x,y-12,`F₂ = ${v.F2} N`)+label(140,157,`θ = ${v.theta}°`)
 }else if(key==='slopeF'){
 d=path('M120 146H452V34Z','#f6e8d9')+`<g transform="translate(285 90) rotate(-18.65)">${path('M-32 0V-46H32V0Z','#edb382')}</g>`+arrow(278,68,278,137)+label(360,120,`W = ${v.G} N`)+label(177,166,`θ = ${v.theta}°`)
 }else d=path('M128 88H435','none',6)+path('M128 91l-9 14h18z M128 128H435 M128 121v14 M435 121v14')+arrow(435,25,435,82)+label(128,74,'O')+label(379,29,`F = ${v.F} N`)+label(282,153,`d = ${v.d} m`);
 graphic(`<svg xmlns="http://www.w3.org/2000/svg" width="580" height="176" viewBox="0 0 580 176"><defs><marker id="tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#b85828"/></marker></defs><rect width="580" height="176" rx="10" fill="#fff8ec"/>${d}</svg>`,c.name+' · schematic, not to scale')
 };
 line('heading','Question');line('text',c.steps&&q===S.samples[key].trim()?c.name:q);
 line('heading','Given data');for(let a of c.fields)line('text',`${a.label} = ${v[a.key]} ${a.unit||''}`);
 if(c.fields.some(a=>a.initial!==v[a.key]&&a.initial!==undefined))line('text','The reviewed values above take precedence over the original question.');
 line('heading','To find');line('text',r.out.map(o=>o.label).join(' · '));
 if(data){line('heading','Diagram · not to scale');fig()}
 line('heading','Solution');
 r.steps.forEach((x,i)=>{
 line('step',`Step ${i+1}   ${x.title}`);
 line('text',x.why||c.desc);
 equation(x.formula,'formula');if(x.sub&&x.sub!==x.formula)equation(x.sub,'sub');
 line('answer',x.result)
 });
 line('heading','Final answer');for(let o of r.out)line('answer',o.label+' = '+o.value);
 line('text',c.desc);line('text','Intermediate values are rounded for display. Verify design inputs and applicable standards independently.');
};
}

