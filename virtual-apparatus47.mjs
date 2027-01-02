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
export function drawChart(canvas,exp,trials,xKey,yKey){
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
export function drawSieveChart(canvas,results){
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
export function equalVolumeHeight(f,h=300){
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
 else {mould(cx+(s===0?110*(1-f):0),base,state.section!==false&&s>0,fraction);}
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
export function drawInteractiveBench(canvas,exp,state){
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
