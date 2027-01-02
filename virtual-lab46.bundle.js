/* Generated from ICM V46 readable modules; rebuild with build-lab46.py. */
(()=>{
"use strict";
const __models=(()=>{

// Original ICM laboratory exercises. All preset observations are synthetic teaching data.
const f=(id,label,unit,value,min=0,max=1e9)=>({id,label,unit,value,min,max});
const o=(id,label,unit,value,min=0,max=1e9)=>f(id,label,unit,value,min,max);
const r=(label,value,unit,formula)=>({label,value,unit,formula});
const step=(label,hint,action='Perform')=>({label,hint,action});
const S=(...a)=>a.map((x,i)=>step(x[0],x[1],x[2]||['Prepare','Set up','Operate','Read'][i]||'Continue'));
const pi=Math.PI, g=9.81, area=d=>pi*d*d/4;
const labs=[];
function add(id,group,title,apparatus,description,fields,obs,steps,calc,check=()=>{},standard='Method reference: consult the applicable laboratory procedure and current standard.'){
 labs.push({id,group,title,apparatus,description,fields,obs,steps,calc,check,standard});
}
function requireThat(condition,message){if(!condition)throw Error(message)}
const cm='Concrete Technology',soil='Geotechnical Engineering',road='Transportation Engineering',som='Strength of Materials',hyd='Fluid Mechanics & Hydraulics',env='Environmental Engineering',sur='Surveying',mat='Building Materials';
const sample=(...items)=>items;
const loadSteps=(sampleName)=>S(['Prepare specimen','Check specimen dimensions and centre it on the lower platen.'],['Align testing machine','Ensure that the load axis is aligned with the specimen.'],['Apply test load','Increase the virtual load steadily to the supplied endpoint.','Apply load'],['Record endpoint','Read the indicated force; do not assume a material grade.','Read gauge']);
const flowSteps=S(['Configure test section','Set pipe or channel dimensions and confirm units.'],['Establish flow','Open the virtual control valve and allow flow to stabilise.','Open valve'],['Take reading','Use the observation panel to record the measured flow or head.','Read gauges']);
const massSteps=S(['Prepare sample','Set sample and container masses.'],['Process sample','Run the stated virtual conditioning or separation step.','Process'],['Read balance','Read mass; confirm the container tare when applicable.','Weigh']);
add('slump',cm,'Concrete slump test','cone','Determine vertical slump from the original mould height and the measured height of the slumped specimen.',[f('height','Cone height','mm',300,1,1000)],[o('final','Slumped concrete height','mm',225,0,1000)],S(['Place cone','Place damp cone on the level base.'],['Fill and compact','Complete three layers; compact each layer with 25 virtual strokes.','Fill / tamp'],['Lift mould','Lift vertically; observe the specimen settle.','Lift cone'],['Measure slump','Read the highest point of the slumped specimen.','Read ruler']), (p,m)=>[r('Slump',p.height-m.final,'mm',`H − h = ${p.height} − ${m.final}`)],(p,m)=>requireThat(m.final<=p.height,'Slumped height cannot exceed cone height.'),'Reference family: IS 1199 (fresh concrete); confirm test procedure/edition.');
add('compaction',cm,'Compacting factor test','hopper','Compare partially and fully compacted sample mass using the same cylinder.',[],[o('empty','Empty cylinder mass','kg',4),o('partial','Cylinder + partially compacted concrete','kg',11),o('full','Cylinder + fully compacted concrete','kg',12)],S(['Tare cylinder','Record empty cylinder mass.'],['Release upper hopper','Allow concrete to pass through hoppers.','Release'],['Weigh partial sample','Record mass after gravity compaction.','Weigh'],['Compact and weigh','Record separately fully compacted mass.','Compact / weigh']),(p,m)=>[r('Compacting factor',(m.partial-m.empty)/(m.full-m.empty),'',`(${m.partial} − ${m.empty}) / (${m.full} − ${m.empty})`)],(p,m)=>requireThat(m.full>m.empty&&m.partial>m.empty&&m.partial<=m.full,'Masses must satisfy empty < partial ≤ full.'),'Reference family: IS 1199; confirm applicability and edition.');
add('cube',cm,'Concrete cube compression','press','Compute specimen compressive strength from peak load and loaded face area.',[f('b','Face width','mm',150,1),f('l','Face length','mm',150,1)],[o('load','Maximum load','kN',675,0.001)],loadSteps('cube'),(p,m)=>[r('Loaded area',p.b*p.l,'mm²',`${p.b} × ${p.l}`),r('Compressive strength',1000*m.load/(p.b*p.l),'MPa',`1000 × ${m.load} / (${p.b} × ${p.l})`)],undefined,'Reference family: IS 516 (hardened concrete); confirm specimen, age and procedure.');
add('split',cm,'Split tensile strength','press','Calculate indirect tensile strength for a diametrically loaded concrete cylinder.',[f('d','Cylinder diameter','mm',150,1),f('l','Cylinder length','mm',300,1)],[o('load','Peak force','kN',180,0.001)],loadSteps('cylinder'),(p,m)=>[r('Splitting tensile strength',2000*m.load/(pi*p.d*p.l),'MPa',`2 × 1000 × ${m.load} / (π × ${p.d} × ${p.l})`)],undefined,'Reference family: IS 516; verify current splitting test method.');
add('sieve',soil,'Sieve analysis','sieve','Determine particle-size fractions and cumulative percent finer for a dry sample.',[f('mass','Original dry mass','g',500,1)],[o('a','Retained on 4.75 mm','g',25),o('b','Retained on 2.00 mm','g',75),o('c','Retained on 0.425 mm','g',150),o('d','Retained on 0.075 mm','g',200),o('e','Pan retained','g',50)],S(['Stack sieves','Arrange from coarsest to finest with pan underneath.'],['Pour dry sample','Transfer the declared sample into top sieve.','Pour'],['Shake sieves','Run the virtual sieve shaker.','Shake'],['Weigh fractions','Record retained mass on each sieve and pan.','Weigh']),(p,m)=>{let cum=0;return ['a','b','c','d','e'].map((k,i)=>{cum+=m[k];return r(['4.75 mm passing','2.00 mm passing','0.425 mm passing','0.075 mm passing','Pan balance'][i],100*(p.mass-cum)/p.mass,'%',`100 × (${p.mass} − ${cum}) / ${p.mass}`);})},(p,m)=>requireThat(Math.abs(Object.values(m).reduce((a,b)=>a+b,0)-p.mass)<.001,'Retained masses must sum to original dry mass.'),'Reference family: IS 2720 (grain size analysis).');
add('atterberg',soil,'Atterberg limits','cup','Use liquid limit at the 25-blow point and measured plastic limit to find plasticity index.',[],[o('ll','Liquid limit (25-blow moisture content)','%',45,0,300),o('pl','Plastic limit moisture content','%',22,0,300)],S(['Prepare soil paste','Condition representative fine soil sample.'],['Operate Casagrande cup','Observe groove closure at the specified blow count.','Operate cup'],['Roll plastic-limit thread','Observe the supplied crumbling endpoint.','Roll'],['Record water contents','Enter 25-blow and plastic-limit moisture contents.','Read values']),(p,m)=>[r('Plasticity index',m.ll-m.pl,'%',`${m.ll} − ${m.pl}`)],(p,m)=>requireThat(m.ll>=m.pl,'Liquid limit must be at least plastic limit.'),'Reference family: IS 2720 (liquid and plastic limits); this exercise begins with measured limits, not a fitted flow curve.');
add('proctor',soil,'Moisture–density (Proctor)','hopper','Calculate dry density for a measured mould mass and moisture content. Repeat across water contents for a compaction curve.',[f('volume','Mould volume','cm³',1000,1),f('tare','Empty mould','g',2200)],[o('wet','Mould + compacted wet soil','g',4200),o('w','Water content','%',12,0,300)],S(['Fill mould','Prepare the specimen at a chosen moisture content.'],['Compact soil','Apply the exercise’s prescribed compaction stage.','Compact'],['Weigh mould','Read compacted wet mass.','Weigh'],['Measure moisture','Enter independently measured water content.','Read moisture']),(p,m)=>[r('Wet density',(m.wet-p.tare)/p.volume,'g/cm³',`(${m.wet} − ${p.tare}) / ${p.volume}`),r('Dry density',(m.wet-p.tare)/p.volume/(1+m.w/100),'g/cm³',`(${m.wet} − ${p.tare}) / [${p.volume} × (1 + ${m.w}/100)]`)],(p,m)=>requireThat(m.wet>p.tare,'Wet mould mass must exceed tare.'),'Reference family: IS 2720 (compaction); maximum dry density needs multiple trials.');
add('permeability',soil,'Constant-head permeability','column','Use Darcy’s law for steady saturated flow through a specimen.',[f('l','Specimen length','cm',15,0.01),f('a','Cross-sectional area','cm²',50,0.01)],[o('h','Head difference','cm',30,0.01),o('v','Collected water','cm³',100),o('t','Collection time','s',60,0.01)],flowSteps,(p,m)=>[r('Hydraulic conductivity',m.v*p.l/(p.a*m.h*m.t),'cm/s',`${m.v} × ${p.l} / (${p.a} × ${m.h} × ${m.t})`)],undefined,'Reference family: IS 2720 (permeability); laminar saturated flow assumption.');
add('falling-head',soil,'Falling-head permeability','column','Use measured standpipe head change over time.',[f('l','Specimen length','cm',15,.01),f('a','Sample area','cm²',50,.01),f('s','Standpipe area','cm²',1,.001)],[o('h1','Initial head','cm',50,.01),o('h2','Final head','cm',20,.01),o('t','Elapsed time','s',120,.01)],flowSteps,(p,m)=>[r('Hydraulic conductivity',p.s*p.l*Math.log(m.h1/m.h2)/(p.a*m.t),'cm/s',`${p.s} × ${p.l} × ln(${m.h1}/${m.h2}) / (${p.a} × ${m.t})`)],(p,m)=>requireThat(m.h1>m.h2,'Initial head must exceed final head.'),'Reference family: IS 2720 (permeability).');
add('shear',soil,'Direct shear test','shear','Find normal and peak shear stress at the given shear area. Repeat at distinct normal loads for a failure envelope.',[f('a','Effective shear area','mm²',3600,.01)],[o('n','Normal force','N',360),o('s','Peak shear force','N',210)],S(['Place shear box','Set effective specimen area.'],['Apply normal force','Seat sample under the specified normal load.','Load'],['Shear specimen','Translate the upper half relative to lower half.','Shear'],['Read peak force','Record measured peak shear force.','Read']),(p,m)=>[r('Normal stress',1000*m.n/p.a,'kPa',`1000 × ${m.n} / ${p.a}`),r('Peak shear stress',1000*m.s/p.a,'kPa',`1000 × ${m.s} / ${p.a}`)],undefined,'Reference family: IS 2720 (direct shear); individual result does not determine both c and φ.');
add('cbr',road,'California bearing ratio (CBR)','press','Compute CBR at 2.5 and 5 mm separately using the reference forces supplied for this educational exercise.',[f('ref25','Reference load at 2.5 mm','kN',13.24,.001),f('ref5','Reference load at 5 mm','kN',19.96,.001)],[o('p25','Corrected load at 2.5 mm','kN',2.648),o('p5','Corrected load at 5 mm','kN',3.593)],S(['Prepare CBR mould','Set specimen and surcharge arrangement.'],['Seat penetration plunger','Zero the virtual displacement gauge.','Seat'],['Penetrate 2.5 mm','Move the plunger to the first position.','Penetrate'],['Penetrate 5 mm','Continue to the second position.','Penetrate']),(p,m)=>[r('CBR at 2.5 mm',100*m.p25/p.ref25,'%',`100 × ${m.p25} / ${p.ref25}`),r('CBR at 5 mm',100*m.p5/p.ref5,'%',`100 × ${m.p5} / ${p.ref5}`)],undefined,'Reference family: IS 2720 (CBR). Selection/retest rules and load correction require the applicable method.');
function lossTest(id,title,description,apparatus,group=road,init=1000,remaining=750,retainedLabel='Mass after test'){add(id,group,title,apparatus,description,[],[o('initial','Original dry sample','g',init,.001),o('remaining',retainedLabel,'g',remaining)],massSteps,(p,m)=>[r('Mass loss / value',100*(m.initial-m.remaining)/m.initial,'%',`100 × (${m.initial} − ${m.remaining}) / ${m.initial}`)],(p,m)=>requireThat(m.remaining<=m.initial,'Remaining mass cannot exceed original mass.'),'Reference family: IS 2386 (aggregate tests) for applicable methods; sieve and conditioning requirements must be confirmed.');}
lossTest('impact','Aggregate impact value','Compute percentage of fines from original and retained mass after the impact and sieving procedure.','impact',road,500,410,'Mass retained after prescribed sieving');
lossTest('crushing','Aggregate crushing value','Compute percentage of crushed fines from original mass and retained mass.','press',road,3000,2400,'Mass retained after prescribed sieving');
lossTest('abrasion','Los Angeles abrasion value','Calculate percent mass loss after the prescribed drum and sieve sequence.','drum',road,5000,3650,'Retained mass after prescribed sieving');
add('penetration',road,'Bitumen penetration','needle','Determine mean penetration reading in tenths of a millimetre from three supplied observations.',[],[o('a','Reading 1','0.1 mm',62),o('b','Reading 2','0.1 mm',64),o('c','Reading 3','0.1 mm',63)],S(['Condition sample','Place conditioned binder in the cup.'],['Bring needle to surface','Zero the virtual indicator.','Set needle'],['Release needle','Run the virtual penetration measurement.','Release'],['Record three readings','Record valid individual readings.','Read']),(p,m)=>[r('Mean penetration',(m.a+m.b+m.c)/3,'0.1 mm',`(${m.a} + ${m.b} + ${m.c}) / 3`)],undefined,'Reference family: IS 1203; validate temperature, load, duration and reading tolerance separately.');
add('ductility',road,'Bitumen ductility','ductility','Measure extension at the supplied break endpoint of a conditioned briquette.',[],[o('start','Initial mark','cm',0),o('end','Break mark','cm',82)],S(['Mount briquette','Fit sample ends to the grips.'],['Condition bath','Use the exercise temperature.','Condition'],['Pull specimen','Move grips apart to the supplied endpoint.','Pull'],['Read break distance','Read ruler at the break point.','Read']),(p,m)=>[r('Ductility',m.end-m.start,'cm',`${m.end} − ${m.start}`)],(p,m)=>requireThat(m.end>=m.start,'Break mark must be beyond initial mark.'),'Reference family: IS 1208; confirm conditioning and speed.');
add('softening',road,'Ring-and-ball softening point','beaker','Calculate mean measured softening temperature of two valid test specimens.',[],[o('a','Ball 1 endpoint','°C',48,-10,300),o('b','Ball 2 endpoint','°C',50,-10,300)],S(['Fit rings and balls','Place prepared discs on the frame.'],['Set bath','Place the apparatus vertically.','Set bath'],['Heat bath','Observe the supplied endpoint when each ball reaches the plate.','Heat'],['Record temperatures','Record both endpoint temperatures.','Read']),(p,m)=>[r('Mean softening point',(m.a+m.b)/2,'°C',`(${m.a} + ${m.b}) / 2`)],undefined,'Reference family: IS 1205; check method tolerance and bath conditions.');
function absorption(id,group,title,apparatus){add(id,group,title,apparatus,'Compute absorption relative to oven-dry sample mass.',[],[o('dry','Oven-dry mass','g',2000,.001),o('wet','Conditioned wet mass','g',2300)],S(['Dry specimen','Prepare and record dry mass.'],['Immerse','Run the virtual conditioning period.','Immerse'],['Remove and weigh','Record prescribed wet/SSD mass.','Weigh']),(p,m)=>[r('Water absorption',100*(m.wet-m.dry)/m.dry,'%',`100 × (${m.wet} − ${m.dry}) / ${m.dry}`)],(p,m)=>requireThat(m.wet>=m.dry,'Wet mass must not be less than dry mass.'))}
absorption('aggregate-absorption',road,'Aggregate water absorption','balance');
add('flakiness',road,'Aggregate flakiness index','sieve','Calculate mass fraction classified as flaky by the applicable thickness gauge.',[],[o('total','Total tested fraction mass','g',1000,.001),o('flaky','Mass passing thickness gauges','g',180)],massSteps,(p,m)=>[r('Flakiness index',100*m.flaky/m.total,'%',`100 × ${m.flaky} / ${m.total}`)],(p,m)=>requireThat(m.flaky<=m.total,'Flaky mass cannot exceed tested mass.'),'Reference family: IS 2386 (particle shape).');
add('tensile',som,'Universal testing machine — tension','utm','Calculate engineering yield stress, ultimate stress, elongation and reduction of area for a circular specimen.',[f('d','Initial diameter','mm',12,.01),f('l','Initial gauge length','mm',60,.01)],[o('yield','Yield force','kN',45),o('peak','Maximum force','kN',60,.001),o('final','Final gauge length','mm',75,.01),o('df','Final minimum diameter','mm',9,.01)],loadSteps('tensile specimen'),(p,m)=>[r('Original area',area(p.d),'mm²',`π × ${p.d}²/4`),r('Yield stress',1000*m.yield/area(p.d),'MPa',`1000 × ${m.yield} / (π × ${p.d}²/4)`),r('Ultimate tensile stress',1000*m.peak/area(p.d),'MPa',`1000 × ${m.peak} / (π × ${p.d}²/4)`),r('Elongation',100*(m.final-p.l)/p.l,'%',`100 × (${m.final} − ${p.l}) / ${p.l}`),r('Reduction of area',100*(1-(m.df/p.d)**2),'%',`100 × [1 − (${m.df}/${p.d})²]`)],(p,m)=>requireThat(m.yield<=m.peak&&m.final>=p.l&&m.df<=p.d,'Check yield, peak and final dimensions.'));
add('torsion',som,'Torsion of a circular shaft','torsion','Find elastic shear modulus and maximum shear stress for a solid circular shaft.',[f('d','Shaft diameter','mm',20,.01),f('l','Gauge length','mm',500,.01)],[o('t','Elastic torque','N·m',40,.001),o('angle','Twist','°',.9,.0001)],S(['Mount shaft','Clamp a straight solid circular specimen.'],['Zero angle indicator','Align pointer before applying twist.','Zero'],['Apply torque','Rotate the end grip under the supplied torque.','Twist'],['Read angular rotation','Read elastic rotation in degrees.','Read']),(p,m)=>{let j=pi*p.d**4/32;return [r('Polar second moment',j,'mm⁴',`π × ${p.d}⁴/32`),r('Shear modulus',1000*m.t*p.l/(j*m.angle*pi/180),'MPa',`1000 × ${m.t} × ${p.l} / [J × ${m.angle} × π/180]`),r('Maximum shear stress',1000*m.t*p.d/(2*j),'MPa',`1000 × ${m.t} × ${p.d}/(2J)`)]});
add('bending',som,'Simply supported beam bending','beam','Determine elastic modulus using measured central deflection under a single central load.',[f('l','Clear test span','mm',800,.01),f('b','Rectangular width','mm',30,.01),f('h','Rectangular depth','mm',20,.01)],[o('load','Centre point load','N',500,.01),o('delta','Midspan deflection','mm',1.333333333,.00001)],S(['Seat beam','Set supports and rectangular section.'],['Zero deflection gauge','Position indicator at centre.','Zero'],['Apply centre load','Load incrementally at midspan.','Load'],['Measure deflection','Read supplied elastic deflection.','Read']),(p,m)=>{let I=p.b*p.h**3/12;return[r('Second moment of area',I,'mm⁴',`${p.b} × ${p.h}³ / 12`),r('Elastic modulus',m.load*p.l**3/(48*I*m.delta),'MPa',`${m.load} × ${p.l}³/(48 × I × ${m.delta})`),r('Maximum bending stress',m.load*p.l*p.h/(8*I),'MPa',`${m.load} × ${p.l} × ${p.h}/(8I)`)]});
add('brinell',som,'Brinell hardness','needle','Calculate Brinell hardness from ball diameter, force in kgf and mean indentation diameter.',[f('d','Ball diameter','mm',10,.001),f('force','Test force','kgf',3000,.001)],[o('a','Indentation diameter 1','mm',4,.001),o('b','Indentation diameter 2','mm',4.2,.001)],S(['Prepare test surface','Use the specimen and spherical indenter.'],['Apply force','Apply the specified virtual load.','Indent'],['Measure imprint','Measure two orthogonal diameters.','Read microscope']),(p,m)=>{let d=(m.a+m.b)/2;return[r('Mean indentation diameter',d,'mm',`(${m.a} + ${m.b})/2`),r('Brinell hardness',2*p.force/(pi*p.d*(p.d-Math.sqrt(p.d*p.d-d*d))),'HBW',`2 × ${p.force} / [π × ${p.d} × (${p.d} − √(${p.d}² − ${d}²))]`)]},(p,m)=>requireThat(Math.max(m.a,m.b)<p.d,'Indentation diameter must be smaller than ball diameter.'));
add('venturi',hyd,'Venturimeter calibration','pipe','Determine ideal flow rate and discharge coefficient from measured pressure head and collected flow.',[f('d1','Inlet diameter','mm',50,.01),f('d2','Throat diameter','mm',25,.01)],[o('h','Piezometric head difference','m',.2,.0001),o('v','Collected water','L',10,.0001),o('t','Collection time','s',12,.001)],flowSteps,(p,m)=>{let a=area(p.d1/1000),b=area(p.d2/1000),q=b*Math.sqrt(2*g*m.h/(1-(b/a)**2)),act=m.v/1000/m.t;return[r('Theoretical discharge',q,'m³/s','A₂√[2gΔh/(1 − (A₂/A₁)²)]'),r('Actual discharge',act,'m³/s',`${m.v}/(1000 × ${m.t})`),r('Discharge coefficient',act/q,'','Qactual / Qtheoretical')]},(p,m)=>requireThat(p.d1>p.d2,'Inlet diameter must exceed throat diameter.'));
add('bernoulli',hyd,'Bernoulli energy equation','pipe','Compare total head at two pipe sections using measured gauge pressure head, elevation and flow.',[f('d1','Section 1 diameter','mm',50,.01),f('d2','Section 2 diameter','mm',25,.01),f('z1','Point 1 elevation','m',0,-100,100),f('z2','Point 2 elevation','m',0,-100,100)],[o('q','Flow','L/s',.8),o('h1','Pressure head 1','m',.9,-100,100),o('h2','Pressure head 2','m',.75,-100,100)],flowSteps,(p,m)=>{let v1=m.q/1000/area(p.d1/1000),v2=m.q/1000/area(p.d2/1000),a=p.z1+m.h1+v1*v1/(2*g),b=p.z2+m.h2+v2*v2/(2*g);return[r('Total head 1',a,'m','z₁ + p₁/γ + V₁²/(2g)'),r('Total head 2',b,'m','z₂ + p₂/γ + V₂²/(2g)'),r('Head difference 1 − 2',a-b,'m','H₁ − H₂')]});
add('reynolds',hyd,'Reynolds number','pipe','Determine Reynolds number for steady water flow in a circular pipe.',[f('d','Pipe diameter','mm',20,.01),f('nu','Kinematic viscosity','mm²/s',1.004,.0001)],[o('q','Discharge','L/s',.04)],S(['Set flow pipe','Enter internal pipe diameter and viscosity.'],['Open control valve','Establish virtual steady flow.','Open valve'],['Inject tracer','Inspect a flow-regime illustration based on calculated Reynolds number.','Inject dye'],['Read flow','Record measured discharge.','Read']),(p,m)=>{let v=m.q/1000/area(p.d/1000),re=v*(p.d/1000)/(p.nu*1e-6);return[r('Mean velocity',v,'m/s','Q/A'),r('Reynolds number',re,'','VD/ν')]});
function weir(id,title,tri){add(id,hyd,title,'weir','Calculate sharp-crested free-flow discharge and calibrate coefficient from collected water.',[tri?f('angle','Notch included angle','°',90,1,179):f('b','Effective crest width','m',.3,.001)],[o('h','Upstream head above crest','m',.1,.00001),o('v','Collected volume','L',tri?20:60,.0001),o('t','Time','s',tri?4.5:3.5,.0001)],flowSteps,(p,m)=>{let q=tri?8/15*Math.sqrt(2*g)*Math.tan(p.angle*pi/360)*m.h**2.5:2/3*p.b*Math.sqrt(2*g)*m.h**1.5;let a=m.v/1000/m.t;return[r('Ideal discharge',q,'m³/s',tri?'(8/15)√(2g) tan(θ/2) H^(5/2)':'(2/3)b√(2g) H^(3/2)'),r('Measured flow',a,'m³/s','Collected volume / time'),r('Discharge coefficient',a/q,'','Qactual/Qideal')]});}
weir('rect-weir','Rectangular sharp-crested weir',false);weir('v-notch','V-notch calibration',true);
add('orifice',hyd,'Orifice discharge','weir','Calculate ideal orifice flow and discharge coefficient for a small free jet.',[f('d','Orifice diameter','mm',15,.01)],[o('h','Head above orifice centre','m',.5,.001),o('volume','Collected volume','L',5,.001),o('t','Elapsed time','s',15,.001)],flowSteps,(p,m)=>{let q=area(p.d/1000)*Math.sqrt(2*g*m.h);return[r('Ideal discharge',q,'m³/s','A√(2gH)'),r('Actual discharge',m.volume/1000/m.t,'m³/s','V/(1000t)'),r('Discharge coefficient',(m.volume/1000/m.t)/q,'','Qactual/Qideal')]});
add('jar',env,'Jar test — coagulation','beaker','Compare measured residual turbidity of different coagulant doses. No fabricated dose-response curve.',[f('v','Jar water volume','L',1,.001),f('c','Stock concentration','mg/mL',10,.001)],[o('dose','Stock solution added','mL',3),o('initial','Initial turbidity','NTU',60,.001),o('final','Settled turbidity','NTU',8)],S(['Fill jar','Set equal sample volume.'],['Add selected dose','Add coagulant stock at the selected dose.','Dose'],['Mix and settle','Run virtual rapid/slow mixing and settling stages.','Mix / settle'],['Read turbidity','Record measured residual turbidity.','Read']),(p,m)=>[r('Coagulant dose',m.dose*p.c/p.v,'mg/L',`${m.dose} × ${p.c}/${p.v}`),r('Turbidity removal',100*(m.initial-m.final)/m.initial,'%',`100 × (${m.initial} − ${m.final})/${m.initial}`)],undefined,'Compare at least several measured trials; best dose is not inferred from one test.');
add('ph',env,'pH measurement','meter','Average repeated calibrated pH readings; calculate hydrogen ion activity from mean pH.',[],[o('a','pH reading 1','pH',7.2,0,14),o('b','pH reading 2','pH',7.1,0,14),o('c','pH reading 3','pH',7.3,0,14)],S(['Prepare buffers','Calibrate the virtual meter with supplied buffer context.'],['Immerse probe','Rinse electrode and place in sample.','Immerse'],['Record stable readings','Enter three measured pH values.','Read']),(p,m)=>{let x=(m.a+m.b+m.c)/3;return[r('Mean pH',x,'pH','(pH₁ + pH₂ + pH₃)/3'),r('Hydrogen ion activity',10**(-x),'','10^(−mean pH)')]});
add('turbidity',env,'Turbidity measurement','meter','Apply a stated dilution factor to an instrument reading in its valid range.',[f('final','Final diluted volume','mL',100,.001),f('sample','Original sample volume','mL',50,.001)],[o('ntu','Diluted sample reading','NTU',12)],S(['Prepare cell','Set original and diluted volume.'],['Place sample in meter','Use the calibrated virtual meter.','Measure'],['Record optical reading','Enter the supplied stable reading.','Read']),(p,m)=>[r('Dilution factor',p.final/p.sample,'','Final volume / sample volume'),r('Original sample turbidity (approx.)',m.ntu*p.final/p.sample,'NTU',`${m.ntu} × ${p.final}/${p.sample}`)],(p,m)=>requireThat(p.final>=p.sample,'Final volume cannot be below original sample volume.'),'Dilution assumes method permits it and response is appropriate; consult applicable procedure.');
add('bod',env,'Biochemical oxygen demand','bottle','Calculate unseeded dilution BOD for the stated incubation protocol from initial and final dissolved oxygen.',[f('v','Total bottle volume','mL',300,.001),f('s','Sample volume','mL',15,.001)],[o('d1','Initial dissolved oxygen','mg/L',8.5),o('d2','Final dissolved oxygen','mg/L',3.5)],S(['Prepare dilution bottle','Set sample fraction; this exercise assumes no seed correction.'],['Measure initial DO','Record supplied initial dissolved oxygen.','Read initial'],['Incubate','Advance the virtual incubation period.','Incubate'],['Measure final DO','Record supplied final dissolved oxygen.','Read final']),(p,m)=>[r('Sample fraction',p.s/p.v,'','Vs/Vb'),r('BOD (unseeded)',(m.d1-m.d2)*p.v/p.s,'mg/L',`(${m.d1} − ${m.d2}) × ${p.v}/${p.s}`)],(p,m)=>requireThat(p.s<=p.v&&m.d1>=m.d2,'Check sample fraction and oxygen depletion.'),'Reference family: IS 3025 (BOD); incubation period, validity and seed correction must be confirmed.');
add('cod',env,'Chemical oxygen demand','burette','Calculate COD from measured blank and sample titration volume using the given titrant normality.',[f('n','Titrant normality','N',.1,.0001),f('v','Sample volume','mL',20,.001)],[o('a','Blank titre','mL',20),o('b','Sample titre','mL',12)],S(['Set up blank and sample','Use prepared simulated digested samples; no chemical handling.'],['Titrate blank','Set virtual endpoint.','Titrate'],['Titrate sample','Set second virtual endpoint.','Titrate'],['Record volumes','Record both titres.','Read']),(p,m)=>[r('COD',8000*(m.a-m.b)*p.n/p.v,'mg/L',`8000 × (${m.a} − ${m.b}) × ${p.n}/${p.v}`)],(p,m)=>requireThat(m.a>=m.b,'Blank titre must not be below sample titre.'),'Reference family: IS 3025 (COD); this is a titration calculation exercise, not chemical handling guidance.');
add('do',env,'Dissolved oxygen — titration','burette','Calculate DO from an equivalent sample volume and standardised titrant.',[f('n','Titrant normality','N',.025,.00001),f('v','Equivalent sample volume','mL',200,.001)],[o('t','Titrant volume','mL',7.5)],S(['Set prepared sample','Use an already fixed virtual sample.'],['Titrate','Advance the virtual burette to endpoint.','Titrate'],['Read volume','Record titre and equivalent sample volume.','Read']),(p,m)=>[r('Dissolved oxygen',8000*m.t*p.n/p.v,'mg/L',`8000 × ${m.t} × ${p.n}/${p.v}`)],undefined,'Reference family: IS 3025 (DO); sample-volume correction must be included when required.');
add('levelling',sur,'Differential levelling','survey','Compute height of instrument and reduced level by the HI method.',[f('rl','Benchmark reduced level','m',100,-10000,10000)],[o('bs','Back sight','m',1.25,0,10),o('fs','Fore sight','m',2.1,0,10)],S(['Set level','Set instrument between staffs.'],['Take backsight','Sight the benchmark staff.','Sight BS'],['Take foresight','Rotate to the next staff.','Sight FS'],['Read field book','Enter both staff readings.','Record']),(p,m)=>[r('Height of instrument',p.rl+m.bs,'m',`${p.rl} + ${m.bs}`),r('Reduced level',p.rl+m.bs-m.fs,'m',`${p.rl} + ${m.bs} − ${m.fs}`),r('Elevation change',m.bs-m.fs,'m','BS − FS')]);
add('theodolite',sur,'Theodolite horizontal angle','survey','Find clockwise angle between two horizontal circle readings, accounting for wrap at 360°.',[],[o('a','Back sight circle reading','°',345,0,359.999999),o('b','Fore sight circle reading','°',42,0,359.999999)],S(['Centre and level instrument','Set the virtual station over its mark.'],['Sight reference','Read circle at the back target.','Sight reference'],['Turn to target','Rotate virtual telescope to forward target.','Turn'],['Record angle','Record both circle readings.','Read']),(p,m)=>[r('Clockwise angle',(m.b-m.a+360)%360,'°',`(${m.b} − ${m.a} + 360) mod 360`)]);
add('total-station',sur,'Total station coordinate survey','survey','Calculate point coordinates from slope distance, azimuth clockwise from north and elevation angle above horizontal.',[f('e','Station easting','m',500,-1e7,1e7),f('n','Station northing','m',1000,-1e7,1e7),f('z','Station RL','m',100,-1e5,1e5),f('hi','Instrument height','m',1.5),f('hp','Prism height','m',1.8)],[o('s','Slope distance','m',50),o('az','Azimuth','°',60,0,360),o('el','Elevation angle','°',5,-90,90)],S(['Set station and prism','Enter known station coordinates and heights.'],['Orient north reference','Establish virtual azimuth.','Orient'],['Sight prism','Measure slope distance and angles.','Measure'],['Record coordinates','Enter all measured values.','Read']),(p,m)=>{let h=m.s*Math.cos(m.el*pi/180);return[r('Horizontal distance',h,'m','S cos α'),r('Point easting',p.e+h*Math.sin(m.az*pi/180),'m','E₀ + H sin Az'),r('Point northing',p.n+h*Math.cos(m.az*pi/180),'m','N₀ + H cos Az'),r('Point reduced level',p.z+p.hi+m.s*Math.sin(m.el*pi/180)-p.hp,'m','RL₀ + HI + S sin α − HP')]});
add('contour',sur,'Contour interpolation','survey','Locate an intermediate contour along a measured baseline assuming linear elevation variation.',[f('d','Baseline length','m',40,.001),f('target','Target contour RL','m',105,-1e5,1e5)],[o('a','Start RL','m',100,-1e5,1e5),o('b','End RL','m',110,-1e5,1e5)],S(['Set baseline','Identify two surveyed points.'],['Read endpoint levels','Record surveyed reduced levels.','Read RLs'],['Locate contour','Mark linear interpolation point.','Mark']),(p,m)=>[r('Distance from start',p.d*(p.target-m.a)/(m.b-m.a),'m',`${p.d} × (${p.target} − ${m.a})/(${m.b} − ${m.a})`)],(p,m)=>requireThat(m.a!==m.b&&p.target>=Math.min(m.a,m.b)&&p.target<=Math.max(m.a,m.b),'Target must lie between unequal endpoint levels.'));
add('brick-strength',mat,'Brick compressive strength','press','Compute compressive strength from measured failure load and actual loaded face area.',[f('b','Loaded face width','mm',90,.001),f('l','Loaded face length','mm',190,.001)],[o('load','Failure load','kN',171,.001)],loadSteps('brick'),(p,m)=>[r('Face area',p.b*p.l,'mm²','b × l'),r('Compressive strength',1000*m.load/(p.b*p.l),'MPa',`1000 × ${m.load}/(${p.b} × ${p.l})`)],undefined,'Reference family: IS 3495 (burnt clay bricks); verify specimen preparation and bearing area.');
absorption('brick-absorption',mat,'Brick water absorption','balance');
add('cement-fineness',mat,'Cement fineness by sieving','sieve','Calculate mass fraction retained on the specified test sieve.',[],[o('total','Original cement mass','g',100,.001),o('retained','Mass retained on sieve','g',6)],massSteps,(p,m)=>[r('Residue by mass',100*m.retained/m.total,'%',`100 × ${m.retained}/${m.total}`)],(p,m)=>requireThat(m.retained<=m.total,'Retained mass cannot exceed original mass.'),'Reference family: IS 4031 (cement fineness); verify sieve size and method.');
add('vicat',mat,'Vicat consistency','needle','Find standard consistency water percentage at a supplied valid plunger endpoint.',[f('cement','Dry cement mass','g',400,.001)],[o('water','Water at valid endpoint','g',120)],S(['Prepare cement paste','Set measured cement and water masses.'],['Fill Vicat mould','Level the prepared paste.','Fill'],['Release plunger','Observe the supplied consistency endpoint.','Release'],['Record water mass','Record independently established endpoint water quantity.','Read']),(p,m)=>[r('Standard consistency',100*m.water/p.cement,'%',`100 × ${m.water}/${p.cement}`)],undefined,'Reference family: IS 4031 (consistency); this model calculates water percentage after endpoint is established.');
add('vicat-time',mat,'Vicat setting time','needle','Calculate elapsed initial and final setting times from observed endpoint timestamps after mixing.',[],[o('start','Mix start','min',0),o('initial','Initial setting endpoint','min',45),o('final','Final setting endpoint','min',240)],S(['Set time origin','Prepare virtual cement paste.'],['Check initial set','Advance to supplied initial setting endpoint.','Check needle'],['Check final set','Advance to final setting endpoint.','Check needle'],['Record elapsed times','Record both observed endpoint times.','Read']),(p,m)=>[r('Initial setting time',m.initial-m.start,'min',`${m.initial} − ${m.start}`),r('Final setting time',m.final-m.start,'min',`${m.final} − ${m.start}`)],(p,m)=>requireThat(m.initial>=m.start&&m.final>=m.initial,'Setting endpoints must be chronological.'),'Reference family: IS 4031 (setting times); endpoint validity must be established by the method.');
const experiments=Object.freeze(labs);
const subjects=[...new Set(labs.map(x=>x.group))];
function defaults(exp){return{p:Object.fromEntries(exp.fields.map(x=>[x.id,x.value])),m:Object.fromEntries(exp.obs.map(x=>[x.id,x.value]))}}
function evaluate(exp,p,m){for(const [fields,values] of [[exp.fields,p],[exp.obs,m]]) for(const x of fields){let n=values[x.id];requireThat(typeof n==='number'&&Number.isFinite(n)&&n>=x.min&&n<=x.max,`${x.label}: enter a number from ${x.min} to ${x.max} ${x.unit}.`)}exp.check(p,m);const res=exp.calc(p,m);requireThat(res.every(x=>Number.isFinite(x.value)),'Calculation produced an invalid value; check inputs.');return res;}
function format(n){if(n===0)return'0';if(Math.abs(n)<.001||Math.abs(n)>=1e7)return n.toExponential(4);return n.toLocaleString('en-IN',{maximumFractionDigits:5,useGrouping:false});}

return { experiments, subjects, defaults, evaluate, format };
})();
const __ops=(()=>{

// Original ICM operation scripts. These are accelerated educational sequences, not verified BIS procedures.
// Tool positions refer to the illustrated apparatus in 760 × 420 model space.
const P=(label,action,hint,tool,x,y,kind='once',count=1,read=[],visual=null)=>({label,action,hint,tool,x,y,kind,count,read,visual});
const S=(...steps)=>steps;
const O=(label,action,hint,tool,x,y,read=[],visual=null)=>P(label,action,hint,tool,x,y,'once',1,read,visual);
const T=(label,action,hint,tool,x,y,count,read=[],visual=null)=>P(label,action,hint,tool,x,y,'repeat',count,read,visual);
const H=(label,action,hint,tool,x,y,read=[],visual=null)=>P(label,action,hint,tool,x,y,'hold',1,read,visual);
const A=(tool,x,y,lab,act,hint,read=[],visual=null)=>O(lab,act,hint,tool,x,y,read,visual);
const press=(noun)=>S(O('Seat '+noun,'Position specimen','Place the specimen centrally between the platens.','Specimen',345,266,[],0),O('Zero load indicator','Zero gauge','Check alignment and zero the force display before loading.','Load dial',574,160,[],1),H('Apply load to endpoint','Hold load control','Hold the loading control to reach the supplied peak reading. The specimen response is illustrative.','Loading ram',345,150,[],2),O('Read peak force','Capture peak reading','Tap the load display, then transcribe the captured force in kN.','Digital load display',580,247,['load'],3));
const flow=(kind,ids)=>S(O('Prepare '+kind,'Seat test section','Confirm test geometry, zero levels and the collection setup.','Test section',350,238,[],0),H('Establish steady flow','Hold valve','Open the valve, letting the indicated practice flow stabilise.','Inlet valve',165,243,[],1),O('Capture head / flow','Take gauge reading','Read the instrument display and collection observations.','Gauge or head scale',535,142,ids,2));
const mass=(noun,tool,x,y,ids=['initial','remaining'])=>S(O('Load '+noun,'Place dry sample','Prepare the declared sample and tare the equipment.','Sample',350,265,[ids[0]],0),H('Operate '+tool,'Hold to operate','Run the accelerated exercise operation. Actual duration and conditioning are method dependent.',tool,x,y,[],1),O('Read mass','Capture balance reading','Read the terminal mass after the stated preparation or separation.','Balance readout',350,292,[ids[1]],2));
const absorption=(noun)=>S(O('Weigh dry '+noun,'Capture dry mass','Use a prepared oven-dry specimen in the balance.','Balance pan',350,248,['dry'],0),H('Condition specimen','Hold immersion control','Immerse the sample for the simulated conditioning stage. Remove surface water as applicable.','Water bath',540,242,[],1),O('Weigh conditioned sample','Capture wet mass','Read the conditioned mass with the appropriate surface condition.','Balance display',330,300,['wet'],2));
const survey=(label,obs1,obs2)=>S(O('Centre instrument','Set tripod','Seat and level the virtual instrument over the known station.','Tripod',345,265,[],0),O('Sight reference','Aim at back target','Align the telescope to the known reference.','Back target',135,160,obs1,1),O('Sight forward target','Aim at target','Rotate the telescope and capture the forward readings.','Forward target',610,160,obs2,2),O('Record field data','Complete field book','Transfer the captured observations and calculate.','Instrument',345,146,[],3));
const map={
slump:S(O('Seat the cone','Seat mould on plate','Seat the damp cone on a level non-absorbent base.','Mould',455,220,[],0),O('Fill layer 1','Scoop & pour','Fill the first approximately equal-volume layer.','Concrete pan',115,275,[],1),T('Compact layer 1','Tap rod / hold','Tap the rod to distribute 25 strokes. The tip must enter the first layer.','Tamping rod',355,135,25,[],1),O('Fill layer 2','Scoop & pour','Add concrete to the next approximately equal-volume layer.','Concrete pan',115,275,[],1),T('Compact layer 2','Tap rod / hold','Compact this layer with 25 strokes, extending into the preceding layer.','Tamping rod',355,135,25,[],1),O('Fill layer 3','Scoop & pour','Fill the final layer to the top.','Concrete pan',115,275,[],1),T('Compact layer 3','Tap rod / hold','Distribute the final 25 strokes; the total is 75.','Tamping rod',355,135,25,[],1),O('Strike off excess','Sweep straightedge','Level the top of concrete without adding more strokes.','Straightedge',355,125,[],1),H('Lift cone vertically','Hold lift control','Raise the cone vertically, then inspect the coherent true-slump specimen.','Cone handle',430,200,[],2),P('Measure specimen','Lock ruler reading','Drag the cursor to the highest point on the concrete; lock only when aligned.','Measuring ruler',230,195,'ruler',1,['final'],3)),
compaction:S(O('Tare cylinder','Weigh empty cylinder','Record the empty receiving cylinder mass.','Receiving cylinder',349,287,['empty'],0),O('Release upper hopper','Open upper gate','Let concrete fall into the lower hopper.','Upper gate',349,177,[],1),O('Release lower hopper','Open lower gate','Allow concrete to fall freely into the receiving cylinder.','Lower gate',349,253,[],2),O('Weigh partial sample','Read partial mass','Record mass of cylinder plus partly compacted concrete.','Cylinder',349,295,['partial'],2),H('Fully compact sample','Hold compaction control','Use a separately fully compacted specimen in the same cylinder.','Receiving cylinder',349,290,[],3),O('Weigh full sample','Read full mass','Record the cylinder plus fully compacted concrete.','Cylinder',349,295,['full'],3)),
cube:press('concrete cube'),split:press('concrete cylinder'),'brick-strength':press('brick'),
sieve:S(O('Assemble sieve stack','Seat sieves','Assemble the specified sieves from large to small aperture.','Sieve stack',349,184,[],0),O('Transfer soil','Pour dry sample','Pour the declared sample into the top sieve.','Top sieve',349,115,[],1),H('Separate fractions','Hold shaker switch','Shake the stack. The animation is accelerated and does not predict particle transport.','Shaker platform',349,312,[],2),...['a','b','c','d','e'].map((k,i)=>O('Weigh '+['4.75 mm','2.00 mm','0.425 mm','0.075 mm','pan'][i]+' fraction','Capture retained mass','Read the retained fraction separately; the full mass balance must close.','Sieve '+(i+1),349,116+38*i,[k],3))),
atterberg:S(O('Prepare paste','Place soil paste','Spread fine soil paste in the cup and cut the groove.','Soil cup',340,220,[],0),T('Operate cup','Tap cup / hold','Count 25 practice blows at the supplied 25-blow endpoint; this is not a fitted flow curve.','Cup crank',474,160,25,['ll'],1),H('Roll plastic-limit thread','Hold rolling control','Roll the prepared thread to its supplied crumbling endpoint.','Rolling plate',585,281,['pl'],2),O('Record moisture contents','Complete observations','Use the established water contents for the two limit tests.','Soil thread',585,281,[],3)),
proctor:S(O('Prepare mould','Seat mould','Confirm mould volume and tare. Prepare the moist soil.','Mould',349,270,[],0),...Array.from({length:3},(_,i)=>[O('Fill soil layer '+(i+1),'Add soil layer','Add the next layer of the prepared practice specimen.','Mould',349,236,[],1),T('Compact layer '+(i+1),'Tap rammer / hold','Apply 25 virtual blows in this illustrative light-compaction exercise; actual method depends on specified equipment.','Rammer',349,145,25,[],1)]).flat(),O('Weigh compacted mould','Capture wet mass','Read the mould plus compacted wet soil.','Mould',350,280,['wet'],2),O('Read water content','Capture moisture reading','Use the supplied independently measured water content.','Mould',350,280,['w'],3)),
permeability:S(O('Prepare saturated sample','Seat specimen','Confirm length and area; use a fully saturated specimen.','Soil column',332,221,[],0),H('Maintain constant head','Hold supply valve','Establish steady head and flow through the specimen.','Standpipe',455,130,['h'],1),H('Collect water','Hold collection control','Collect the supplied water volume over the recorded elapsed time.','Collection beaker',219,281,['v','t'],2)),
'falling-head':S(O('Prepare saturated sample','Seat specimen','Confirm standpipe area, specimen length and area.','Soil column',332,221,[],0),O('Read initial head','Capture initial head','Record the initial standpipe reading.','Standpipe scale',455,130,['h1'],1),H('Allow head to fall','Hold drainage control','Observe the illustrative head drop and capture elapsed time and final head.','Standpipe',455,210,['h2','t'],2)),
shear:S(O('Seat shear box','Place specimen','Confirm effective shear area.','Shear box',350,247,[],0),H('Apply normal force','Hold normal load','Apply the supplied normal force and capture it.','Normal ram',351,134,['n'],1),H('Translate shear box','Hold horizontal drive','Move the upper half horizontally to the supplied peak force.','Shear crank',570,205,[],2),O('Capture shear force','Read peak shear','Transfer the recorded peak load.','Shear drive',570,205,['s'],3)),
cbr:S(O('Prepare mould','Seat specimen','Set the prepared soil mould and surcharge.','CBR mould',346,272,[],0),O('Zero displacement','Seat plunger','Align the plunger and zero the reference travel.','Plunger',346,181,[],1),H('Penetrate 2.5 mm','Hold penetration control','Advance to the first prescribed displacement; capture its corrected force.','Plunger',346,181,['p25'],2),H('Penetrate 5 mm','Hold penetration control','Continue to 5 mm; capture the second corrected force.','Plunger',346,181,['p5'],3)),
impact:S(O('Weigh and fill cup','Load aggregate','Record original dry mass and seat the cup.','Aggregate cup',349,287,['initial'],0),T('Deliver impact blows','Tap hammer / hold','Count 15 virtual impacts in this practice sequence; check the specified method before real testing.','Impact hammer',349,190,15,[],2),O('Separate fines','Sieve impacted material','Use the prescribed sieve and retain the coarse fraction.','Cup',349,288,[],2),O('Capture retained mass','Read balance','Record retained mass.','Cup / balance reading',349,292,['remaining'],3)),
crushing:S(O('Prepare aggregate','Fill cylinder','Record original dry mass and seat the aggregate crushing cylinder.','Cylinder',349,273,['initial'],0),H('Apply compression','Hold ram control','Apply the virtual crushing operation; no crushing force is inferred from the mass.','Loading ram',345,150,[],2),O('Separate fines','Sieve crushed aggregate','Use the applicable test sieve after loading.','Cylinder',349,280,[],3),O('Capture retained mass','Read balance','Record mass after prescribed sieving.','Balance / sample',349,285,['remaining'],3)),
abrasion:S(O('Charge drum','Load aggregate and charge','Record original dry sample. Use the specified abrasive charge in the demonstration.','Drum opening',350,210,['initial'],0),H('Rotate abrasion drum','Hold drum switch','Rotate the drum in accelerated time. No abrasion prediction is made.','Drum drive',493,222,[],2),O('Separate material','Unload and sieve','Separate retained material after the exercise.','Drum',350,210,[],3),O('Capture retained mass','Read balance','Read the terminal dry retained mass.','Drum opening',350,210,['remaining'],3)),
penetration:S(O('Condition binder cup','Place cup','Use a prepared conditioned specimen.','Cup',367,280,[],0),O('Zero needle','Set needle on surface','Set the needle at the surface and zero the indicator.','Needle',365,216,[],1),...['a','b','c'].map((id,i)=>H('Penetration '+(i+1),'Hold release control','Release at a separate position on the binder and capture the supplied reading in 0.1 mm.','Needle',365,216,[id],2)),O('Record readings','Complete readings','Use the individual values, then calculate their mean.','Needle display',392,178,[],3)),
ductility:S(O('Mount briquette','Set grips','Fix the prepared briquette and record the starting mark.','Left grip',225,250,['start'],0),O('Condition water bath','Set bath','Confirm the conditioning context.','Water bath',400,210,[],1),H('Pull until break','Hold tensile drive','Move grips apart to the supplied break distance.','Moving grip',525,250,[],2),O('Read break distance','Capture ruler reading','Record the end mark in centimetres.','Ruler',350,180,['end'],3)),
softening:S(O('Mount rings and balls','Fit frame','Place prepared binder discs in the ring holders.','Ring-and-ball frame',365,185,[],0),O('Set bath','Seat rack','Place rack and temperature sensor in the bath.','Bath',350,265,[],1),H('Heat to ball 1 endpoint','Hold bath heater','Observe the first supplied ball endpoint and capture temperature.','Heater',350,300,['a'],2),H('Heat to ball 2 endpoint','Hold bath heater','Capture the second supplied endpoint temperature.','Heater',350,300,['b'],3)),
'aggregate-absorption':absorption('aggregate'),'brick-absorption':absorption('brick'),
flakiness:S(O('Prepare size fractions','Load graded aggregate','Record total mass of tested fractions.','Aggregate tray',345,270,['total'],0),H('Check thickness','Hold thickness gauge control','Separate particles that pass the applicable thickness openings.','Thickness gauge',345,180,[],1),O('Weigh flaky particles','Capture flaky mass','Read the mass classified as flaky.','Sample tray',345,270,['flaky'],2)),
tensile:S(O('Mount tension specimen','Clamp specimen','Confirm original diameter and gauge length.','Tensile specimen',344,235,[],0),O('Zero the load gauge','Zero indicator','Check grip alignment and zero force.','Load dial',574,160,[],1),H('Pull to yield','Hold tensile drive','Reach the supplied yield reading.','Crosshead',344,151,['yield'],2),H('Continue to peak force','Hold tensile drive','Capture the supplied maximum force. Fracture is not predicted.','Crosshead',344,151,['peak'],2),O('Measure final dimensions','Capture dimensions','Record the final gauge length and minimum diameter.','Specimen',344,235,['final','df'],3)),
torsion:S(O('Clamp circular shaft','Seat shaft','Set shaft diameter and gauge length.','Shaft',350,235,[],0),O('Zero rotation indicator','Zero dial','Set initial angular indication.','Rotation dial',497,236,[],1),H('Apply torque','Hold rotating grip','Twist the shaft to the supplied elastic torque.','Rotating grip',497,236,['t'],2),O('Measure angle','Capture twist','Record twist angle in degrees.','Rotation dial',497,236,['angle'],3)),
bending:S(O('Seat beam','Position on supports','Confirm clear span and rectangular section dimensions.','Beam',351,263,[],0),O('Zero displacement gauge','Zero indicator','Set the midspan gauge before applying force.','Displacement scale',370,273,[],1),H('Apply centre load','Hold load control','Apply the supplied central point load in the elastic exercise.','Loading ram',351,170,['load'],2),O('Read deflection','Capture midspan reading','Record the measured deflection in millimetres.','Displacement scale',370,274,['delta'],3)),
brinell:S(O('Seat specimen','Place test piece','Confirm indenter ball and test force.','Specimen table',367,270,[],0),H('Indent specimen','Hold indenter','Press the ball into the practice specimen.','Indenter',365,210,[],1),O('Measure first diameter','Read microscope X','Record first measured diameter.','Indentation',367,268,['a'],2),O('Measure second diameter','Read microscope Y','Record perpendicular diameter.','Indentation',367,268,['b'],2)),
venturi:flow('venturi',['h','v','t']),bernoulli:flow('Bernoulli test section',['q','h1','h2']),
reynolds:S(O('Set flow pipe','Prepare pipe','Confirm internal diameter and water viscosity.','Pipe',350,242,[],0),H('Establish flow','Hold valve','Set the supplied flow through the pipe.','Valve',165,243,[],1),O('Inject tracer','Release dye','Observe the qualitative tracer illustration based on the computed Reynolds number.','Dye inlet',245,145,[],2),O('Record discharge','Capture flow','Read measured discharge in L/s.','Flow outlet',550,242,['q'],3)),
'rect-weir':S(O('Set crest','Prepare weir','Confirm effective width and free-flow arrangement.','Weir plate',445,235,[],0),H('Establish flow','Operate inlet valve','Allow the upstream head to stabilise.','Inlet valve',165,180,[],1),O('Measure head and collection','Capture readings','Read the gauge and collection observations.','Head scale',185,186,['h','v','t'],2)), 'v-notch':S(O('Set notch','Prepare V-notch','Confirm notch included angle and free-flow arrangement.','Notch plate',482,220,[],0),H('Establish flow','Operate inlet valve','Allow the upstream head to stabilise.','Inlet valve',165,180,[],1),O('Measure head and collection','Capture readings','Read the gauge and collection observations.','Head scale',185,186,['h','v','t'],2)),orifice:S(O('Set orifice','Prepare tank','Confirm orifice diameter and head reference.','Orifice opening',413,232,[],0),H('Establish flow','Operate inlet valve','Allow jet and head to stabilise.','Inlet valve',200,130,[],1),O('Measure head and collection','Capture readings','Read the head scale, collected volume and time.','Head scale',156,200,['h','volume','t'],2)),
jar:S(O('Fill test jars','Place sample','Prepare equal sample volume and record initial turbidity.','Jar',234,236,['initial'],0),O('Dose coagulant','Add stock solution','Dose the measured volume of stock solution.','Jar',373,200,['dose'],1),H('Mix and settle','Hold mixer switch','Run accelerated mixing and settlement stages; supplied observations are not a predictive chemistry model.','Mixer',373,117,[],2),O('Read settled turbidity','Capture NTU','Record terminal measured turbidity.','Settled jar',512,235,['final'],3)),
ph:S(O('Calibrate probe','Set meter','Use the buffer calibration context for the prepared meter.','Meter',500,247,[],0),O('Place electrode','Immerse probe','Place rinsed electrode in sample.','Probe',297,216,[],1),...['a','b','c'].map((id,i)=>O('Capture repeat '+(i+1),'Read stable pH','Capture the supplied stable pH reading.','Meter display',500,247,[id],2))),
turbidity:S(O('Prepare cell','Place diluted sample','Set sample and dilution volumes.','Sample cell',297,250,[],0),O('Insert cell','Close instrument','Use the prepared calibrated optical meter.','Meter',500,247,[],1),O('Capture NTU','Read display','Record measured turbidity.','Meter display',500,247,['ntu'],2)),
bod:S(O('Prepare bottle','Set dilution','Set total bottle and sample volumes, assuming an unseeded exercise.','Bottle',297,235,[],0),O('Measure initial DO','Capture initial DO','Record initial dissolved oxygen.','Initial bottle',297,235,['d1'],1),H('Virtual incubation','Hold incubation control','Advance the stated practice incubation without modelling biological kinetics.','Incubation bottle',446,230,[],2),O('Measure final DO','Capture final DO','Record final dissolved oxygen.','Final bottle',446,235,['d2'],3)),
cod:S(O('Set prepared digests','Position sample','Use prepared virtual blank and sample, with no actual chemical handling.','Titration flask',343,297,[],0),H('Titrate blank','Hold burette stopcock','Capture supplied blank endpoint volume.','Stopcock',341,253,['a'],1),H('Titrate sample','Hold burette stopcock','Capture supplied sample endpoint volume.','Stopcock',341,253,['b'],2),O('Record titres','Complete readings','Check blank and sample volumes and titrant normality.','Burette scale',361,150,[],3)),
do:S(O('Set prepared sample','Seat flask','Use the already prepared virtual sample.','Flask',343,297,[],0),H('Reach titration endpoint','Hold stopcock','Capture the provided endpoint without chemical prediction.','Stopcock',341,253,[],1),O('Read titre','Capture volume','Record the titrant volume.','Burette scale',361,150,['t'],2)),
levelling:survey('level',['bs'],['fs']),theodolite:survey('theodolite',['a'],['b']),'total-station':survey('total station',[],['s','az','el']),
contour:S(O('Set baseline','Mark endpoints','Confirm baseline length and target RL.','Start staff',135,160,[],0),O('Read start point','Capture start RL','Record the start elevation.','Start staff',135,160,['a'],1),O('Read end point','Capture end RL','Record the end elevation.','End staff',610,160,['b'],2),O('Locate contour','Mark interpolation','Calculate the position from the endpoint readings; the terrain assumes linear elevation change.','Baseline',350,160,[],3)),
'cement-fineness':mass('cement sample','sieve shaker',349,312,['total','retained']),
vicat:S(O('Prepare paste','Mix sample','Confirm dry cement mass; use the prepared water quantity.','Vicat mould',367,270,[],0),O('Fill mould','Level paste','Fill the mould and level the material.','Mould',367,270,[],1),H('Release plunger','Hold release','Observe the supplied consistency endpoint; the motion is illustrative.','Plunger',365,210,[],2),O('Record water mass','Capture water mass','Record the water quantity at independently established consistency.','Mould',367,270,['water'],3)),
'vicat-time':S(O('Set mixing time','Start clock','Record the time origin.','Vicat mould',367,270,['start'],0),H('Check initial set','Hold needle release','Capture the supplied initial-set timestamp.','Needle',365,212,['initial'],1),H('Check final set','Hold needle release','Capture the supplied final-set timestamp.','Needle',365,212,['final'],2),O('Record elapsed times','Complete timestamps','Calculate elapsed minutes from the recorded time origin.','Mould',367,270,[],3))
};
function operations(exp){if(!map[exp.id])throw Error('Operation recipe missing: '+exp.id);return map[exp.id];}
const samples={
slump:[{final:225},{final:238},{final:205},{final:167}],compaction:[{},{partial:10.4},{partial:11.6}],cube:[{},{load:585},{load:742.5}],split:[{},{load:150},{load:210}],sieve:[{},{a:10,b:55,c:175,d:215,e:45},{a:40,b:100,c:180,d:160,e:20}],atterberg:[{},{ll:36,pl:19},{ll:58,pl:28}],proctor:[{w:8,wet:3990},{w:10,wet:4160},{w:12,wet:4200},{w:14,wet:4180},{w:16,wet:4130}],permeability:[{},{h:20,v:72,t:60},{h:40,v:128,t:60}],'falling-head':[{}, {h1:50,h2:25,t:120},{h1:50,h2:15,t:180}],shear:[{n:180,s:135},{n:360,s:210},{n:540,s:282}],cbr:[{},{p25:1.986,p5:2.794},{p25:3.31,p5:4.79}],impact:[{},{remaining:385},{remaining:435}],crushing:[{},{remaining:2250},{remaining:2460}],abrasion:[{},{remaining:3500},{remaining:3880}],penetration:[{},{a:49,b:51,c:50},{a:79,b:80,c:81}],ductility:[{},{end:65},{end:96}],softening:[{},{a:52,b:53},{a:45,b:46}],'aggregate-absorption':[{dry:2000,wet:2040},{dry:2000,wet:2025},{dry:2000,wet:2050}],flakiness:[{},{flaky:125},{flaky:245}],tensile:[{},{yield:40,peak:55,final:70,df:9.5},{yield:48,peak:62,final:76,df:8.8}],torsion:[{},{t:20,angle:.45},{t:30,angle:.68}],bending:[{load:250,delta:.667},{load:500,delta:1.333333333},{load:750,delta:2}],brinell:[{},{a:3.9,b:4},{a:4.4,b:4.5}],venturi:[{},{h:.1,v:10,t:17},{h:.3,v:10,t:10}],bernoulli:[{},{q:.6,h1:.88,h2:.79},{q:1,h1:.92,h2:.70}],reynolds:[{q:.02},{q:.04},{q:.10}], 'rect-weir':[{},{h:.08,v:54,t:4.5},{h:.12,v:75,t:3.4}],'v-notch':[{}, {h:.08,v:15,t:6},{h:.12,v:25,t:3.6}],orifice:[{},{h:.25,volume:5,t:21},{h:.75,volume:5,t:12}],jar:[{dose:1,initial:60,final:34},{dose:2,initial:60,final:15},{dose:3,initial:60,final:8},{dose:4,initial:60,final:12}],ph:[{},{a:6.8,b:6.9,c:6.9},{a:8.1,b:8.2,c:8.1}],turbidity:[{},{ntu:8},{ntu:27}],bod:[{},{d1:8.2,d2:5.2},{d1:8.8,d2:2.8}],cod:[{},{a:20,b:15},{a:20,b:9}],do:[{},{t:5.8},{t:8.1}],levelling:[{},{bs:1.45,fs:2.3},{bs:2.2,fs:1.5}],theodolite:[{},{a:15,b:83},{a:270,b:5}],'total-station':[{},{s:43,az:35,el:2},{s:62,az:122,el:-3}],contour:[{},{a:102,b:112},{a:98,b:108}],'brick-strength':[{},{load:136.8},{load:205.2}],'brick-absorption':[{},{wet:2200},{wet:2360}],'cement-fineness':[{},{retained:4.5},{retained:8.2}],vicat:[{},{water:112},{water:128}],'vicat-time':[{}, {initial:55,final:280},{initial:35,final:200}]};
const graphDefaults={proctor:['w','1'],shear:['result:0','1'],jar:['result:0','obs:final'],reynolds:['q','1'],bending:['load','obs:delta'],torsion:['t','obs:angle'],venturi:['h','1'],permeability:['h','0'],slump:['trial','0'], 'rect-weir':['h','1'],'v-notch':['h','1'],orifice:['h','1'],bernoulli:['q','2']};
function sampleFor(exp,base,index){let a=samples[exp.id];if(!a)throw Error('No specimen sets');return {...base,...a[index%a.length]}}
function apparatusName(exp){return operations(exp).map(s=>s.tool).filter((v,i,a)=>a.indexOf(v)===i).join(' • ')}

return { operations, samples, sampleFor, apparatusName, graphDefaults };
})();
const __bench=(()=>{
const {format}=__models;

// Original instrument drawings. Coordinates describe illustrative equipment, not CAD dimensions.
function drawApparatus(canvas,exp,state){
 const c=canvas.getContext('2d');if(!c)return;
 const W=760,H=420;canvas.width=W;canvas.height=H;
 let stage=state.stage||0,complete=stage>=exp.steps.length, progress=state.progress||0, p=state.p||{},m=state.sample||{};
 const ink='#26363e', steel='#8da0a6',red='#843b50', blue='#4b9bb0', concrete='#898981', soil='#9f7553';
 const rect=(x,y,w,h,fill,stroke=ink,l=1.5)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.strokeRect(x,y,w,h)}};
 const line=(x,y,x2,y2,color=ink,w=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
 const poly=(points,color,stroke=ink)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke()}};
 const ellipse=(x,y,rx,ry,fill,stroke=ink)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}};
 const txt=(s,x,y,size=13,color=ink,weight='500')=>{c.fillStyle=color;c.font=weight+' '+size+'px system-ui, sans-serif';c.fillText(s,x,y)};
 const metal=(x,w)=>{let gr=c.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#647982');gr.addColorStop(.17,'#d7e0df');gr.addColorStop(.52,'#a4b5b9');gr.addColorStop(.82,'#e6eeeb');gr.addColorStop(1,'#75898e');return gr};
 const glass=(x,y,w,h,fill='#cfdee0')=>{rect(x,y,w,h,'#f5faf9','#82969d');if(fill)rect(x+3,y+h*.38,w-6,h*.62-3,fill,null);line(x+6,y+4,x+6,y+h-6,'#fff',2)};
 const ruler=(x,y,h,marks=10)=>{rect(x,y,21,h,'#f7f2d8','#ae9b70');for(let i=0;i<=marks;i++){let yy=y+i*h/marks;line(x+1,yy,x+(i%2?9:15),yy,'#6c6550',1);}};
 const label=(s,x,y,x2,y2)=>{line(x,y,x2,y2,'#657a82',1);txt(s,x2+5,y2+4,12,'#52616a')};
 const bench=()=>{ellipse(351,335,280,19,'#b8bfbc55',null);rect(50,329,660,15,'#88949a','#607077');rect(70,344,10,20,'#5c727a');rect(680,344,10,20,'#5c727a')};
 const frame=(top=96)=>{rect(173,top,32,222,metal(173,32));rect(480,top,32,222,metal(480,32));rect(155,top,375,24,'#526873');rect(155,311,375,18,'#536772')};
 const phase=stage+progress/100, applied=stage>=3?1:stage===2?progress/100:0;
 let bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#f1f3ef');bg.addColorStop(.65,'#dce4df');bg.addColorStop(1,'#c1ccc5');rect(0,0,W,H,bg,null);
 for(let x=20;x<W;x+=24)line(x,0,x,321,'#cfd7d640',1);
 for(let y=20;y<321;y+=24)line(0,y,W,y,'#cfd7d640',1);
 rect(0,0,W,45,'#f5f6f2',null);txt(exp.title,22,29,16,ink,'700');txt('ICM / VIRTUAL APPARATUS',520,29,12,red,'700');
 bench();
 switch(exp.apparatus){
 case 'cone': {
  const x=355,base=324,h=195;const count=state.strokes||0;let fill=stage>1?1:Math.min(1,count/75),lift=stage>=3?1:stage===2?progress/100:0;
  const actual=Math.max(0,Math.min(1,(m.final||0)/(p.height||300))); 
  let ah=lift>0?h*(1-(1-actual)*lift):h*fill;
  if(fill>0)poly([[x-82,base],[x-61,base-ah],[x+35,base-ah+5],[x+81,base]],'#92928b','#666d68');
  if(fill>0){c.save();c.beginPath();c.moveTo(x-82,base);c.lineTo(x-61,base-ah);c.lineTo(x+35,base-ah+5);c.lineTo(x+81,base);c.closePath();c.clip();for(let i=0;i<325;i++){let yy=base-2-(i*31.17%Math.max(8,ah)),xx=x-81+(i*67.33)%163;ellipse(xx,yy,1+(i%4)*.42,.65+(i%3)*.4,i%3===0?'#555b54':i%3===1?'#b0afa6':'#777b70',null)}c.restore()}
  let y=base-h-lift*72;
  if(lift<.98){poly([[x-84,base-lift*72],[x-44,y],[x+44,y],[x+84,base-lift*72]],metal(x-84,168));ellipse(x,y,44,11,'#637780');if(fill>0)ellipse(x,y+3,37,7,concrete);line(x-65,y+58,x-105,y+60,steel,8);line(x+65,y+58,x+105,y+60,steel,8)}
  else {poly([[530,312],[562,117],[638,117],[670,312]],metal(530,140));ellipse(600,117,38,9,'#53666c');txt('Mould removed',552,103,12)}
  if(stage===1){let rodY=95+progress/100*37;line(x,rodY,x,rodY+115,'#374d55',7);txt('Compaction rod',390,75)}
  ruler(226,base-h,h);for(let i=0;i<=6;i++){let yy=base-i*h/6;txt(format((p.height||300)*i/6),190,yy+3,10,'#665e4d')}
  if(lift>0){let measuring=stage===3,cy=measuring?base-h*progress/100:base-ah;line(246,cy,x-60,cy,red,2);txt(measuring?'Align cursor to top':'Measured height',66,cy-7,11,red);if(measuring)txt(format((p.height||300)*progress/100)+' mm',84,cy+7,13,red,'700');}
  if(stage===1)txt('Layer '+Math.min(3,Math.floor(count/25)+1)+' / 3 · '+count+' / 75 strokes',236,374,16,red,'700');
  else txt('Base plate / cone / vertical measuring scale',183,374,14);
  break;
 }
 case 'press':case 'utm':{
  frame();const tension=exp.apparatus==='utm';let head=tension?150-25*applied:exp.id==='cbr'?135+((stage===2?progress/100:stage>=3?1+(stage===3?progress/100:1):0)*24):135+47*applied;rect(288,119,110,head-105,metal(288,110));rect(266,head,154,15,'#40565e');
  if(tension){rect(326,head+15,36,20,'#73838b');poly([[326,head+35],[336,head+46],[336,257],[326,269],[362,269],[352,257],[352,head+46],[362,head+35]],metal(326,36));rect(326,269,36,18,'#667980');}
  else if(exp.id==='cbr'){rect(274,251,145,55,metal(274,145));ellipse(346,251,72,12,soil);rect(333,head+15,26,251-head-15,metal(333,26));}
  else if(exp.id==='split'){ellipse(344,257,54,46,concrete);rect(280,298,130,9,'#667a80');}
  else{let col=exp.id==='brick-strength'?'#b2765e':concrete;poly([[293,237],[395,237],[419,219],[317,219]],'#aeaaa1');rect(293,237,102,66,col);poly([[395,237],[419,219],[419,285],[395,303]],'#797a72');}
  ellipse(574,160,42,42,'#fff');for(let i=0;i<9;i++){let a=Math.PI*(.75+i*.1875);line(574+30*Math.cos(a),160+30*Math.sin(a),574+36*Math.cos(a),160+36*Math.sin(a),'#536b75',1)}let a=Math.PI*(.75+1.5*applied);line(574,160,574+31*Math.cos(a),160+31*Math.sin(a),red,3);ellipse(574,160,4,4,red);txt('Load indicator',530,221,12);let forceKey=m.load!==undefined?'load':m.peak!==undefined?'peak':m.p25!==undefined?(stage>=3?'p5':'p25'):null;
  if(forceKey){rect(525,230,111,35,'#263e46','#6a858c');let ratio=stage>=exp.steps.length?1:stage>=3&&exp.id!=='cbr'?1:stage>=2?progress/100:0;txt(format((m[forceKey]||0)*ratio)+' kN',535,253,13,'#bde5d0','700');}
  if(exp.id==='cbr'&&stage>=2)txt('Travel '+format(stage===2?2.5*progress/100:stage===3?2.5+2.5*progress/100:5)+' mm',504,286,12,red,'700');label('Specimen',420,270,485,272);txt('Hydraulic loading frame',268,374,14);break;
 }
 case 'hopper':{
  if(exp.id==='proctor'){rect(274,225,150,95,metal(274,150));ellipse(349,225,75,16,stage?soil:'#526873');rect(326,86+applied*50,47,105,metal(326,47));rect(308,179+applied*50,83,15,'#53666d');label('Compaction rammer',373,137,459,120);label('Mould',420,265,480,260);}
  else {poly([[252,91],[446,91],[377,172],[321,172]],metal(252,194));poly([[276,187],[422,187],[371,251],[327,251]],metal(276,146));rect(310,265,78,59,metal(310,78));if(phase>1){for(let i=0;i<9;i++)ellipse(333+i%3*12,180+i*5,4,3,concrete,null)} if(phase>=2){ellipse(349,265,38,8,concrete)}line(321,177,382,177,'#667a80',5);label('Hoppers',447,110,479,90);label('Receiving cylinder',388,294,459,294);}txt('Controlled compaction / mass measurement',202,374,14);break;
 }
 case 'sieve': {
  const n=exp.id==='sieve'?5:exp.id==='flakiness'?3:2;for(let i=0;i<n;i++){let y=116+i*38;rect(267,y,164,36,metal(267,164));ellipse(349,y,82,12,'#829398');ellipse(349,y,70,7,'#596d71');for(let j=0;j<16;j++){let xx=280+(j*23)%136, yy=y-1+(j%2)*3;ellipse(xx,yy,2.4,1.4,phase>=2?soil:'#cbdbd8',null)}}rect(245,306,210,20,'#526873');label('Sieve stack',431,156,470,137);txt('Screening / retained fractions',236,374,14);break;
 }
 case 'cup': {
  rect(225,270,250,56,'#838c8a');ellipse(341,216,80,33,metal(261,160));poly([[261,216],[280,254],[401,254],[421,216]],'#968266');ellipse(341,216,77,26,soil);line(338,194,342,237,'#f0e5cf',3);rect(425,184,15,89,steel);line(433,196,474,160,ink,6);ellipse(474,160,11,11,red);rect(525,287,130,22,'#c4af93');line(542,281,640,281,soil,6);label('Grooved soil paste',300,205,155,161);txt('Cup and plastic-limit thread',237,374,14);break;
 }
 case 'column': {
  glass(281,100,101,221,'#c0ae86');rect(285,166,93,114,soil,'#a28b65');for(let i=0;i<24;i++)ellipse(293+i*31%80,172+i*13%102,2,2,'#776651',null);rect(309,77,45,22,steel);glass(440,75,32,173,'#91c2d0');line(455,249,455,293,blue,6);line(455,293,382,293,blue,6);line(281,133,221,133,blue,6);line(221,133,221,250,blue,6);glass(174,254,90,70,'#91c2d0');ruler(479,82,149);label('Soil sample',382,222,486,221);txt('Water head / saturated soil column',227,374,14);break;
 }
 case 'shear': {
  rect(220,217,270,106,'#657880');rect(260+applied*25,179,180,48,steel);rect(260,230,180,42,soil);rect(275,192,150,32,soil);rect(330,94,42,85,metal(330,42));rect(294,165,115,14,'#51656c');line(446,205,563,205,red,8);ellipse(570,205,16,16,'#aebcbf');label('Shear plane',445,228,482,257);txt('Normal load and horizontal shear',215,374,14);break;
 }
 case 'drum': {
  rect(180,130,25,182,steel);rect(493,130,25,182,steel);rect(205,163,288,119,metal(205,288));ellipse(205,222,38,59,'#6c8290');ellipse(493,222,38,59,'#526772');let a=phase*2.1;line(493,222,493+35*Math.cos(a),222+49*Math.sin(a),red,5);rect(248,149,98,20,'#526873');txt('Abrasion drum',264,374,14);break;
 }
 case 'impact':{
  rect(205,91,25,232,steel);rect(466,91,25,232,steel);rect(198,84,300,20,'#536771');rect(329,105,40,90+applied*60,metal(329,40));rect(300,187+applied*35,98,37,'#526771');rect(283,270,131,48,metal(283,131));ellipse(348,269,65,10,soil);txt('Impact hammer / aggregate cup',236,374,14);break;
 }
 case 'needle':{
  rect(245,308,230,21,'#526873');rect(245,95,24,213,metal(245,24));rect(254,94,210,22,'#687a81');rect(350,115,30,84,metal(350,30));let tip=215+Math.min(1,Math.max(0,phase-1))*48;line(365,188,365,tip,ink,4);rect(314,265,105,56,metal(314,105));ellipse(367,265,52,11,exp.group==='Transportation Engineering'?'#433d39':concrete);ruler(392,131,106);label('Moving plunger / needle',365,tip,464,tip-25);txt('Penetration / endpoint instrument',223,374,14);break;
 }
 case 'ductility':{
  glass(157,187,446,130,'#a0c9ce');let dx=phase>=2?Math.min(118,(phase-2)*80):0;rect(203-dx/4,232,50,36,'#6c8187');rect(499+dx/4,232,50,36,'#6c8187');poly([[253-dx/4,232],[300,246],[442,246],[499+dx/4,232],[499+dx/4,268],[442,254],[300,254],[253-dx/4,268]],'#4d4840');line(200,179,550,179,'#786454',2);for(let i=0;i<18;i++)line(200+i*20,174,200+i*20,182,'#786454',1);txt('Water bath / stretching grips',241,374,14);break;
 }
 case 'torsion':{
  rect(166,160,88,147,metal(166,88));rect(453,160,88,147,metal(453,88));rect(254,215,199,42,metal(254,199));ellipse(254,236,12,21,'#84969b');ellipse(453,236,12,21,'#84969b');for(let i=0;i<8;i++)line(276+i*22,215,291+i*18,257,'#798b90',1);ellipse(497,236,39,39,'#d0d9d7');let ang=phase*.4;line(497,236,497+32*Math.cos(ang),236+32*Math.sin(ang),red,3);txt('Fixed grip / rotating grip',254,374,14);break;
 }
 case 'beam':{
  const def=phase>=2?Math.min(12,(phase-2)*10):0;poly([[187,274],[220,308],[154,308]],steel);poly([[515,274],[548,308],[482,308]],steel);c.beginPath();c.moveTo(164,263);c.quadraticCurveTo(351,263+def*2,538,263);c.strokeStyle='#536a76';c.lineWidth=19;c.stroke();rect(324,108,53,95,metal(324,53));line(351,203,351,247+def,red,5);poly([[341,244+def],[351,263+def],[361,244+def]],red);ruler(369,244,70);txt('Simply supported specimen / central loading',193,374,14);break;
 }
 case 'pipe':{
  let narrow=exp.id==='venturi'||exp.id==='bernoulli';poly(narrow?[[145,204],[266,204],[310,226],[415,226],[456,204],[580,204],[580,277],[456,277],[415,255],[310,255],[266,277],[145,277]]:[[145,215],[580,215],[580,269],[145,269]],'#b5d4da','#637d88');for(let i=0;i<5;i++){let x=180+i*84+((stage>0?progress:0)%20);line(x,242,x+24,242,blue,2);poly([[x+24,242],[x+16,237],[x+16,247]],blue)}for(let i of [245,390,511]){glass(i,95,18,120,'#8abdc9');line(i+9,215,i+9,229,blue,4)}ruler(537,91,110);label('Piezometric tubes',400,106,453,78);txt('Steady flow / head measurement',231,374,14);break;
 }
 case 'weir':{
  glass(153,137,438,180,'#94c1cc');let x=415; if(exp.id==='v-notch')poly([[x,127],[x+68,218],[x+136,127],[x+136,315],[x,315]],'#718991');else rect(x,218,62,97,'#718991');if(phase>=1){c.beginPath();c.moveTo(x-80,197);c.quadraticCurveTo(x+26,181,x+83,246);c.strokeStyle='#539eb1';c.lineWidth=8;c.stroke()}ruler(176,139,145);label('Control section',456,243,489,265);txt('Upstream head / downstream collection',217,374,14);break;
 }
 case 'beaker':case 'bottle':case 'meter':case 'burette':case 'balance':{
  if(exp.apparatus==='balance'){rect(239,276,239,50,'#677c83');rect(272,287,112,25,'#263b41');txt(stage>=2?'READ MASS':'BALANCE',280,306,13,'#d6e9d8','700');ellipse(352,273,85,12,metal(267,170));rect(313,214,83,52,exp.id.includes('brick')?'#aa6551':soil);glass(501,166,83,149,'#a6c9d2');}
  else if(exp.apparatus==='burette'){rect(210,92,17,227,steel);rect(176,309,152,17,'#5b7078');glass(328,77,26,175,'#b4cdd0');ruler(361,78,170);line(341,252,341,265,ink,3);line(330,254,353,254,red,4);glass(277,272,130,48,'#9ab9ad');if(phase>=1)ellipse(341,269,2,4,blue,null);label('Titrant column',354,122,430,111);}
  else if(exp.apparatus==='meter'){rect(421,214,164,99,'#516c76');rect(437,228,130,38,'#d5ebe1');txt(stage>=2?'STABLE':'READY',449,252,18,ink,'700');glass(234,184,132,135,'#a6cbd0');line(503,211,503,157,ink,3);line(503,157,297,157,ink,3);rect(290,156,15,117,metal(290,15));}
  else if(exp.apparatus==='bottle'){glass(244,157,107,162,'#a8c9cd');rect(278,130,39,28,metal(278,39));glass(392,157,107,162,'#b6d4d5');rect(426,130,39,28,metal(426,39));txt('INITIAL',265,144,11);txt('FINAL',433,144,11);}
  else {const count=exp.id==='jar'?3:2;for(let i=0;i<count;i++){let x=184+i*139;glass(x,161,100,156,exp.id==='jar'?(phase>=2?'#a8c5ba':'#b2a88a'):'#adc9cb');if(exp.id==='jar'){line(x+50,110,x+50,272,steel,5);line(x+25,272,x+75,272,ink,5);if(phase>=2)rect(x+4,301,92,13,soil,null)}else{line(x+15,187,x+85,187,steel,5);ellipse(x+50,190+Math.min(70,phase*17),11,11,metal(x+38,24));}}}
  txt('Measurement bench / specimen conditioning',208,374,14);break;
 }
 case 'survey':{
  rect(0,272,760,57,'#a4ad93',null);line(0,273,760,273,'#8f9c8b',2);let theta=phase*.65;
  line(345,181,277,326,'#a67d46',8);line(345,181,412,326,'#a67d46',8);line(345,181,345,324,'#a67d46',8);rect(318,154,54,32,'#526873');rect(311,130,69,25,'#788f93');line(290,142,408,142,ink,11);ellipse(409,142,11,12,blue);ruler(122,100,219,18);ruler(604,100,219,18);if(phase>1){c.setLineDash([6,6]);line(389,142,phase<2.75?143:604,phase<2.75?154:163,red,2);c.setLineDash([])}txt('Benchmark',77,94,13);txt('Target',605,94,13);txt('Instrument / survey sight line',262,374,14);break;
 }
 default: rect(230,190,300,120,steel);txt('Virtual instrument',285,245,18);
 }
 if(complete){rect(18,389,725,24,'#edf6ed',null);txt('ENDPOINT REACHED · record the instrument readings in the observations panel.',30,405,12,'#2c6250','700')}
 else {rect(18,389,725,24,'#f5f6f2',null);txt('APPARATUS VIEW · '+exp.steps[Math.min(stage,exp.steps.length-1)].label,30,405,12,red,'700')}
}
function drawChart(canvas,exp,trials,xKey,yKey){
 let ctx=canvas.getContext('2d');if(!ctx)return;const W=680,H=285;canvas.width=W;canvas.height=H;
 ctx.fillStyle='#fffefa';ctx.fillRect(0,0,W,H);ctx.fillStyle='#333039';ctx.font='600 14px system-ui';
 const def=(key,x)=>{key=String(key);if(key==='trial')return {label:'Trial',unit:'',get:(t,i)=>i+1};if(key.startsWith('result:')||!x&&!key.startsWith('obs:')){let i=Number(key.replace('result:','')),r=trials[0]?.results[i];return {label:r?.label||'Result',unit:r?.unit||'',get:t=>t.results[i]?.value}}
 let id=key.replace('obs:',''),f=[...exp.fields,...exp.obs].find(v=>v.id===id);return {label:f?.label||id,unit:f?.unit||'',get:t=>x?(t.p[id]??t.m[id]):t.m[id]};};
 const X=def(xKey,true),Y=def(yKey,false),pts=trials.map((t,i)=>({x:X.get(t,i),y:Y.get(t,i),i:i+1})).filter(q=>Number.isFinite(q.x)&&Number.isFinite(q.y));if(!pts.length){ctx.fillText('Record a trial to display a data point.',22,40);return}
 const bar=xKey==='trial',d=bar?pts.slice(-12):pts,xs=d.map(q=>q.x),ys=d.map(q=>q.y),L=88,T=36,R=654,B=228;
 let minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 if(bar){minY=Math.min(0,minY);maxY=Math.max(0,maxY);if(minY===maxY)maxY=1;else if(maxY>0)maxY*=1.15;else minY*=1.15;}else{if(minX===maxX){let k=Math.max(.0000001,Math.abs(minX)*.1);minX-=k;maxX+=k}if(minY===maxY){let k=Math.max(.0000001,Math.abs(minY)*.1);minY-=k;maxY+=k}}
 const fy=y=>B-(y-minY)/(maxY-minY)*(B-T),fx=x=>L+(x-minX)/(maxX-minX)*(R-L);
 const label=q=>q.label+(q.unit?' ('+q.unit+')':'');
 const tick=v=>Math.abs(v)<.001&&v!==0?v.toExponential(2):Number(v.toPrecision(4)).toString();
 ctx.fillText(label(Y),12,20);ctx.font='11px system-ui';
 for(let i=0;i<=4;i++){let y=T+(B-T)*i/4,v=maxY-(maxY-minY)*i/4;ctx.strokeStyle='#e1ddd4';ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(R,y);ctx.stroke();ctx.fillStyle='#56545a';ctx.fillText(tick(v),7,y+3);if(!bar){let x=L+(R-L)*i/4;ctx.textAlign='center';ctx.fillText(tick(minX+(maxX-minX)*i/4),x,B+17);ctx.textAlign='left'}}
 ctx.strokeStyle='#646168';ctx.beginPath();ctx.moveTo(L,T);ctx.lineTo(L,B);ctx.lineTo(R,B);ctx.stroke();
 if(bar){let gap=(R-L)/d.length,bw=Math.min(46,gap*.66);d.forEach((q,i)=>{let x=L+gap*(i+.5),y=fy(q.y),zero=fy(0);ctx.fillStyle='#843b50';ctx.fillRect(x-bw/2,Math.min(y,zero),bw,Math.max(1,Math.abs(y-zero)));ctx.textAlign='center';ctx.font='600 11px system-ui';ctx.fillStyle='#562236';ctx.fillText(tick(q.y),x,q.y>=0?y-7:y+13);ctx.font='11px system-ui';ctx.fillText('T'+q.i,x,B+17);ctx.textAlign='left'});}
 else{for(let q of d){ctx.fillStyle='#843b50';ctx.beginPath();ctx.arc(fx(q.x),fy(q.y),4.5,0,2*Math.PI);ctx.fill()}if(d.length>1&&['proctor','shear','bending','torsion','jar'].includes(exp.id)){const ordered=[...d].sort((a,b)=>a.x-b.x);ctx.strokeStyle='#843b5066';ctx.lineWidth=1.4;ctx.beginPath();ordered.forEach((q,i)=>i?ctx.lineTo(fx(q.x),fy(q.y)):ctx.moveTo(fx(q.x),fy(q.y)));ctx.stroke();}}
 ctx.fillStyle='#333039';ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillText(label(X),L+(R-L)/2,H-10);ctx.textAlign='left';
}
// Semi-log grain-size curve from actual recorded passing percentages. Pan has no sieve aperture.
function drawSieveChart(canvas,results){
 const c=canvas.getContext('2d');if(!c)return;canvas.width=680;canvas.height=260;
 const l=56,r=651,t=20,b=212,log=Math.log10,fx=x=>l+(log(x)-log(.05))/(log(5)-log(.05))*(r-l),fy=y=>b-y/100*(b-t);
 c.fillStyle='#fffefa';c.fillRect(0,0,680,260);c.font='12px system-ui';c.fillStyle='#333039';c.fillText('% passing',5,13);
 for(let y=0;y<=100;y+=20){c.strokeStyle='#dfddd5';c.beginPath();c.moveTo(l,fy(y));c.lineTo(r,fy(y));c.stroke();c.fillStyle='#555';c.fillText(y+'%',18,fy(y)+4)}
 for(let x of [.05,.075,.1,.2,.425,1,2,4.75]){let xx=fx(x);c.strokeStyle='#dfddd5';c.beginPath();c.moveTo(xx,t);c.lineTo(xx,b);c.stroke();c.fillStyle='#555';c.fillText(String(x),xx-10,b+15)}
 c.strokeStyle='#5d6264';c.beginPath();c.moveTo(l,t);c.lineTo(l,b);c.lineTo(r,b);c.stroke();c.fillStyle='#333039';c.fillText('Sieve aperture (mm, log scale)',220,247);
 const points=[4.75,2,.425,.075].map((x,i)=>[fx(x),fy(results[i].value)]).reverse();c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle='#843b50';c.lineWidth=2.5;c.stroke();for(const [x,y] of points){c.beginPath();c.arc(x,y,4.5,0,Math.PI*2);c.fillStyle='#843b50';c.fill()}
}

