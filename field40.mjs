// Original real-time engineering illustrations. The model state remains authoritative.
import {inflow,release} from './dam.mjs'
const ink='#23353f',muted='#526771',grid='#d4dcd9',wine='#843b50',teal='#225e73',gold='#b58a49',red='#a83e35',paper='#f7f8f5'
const fixed=(n,d=1)=>Number.isFinite(n)?Number(n).toFixed(d):'—'
function base(A,title,sub){const {c,rect,line,txt}=A;rect(0,0,960,500,paper);for(let x=0;x<960;x+=24)line([x,0],[x,500],grid,.45);for(let y=0;y<500;y+=24)line([0,y],[960,y],grid,.45);rect(0,0,960,61,'#fffefa');line([0,61],[960,61],gold,1);txt(title,22,29,22,ink);txt(sub,22,48,12,muted);c.lineJoin='round';c.lineCap='round'}
function label(A,t,x,y,col=muted,align='left'){A.txt(t,x,y,13,col,align)}
function arrow(A,a,b,col=wine,w=2){A.line(a,b,col,w);let d=Math.atan2(b[1]-a[1],b[0]-a[0]);A.poly([b,[b[0]-9*Math.cos(d-.45),b[1]-9*Math.sin(d-.45)],[b[0]-9*Math.cos(d+.45),b[1]-9*Math.sin(d+.45)]],col)}
function dim(A,x1,x2,y,text){A.line([x1,y-9],[x1,y+9],muted,1);A.line([x2,y-9],[x2,y+9],muted,1);arrow(A,[x1+15,y],[x1,y],muted,1);arrow(A,[x2-15,y],[x2,y],muted,1);A.line([x1+15,y],[x2-15,y],muted,1);A.rect((x1+x2)/2-50,y-10,100,20,paper);label(A,text,(x1+x2)/2,y+5,ink,'center')}
function panel(A,x,y,w,h,title){A.rect(x,y,w,h,'#fffefa');A.line([x,y],[x+w,y],gold,1.3);label(A,title,x+12,y+20,ink)}
function bar(A,x,y,w,h,f,col){A.rect(x,y,w,h,'#dce4e2');A.rect(x,y,w*Math.max(0,Math.min(1,f)),h,col)}
function drawBridge(A,s,t,down,cursor){
 const {line,dot,txt,rect,poly,c}=A;const k=174/s.n,n=s.n;const raw=i=>[132+(i<=n?i:i-n-.5)*696/n,i<=n?284:284-522/n]
 const xy=i=>s.fall?[132+s.fall[i][0]*k,284-s.fall[i][1]*k]:s.result?.d?[raw(i)[0]+24*s.result.d[2*i]*k,raw(i)[1]-24*s.result.d[2*i+1]*k]:raw(i)
 base(A,'Truss bridge · longitudinal elevation',n*4+' m span / '+s.load+' kN lead vehicle / 4 m panels')
 // River cross-section and abutments; always shown below the actual model joints.
 poly([[0,294],[132,294],[113,337],[97,378],[0,378]],'#b7b0a0');poly([[828,294],[960,294],[960,378],[863,378],[845,337]],'#b7b0a0')
 for(let j=0;j<5;j++){line([0,310+j*12],[Math.max(65,125-j*11),310+j*12],'#8c887a',1);line([960,310+j*12],[Math.min(895,835+j*11),310+j*12],'#8c887a',1)}
 const gy=354;rect(114,gy,732,47,'#b8d0d5');for(let i=0;i<18;i++){let y=gy+5+i*2.2;line([126+((i*53+t*12)%450),y],[338+((i*53+t*12)%450),y],'#7dabb5',.8)}
 label(A,'River section',480,385,teal,'center');rect(108,289,38,55,'#777e7b');rect(814,289,38,55,'#777e7b')
 for(let i of s.piers){let [x,y]=xy(i);rect(x-10,y,20,378-y,'#a8ada8');rect(x-18,369,36,10,'#7c8382')}
 let all=[...s.edges,...Array.from({length:n},(_,i)=>[i,i+1,3])]
 for(let [j,[a,b,m]] of all.entries()){let p=xy(a),q=xy(b),f=s.result?.forces?.[j];if(s.failure&&s.broken===j){A.dot(...p,14,red);A.dot(...q,14,red);continue}let color=f==null?['#5b6871','#9a8e77','#64767b','#3e4d56'][m]:Math.abs(f)<.01?'#8b9b9c':f>0?'#16699b':'#b05c31';line(p,q,'#e3e8e6',m===3?17:11);line(p,q,ink,m===3?13:m===2?3:8);line(p,q,color,m===3?9:m===2?2:5)}
 if(s.hint){let [a,b]=s.hint;c.setLineDash([7,5]);line(xy(a),xy(b),wine,5);c.setLineDash([]);for(let i of [a,b])dot(...xy(i),20,'#b58a4945')}
 if(down)line(down,cursor,wine,3)
 for(let i=0;i<=2*n;i++){let [x,y]=xy(i);dot(x,y,12,s.result?.joint===i?red:s.pick===i?gold:ink);dot(x,y,9,s.pick===i?'#ffdf99':'#fffefa');txt(''+(i+1),x,y+4,12,ink,'center')}
 function freight(pos,typ){let p=Math.max(0,pos),j=Math.min(n-1,Math.floor(p)),a=xy(j),b=xy(j+1),u=Math.min(1,p-j);let x=p===0?75:p>n?Math.min(900,828+(p-n)*65):a[0]*(1-u)+b[0]*u,y=p>n||p===0?275:a[1]*(1-u)+b[1]*u-9;const w=[43,65,82][typ]||65;rect(x-w/2,y-25,w-16,18,'#838b86');rect(x+w/2-17,y-19,17,12,'#4b5d65');rect(x-w/2,y-7,w,4,ink);dot(x-w/2+9,y-2,5,ink);dot(x+w/2-9,y-2,5,ink);if(s.running&&!s.failure){arrow(A,[x,y-59],[x,y-31],wine);label(A,(pos===s.pos?s.load:Math.round(s.load*.32))+' kN',x,y-64,wine,'center')}}
 freight(s.pos||0,s.vehicle);if(s.l>=12&&s.pos>=1.5)freight(s.pos-1.5,0)
 if(!s.fall){dim(A,132,828,420,n*4+' m');line([132,296],[132,420],muted,.6);line([828,296],[828,420],muted,.6)}
 panel(A,20,441,920,51,'Response');label(A,'Tension',130,477,'#16699b');line([101,473],[122,473],'#16699b',4);label(A,'Compression',275,477,'#b05c31');line([246,473],[267,473],'#b05c31',4);label(A,'Max deflection '+fixed(s.def)+' mm',530,477,ink);label(A,'Deformed view ×24',920,477,muted,'right')
}
function trace(A,m,x,y,w,h,color){const {line,poly}=A;line([x,y+h/2],[x+w,y+h/2],grid,1);if(m?.trace?.length>1)poly(m.trace.map((v,i)=>[x+i/299*w,y+h/2-Math.max(-h/2,Math.min(h/2,v/.6*h/2))]),color,1.7)}
function drawQuake(A,s){const {line,rect,poly,dot,txt}=A;base(A,'Seismic response · comparative frame elevations',s.n+' storeys / same synthetic motion / '+s.pga+'% g scenario')
 let h=220/s.n,baseY=325;const lim=s.l?1.6-.04*s.l:2;
 for(let j=0;j<2;j++){let X=238+j*480,m=s.models[j],u=m?.u||Array(s.n+1).fill(0),scale=Math.min(h*6,132/Math.max(.0001,...u.map(Math.abs))),x=k=>X+u[k]*scale;let w=150;label(A,j?'PROPOSED FRAME':'REFERENCE FRAME',X,83,ink,'center')
 for(let k=1;k<=s.n;k++){let y=baseY-k*h,l=x(k-1),r=x(k),bad=m?.damage[k]>.03;poly([[l-w/2,y+h],[r-w/2,y],[r+w/2,y],[l+w/2,y+h]],'#dfe6e1');for(let i of [-1,0,1]){line([l+i*w/2,y+h],[r+i*w/2,y],ink,j?7+s.col*3:7);line([l+i*w/2-1,y+h],[r+i*w/2-1,y],bad?red:'#889a9a',2)}if(j&&s.wall)line([l,y+h],[r,y],'#8da8a5',29);if(j&&s.brace)for(let i of [-1,1])line([l+i*w/2,y+h],[r-i*w/2,y],teal,4);line([r-85,y],[r+85,y],ink,j&&s.beam?10:7);label(A,'F'+k,X+103,y+12,bad?red:muted)}
 rect(X-111,baseY+4,222,13,'#8e9996');if(j&&s.iso)for(let i of [-55,55])dot(x(0)+i,baseY+3,8,gold);if(j&&s.foundation===2)for(let i=-2;i<3;i++)rect(X+i*40,baseY+17,6,20,'#657d7d')
 label(A,'Peak drift '+fixed((m?.peak||0)*100,2)+'%',X,365,((m?.peak||0)*100>lim)?red:ink,'center');label(A,'Base travel '+fixed((m?.base||0)*1000,0)+' mm',X,384,ink,'center');panel(A,X-212,398,424,94,'Roof displacement history (±0.6 m)');trace(A,m,X-198,425,396,57,j?wine:teal)}
 line([480,73],[480,391],grid,1);label(A,'Motion: '+fixed(s.time)+' / 10 s',480,389,muted,'center')
}
function drawDam(A,s,t){const {line,poly,rect,txt,c}=A;let h=s.h,y=387-h*12,Q=inflow(s,Math.min(119,s.k)),O=release(s);base(A,'Reservoir · operating cross-section','Storage balance / gate release / downstream flow limit')
 panel(A,18,75,924,96,'24 h synthetic inflow forecast · m³/s');let mx=Math.max(...Array.from({length:24},(_,i)=>inflow(s,i*5)),s.cap,1);
 for(let i=0;i<24;i++){let H=inflow(s,i*5)/mx*47;rect(32+i*37,155-H,28,H,i===Math.floor(s.k/5)?wine:'#91b0bb');if(i%4===0)label(A,String(i).padStart(2,'0')+':00',32+i*37,168,muted)}
 rect(29,y,423,387-y,'#b9d6db');for(let i=0;i<10;i++)line([38+((t*9+i*53)%285),y+3+i*8],[98+((t*9+i*53)%285),y+3+i*8],'#83aeb9',1);line([29,y],[451,y],teal,2)
 poly([[451,183],[518,183],[620,386],[435,386]],'#b4b6ae');for(let i=0;i<5;i++)line([450,202+i*37],[528+i*17,202+i*37],'#838984',.9)
 rect(470,339,56,45,'#354e57');rect(470,339,56,45*(1-s.gate/100),'#8a928e');line([435,183],[533,183],ink,4)
 for(let m of [5,9,16]){let Y=387-m*12;c.setLineDash([5,5]);line([42,Y],[430,Y],m===16?red:muted,.8);c.setLineDash([]);label(A,m+' m',44,Y-5,ink)}
 label(A,'Water level '+fixed(h,2)+' m',222,Math.max(190,y-8),teal,'center');label(A,'Gate '+s.gate+'%',510,328,ink,'center')
 arrow(A,[520,365],[657,365],O>s.cap?red:teal,Math.min(8,2+O/50));label(A,'Planned release '+fixed(O)+' m³/s',668,306,O>s.cap?red:teal)
 rect(621,386,319,9,'#8a9b94');for(let i=0;i<4;i++){let x=663+i*65;rect(x,322,44,55,'#b6b5a8');rect(x+4,330,36,47,'#dedcd0');rect(x+13,342,10,16,'#66818b')}
 label(A,'Downstream channel limit '+s.cap+' m³/s',700,413,ink,'center')
 panel(A,18,434,924,57,'Live balance');label(A,'Inflow '+fixed(Q)+' m³/s',30,478,ink);label(A,'Demand '+fixed(s.farm+s.drink)+' m³/s',275,478,ink);label(A,'Storage Δ '+Math.round(s.balance).toLocaleString()+' m³',540,478,ink);label(A,'Hour '+fixed(s.k/5),928,478,ink,'right')
}
function drawWorks(A,s){const {line,rect,poly,txt}=A;let f=s.size?Math.min(1,s.work/s.size):0;const type=['Residential building','Roadworks','Apartment block','Bridge contract'][s.type]||'Contract';base(A,'Construction management · site progress',type+' / model work units, not measured physical quantities')
 panel(A,18,77,604,305,'Illustrative construction progress');
 if(s.type===1){poly([[100,325],[227,133],[420,133],[551,325]],'#acb1a4');poly([[100,325],[227,133],[420,133],[551,325]],'#c8bda5');let y=325-(192*f);poly([[100,325],[100+(127*f),y],[551-131*f,y],[551,325]],'#596568');for(let i=0;i<Math.round(5*f);i++)rect(324,296-i*35,6,14,'#e6e4d5')}
 else if(s.type===3){rect(35,300,556,55,'#c3d8dd');for(let i=0;i<4;i++){if(f*4>=i+1)rect(103+i*132,211,29,108,'#8a9796');else line([117+i*132,215],[117+i*132,319],grid,4)}rect(54,204,540*f,13,'#41545b');line([54,204],[594,204],muted,1)}
 else {const n=s.type===2?6:2,hh=190/n,x=165,w=300;rect(110,327,428,10,'#a5aeaa');for(let k=0;k<n;k++){let y=327-(k+1)*hh,done=f*n>=k+1,partial=f*n>k;if(done){rect(x,y,w,hh,'#c1c8bf');rect(x+w-24,y,24,hh,'#8a9a91');for(let j=0;j<5;j++)rect(x+15+j*55,y+8,26,Math.max(8,hh-16),'#627e86');rect(x-4,y,w+8,5,'#687976')}else if(partial){for(let j=0;j<5;j++)rect(x+j*72,y,8,hh,'#718480');rect(x,y,w,5,'#87958e')}else{line([x,y],[x+w,y],grid,1);line([x,y],[x,y+hh],grid,1)}}}
 label(A,'Work complete '+fixed(f*100,0)+'%',39,359,ink);bar(A,211,347,380,12,f,teal)
 panel(A,640,77,302,305,'Contract control');let rows=[['Completed',s.work+' / '+(s.size||'–')+' units',s.size?f:0],['Time used',s.day+' / '+(s.days||'–')+' days',s.days?s.day/s.days:0],['Quality',s.q+' / 100',s.q/100],['Safety',s.safe+' / 100',s.safe/100]]
 rows.forEach(([a,b,v],i)=>{let y=121+i*62;label(A,a,654,y,muted);label(A,b,928,y,ink,'right');bar(A,654,y+10,274,9,v,i>=2&&v<.8?red:teal)})
 panel(A,18,400,924,92,'Resource register');label(A,'Cash ₹'+s.cash+'k',36,446,ink);label(A,'Material stock '+s.stock,255,446,ink);label(A,'Workers '+s.workers,478,446,ink);label(A,'Engineers '+s.engineers,688,446,ink);label(A,'Plant level '+s.plant,36,475,muted);label(A,'Handover requires quality and safety ≥80',925,475,muted,'right')
}
export const fieldDraw={bridge:drawBridge,quake:drawQuake,dam:drawDam,works:drawWorks}
