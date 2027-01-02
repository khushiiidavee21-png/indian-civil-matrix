import {format} from './virtual-models44.mjs';
// Original instrument drawings. Coordinates describe illustrative equipment, not CAD dimensions.
export function drawApparatus(canvas,exp,state){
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
 rect(0,0,W,H,'#e7ebe7',null);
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
export function drawChart(canvas,exp,trials,xKey,yIndex){
 let ctx=canvas.getContext('2d');if(!ctx)return;const W=680,H=260;canvas.width=W;canvas.height=H;
 ctx.fillStyle='#fffefa';ctx.fillRect(0,0,W,H);ctx.fillStyle='#333039';ctx.font='600 14px system-ui';const fd=[...exp.fields,...exp.obs].find(f=>f.id===xKey),title=fd?fd.label:'Trial';const getX=(t,i)=>fd?(t.p[xKey]??t.m[xKey]):i+1;
 const pts=trials.map((t,i)=>({x:getX(t,i),y:t.results[yIndex]?.value})).filter(t=>Number.isFinite(t.x)&&Number.isFinite(t.y));if(!pts.length){ctx.fillText('Record a trial to display a data point.',22,40);return}
 const result=trials[0].results[yIndex],vals=pts.map(t=>t.y),xs=pts.map(t=>t.x);
 let minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...vals),maxY=Math.max(...vals);if(minX===maxX){minX-=.5;maxX+=.5}if(minY===maxY){let d=Math.max(.000001,Math.abs(minY)*.1);minY-=d;maxY+=d}
 const L=88,T=34,R=650,B=213,fx=x=>L+(x-minX)/(maxX-minX)*(R-L),fy=y=>B-(y-minY)/(maxY-minY)*(B-T);
 ctx.fillText(result.label+' ('+(result.unit||'dimensionless')+')',12,18);ctx.font='11px system-ui';for(let i=0;i<=4;i++){let y=T+(B-T)*i/4,v=maxY-(maxY-minY)*i/4;ctx.strokeStyle='#e1ddd4';ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(R,y);ctx.stroke();ctx.fillStyle='#56545a';ctx.fillText(format(v),5,y+3);let x=L+(R-L)*i/4;ctx.fillText(format(minX+(maxX-minX)*i/4),x-16,B+15)}
 ctx.strokeStyle='#646168';ctx.beginPath();ctx.moveTo(L,T);ctx.lineTo(L,B);ctx.lineTo(R,B);ctx.stroke();ctx.fillStyle='#333039';ctx.fillText(title+(fd?.unit?' ('+fd.unit+')':''),L,H-8);
 for(let q of pts){ctx.fillStyle='#843b50';ctx.beginPath();ctx.arc(fx(q.x),fy(q.y),5,0,2*Math.PI);ctx.fill();} 
}
// Semi-log grain-size curve from actual recorded passing percentages. Pan has no sieve aperture.
export function drawSieveChart(canvas,results){
 const c=canvas.getContext('2d');if(!c)return;canvas.width=680;canvas.height=260;
 const l=56,r=651,t=20,b=212,log=Math.log10,fx=x=>l+(log(x)-log(.05))/(log(5)-log(.05))*(r-l),fy=y=>b-y/100*(b-t);
 c.fillStyle='#fffefa';c.fillRect(0,0,680,260);c.font='12px system-ui';c.fillStyle='#333039';c.fillText('% passing',5,13);
 for(let y=0;y<=100;y+=20){c.strokeStyle='#dfddd5';c.beginPath();c.moveTo(l,fy(y));c.lineTo(r,fy(y));c.stroke();c.fillStyle='#555';c.fillText(y+'%',18,fy(y)+4)}
 for(let x of [.05,.075,.1,.2,.425,1,2,4.75]){let xx=fx(x);c.strokeStyle='#dfddd5';c.beginPath();c.moveTo(xx,t);c.lineTo(xx,b);c.stroke();c.fillStyle='#555';c.fillText(String(x),xx-10,b+15)}
 c.strokeStyle='#5d6264';c.beginPath();c.moveTo(l,t);c.lineTo(l,b);c.lineTo(r,b);c.stroke();c.fillStyle='#333039';c.fillText('Sieve aperture (mm, log scale)',220,247);
 const points=[4.75,2,.425,.075].map((x,i)=>[fx(x),fy(results[i].value)]).reverse();c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle='#843b50';c.lineWidth=2.5;c.stroke();for(const [x,y] of points){c.beginPath();c.arc(x,y,4.5,0,Math.PI*2);c.fillStyle='#843b50';c.fill()}
}