// Original ICM upgraded physical-tool bench. These are procedural demonstrations;
// material test observations come from explicitly supplied exercise records.
function equalVolumeHeight(f,h=300){
 let lo=0,hi=1;const V=t=>t-t*t/2+t*t*t/12,all=V(1);
 for(let i=0;i<36;i++){let m=(lo+hi)/2;if(V(m)<Math.max(0,Math.min(1,f))*all)lo=m;else hi=m;}return h*(lo+hi)/2;
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function benchKit(c){
 const path=(pts,fill,stroke='#46585a',lw=1.4)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
 const rect=(x,y,w,h,col,stroke=null)=>{c.fillStyle=col;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4;c.strokeRect(x,y,w,h)}};
 const ell=(x,y,rx,ry,col,stroke=null)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke()}};
 const ln=(x,y,X,Y,col='#526467',w=1.6)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 const txt=(s,x,y,size=13,col='#273c3e',weight=500,align='left')=>{c.font=weight+' '+size+'px system-ui';c.fillStyle=col;c.textAlign=align;c.fillText(String(s),x,y);c.textAlign='left'};
 const metal=(x,w)=>{let g=c.createLinearGradient(x,0,x+w,0);[[0,'#586c70'],[.14,'#ccd6d2'],[.38,'#e1e8e2'],[.63,'#94a4a3'],[.82,'#d3dfdb'],[1,'#536b70']].forEach(([t,v])=>g.addColorStop(t,v));return g};
 const grain=(x,y,w,h,col='#838779',n=100)=>{for(let i=0;i<n;i++){let xx=x+((i*47.177)%w),yy=y+((i*31.71)%Math.max(1,h));ell(xx,yy,1+(i%4)*.5,.6+(i%3)*.45,i%3===0?'#565c51':i%3===1?'#b1b3a3':col)}};
 return {path,rect,ell,ln,txt,metal,grain};
}
function backdrop(c,k){
 const {rect,ln,txt,ell,path}=k;let g=c.createLinearGradient(0,0,0,420);g.addColorStop(0,'#eff2ed');g.addColorStop(.67,'#dce4df');g.addColorStop(1,'#a6b0aa');rect(0,0,760,420,g);
 for(let i=0;i<7;i++)ln(0,50+i*43,760,50+i*43,'#ced8d2',1);
 for(let i=0;i<13;i++)ln(i*68,45,i*68,315,'#d5ded8',1);
 rect(0,0,760,44,'#f9faf6');txt('ICM / LABORATORY BENCH',19,27,13,'#704051',750);
 path([[24,333],[710,333],[752,383],[0,383]],'#aebbb5','#879993');ell(370,348,295,23,'#69786f35');rect(0,383,760,37,'#e9eee8');
}
function drawSlump46(canvas,exp,state){
 canvas.width=760;canvas.height=420;const c=canvas.getContext('2d'),k=benchKit(c),{rect,ell,ln,txt,path,metal,grain}=k;
 backdrop(c,k);const p=state.p,m=state.sample,s=state.stage,op=exp.steps[s],f=state.progress/100||0,H=p.height,base=324,hh=203,sc=hh/H,cx=355,top=base-hh,R=77,r=38;
 const isFill=[1,3,5].includes(s),isTamp=[2,4,6].includes(s),layer=Math.min(3,Math.max(1,Math.floor((s-1)/2)+1)),fraction=s===0?0:s>=7?1:isFill?(layer-1+f)/3:layer/3;
 const level=equalVolumeHeight(fraction,H),cy=base-level*sc;
 const plate=(x,y)=>{path([[x-130,y-7],[x+128,y-7],[x+163,y+21],[x-158,y+21]],'#bdc8c2','#758884');path([[x-158,y+21],[x+163,y+21],[x+163,y+29],[x-158,y+29]],'#798b87');};
 plate(cx,base);ell(115,302,85,20,'#64797155');ell(115,275,75,23,metal(43,145),'#536b6d');path([[42,273],[63,300],[168,300],[190,273]],metal(42,148));ell(115,273,72,21,'#818777','#4a5c56');c.save();c.beginPath();c.ellipse(115,273,70,20,0,0,Math.PI*2);c.clip();grain(42,251,145,44,'#737667',200);c.restore();txt('Fresh concrete',45,247,12,'#415c52',650);
 const concrete=(x,y,h,wide=1)=>{if(h<=.01)return;let upper=base-h*sc,rr=(R-(R-r)*h/H)*wide;const body=[[x-rr,upper+3],[x-rr*.62,upper],[x-rr*.1,upper+2],[x+rr*.55,upper+1],[x+rr,upper+4],[x+R*wide,y],[x+R*.7*wide,y+11],[x-R*.7*wide,y+11],[x-R*wide,y]];let g=c.createLinearGradient(x-R,0,x+R,0);g.addColorStop(0,'#747a6d');g.addColorStop(.4,'#a2a497');g.addColorStop(1,'#666e60');path(body,g,'#566257');c.save();c.clip();grain(x-R*wide,upper,R*2*wide,y-upper+12,'#777e70',250);c.restore();ell(x,upper+3,rr*.94,8,'#999e8e','#667163');};
 const mould=(x,y,section,frac)=>{let t=y-hh;ell(x,y+7,R+13,15,'#65786f30');path([[x-r,t],[x+r,t],[x+R,y],[x-R,y]],metal(x-R,R*2));ell(x,t,r,10,'#455d60','#9baeb0');ell(x,t+1,r-4,7,frac>.98?'#929989':'#536963');if(section){c.save();path([[x-r*.7,t+2],[x+r*.7,t+2],[x+R*.73,y],[x-R*.73,y]],'#485c54',null);c.clip();concrete(x,y,level);for(let q of [1/3,2/3])if(frac>q+.01){let l=base-equalVolumeHeight(q,H)*sc;c.setLineDash([4,4]);ln(x-R,l,x+R,l,'#d9e1d2',1.2);c.setLineDash([]);}c.restore();}ell(x,t,r,10,null,'#b8c6c3');ln(x-R,y,x+R,y,'#53696b',4);for(let d of [-1,1]){let a=x+d*(R*.75);ln(a,y-102,a+d*23,y-103,'#506b6e',8);ln(a+d*23,y-103,a+d*23,y-83,'#c6d3ce',6);ln(a+d*23,y-83,a,y-83,'#718b89',7);path([[x+d*(R-3),y-4],[x+d*(R+29),y],[x+d*(R+29),y+8],[x+d*(R-3),y+5]],metal(x-R,R*2));}};
 let removed=s>=9, lift=s===8?f:0;
 if(removed||lift>0){let h=removed?m.final:H+(m.final-H)*lift;concrete(cx,base,h,1+.10*(1-h/H));if(removed)mould(595,base,false,0);else mould(cx+240*Math.max(0,(lift-.60)/.40),base-225*Math.min(1,lift/.60)+225*Math.max(0,(lift-.60)/.40),false,0);}
 else {mould(cx+(s===0?110*(1-f):0),base,s>0,fraction);}
 if(isFill&&f>0&&f<1){let a=Math.sin(f*Math.PI),sx=115+(cx-115)*Math.min(1,f*2.6),sy=270-(155+hh*.25)*a;ln(sx,sy-50,sx,sy,'#684e3d',9);path([[sx-26,sy],[sx+28,sy],[sx+20,sy+30],[sx-20,sy+30]],metal(sx-26,52));if(f>.40&&f<.85)for(let j=0;j<14;j++)ell(cx-15+(j*11)%31,top+((j*13+f*180)%65),2.5,2,'#777d70');}
 if(isTamp){let count=state.operationCount||0,off=[0,-20,18,-11,11,-30,29,-6,25,-25][count%10],x=cx+off;let prior=equalVolumeHeight((layer-1)/3,H),depth=layer===1?0:Math.max(0,prior-H/12);let target=base-depth*sc-3;let above=cy-18;let contact=state.pulse||0,tip=above+(target-above)*Math.sin(Math.PI*contact);let g=metal(x-5,10);rect(x-5,Math.max(46,tip-220),10,tip-Math.max(46,tip-220),g,'#4b6162');ell(x,tip-1,5,3,'#607a76','#3e5452');if(contact>.35&&contact<.72){ell(x,Math.min(cy+8,tip),17,4,null,'#ead6aa');for(let j=0;j<6;j++)ell(x-14+j*5,cy-2-(j%2)*5,2,1.8,'#777d70');}txt('Layer '+layer+'  ·  '+count+' / 25 strokes',500,105,15,'#704051',750);txt('Total: '+((layer-1)*25+count)+' / 75',500,127,13,'#52655e');}
 if(s===7){let x=330+80*f;rect(x-77,top-7,154,10,metal(x-77,154),'#536767');txt('Strike off excess',520,92,13,'#704051',650)}
 if(s===8){txt('VERTICAL LIFT',500,75,13,'#704051',750);ln(485,252,485,135,'#704051',3);path([[478,143],[485,131],[492,143]],'#704051',null);}
 if(removed){let x=230;rect(x-10,top-4,25,hh+8,'#eee5c7','#988967');for(let i=0;i<=H;i+=H/30){let y=base-i*sc;ln(x-8,y,x+(Math.round(i/(H/30))%5===0?9:2),y,'#5b5746',1);if(Math.round(i/(H/30))%5===0)txt(format(i),x-13,y+3,10,'#5b5746',600,'right');}let y=base-(state.marker??H)*sc;rect(x+14,y-7,225,7,metal(x+14,225),'#4c6766');ln(x+14,y,cx+105,y,'#843b50',2);txt(format(state.marker??H)+' mm',x-15,y-7,13,'#843b50',750,'right');txt('Drag scale / straightedge',18,91,13,'#843b50',650);txt('Removed mould',542,96,12,'#52655e',650);}
 txt('Level base plate',cx-65,372,12,'#4e645c',650);txt(op?op.label:'Trial ready for recording',20,404,13,'#704051',750);
}
// Distinct apparatus for previously mismatched instruments.
function specialBench(c,exp,state){
 const k=benchKit(c),{rect,ell,ln,txt,path,metal,grain}=k,op=exp.steps[state.stage],f=state.progress/100||0,id=exp.id;backdrop(c,k);
 if(id==='flakiness'){
  rect(178,108,330,148,metal(178,330),'#52686a');for(let i=0;i<6;i++){let w=12+i*8,x=198+i*49;rect(x,129,w,102,'#334c4a');txt(String(i+1),x+2,249,10,'#233b38')};path([[184,265],[506,265],[551,320],[160,320]],'#b7c3bd','#5b716c');for(let i=0;i<34;i++){let x=180+(i*37)%321,y=282+(i*13)%29;ell(x,y,5+i%5,2+i%3,'#8d8470','#6d6757')};if(state.stage===1)ell(344,265-67*f,10,3.5,'#9d8e72','#5f6255');txt('Thickness gauge openings',210,92,13,'#53685e',650);
 }else if(id==='turbidity'){
  rect(370,172,215,154,metal(370,215),'#536865');rect(399,192,154,34,'#203a3b');txt(state.stage>=2&&state.progress===100?format(state.sample.ntu)+' NTU':'OPTICAL METER',411,214,13,'#bfe2cc',750);ell(477,246,34,12,'#405b5c');rect(467,249,22,55,'#375150');let yy=state.stage===1?234+35*f:state.stage>1?270:234;let xx=state.stage>=1?477:273;rect(xx-20,yy-36,40,60,'#bfdbd4','#76978f');rect(xx-16,yy-12,32,31,'#adae85');ell(xx,yy-36,20,7,'#476464');txt('Optical sample cell',218,330,12,'#52655e');
 }else if(id==='orifice'){
  rect(174,112,242,214,'#b9cece','#607e7b');rect(187,150,216,162,'#76b5c5');ln(188,150,403,150,'#e5f1ee',2);ell(413,232,12,12,'#43575b');if(state.stage>=1){c.beginPath();c.moveTo(416,232);c.quadraticCurveTo(506,232,553,306);c.strokeStyle='#6daebc';c.lineWidth=7+2*f;c.stroke();}path([[502,294],[599,294],[585,336],[517,336]],'#b6d4d2','#587a79');rect(522,313,57,20,'#8dbcc5');rect(146,135,19,180,'#f2e9cc','#92876c');for(let i=0;i<12;i++)ln(148,140+i*14,159,140+i*14,'#81745a',1);ln(200,100,200,151,'#667d7d',9);ell(200,130,17,17,'#95566a','#643e4c');ln(184,130,216,130,'#d7b8c2',5);txt('Head above opening',80,104,12,'#52655e',650);txt('Collection vessel',496,352,12,'#52655e',650);
 }else if(id==='contour'){
  rect(100,95,550,232,'#bfc4a1','#75866e');for(let i=0;i<7;i++){c.beginPath();c.moveTo(100,100+i*35);c.bezierCurveTo(247,140+i*25,467,50+i*45,650,103+i*34);c.strokeStyle='#818f60';c.lineWidth=1.5;c.stroke()};let a=state.sample.a,b=state.sample.b,q=clamp((state.p.target-a)/(b-a),0,1);ln(135,160,610,160,'#843b50',3);ell(135,160,7,7,'#843b50');ell(610,160,7,7,'#843b50');txt('A',120,148,15,'#843b50',750);txt('B',609,148,15,'#843b50',750);if(state.stage>=3){let x=135+475*q;ell(x,160,8,8,'#1f7765');ln(x,170,x,255,'#1f7765',2);txt('Interpolated point',x,275,12,'#265c50',650,'center');}txt('Surveyed baseline',350,318,13,'#52655e',650,'center');
 }else if(id==='softening'){
  rect(186,140,388,186,'#c4d8d6','#829d98');rect(194,165,372,153,'#b0c8c0');rect(223,316,313,15,metal(223,313));ln(365,85,365,316,'#738a88',5);for(let [i,x] of [300,430].entries()){let move=state.stage>=2?Math.min(90,((state.stage-2)>i?1:state.stage-2===i?f:0)*90):0;ln(x-40,189,x+40,189,'#8a785c',8);ell(x,184,29,8,'#464a3d','#738573');ell(x,176+move,9,9,metal(x-9,18),'#536966');if(move>4){path([[x-17,188],[x+17,188],[x+8,176+move],[x-8,176+move]],'#5c5448',null);}}rect(509,102,12,169,'#f0ebdc','#857e68');for(let i=0;i<10;i++)ln(510,114+i*15,518,114+i*15,'#746b5b');txt('Heated bath / two test rings',237,355,12,'#52655e',650);
 }else if(['cube','split','brick-strength','crushing','cbr','tensile'].includes(id)){
  let isTension=id==='tensile',isCBR=id==='cbr',isSplit=id==='split',isCrushing=id==='crushing',isBrick=id==='brick-strength';
  // Two steel posts, moving crosshead, textured specimen and lower platen. Load travel is illustrative.
  let g=c.createLinearGradient(0,90,0,323);g.addColorStop(0,'#55696e');g.addColorStop(1,'#253f46');
  path([[163,304],[511,304],[552,325],[199,325]],'#7f9695','#425c5e');rect(199,325,353,11,g,'#425c5e');
  for(let x of [174,480]){rect(x,93,34,211,metal(x,34),'#526b6e');path([[x+34,93],[x+44,101],[x+44,299],[x+34,304]],'#546e71');}
  path([[153,91],[529,91],[548,102],[170,102]],'#91a6a6','#50686d');rect(170,102,378,24,g,'#52696c');rect(271,284,154,16,'#536e70','#3a5256');path([[271,284],[425,284],[442,277],[287,277]],'#a1b0ab','#567072');
  let q=op?.kind==='hold'?f:state.stage>1?1:0,head=137;
  if(isCBR){let travel=state.stage<2?0:state.stage===2?2.5*f:state.stage===3?2.5+2.5*f:5;head=137+travel*5;rect(274,244,145,40,metal(274,145),'#566d6c');ell(346,244,72,13,'#9a8568','#54695f');rect(333,head+13,26,244-head-13+travel*2,metal(333,26),'#52696c');txt(format(travel)+' mm',527,286,13,'#843b50',750);}
  else if(isTension){head=151-19*q;rect(322,head+14,45,23,metal(322,45),'#40565a');path([[322,head+37],[336,head+46],[336,246],[322,258],[367,258],[353,246],[353,head+46],[367,head+37]],metal(322,45),'#536d70');rect(322,258,45,20,metal(322,45),'#40565a');}
  else{
   let top=isSplit?216:isCrushing?225:isBrick?239:214;
   head=137+(top-149)*q;
   if(isSplit){ell(345,250,47,34,'#94978b','#67776c');c.save();c.clip();grain(299,216,92,68,'#72786a',180);c.restore();}
   else if(isCrushing){rect(287,225,116,58,metal(287,116),'#52696c');ell(345,225,58,10,'#95886c','#5e6e61');}
   else{let end=283,front=isBrick?'#aa7760':'#999c90',side=isBrick?'#845d4f':'#6c7669';path([[292,top+12],[386,top+12],[410,top],[315,top]],isBrick?'#c29174':'#b5b8aa','#67776c');path([[386,top+12],[410,top],[410,end-12],[386,end]],side,'#68776b');rect(292,top+12,94,end-top-12,front,'#657469');c.save();c.beginPath();c.rect(294,top+13,90,end-top-14);c.clip();grain(294,top+13,90,end-top-14,isBrick?'#b18a6f':'#82877a',160);c.restore();}
  }
  rect(290,125,112,Math.max(8,head-125),metal(290,112),'#536d6e');rect(268,head,155,13,metal(268,155),'#4c666a');ell(575,159,43,43,'#f9faf4','#678384');for(let i=0;i<11;i++){let a=Math.PI*(.75+1.5*i/10);ln(575+31*Math.cos(a),159+31*Math.sin(a),575+37*Math.cos(a),159+37*Math.sin(a),'#738b85',1)}
  let aq=isCBR?Math.min(1,(state.stage>=3?1:0)+(state.stage===2?f:0)):q,a=Math.PI*(.75+1.5*aq);ln(575,159,575+32*Math.cos(a),159+32*Math.sin(a),'#843b50',3);ell(575,159,3.5,3.5,'#843b50');
  let force=isCBR?(state.stage===2?state.sample.p25*f:state.stage>=3?state.sample.p25+(state.sample.p5-state.sample.p25)*(state.stage===3?f:1):0):isTension?(state.stage===2?state.sample.yield*f:state.stage>=3?state.sample.yield+(state.sample.peak-state.sample.yield)*(state.stage===3?f:1):0):state.sample.load===undefined?null:state.sample.load*q;
  rect(523,226,115,42,'#203b40','#759087');txt(force===null?'LOAD ACTIVE':format(force)+' kN',533,250,15,'#d2ebd3',750);txt('Load indicator',532,216,11,'#546b62');txt('Testing frame',293,354,13,'#52655e',650);
 }else if(id==='proctor'||id==='impact'){
  let impact=id==='impact',pulse=state.pulse||0,drop=(state.stage>=1?Math.sin(Math.PI*pulse)*105:0),n=state.operationCount||0;rect(232,106,22,218,metal(232,22));rect(451,106,22,218,metal(451,22));rect(224,103,259,18,'#5d7173');let top=245,fill=impact?1:Math.min(1,Math.max(0,(Math.floor((state.stage+1)/2)+(state.stage%2===1?f-1:0))/3));rect(282,top,140,77,metal(282,140),'#52686a');ell(352,top,70,12,'#6c7d77');if(fill>0){ell(352,top,65,10,'#9d866c','#6c705b');grain(296,239,112,10,'#8b755c',80)}let hammerY=127+drop;rect(343,53,18,hammerY-53+8,metal(343,18),'#52686a');rect(310,hammerY,84,31,metal(310,84),'#52686a');if(pulse>.4&&pulse<.65){ell(352,top-2,27,7,null,'#e5c695');}txt(impact?'Impact hammer':'Compaction rammer',475,146,13,'#53665e',650);txt('Count '+n,494,174,16,'#843b50',750);txt('Prepared sample cup',282,352,12,'#52655e',650);
 }
 else return false;
 txt(op?op.label:'Trial ready for recording',20,404,13,'#704051',750);return true;
}
function drawInteractiveBench(canvas,exp,state){
 if(exp.id==='slump'){drawSlump46(canvas,exp,state)}
 else{
  let original=exp.original,op=exp.steps[state.stage],done=state.stage>=exp.steps.length;canvas.width=760;canvas.height=420;
  let c=canvas.getContext('2d');
  if(!specialBench(c,exp,state)){
   let vis=done?original.steps.length:op.visual??Math.min(state.stage,original.steps.length-1);
   let pr=state.progress||0;if(op?.kind==='repeat')pr=100*(state.pulse||0);
   // The original procedural drawings receive phase and actuator travel, not fabricated measurements.
   drawApparatus(canvas,original,{...state,stage:vis,progress:pr,strokes:state.operationCount||0});
   c=canvas.getContext('2d');
   // New physical motion overlays for moving parts which were static in the original bench.
   const k=benchKit(c),{rect,ell,ln,txt,path,metal}=k;
   if(['pipe','weir'].includes(original.apparatus)){let vy=original.apparatus==='pipe'?243:180;ell(165,vy,17,17,'#895169','#543a49');let a=(state.stage===1?state.progress/100:state.stage>1?1:0)*Math.PI/2;ln(165-15*Math.cos(a),vy-15*Math.sin(a),165+15*Math.cos(a),vy+15*Math.sin(a),'#e4d0d4',4);}
   if(op&&state.progress>0&&state.progress<100){
    const t=state.progress/100;
    if(original.apparatus==='sieve'){let dx=6*Math.sin(t*34*Math.PI);ln(248+dx,314,456+dx,314,'#843b50',5);for(let j=0;j<8;j++)ell(300+(j*19)%100+dx,126+(j*29)%150,2,2,'#9d7652');}
    if(idHas(exp.id,['permeability','falling-head'])){let yy=90+(exp.id==='falling-head'?105*t:0);rect(444,80,23,Math.max(6,yy-80),'#e7ece8');ln(445,yy,467,yy,'#267b91',3);ell(220,229+(t*110)%43,3,5,'#4b9bb0');}
    if(original.apparatus==='burette'){let yy=86+105*t;rect(332,80,18,yy-80,'#e9f0ec');ln(333,yy,350,yy,'#458a98',2);ell(341,253+(t*100)%35,2.5,4,'#70b5b8');}
    if(original.apparatus==='pipe'||original.apparatus==='weir'){for(let j=0;j<5;j++){let x=160+(j*80+t*90)%400;ell(x,242+Math.sin(x*.05)*2,2.7,2.7,'#288e9f');}if(exp.id==='reynolds'&&state.stage>=2){let q=state.sample.q/1000,d=state.p.d/1000,re=4*q/(Math.PI*d*state.p.nu*1e-6);c.beginPath();for(let x=160;x<580;x+=5){let yy=242+(re>4000?10*Math.sin(x*.09+t*10):re>2300?4*Math.sin(x*.06+t*8):0);x===160?c.moveTo(x,yy):c.lineTo(x,yy)}c.strokeStyle='#9a3b58';c.lineWidth=3;c.stroke();}}
    if(original.apparatus==='cup'){let lift=8*Math.sin(Math.PI*(state.pulse||0));ell(341,216-lift,76,23,'#a08865','#536867');ln(338,194-lift,342,237-lift,'#eadbc0',2);}
    if(original.apparatus==='beaker'&&exp.id==='jar')for(let i=0;i<3;i++){let x=234+i*139;let a=t*35;ln(x-24*Math.cos(a),272,x+24*Math.cos(a),272,'#53696b',5);}
    if(idHas(exp.id,['aggregate-absorption','brick-absorption'])&&state.stage===1){let y=186+83*t;rect(514,y-40,57,34,exp.id.includes('brick')?'#aa6551':'#90846c','#596b60');}
    if(exp.id==='ductility'&&state.stage===2&&t>.95){rect(338,240,19,21,'#a0c9ce');}
   }
   // The top header stays consistent even in an extended operation script.
   k.rect(0,0,760,45,'#f7f8f4');k.txt(exp.title,20,28,16,'#304343',750);k.txt('ICM / VIRTUAL LAB',575,28,12,'#843b50',650);
   k.rect(0,387,760,33,'#eef2eb');k.txt(op?op.label:'Trial ready for recording',20,407,13,'#843b50',750);
  }
 }
 // A real clickable target follows the named apparatus operation. It is not a decorative button.
 const c=canvas.getContext('2d'),op=exp.steps[state.stage];if(!op||state.mode==='manual')return;
 const k=benchKit(c),{ell,ln,txt,rect}=k;
 if(op.kind!=='ruler'){
  c.save();c.setLineDash([4,4]);ell(op.x,op.y,24,24,null,'#70273e');c.restore();ell(op.x,op.y,5,5,'#843b50','#fff'); 
  let x=clamp(op.x+26,15,590),y=clamp(op.y-30,66,355);c.font='600 12px system-ui';let name=op.tool,w=Math.min(160,c.measureText(name).width+18);x=clamp(x,10,750-w);rect(x,y-15,w,22,'#fffaf0','#b58a49');txt(name,x+8,y,12,'#562236',650);
 }
 if(exp.id!=='slump'){
  let recent=exp.obs.filter(f=>state.captured?.[f.id]!==undefined).at(-1);
  if(recent){let value=format(state.captured[recent.id])+' '+recent.unit;let text=recent.label.length>29?recent.label.slice(0,27)+'…':recent.label;rect(14,52,174,43,'#213e3e','#68877c');txt(text,22,68,10,'#b5d0c3',600);txt(value,22,86,15,'#d5f3d5',750);}
 }
}
function idHas(x,a){return a.includes(x)}

