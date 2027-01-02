import {drawInteractiveBench} from './virtual-apparatus47.mjs';
import {format} from './virtual-models44.mjs';
// Original instrument illustration. Grain motion is a teaching animation; measured
// fraction masses are supplied independently and never inferred from particle graphics.
export function drawLabBench(canvas,exp,state){
 if(exp.id!=='sieve'){drawInteractiveBench(canvas,exp,state);return;}
 canvas.width=760;canvas.height=420;let c=canvas.getContext('2d'),s=state.stage,f=state.progress/100||0,op=exp.steps[s],cut=state.section!==false,shake=s===2?Math.sin(f*Math.PI*48)*4:0;
 const rect=(x,y,w,h,fill,stroke)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.strokeRect(x,y,w,h)}};
 const line=(x,y,X,Y,col='#44565b',w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const oval=(x,y,rx,ry,fill,stroke,w=1)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
 const txt=(str,x,y,sz=12,col='#34454a',weight=500,align='left')=>{c.fillStyle=col;c.font=weight+' '+sz+'px Arial';c.textAlign=align;c.fillText(str,x,y)};
 const poly=(pts,fill,stroke)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}};
 const gradient=(x,y,X,Y,stops)=>{let g=c.createLinearGradient(x,y,X,Y);stops.forEach(([q,col])=>g.addColorStop(q,col));return g};
 const metal=(x,w)=>gradient(x,0,x+w,0,[[0,'#58696b'],[.18,'#a3b3b6'],[.4,'#e5e8e6'],[.62,'#a0afb0'],[.83,'#f0f1ef'],[1,'#6c7e7e']]);
 rect(0,0,760,420,gradient(0,0,0,420,[[0,'#e9edec'],[.65,'#c6d0cc'],[1,'#adbdb6']]));
 rect(0,0,760,42,'#f7f8f6');txt('SIEVE ANALYSIS / DRY METHOD',20,27,15,'#2e4246',700);txt('ICM VIRTUAL LAB',740,27,12,'#843b50',700,'right');
 poly([[0,342],[760,342],[760,385],[0,385]],gradient(0,342,0,385,[[0,'#bcc8c3'],[1,'#e0e5e0']]));
 oval(350,349,174,24,'#455e5e2f');
 // Electromechanical shaker body, platform, clamping columns and wing nuts.
 poly([[244,307],[445,307],[473,327],[220,327]],metal(220,253),'#62787b');rect(220,327,253,25,gradient(0,327,0,352,[[0,'#596f73'],[1,'#35474e']]),'#344a50');
 rect(241,332,90,14,'#172d36','#617b7e');txt('TIMER',247,342,8,'#c3dad6',700);txt(s===2?Math.round(f*100)+'%':s>2?'DONE':'READY',325,342,9,'#9ee8b7',700,'right');
 oval(440,339,8,8,s===2?'#b5eacc':'#c9d4d5','#213d43');rect(252,303,195,8,metal(252,195),'#51656a');txt('Shaker motor & platform',350,373,12,'#435853',650,'center');
 for(let x of [239,459]){rect(x-3,77,7,239,metal(x-3,7),'#63777b');oval(x,79,12,4,'#687e80','#465b5e');for(let j=0;j<6;j++)line(x-4,80+j*2,x+4,79+j*2,'#445d60');}
 line(228,83,471,83,'#52686d',8);line(233,80,467,80,'#e3e9e5',2);
 const labels=['4.75 mm','2.00 mm','0.425 mm','0.075 mm','Pan'],keys=['a','b','c','d','e'];
 let selected=s>=3&&s<8?s-3:-1;
 const grain=(x,y,r,i)=>{let a=(i*47%12)/10;poly([[x-r,y],[x-r*.4,y-r*.7-a],[x+r*.7,y-r*.5],[x+r,y+.3*r],[x+.25*r,y+.6*r]],i%3===0?'#a8946b':i%3===1?'#806d50':'#c4b08a','#746346');};
 for(let i=4;i>=0;i--){let y=116+i*38,cx=349+shake,rx=81;let dy=s===0?(1-f)*i*1.3:0;y+=dy;
  rect(cx-rx,y-3,2*rx,32,metal(cx-rx,2*rx),'#55696c');oval(cx,y+27,rx,13,metal(cx-rx,rx*2),'#53686b');oval(cx,y,rx,14,'#6d8387','#53686b',1.5);
  if(cut||i===0){oval(cx,y+4,rx-7,11,'#6b756e','#43575b');if(i<4){c.save();c.beginPath();c.ellipse(cx,y+4,rx-7,11,0,0,Math.PI*2);c.clip();let gap=[13,10,6,4][i];for(let x=cx-rx;x<cx+rx;x+=gap)line(x,y-9,x,y+18,'#c8d1ca',.65);for(let yy=y-9;yy<y+18;yy+=Math.max(2,gap/2))line(cx-rx,yy,cx+rx,yy,'#d3d9d1',.65);c.restore();}
   if(s>=1){let n=s===1&&i===0?Math.floor(45*f):s===2?Math.round(35*(state.sample[keys[i]]||0)/state.p.mass*f):s>=3?Math.max(0,Math.round(65*(state.sample[keys[i]]||0)/state.p.mass)):0;if(s===2&&i===0)n+=Math.round(28*(1-f));for(let j=0;j<n;j++){let xx=cx-60+(j*37)%120,yy=y+3+(j*17)%11;grain(xx,yy,Math.max(.65,3.8-i*.65),j);}}
  }
  if(cut){poly([[cx-rx,y+8],[cx-rx+12,y+18],[cx+rx-12,y+18],[cx+rx,y+8],[cx+rx,y+29],[cx-rx,y+29]],'rgba(189,204,204,.42)','#839896');}else rect(cx-rx,y+5,rx*2,24,metal(cx-rx,rx*2),'#5c7476');
  line(cx-rx,y+28,cx+rx,y+28,selected===i?'#843b50':'#546c70',selected===i?3:1.5);
  line(cx+rx+3,y+16,493,y+16,'#667c7a');txt(labels[i],501,y+20,13,selected===i?'#843b50':'#43585a',selected===i?700:550);
 }
 if(s===1&&f>0&&f<1){let xx=140+150*f,yy=109-32*Math.sin(f*Math.PI);poly([[xx-42,yy-12],[xx+22,yy+5],[xx+12,yy+32],[xx-37,yy+13]],metal(xx-42,64),'#596d70');for(let j=0;j<22;j++)grain(330+(j*13)%40,72+(j*11+f*115)%43,2,j);}
 if(s===2&&cut){for(let j=0;j<24;j++){let y=122+(j*19+f*190)%153;let x=349-44+(j*29)%88;grain(x,y,Math.max(.7,3.2-(y-122)*.013),j)}}
 // Separate digital balance; fraction transferred with a tray after each weigh operation.
 let bX=94,bY=283;oval(bX,bY+40,75,11,'#52665e35');poly([[32,bY],[155,bY],[172,bY+15],[18,bY+15]],metal(18,154),'#6e8385');rect(18,bY+15,154,30,'#60767b','#405b62');rect(36,bY+21,106,17,'#172f36','#829698');
 let last=Object.keys(state.captured||{}).at(-1);txt(last?format(state.captured[last])+' g':'0.0 g',130,bY+34,13,'#b6efce',700,'right');oval(bX,bY-3,54,16,metal(40,108),'#536a6c');oval(bX,bY-4,46,11,'#aebfbb','#5c7174');
 if(selected>=0&&f>.05||s>=8){let q=selected>=0?selected:4;let px=selected>=0?349+(bX-349)*Math.min(1,f*2):bX,py=selected>=0?116+q*38+(bY-116-q*38)*Math.min(1,f*2)-20*Math.sin(f*Math.PI):bY;oval(px,py,45,12,metal(px-45,90),'#6d8080');for(let j=0;j<18;j++)grain(px-32+(j*13)%64,py-2+(j*7)%7,Math.max(.8,3-q*.45),j);}
 txt('Digital balance',bX,349,12,'#435853',650,'center');txt('Sample tray',25,86,12,'#435853',650);oval(95,142,59,18,metal(36,118),'#5b7174');if(s<2){for(let j=0;j<39;j++)grain(53+(j*31)%84,135+(j*11)%17,3,j)}
 txt(cut?'CUTAWAY · mesh & retained fractions':'EXTERIOR · stainless steel sieve stack',20,56,11,'#526c64',650);
 rect(0,386,760,34,'#edf1ee');txt(op?.label||'All fractions weighed',20,408,13,'#843b50',700);txt('Illustrative particle motion',740,408,11,'#536b64',500,'right');
 if(op&&state.mode==='guided'&&!state.inspect){let x=op.x,y=op.y;oval(x,y,23,23,'#ffffff38','#a34a66',2.5);oval(x,y,4,4,'#843b50');}
}
export function sieveRows(p,m){if(!Number.isFinite(p.mass)||p.mass<=0)return null;let keys=['a','b','c','d','e'];if(keys.some(k=>!Number.isFinite(m[k])||m[k]<0))return null;let sum=0;return keys.map((k,i)=>{sum+=m[k];return [ ['4.75','2.00','0.425','0.075','Pan'][i],m[k],100*m[k]/p.mass,100*sum/p.mass,100*(p.mass-sum)/p.mass];});}
