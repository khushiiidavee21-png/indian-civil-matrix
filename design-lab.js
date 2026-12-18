(function(root){
'use strict';
const E=typeof module==='object'?require('./engine'):root.Rebar, A=d=>Math.PI*d*d/4, f=(n,d=2)=>Number(n).toFixed(d), F=(key,label,unit,d,min,max)=>({key,label,unit,d,min,max});
const materials=[F('c','Concrete grade','MPa',25,20,40),F('y','Steel grade','MPa',415,415,500),F('cover','Nominal cover','mm',25,20,100),F('bar','Main bar diameter','mm',12,8,32),F('exposure','Exposure class (1 mild, 2 moderate, 3 severe, 4 very severe, 5 extreme)','',1,1,5)];
const common=[F('L','Verified effective span in plan','m',3.5,.5,12),F('D','Overall thickness','mm',180,100,1000),F('dl','Additional permanent load (excluding concrete self-weight)','kN/m²',1,0,30),F('ll','Imposed load','kN/m²',3,0,30),...materials];
const C={
slab:{name:'One-way simply supported slab',desc:'Uniform gravity load on a one-metre strip, simply supported on two opposite edges. No continuity, concentrated load, openings or two-way action.',fields:common},
two:{name:'Two-way simply supported slab',desc:'IS 456 Annex D-2: four simply supported edges, corners free to lift, uniformly distributed load, rectangular panel, long/short span ratio 1–2. No openings or continuity.',fields:[...common,F('Ly','Verified longer effective span','m',5,.5,24)]},
stair:{name:'Simply supported waist-slab stair',desc:'Straight flight spanning longitudinally, uniformly loaded, with verified effective horizontal span. Waist thickness is measured perpendicular to the slope. Landings, transverse spans and support details are separate.',fields:[...common,F('rise','Riser','mm',150,100,220),F('tread','Going / tread','mm',270,200,400)]},
foot:{name:'Square isolated footing',desc:'Concentric vertical service column force, square column, uniform soil reaction; flat footing on soil. Gross allowable bearing pressure is supplied by geotechnical design. No moment, uplift, lateral load or settlement design.',fields:[F('P','Service column axial force','kN',650,1,30000),F('B','Square footing side','m',2.4,.6,12),F('col','Square column width','mm',400,150,2000),F('D','Overall footing thickness','mm',450,150,2000),F('sbc','Gross allowable bearing pressure','kPa',160,10,1500),F('fill','Uniform permanent overburden excluding footing concrete','kPa',5,0,300),...materials.map(x=>x.key==='cover'?{...x,d:50}:x.key==='bar'?{...x,d:16}:x)]},
combined:{name:'Rectangular combined footing — bearing screen',desc:'Two concentric vertical service column loads along the longitudinal centreline; rectangular base, uniform permanent footing and fill weight, no applied moments. Bearing/contact screen only, not reinforcement design.',fields:[F('P1','Column 1 service load','kN',450,1,30000),F('P2','Column 2 service load','kN',700,1,30000),F('x1','Column 1 centre from left edge','m',.7,.01,30),F('x2','Column 2 centre from left edge','m',3.7,.01,30),F('L','Footing length','m',5,.5,30),F('B','Footing width','m',2,.5,20),F('D','Footing thickness','mm',450,150,2000),F('fill','Uniform permanent overburden excluding concrete','kPa',5,0,300),F('sbc','Gross allowable bearing pressure','kPa',180,10,1500)]},
wall:{name:'Retaining wall external stability',desc:'Educational level-backfill, drained, homogeneous, cohesionless Rankine active pressure. One metre run; user supplies independently calculated stabilizing weights and moments. No wall sectional design, water pressure, passive resistance, seismic, slope or global stability.',fields:[F('H','Retained height','m',3,.5,15),F('gamma','Backfill unit weight','kN/m³',18,5,30),F('phi','Effective friction angle','degrees',30,10,45),F('q','Uniform surcharge','kPa',10,0,200),F('B','Base width','m',2.5,.5,15),F('W','Total permanent vertical stabilizing weight','kN/m',130,1,2000),F('Mw','Stabilizing moment about toe','kN·m/m',190,1,30000),F('mu','Verified base friction coefficient','',.5,.05,1),F('sbc','Gross allowable bearing pressure','kPa',150,10,1500),F('slide','Required sliding factor (project criterion)','',1.5,1,5),F('turn','Required overturning factor (project criterion)','',2,1,5)]}
};
function calculate(key,v){
 const c=C[key];if(!c)throw Error('Unknown design method.');
 for(const x of c.fields)if(!Number.isFinite(v[x.key])||v[x.key]<x.min||v[x.key]>x.max)throw Error('Check '+x.label+' ('+x.min+'–'+x.max+' '+x.unit+').');
 const r={rows:[],checks:[],summary:[],geometry:{...v},key};const row=(title,formula,sub,answer,why)=>r.rows.push({title,formula,sub,answer,why}),check=(title,clause,actual,limit,pass,fix)=>r.checks.push({title,clause,actual,limit,status:pass===null?'NOT CHECKED':pass?'PASS':'FAIL',fix:pass?'':fix});
 if(key==='combined'){
 if(v.x1>=v.x2||v.x2>=v.L)throw Error('Column centres must be ordered and inside the plan length.');
 let A=v.L*v.B,W=A*(25*v.D/1000+v.fill),P=v.P1+v.P2+W,M=v.P1*(v.x1-v.L/2)+v.P2*(v.x2-v.L/2),e=M/P,q=P/A,q1=q*(1-6*e/v.L),q2=q*(1+6*e/v.L),full=Math.abs(e)<=v.L/6;
 row('Service resultant','P = P1 + P2 + W; W = BL(25D + qfill)',v.P1+' + '+v.P2+' + '+f(W),f(P)+' kN','Uniform permanent footing and fill weights act at base centroid.');
 row('Eccentricity and contact pressure','e = ΣMcentroid/P; qleft,right = P/(BL)(1 ∓ 6e/L)','M = '+f(M)+' kN·m; e = '+f(e,4)+' m',full?f(q1)+' / '+f(q2)+' kPa':'Partial contact; linear pressure no longer valid','Linear bearing distribution only if resultant lies within middle third.');
 check('Full contact','Middle-third screen',f(Math.abs(e),4)+' m','≤ '+f(v.L/6,4),full,'Adjust base geometry or perform compression-only soil contact analysis.');
 check('Gross allowable bearing','IS 456 Cl. 34.1 / geotechnical design',full?f(Math.max(q1,q2))+' kPa':'Not valid',v.sbc+' kPa',full?Math.max(q1,q2)<=v.sbc:null,'Increase area or rebalance resultant; confirm soil criterion.');
 check('Combined footing structural design','Cl. 34.2–34.4','Not evaluated','Required',null,'Design longitudinal and transverse flexure, shear, punching, load transfer, anchorage and settlement using verified column sizes, load combinations and reinforcement.');
 r.summary=[['Resultant eccentricity',f(e,4)+' m'],['Left pressure',full?f(q1)+' kPa':'Review'],['Right pressure',full?f(q2)+' kPa':'Review']];return r;
 }
 if(key==='two'){
 if(v.Ly<v.L||v.Ly/v.L>2)throw Error('Enter shorter span first and long/short ratio between 1 and 2.');
 if(![20,25,30,35,40].includes(v.c)||![415,500].includes(v.y)||!Number.isInteger(v.exposure)||![8,10,12,16,20,25,28,32].includes(v.bar))throw Error('Choose supported material grade, standard diameter and integer exposure class.');
 const ratio=v.Ly/v.L,ratios=[1,1.1,1.2,1.3,1.4,1.5,1.75,2],ax=[.062,.074,.084,.093,.099,.104,.113,.118],ay=[.062,.061,.059,.055,.051,.046,.037,.029],interp=a=>{let i=ratios.findIndex(x=>x>=ratio);if(i===0)return a[0];return a[i-1]+(a[i]-a[i-1])*(ratio-ratios[i-1])/(ratios[i]-ratios[i-1])};
 const w=1.5*(25*v.D/1000+v.dl+v.ll),mx=interp(ax)*w*v.L**2,my=interp(ay)*w*v.L**2,dx=v.D-v.cover-v.bar/2,dy=dx-v.bar,min=.0012*1000*v.D;
 const cov=Math.max(v.bar,[20,30,45,50,75][v.exposure-1]),grade=[20,25,30,35,40][v.exposure-1];
 check('Nominal cover','Table 16',v.cover+' mm','≥ '+cov+' mm',v.cover>=cov,'Increase cover and recalculate.');check('Concrete grade','Table 5','M'+v.c,'M'+grade+' minimum',v.c>=grade,'Increase grade.');check('Bar diameter','Cl. 26.5.2.2',v.bar+' mm','≤ '+f(v.D/8,1)+' mm',v.bar<=v.D/8,'Reduce diameter or increase thickness.');check('Effective depths','Geometry',f(dx)+' / '+f(dy)+' mm','Both positive',dy>0,'Increase thickness.');
 row('Panel coefficients','ly/lx; Mx = αx wu lx²; My = αy wu lx²','ratio '+f(ratio,3)+'; αx '+f(interp(ax),4)+'; αy '+f(interp(ay),4)+'; wu = '+f(w)+' kN/m²','Mx = '+f(mx)+'; My = '+f(my)+' kN·m/m','IS 456:2000 Table 27, Annex D-2.1; linear interpolation between listed panel ratios. Short span reinforcement is outermost.');
 check('Shear, deflection, cracking and support detailing','Cl. 23.2, 24, 26, 40 / Annex D-2.1.1','Not evaluated','Independent analysis required',null,'Check shear distribution, serviceability, support reinforcement extension, anchorage, actual edge conditions and fire resistance.');
 if(dy<=0)return r;
 function strip(name,d,M){let xlim=(v.y===415?.48:.46)*d,lim=.36*v.c*1000*xlim*(d-.42*xlim)/1e6;
 check(name+' moment limit','Cl. 38.1',f(M)+' kN·m/m','≤ '+f(lim),M<=lim,'Increase slab thickness.');
 if(M>lim)return null;
 let xu=(d-Math.sqrt(d*d-4*.42*M*1e6/(.36*v.c*1000)))/.84,req=Math.max(min,.36*v.c*1000*xu/(.87*v.y)),spacing=Math.floor(Math.min(1000*A(v.bar)/req,3*d,300)/5)*5,provided=spacing>0?1000*A(v.bar)/spacing:Infinity,xp=.87*v.y*provided/(.36*v.c*1000);
 row(name+' reinforcement','0.36 fck b xu(d − 0.42xu) = Mu; Ast = 0.36 fck b xu/(0.87fy)','d = '+f(d)+' mm; Ast required '+f(req)+' mm²/m','Ø'+v.bar+' @ '+spacing+' mm; Ast = '+f(provided)+' mm²/m','Minimum HYSD steel 0.12% gross area; both directions treated as main reinforcement.');
 check(name+' steel area, clear spacing and ductility','Cl. 26.3 / 26.5.2 / 38.1',f(provided)+' mm²/m; spacing '+spacing+' mm','Ast ≥ '+f(req)+'; xu ≤ '+f(xlim)+' mm; clear gap ≥ max(25, φ)',Number.isFinite(provided)&&provided>=req&&xp<=xlim&&spacing-v.bar>=Math.max(25,v.bar),'Change thickness or bar size and verify aggregate spacing.');return {d,req,spacing,provided,bar:v.bar};
 }
 const x=strip('Short span',dx,mx),y=strip('Long span',dy,my);if(x&&y&&x.spacing>0&&y.spacing>0){r.main={...x,distribution:y.spacing};r.summary=[['Short span bars','Ø'+v.bar+' @ '+x.spacing+' mm'],['Long span bars','Ø'+v.bar+' @ '+y.spacing+' mm'],['Factored panel load',f(w)+' kN/m²']];r.axes={x,y,mx,my}}return r;
 }
 if(key==='wall'){
  const K=(1-Math.sin(v.phi*Math.PI/180))/(1+Math.sin(v.phi*Math.PI/180)),Pa=.5*K*v.gamma*v.H**2,Pq=K*v.q*v.H,M=Pa*v.H/3+Pq*v.H/2,fs=v.mu*v.W/(Pa+Pq),fo=v.Mw/M,x=(v.Mw-M)/v.W,e=v.B/2-x,full=Math.abs(e)<=v.B/6,qmax=v.W/v.B*(1+6*Math.abs(e)/v.B),qmin=v.W/v.B*(1-6*Math.abs(e)/v.B);
  row('Active earth pressure','Ka = (1 − sin φ)/(1 + sin φ)','φ = '+v.phi+'°',f(K,4),'Rankine active state; soil must be free to deform.');
  row('Horizontal force','Pa = ½KaγH²; Pq = KaqH',f(K,4)+' × '+v.gamma+' × '+v.H+'² / 2; '+f(K,4)+' × '+v.q+' × '+v.H,f(Pa)+' + '+f(Pq)+' = '+f(Pa+Pq)+' kN/m','Soil pressure acts at H/3, surcharge at H/2 above base.');
  row('Overturning moment','Mo = PaH/3 + PqH/2',f(Pa)+' × '+v.H+'/3 + '+f(Pq)+' × '+v.H+'/2',f(M)+' kN·m/m','Stabilizing moment supplied by user; verify reference at base toe.');
  row('Stability and base pressure','FSs = μW/(Pa+Pq); FSo = Mw/Mo; e = B/2 − (Mw−Mo)/W',v.mu+' × '+v.W+' / '+f(Pa+Pq)+'; '+v.Mw+'/'+f(M),f(fs)+' sliding; '+f(fo)+' overturning; e = '+f(e,3)+' m','Linear pressure is valid only when the resultant lies in the middle third.');
  check('Sliding','Project criterion',f(fs),'>= '+v.slide,fs>=v.slide,'Review base width, stabilizing weight and verified interface friction.');check('Overturning','Project criterion',f(fo),'>= '+v.turn,fo>=v.turn,'Review stabilizing geometry and weights.');
  check('Full contact / eccentricity','Middle-third screening',f(Math.abs(e),3)+' m','≤ '+f(v.B/6,3)+' m',full,'Redesign base or perform compression-only bearing analysis.');check('Bearing pressure','Geotechnical allowable gross pressure',full?f(qmax)+' kPa':'Linear pressure invalid',v.sbc+' kPa',full?qmax<=v.sbc:null,'Verify founding conditions and contact pressure.');
  check('Structural design and global stability','Separate specialist analysis','Not evaluated','Required',null,'Design stem/heel/toe reinforcement, drainage, settlement, and global stability; check applicable standards.');r.summary=[['Sliding FS',f(fs)],['Overturning FS',f(fo)],['Bearing range',full?f(qmin)+'–'+f(qmax)+' kPa':'Not valid']];return r;
 }
 if(![20,25,30,35,40].includes(v.c)||![415,500].includes(v.y)||!Number.isInteger(v.exposure)||![8,10,12,16,20,25,28,32].includes(v.bar))throw Error('Choose supported M20–M40 grade, Fe415/500, standard diameter and exposure class 1–5.');
 const minCover=Math.max(v.bar,key==='foot'?50:0,[20,30,45,50,75][v.exposure-1]),minGrade=[20,25,30,35,40][v.exposure-1],d=v.D-v.cover-v.bar/2-(key==='foot'?v.bar:0);
 check('Durability: nominal cover','IS 456 Table 16 / Cl. 26.4.2.2',v.cover+' mm','≥ '+minCover+' mm',v.cover>=minCover,'Increase nominal cover; recalculate effective depth.');
 check('Durability: concrete grade','IS 456 Table 5 (RCC)', 'M'+v.c,'M'+minGrade+' minimum',v.c>=minGrade,'Specify appropriate minimum concrete grade; verify mix requirements.');
 check('Effective depth','Geometry',f(d)+' mm','> 0 mm',d>0,'Increase thickness or revise cover and bar size.');
 if(d<=0)return r;
 let M,V,L,b=1000,q,proj;
 if(key==='foot'){
  if(v.B*1000<=v.col)throw Error('Footing side must exceed the column width.');
  proj=(v.B-v.col/1000)/2;let gross=v.P/v.B**2+25*v.D/1000+v.fill;q=1.5*v.P/v.B**2;M=q*proj**2/2;V=q*Math.max(0,proj-d/1000);
  row('Service soil bearing','qgross = P/B² + γcD + qfill',v.P+'/'+v.B+'² + 25×'+v.D/1000+' + '+v.fill,f(gross)+' kPa','The specified allowable pressure must be gross, not net. Footing and overburden dead loads are uniform.');
  check('Service bearing','IS 456 Cl. 34.1; geotechnical input',f(gross)+' kPa','≤ '+v.sbc+' kPa',gross<=v.sbc,'Increase footing area or verify bearing criterion with geotechnical engineer.');
  row('Factored net structural pressure','qu = 1.5P/B²', '1.5 × '+v.P+'/'+v.B+'²',f(q)+' kPa','Uniform permanent footing and fill loads cancel their matching upward reaction in cantilever bending.');
  row('Critical flexure and one-way shear','Mu = qu a²/2; Vu = qu max(a−d, 0)', 'a = '+f(proj,3)+' m; d = '+f(d,1)+' mm',f(M)+' kN·m/m; '+f(V)+' kN/m','Column face for moment; distance d from face for shear on soil. Conservative smaller depth for both orthogonal layers.');
  let side=v.col+d;
  if(side>=v.B*1000){check('Punching shear','Cl. 34.2.4 / 31.6','Critical perimeter intersects edge','Interior perimeter required',null,'Special edge/perimeter check required.');}
  else{let up=4*side,force=1.5*v.P-q*(side/1000)**2,tau=force*1000/(up*d),lim=.25*Math.sqrt(v.c);row('Two-way punching shear','τv = [1.5P − qu(c+d)²]/[4(c+d)d]','Vu = '+f(force)+' kN; u = '+f(up)+' mm',f(tau,3)+' N/mm²','Square concentric column: ks = 1; interior perimeter at d/2.');check('Punching shear','Cl. 34.2.4.1(b), 31.6.3.1',f(tau,3)+' N/mm²','≤ '+f(lim,3),tau<=lim,'Increase footing thickness and recalculate.');}
  check('Column-to-footing load transfer and settlement','Cl. 34.4 / geotechnical design','Not evaluated','Required',null,'Verify bearing at column interface, dowels, anchorage, settlement, eccentric combinations and groundwater.');
 }else{
  let sec=key==='stair'?Math.hypot(v.rise,v.tread)/v.tread:1,Ls=v.L*sec;
  q=1.5*(25*v.D/1000*sec+(key==='stair'?25*v.rise/2000:0)+v.dl+v.ll);M=q*v.L**2/8;V=q*v.L/2;L=Ls;
  row('Gravity load on horizontal projection','wu = 1.5(25 D secθ + step weight + DL + LL)', 'D = '+v.D/1000+' m; secθ = '+f(sec,4)+'; imposed load '+v.ll,f(q)+' kN/m²','One-metre strip; steps count as average riser/2. Additional permanent load excludes concrete.');
  row('Design actions','Mu = wu Lh²/8; Vu = wu Lh/2',f(q)+' × '+v.L+'²/8; '+f(q)+' × '+v.L+'/2',f(M)+' kN·m/m; '+f(V)+' kN/m','Support reaction used conservatively for shear. Verify actual effective span and supports.');
  check('Serviceability deflection','IS 456 Cl. 23.2 / 24.1',f(L*1000/d)+' span/depth','Detailed calculation / modification factors',null,'Calculate modification factors, long-term deflection and cracking; basic ratio alone is not proof.');
 }
 const xuLim=(v.y===415?.48:.46)*d,Mlim=.36*v.c*b*xuLim*(d-.42*xuLim)/1e6;
 check('Singly reinforced limiting moment','IS 456 Cl. 38.1',f(M)+' kN·m/m','≤ '+f(Mlim)+' kN·m/m',M<=Mlim,'Increase thickness or use separately designed reinforcement system.');
 if(M>Mlim)return r;
 let xu=(d-Math.sqrt(d*d-4*.42*M*1e6/(.36*v.c*b)))/.84,ast=.36*v.c*b*xu/(.87*v.y),min=.0012*b*v.D,req=Math.max(ast,min),spacing=Math.floor(Math.min(1000*A(v.bar)/req,3*d,300)/5)*5;
 row('Flexural steel','0.36 fck b xu(d−0.42xu) = Mu; Ast = 0.36 fck b xu/(0.87fy); Ast,min = 0.12%bD','xu = '+f(xu,2)+' mm; Ast = '+f(ast)+'; minimum = '+f(min),f(req)+' mm²/m','Select spacing from required area and maximum main-bar spacing.');
 if(spacing<=0){check('Bar layout','Cl. 26.3.3','No feasible spacing','Positive spacing',false,'Increase thickness or bar diameter.');return r;}
 let provided=1000*A(v.bar)/spacing,px=100*provided/(b*d),actualXu=.87*v.y*provided/(.36*v.c*b),capacity=.36*v.c*b*actualXu*(d-.42*actualXu)/1e6,tau=V*1000/(b*d),tc=E.tc(v.c,px),dist=Math.floor(Math.min(1000*A(v.bar)/min,5*d,450)/5)*5;
 row('Main reinforcement and shear','Ast,prov = 1000Ab/s; τv = Vu/(bd)', 'φ'+v.bar+' @ '+spacing+' mm; p = '+f(px,3)+'%',f(provided)+' mm²/m; τv = '+f(tau,3)+' N/mm²','Conservatively use unenhanced Table 19 shear strength; no slab depth enhancement assumed.');
 check('Steel area and ductility','Cl. 38.1 / 26.5.2.1',f(provided)+' mm²/m; xu/d '+f(actualXu/d,3),'Ast ≥ '+f(req)+'; xu/d ≤ '+f(xuLim/d,2),provided>=req&&actualXu<=xuLim,'Revise bar spacing or thickness; do not over-reinforce.');
 check('Bar diameter','IS 456 Cl. 26.5.2.2',v.bar+' mm','≤ '+f(v.D/8,1)+' mm',v.bar<=v.D/8,'Reduce diameter or increase thickness.');
 check('Main bar spacing','IS 456 Cl. 26.3.3(b)',spacing+' mm','≤ '+f(Math.min(3*d,300),1)+' mm',spacing<=Math.min(3*d,300)&&spacing-v.bar>=Math.max(v.bar,25),'Revise layout; verify aggregate-dependent clear spacing.');
 check('One-way shear','Cl. 40.2.1 / Table 19',f(tau,3)+' N/mm²','≤ '+f(tc,3)+' N/mm² (conservative)',tau<=tc,'Increase section depth; recheck load and shear.');
 check('Anchorage, detailing, fire and cracking','Cl. 26.2 / 26.4.3 / 35.3','Not evaluated','Required',null,'Verify development length, support reinforcement, cover for fire, crack width and construction detailing.');
 r.main={bar:v.bar,spacing,provided,req,d,capacity,distribution:key==='foot'?spacing:dist};r.summary=[['Main bars','Ø'+v.bar+' @ '+spacing+' mm'],[key==='foot'?'Orthogonal bars':'Distribution bars','Ø'+v.bar+' @ '+r.main.distribution+' mm'],['Provided area',f(provided)+' mm²/m']];return r;
}
function status(r){return r.checks.some(c=>c.status==='FAIL')?'Failed checks':r.main||['wall','combined'].includes(r.key)?'Trial – review pending':'Incomplete trial'}
function alternatives(key,v){if(['wall','combined'].includes(key))return[];let original=calculate(key,v),out=[];for(let D of [v.D,v.D+25,v.D+50,v.D+75,v.D+100,v.D+150,v.D+200])for(let bar of [...new Set([v.bar,10,12,16,20])])for(let B of key==='foot'?[v.B,v.B+.25,v.B+.5]:[undefined]){if(D===v.D&&bar===v.bar&&(key!=='foot'||B===v.B))continue;let z={...v,D,bar,...(key==='foot'?{B}:{})};try{let r=calculate(key,z);if(r.main&&!r.checks.some(c=>c.status==='FAIL'))out.push({v:z,r,volume:key==='foot'?B*B*D/1000:D/1000,steel:r.main.provided+(r.axes?.y?.provided||0)});}catch{}}return out.sort((a,b)=>a.volume-b.volume||a.steel-b.steel).slice(0,3)}
const api={C,calculate,status,alternatives};if(typeof module==='object')module.exports=api;else root.DesignLab=api;
})(typeof window==='object'?window:globalThis);