return { drawInteractiveBench, drawChart, drawSieveChart };
})();
(()=>{
const {experiments,subjects,defaults,evaluate,format}=__models;
const {operations,samples,sampleFor,apparatusName,graphDefaults}=__ops;
const {drawInteractiveBench,drawChart,drawSieveChart}=__bench;



const $=id=>document.getElementById(id),key='icm.virtual-lab.v44';
const labs=experiments.map(e=>({...e,original:e,steps:operations(e)}));
const byid=new Map(labs.map(e=>[e.id,e]));
const el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const blank=exp=>({version:46,mode:'guided',stage:0,operationCount:0,progress:0,pulse:0,marker:defaults(exp).p.height||300,p:defaults(exp).p,sample:sampleFor(exp,defaults(exp).m,0),sampleIndex:0,captured:{},observations:{},trials:[],recorded:false});
let storage={},exp=null,state=null,saveAvailable=true;
try{storage=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{storage={};saveAvailable=false}
function load(e){
 const d=blank(e),saved=storage[e.id];if(!saved||typeof saved!=='object')return d;
 let trials=[];for(const t of (Array.isArray(saved.trials)?saved.trials:[]).slice(-100)){try{trials.push({...t,results:evaluate(e,t.p,t.m)})}catch{}}
 const mode=['guided','independent','manual'].includes(saved.mode)?saved.mode:'guided';
 if(saved.version!==46)return {...d,mode,trials}; // preserve all valid V44 records; start an old unfinished workflow afresh
 try{
  let p={...d.p,...saved.p},sample={...d.sample,...saved.sample};let stage=Math.min(e.steps.length,Math.max(0,Math.trunc(+saved.stage||0)));
  if(stage>0||+saved.progress>0)evaluate(e,p,sample);
  let op=e.steps[stage],captured={};for(const x of e.obs){if(typeof saved.captured?.[x.id]==='number'&&Number.isFinite(saved.captured[x.id]))captured[x.id]=saved.captured[x.id];}
  if(!saved.recorded&&stage>0&&e.steps.slice(0,stage).flatMap(o=>o.read).some(k=>captured[k]===undefined))return {...d,mode,trials};
  return {...d,p,sample,mode,stage,trials,captured,progress:Math.min(99,Math.max(0,+saved.progress||0)),operationCount:Math.min(Math.max(0,(op?.count||1)-1),Math.max(0,Math.trunc(+saved.operationCount||0))),marker:Math.max(0,Math.min(p.height||300,+saved.marker||0)),observations:saved.observations||{},recorded:!!saved.recorded&&trials.length>0,sampleIndex:Math.max(0,Math.min(samples[e.id].length-1,Math.trunc(+saved.sampleIndex||0))),graphX:saved.graphX,graphY:saved.graphY};
 }catch{return {...d,mode,trials}}
}
function save(){if(!exp||!state)return;storage[exp.id]=state;try{localStorage.setItem(key,JSON.stringify(storage));$('save-status').textContent='Progress saved locally on this device.'}catch{$('save-status').textContent='Local saving unavailable. Download a report to keep your work.';saveAvailable=false}}
function theme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('icm-theme',t)}catch{}}
let themeValue='light';try{let value=localStorage.getItem('icm-theme');if(['light','dark'].includes(value))themeValue=value}catch{} theme(themeValue);
$('theme').addEventListener('click',()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
$('count').textContent=experiments.length;$('subject-count').textContent=subjects.length;
function renderCatalog(){
 const q=$('search').value.trim().toLowerCase(),list=$('lab-list');list.replaceChildren();
 for(const g of subjects){
  let items=labs.filter(e=>e.group===g&&(!q||(g+' '+e.title+' '+e.description).toLowerCase().includes(q)));if(!items.length)continue;
  let details=el('details',undefined,'lab-group'),summary=el('summary',g);summary.append(el('small',items.length+' experiment'+(items.length===1?'':'s')));details.append(summary);details.open=!!q||g===subjects[0];
  const grid=el('div',undefined,'experiment-grid');for(const e of items){let b=el('button',undefined,'experiment-card');b.type='button';b.append(el('strong',e.title),el('small',e.steps.length+' hands-on operations · '+(storage[e.id]?.trials?.length||0)+' recorded trials'));b.addEventListener('click',()=>open(e.id));grid.append(b)}details.append(grid);list.append(details);
 }
 if(!list.children.length)list.append(el('p','No experiments match your search.'));
}
$('search').addEventListener('input',renderCatalog);
function open(id){
 stopMotion();exp=byid.get(id);if(!exp)return;state=load(exp);
 $('catalog').hidden=true;$('workspace').hidden=false;$('crumb').textContent=exp.group;$('experiment-title').textContent=exp.title;$('experiment-description').textContent=exp.description;$('mode').value=state.mode;$('method').textContent=exp.standard;
 $('limits').textContent='Virtual readings come from prepared educational specimens or manual observations. Motion is procedural, accelerated where necessary, not a calibrated physical model. Check current method, equipment and sample preparation independently.';
 $('aim').textContent=exp.description;$('equipment').textContent=apparatusName(exp);$('theory').textContent=exp.description+' Record instrument values with the displayed units, then calculate and inspect the substituted equation.';$('precautions').replaceChildren(...[...new Set([exp.steps[0].hint,exp.steps.find(x=>x.kind==='hold'||x.kind==='repeat')?.hint||exp.steps.at(-1).hint,'Check the measuring scale, zero reading, calibration and units. Use the actual applicable method for laboratory work.'])].map(x=>el('li',x)));
 if(saveAvailable===false)$('save-status').textContent='Local storage is unavailable.';
 $('error').textContent='';$('pdf-status').replaceChildren();renderFields();renderAll();save();try{history.replaceState(null,'','#'+id)}catch{};window.scrollTo(0,0);
}
function close(){stopMotion();save();exp=null;state=null;$('workspace').hidden=true;$('catalog').hidden=false;renderCatalog();try{history.replaceState(null,'',location.pathname+location.search)}catch{}window.scrollTo(0,0)}
$('back').addEventListener('click',close);
function readField(input){return input.value.trim()===''?null:Number(input.value)}
function field(x,val,cb,disabled=false){
 let l=el('label',undefined,'field'),span=el('span',x.label),wrap=el('span',undefined,'num'),i=el('input');i.type='number';i.step='any';i.min=x.min;i.max=x.max;i.value=val??'';i.disabled=disabled;i.inputMode='decimal';i.dataset.field=x.id;i.addEventListener('input',()=>cb(readField(i)));wrap.append(i,el('span',x.unit,'unit'));l.append(span,wrap);return l;
}
function renderFields(){
 const manual=state.mode==='manual',locked=(!manual&&(state.stage>0||state.progress>0||busy))||state.recorded;
 $('params').replaceChildren(...exp.fields.map(x=>field(x,state.p[x.id],v=>{state.p[x.id]=v;if(x.id==='height')state.marker=v;clearError();save();if(v!==null&&Number.isFinite(v)&&v>=x.min&&v<=x.max)draw()},locked)));
 if(!exp.fields.length)$('params').append(el('p','No additional specimen dimensions required.','micro'));
 $('scenario').hidden=manual;$('sample-label').hidden=manual;$('sample-select').replaceChildren(...samples[exp.id].map((m,i)=>{let o=el('option','Specimen '+String(i+1).padStart(2,'0'));o.value=i;return o}));$('sample-select').value=String(state.sampleIndex);$('sample-select').disabled=locked;
 $('scenario-fields').replaceChildren(...exp.obs.map(x=>field(x,state.sample[x.id],v=>{state.sample[x.id]=v;clearError();save();draw()},locked)));
 $('setup-note').textContent=manual?'Enter measured values independently of the practice apparatus.':locked?'Setup locked for this trial. Start a new trial to change values.':'Choose a specimen and confirm setup. Read the measurements from the apparatus during the experiment.';
 const canRead=manual||state.stage>=exp.steps.length;
 $('obs-fields').replaceChildren(...exp.obs.map(x=>field(x,state.observations[x.id],v=>{state.observations[x.id]=v;clearError();save()},!canRead||state.recorded)));
}
function clearError(){ $('error').textContent='';$('error').className=''}
function message(msg,ok=false){$('error').textContent=msg;$('error').className=ok?'ok':''}
let busy=false,frame=0,repeatTimer=null,holding=false,token=0,drag=false,suppressClick=false;
const now=()=>performance.now();
const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const raf=cb=>window.requestAnimationFrame(cb),caf=id=>window.cancelAnimationFrame(id);
function draw(){if(!exp||!state)return;try{drawInteractiveBench($('bench'),exp,state)}catch(e){operationMessage('Check the specimen dimensions before operating the bench.',true)}}
function current(){return exp?.steps[state?.stage]}
function operationMessage(t,warning=false){$('operation-status').textContent=t;$('operation-status').classList.toggle('warning',warning)}
function capture(ops){for(const id of ops.read){state.captured[id]=ops.kind==='ruler'?state.marker:state.sample[id]}}
function renderCaptured(){
 $('capture-grid').replaceChildren(...exp.obs.filter(f=>state.captured[f.id]!==undefined).map(f=>{let d=el('div',undefined,'gauge');d.append(el('small',f.label),el('strong',String(state.captured[f.id])),el('span',f.unit));return d}));
}
function renderPhase(){
 const complete=state.stage>=exp.steps.length,manual=state.mode==='manual',op=current(),repeat=op?.kind==='repeat',ruler=op?.kind==='ruler',hold=op?.kind==='hold';
 $('phase').textContent=manual?'Manual observations':complete?'Ready to record':'Operation '+(state.stage+1)+' of '+exp.steps.length;
 $('completion').textContent=manual?'Manual calculation':state.stage+' / '+exp.steps.length+' operations completed';
 $('steps').replaceChildren(...exp.steps.map((x,i)=>el('li',x.label,i<state.stage?'done':i===state.stage?'active':'')));
 $('control').hidden=manual||complete;$('bench').hidden=manual;$('gauges').hidden=manual||!complete;
 if(!manual&&complete){$('gauge-grid').replaceChildren(...exp.obs.map(x=>{let d=el('div',undefined,'gauge');d.append(el('small',x.label),el('strong',String(state.captured[x.id])),el('span',x.unit));return d}))}
 if(!complete&&!manual){
  $('action-title').textContent=op.label;$('hint').textContent=state.mode==='guided'?op.hint:'Complete the named operation using the apparatus.';
  $('tool-help').textContent=ruler?'Move the ruler on the bench or use the precise height control.':repeat?'Tap the marked '+op.tool.toLowerCase()+' once for one stroke, or hold it for repeated strokes.':hold?'Tap the marked '+op.tool.toLowerCase()+' to start or pause the operation.':'Tap the marked '+op.tool.toLowerCase()+' on the bench, or use the button.';
  $('actuator-wrap').hidden=!ruler;$('tamp-wrap').hidden=!repeat;$('action').hidden=repeat;
  $('tamp-progress').max=op.count;$('tamp-progress').value=state.operationCount;$('tamp-value').textContent=state.operationCount+' / '+op.count;$('tamp').textContent=op.action;$('tamp').disabled=false;
  $('action').textContent=busy&&hold?'Pause operation':busy?'Operating…':state.progress>0&&hold?'Resume operation':op.action;
  $('action').disabled=busy&&!hold;
  $('run-meter').hidden=!hold;$('run-meter').value=state.progress;
  if(ruler){$('actuator-label').textContent='Measured height (mm)';$('actuator').min=0;$('actuator').max=state.p.height;$('actuator').step=1;$('actuator').value=state.marker;$('actuator-value').textContent=format(state.marker)+' mm'}
  renderCaptured();
 }
 const available=manual||complete;
 $('obs-status').textContent=state.recorded?'Trial recorded':available?'Awaiting readings':'Complete apparatus procedure';
 $('obs-hint').textContent=manual?'Use your measured values; these are not verified instrument measurements.':available?(state.mode==='guided'?'Transfer captured readings yourself or use the copy shortcut.':'Transfer the instrument readings without hints.'):'The observation sheet unlocks after all required operations.';
 $('calculate').disabled=!available||state.recorded;$('copy-readings').hidden=manual||state.mode==='independent';$('copy-readings').disabled=!complete||state.recorded;draw();
}
function stopRepeating(){holding=false;if(repeatTimer!==null)clearInterval(repeatTimer);repeatTimer=null}
function stopMotion(){token++;if(frame)caf(frame);frame=0;busy=false;stopRepeating();drag=false;suppressClick=false;if(state)state.pulse=0;}
function advance(){let op=current();if(!op)return;capture(op);state.stage++;state.operationCount=0;state.progress=0;state.pulse=0;busy=false;stopRepeating();if(state.stage>=exp.steps.length&&exp.obs.some(x=>state.captured[x.id]===undefined)){operationMessage('Exercise definition has an incomplete observation path. Please use manual mode.',true);return}operationMessage(op.read.length?'Captured '+op.read.map(k=>exp.obs.find(f=>f.id===k)?.label).join(', ')+'.':'Operation complete.');clearError();renderFields();renderPhase();save();}
function validSetup(){try{evaluate(exp,state.p,state.sample);return true}catch(e){operationMessage(e.message,true);message(e.message);return false}}
function animation(kind){
 if(busy||!validSetup())return;const op=current();if(!op)return;
 busy=true;let own=++token,start=null,initial=kind==='stroke'?0:state.progress/100,duration=reduced?1:kind==='stroke'?240:op.kind==='hold'?Math.max(900,Math.min(2400,op.label.includes('incubat')?2200:1700)):650;
 let loop=t=>{if(own!==token||!exp||!state)return;if(start===null)start=t;let q=Math.max(0,Math.min(1,initial+(t-start)/duration));if(kind==='stroke'){state.pulse=q;state.progress=100*q}else state.progress=q*100;
  $('run-meter').value=state.progress;draw();
  if(q>=1){frame=0;busy=false;state.pulse=0;if(kind==='stroke'){state.operationCount++;state.progress=0;if(state.operationCount>=op.count){advance()}else{renderPhase();save()}}else advance();}
  else frame=raf(loop);
 };
 renderFields();renderPhase();operationMessage(kind==='stroke'?'Compacting / operating tool…':'Operating apparatus…');frame=raf(loop);
}
function stroke(){if(current()?.kind==='repeat'&&!busy)animation('stroke')}
function startRepeating(){if(holding||current()?.kind!=='repeat')return;holding=true;stroke();repeatTimer=setInterval(()=>{if(holding&&current()?.kind==='repeat')stroke()},300)}
function perform(){
 if(!state||state.mode==='manual'||!current())return;let op=current();
 if(op.kind==='repeat'){stroke();return;}
 if(op.kind==='ruler'){
  const H=state.p.height,actual=state.sample.final;if(Math.abs(state.marker-actual)>Math.max(1.01,H/150)){operationMessage('The ruler is '+(state.marker>actual?'above':'below')+' the highest point. Align its lower edge with the specimen surface.',true);return}
  if(!validSetup())return;advance();return;
 }
 if(op.kind==='hold'&&busy){token++;if(frame)caf(frame);frame=0;busy=false;renderPhase();operationMessage('Paused. Resume to finish the operation.');save();return}
 if(!busy)animation('operation');
}
function marker(v){if(current()?.kind!=='ruler')return;state.marker=Math.max(0,Math.min(state.p.height,Math.round(v)));$('actuator').value=state.marker;$('actuator-value').textContent=format(state.marker)+' mm';operationMessage('Align the lower edge of the straightedge to the top of the specimen.');draw();save()}
function pointerPos(e){let r=$('bench').getBoundingClientRect();return {x:(e.clientX-r.left)*760/(r.width||760),y:(e.clientY-r.top)*420/(r.height||420)}}
function hit(p,op){return Math.hypot(p.x-op.x,p.y-op.y)<64}
$('bench').addEventListener('pointerdown',e=>{if(!current()||state.mode==='manual')return;let p=pointerPos(e),op=current();if(op.kind==='ruler'){drag=true;try{$('bench').setPointerCapture(e.pointerId)}catch{}marker((324-p.y)*state.p.height/203);return;}if(!hit(p,op)){operationMessage('Tap the marked '+op.tool.toLowerCase()+' to perform this operation.',true);return}if(op.kind==='repeat'){try{$('bench').setPointerCapture(e.pointerId)}catch{}startRepeating()}else perform()});
$('bench').addEventListener('pointermove',e=>{if(drag&&current()?.kind==='ruler'){let p=pointerPos(e);marker((324-p.y)*state.p.height/203)}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('bench').addEventListener(type,()=>{drag=false;stopRepeating()});
$('bench').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();perform()}});
$('tamp').addEventListener('pointerdown',e=>{if(current()?.kind==='repeat'){e.preventDefault();suppressClick=true;try{$('tamp').setPointerCapture(e.pointerId)}catch{}startRepeating()}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('tamp').addEventListener(type,()=>stopRepeating());
$('tamp').addEventListener('click',e=>{if(suppressClick&&e.detail>0){suppressClick=false;return}suppressClick=false;stroke()});
window.addEventListener('blur',stopRepeating);
function renderResult(t){const results=$('results');results.replaceChildren();if(!t)return;for(const x of t.results){let d=el('div',undefined,'result'),h=el('h3',x.label);h.append(el('strong',format(x.value)+(x.unit?' '+x.unit:'')));d.append(h,el('p',x.formula+' = '+format(x.value)+(x.unit?' '+x.unit:'')));results.append(d)}}
function renderHistory(){
 const a=state.trials,has=a.length>0;$('trial-count').textContent=a.length+' saved trial'+(a.length===1?'':'s');$('trials').replaceChildren();
 for(const id of ['csv','pdf','print','clear'])$(id).disabled=!has;$('plot-controls').hidden=!has;$('sieve-plot').hidden=true;$('trial-summary').textContent='';
 if(!has){$('trials').append(el('p','No trials recorded yet.','micro'));return}
 let wrap=el('div',undefined,'table-wrap'),table=el('table'),header=el('tr');let cols=['Trial','Specimen','Source',...exp.fields.map(f=>f.label+' ('+f.unit+')'),...exp.obs.map(f=>f.label+' ('+f.unit+')'),...a[0].results.map(r=>r.label+' ('+(r.unit||'—')+')')];cols.forEach(t=>header.append(el('th',t)));let head=el('thead');head.append(header);table.append(head);let body=el('tbody');a.forEach((t,i)=>{let tr=el('tr');[i+1,t.specimen??'—',t.source,...exp.fields.map(f=>format(t.p[f.id])),...exp.obs.map(f=>format(t.m[f.id])),...t.results.map(r=>format(r.value))].forEach(v=>tr.append(el('td',String(v))));body.append(tr)});table.append(body);wrap.append(table);$('trials').append(wrap);
 $('trial-summary').textContent='';
 if(exp.id==='proctor'){const best=a.reduce((u,t)=>t.results[1].value>u.results[1].value?t:u);$('trial-summary').textContent='Highest observed dry density: '+format(best.results[1].value)+' g/cm³ at '+format(best.m.w)+'% water content. This is a measured trial maximum, not a fitted optimum.'}
 if(exp.id==='jar'){const best=a.reduce((u,t)=>t.m.final<u.m.final?t:u);$('trial-summary').textContent='Lowest recorded settled turbidity: '+format(best.m.final)+' NTU at '+format(best.results[0].value)+' mg/L. Not a universal optimum dose.'}
 $('sieve-plot').hidden=exp.id!=='sieve';if(exp.id==='sieve')drawSieveChart($('sieve-curve'),a.at(-1).results);
 let oldX=state.graphX,oldY=state.graphY;const opt=(value,label)=>{let n=el('option',label);n.value=value;return n};
 $('x-choice').replaceChildren(opt('trial','Trial number'),...[...exp.fields,...exp.obs].map(f=>opt(f.id,f.label+' ('+f.unit+')')),...a[0].results.map((r,i)=>opt('result:'+i,r.label+' ('+(r.unit||'dimensionless')+')')));
 $('y-choice').replaceChildren(...a[0].results.map((r,i)=>opt(i,r.label+(r.unit?' ('+r.unit+')':''))),...exp.obs.map(f=>opt('obs:'+f.id,f.label+' ('+f.unit+')')));
 let preferred=graphDefaults[exp.id]||['trial',String(a[0].results.length-1)];
 $('x-choice').value=oldX!==undefined&&[...$('x-choice').options].some(o=>o.value===oldX)?oldX:preferred[0];
 $('y-choice').value=oldY!==undefined&&[...$('y-choice').options].some(o=>o.value===String(oldY))?String(oldY):preferred[1];plot();
}
function plot(){if(state.trials.length){state.graphX=$('x-choice').value;state.graphY=$('y-choice').value;drawChart($('plot'),exp,state.trials,state.graphX,state.graphY)}}
$('x-choice').addEventListener('change',plot);$('y-choice').addEventListener('change',plot);
function renderAll(){renderPhase();renderResult(state.recorded?state.trials.at(-1):null);renderHistory()}
function restart(rotate=false){
 stopMotion();const ix=rotate?(state.sampleIndex+1)%samples[exp.id].length:state.sampleIndex;
 state={...blank(exp),mode:state.mode,p:{...state.p},sampleIndex:ix,sample:rotate?sampleFor(exp,defaults(exp).m,ix):{...state.sample},trials:state.trials,graphX:state.graphX,graphY:state.graphY};
 if(rotate)state.p={...defaults(exp).p};state.marker=state.p.height||300;
 clearError();operationMessage('');renderFields();renderAll();save();
}
$('restart').addEventListener('click',()=>restart(false));$('next').addEventListener('click',()=>{restart(true);$('workspace').scrollIntoView({block:'start'})});
$('mode').addEventListener('change',()=>{state.mode=$('mode').value;restart(false)});
$('sample-select').addEventListener('change',()=>{if(state.stage||busy||state.progress)return;state.sampleIndex=+$('sample-select').value;state.sample=sampleFor(exp,defaults(exp).m,state.sampleIndex);state.p={...defaults(exp).p};state.marker=state.p.height||300;renderFields();operationMessage('Specimen '+String(state.sampleIndex+1).padStart(2,'0')+' prepared. Its supplied readings will be captured as you operate.');draw();save()});
$('actuator').addEventListener('input',()=>marker(+$('actuator').value));
$('action').addEventListener('click',perform);
$('copy-readings').addEventListener('click',()=>{if(state.mode!=='guided'||state.stage<exp.steps.length)return;state.observations={...state.captured};renderFields();save()});
$('calculate').addEventListener('click',()=>{
 try{
 if(state.recorded||state.mode!=='manual'&&state.stage<exp.steps.length)throw Error('Complete the apparatus procedure before recording.');
 let p={...state.p},m={...state.observations};
 // A practice endpoint is a supplied observation; do not silently record transcription errors.
 if(state.mode!=='manual'){const mismatch=exp.obs.find(f=>typeof m[f.id]!=='number'||(!Number.isFinite(state.captured[f.id])||Math.abs(m[f.id]-state.captured[f.id])>Math.max(1e-7,Math.abs(state.captured[f.id])*1e-6)));if(mismatch)throw Error('Check your recorded value for '+mismatch.label+' against the instrument reading.')}
 let results=evaluate(exp,p,m);if(state.trials.length>=100)throw Error('100-trial local limit reached. Export your work and clear saved trials to continue.');
 state.trials.push({p,m,results,source:state.mode==='manual'?'User-entered':'Synthetic practice',specimen:state.mode==='manual'?null:state.sampleIndex+1,at:new Date().toISOString()});state.recorded=true;renderFields();renderAll();save();message('Trial recorded. Results are calculated from the observation sheet.',true)
 }catch(e){message(e.message)}
});
$('clear').addEventListener('click',()=>{if(!state.trials.length)return;if(!window.confirm('Clear all recorded trials for this experiment from this device? Export first if needed.'))return;state.trials=[];restart()});
const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
function csvText(){const a=state.trials;return [['Experiment','Trial','Specimen','Source','Timestamp',...exp.fields.map(f=>f.label+' ['+f.unit+']'),...exp.obs.map(f=>f.label+' ['+f.unit+']'),...(a[0]?.results||[]).map(r=>r.label+' ['+r.unit+']')],...a.map((t,i)=>[exp.title,i+1,t.specimen??'',t.source,t.at,...exp.fields.map(f=>t.p[f.id]),...exp.obs.map(f=>t.m[f.id]),...t.results.map(r=>r.value)])].map(row=>row.map(quote).join(',')).join('\n')}
function download(text,filename,type){let url=URL.createObjectURL(new Blob([text],{type}));let a=el('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('csv').addEventListener('click',()=>{if(state.trials.length)download(csvText(),'ICM-'+exp.id+'-observations.csv','text/csv;charset=utf-8')});
$('print').addEventListener('click',()=>window.print());
$('pdf').addEventListener('click',async()=>{
 if(!state.trials.length)return;
 const holder=$('pdf-status');holder.replaceChildren();const item=(type,text)=>({type,text});
 holder.labReport44=true;holder.worksheet=[item('heading','ICM Virtual Laboratory · '+exp.group),item('text','Created by Khushi Dave · Founder'),item('text',exp.description),item('heading','Aim and apparatus'),item('text',exp.description),item('text',apparatusName(exp)),item('heading','Procedure'),...exp.steps.map((s,i)=>item('text',(i+1)+'. '+s.label+': '+s.hint)),item('heading','Method and limitations'),item('text',exp.standard),item('text','Synthetic practice observations or user-provided data. This is educational, not a calibrated laboratory test or certified result.'),...state.trials.flatMap((t,i)=>[item('heading','Trial '+(i+1)+' · '+t.source),item('text','Specimen '+(t.specimen??'—')+' · '+t.at),...exp.fields.map(f=>item('text',f.label+' = '+format(t.p[f.id])+' '+f.unit)),...exp.obs.map(f=>item('text',f.label+' = '+format(t.m[f.id])+' '+f.unit)),...t.results.flatMap((r,j)=>[item('step',(j+1)+'. '+r.label),item('formula',r.formula),item('answer',format(r.value)+' '+r.unit)])]),{type:'image',el:$('plot')},...(exp.id==='sieve'?[item('heading','Particle-size distribution (latest trial)'),{type:'image',el:$('sieve-curve')}]:[])];
 await window.ICMReport.download(holder,exp.title+' — Laboratory record',[],$('pdf'));delete holder.worksheet;delete holder.labReport44;
});
renderCatalog();let hash=location.hash.slice(1);if(byid.has(hash))open(hash);

})();
})();
