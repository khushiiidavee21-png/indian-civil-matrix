// Original Canvas site renderer. All structural and hydraulic responses are read from
// the existing game state. Background terrain and construction dressing are illustrative.
import {inflow,release} from './dam.mjs';
const R=n=>{const f=Math.sin(n*127.1+311.7)*43758.5453;return f-Math.floor(f)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f);
const W=960,H=500;
let atlas=null;
export const backgroundsReady=typeof Image==='undefined'?Promise.resolve(false):new Promise(resolve=>{
 const im=new Image();im.onload=()=>{atlas=im;resolve(true)};im.onerror=()=>resolve(false);im.src=new URL('./site-environments42.webp',import.meta.url).href
});
export function useEnvironmentAtlas(im){atlas=im}
function backdrop(A,idx,height=500){if(!atlas)return false;let w=atlas.width/2,h=atlas.height/2;A.c.drawImage(atlas,(idx%2)*w+2,Math.floor(idx/2)*h+2,w-4,h-4,0,0,W,height);return true}
function photoWater(A,idx,x,y,w,h,t){if(!atlas){water(A,x,y,w,h,t);return}if(h<=0)return;let sw=atlas.width/2,sh=atlas.height/2;A.c.drawImage(atlas,(idx%2)*sw+10,Math.floor(idx/2)*sh+sh*.87,sw*.42,sh*.12,x,y,w,h);for(let i=0;i<44;i++){let a=(R(i+28)*w+t*(2+i%6))%w,b=y+R(i*3+41)*h;A.line([x+a,b],[x+Math.min(w,a+5+R(i+19)*31),b],'#e8ece142',.6)}}
const dark='#172a30',gold='#f0bd70';
function gradient(A,x,y,x2,y2,stops){const g=A.c.createLinearGradient(x,y,x2,y2);stops.forEach(([p,col])=>g.addColorStop(p,col));return g}
function pill(A,txt,x,y,align='left',col='#f5f5ed'){const c=A.c;c.font='600 13px system-ui';let w=c.measureText(txt).width+20,left=align==='right'?x-w:align==='center'?x-w/2:x;A.rect(left,y-18,w,25,'#12272de6');A.txt(txt,left+10,y,13,col)}
function ellipse(A,x,y,rx,ry,col){const c=A.c;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
function rock(A,x,y,w,h,seed){A.poly([[x,y],[x+w*.18,y-h*.78],[x+w*.62,y-h],[x+w,y-h*.45],[x+w*.9,y]],['#8a8880','#afa79a','#b3a99a','#786f63'][Math.floor(R(seed)*4)]);A.poly([[x+w*.18,y-h*.78],[x+w*.62,y-h],[x+w*.45,y]],'#ddd1b44a')}
function tree(A,x,y,h,seed){const {c,line,dot}=A;ellipse(A,x+h*.27,y,h*.46,h*.105,'#26322534');line([x,y],[x-h*.02,y-h*.68],'#594b37',h*.05);for(let k=0;k<14;k++){let a=R(seed+k)*6.28,r=R(seed+k*7)*h*.24,u=x+Math.cos(a)*r,v=y-h*.74+Math.sin(a)*r*.68;dot(u,v,h*(.13+.11*R(seed+k*13)),['#425b33','#566e3e','#748052','#8a925a','#384f31'][k%5])}dot(x-h*.12,y-h*.89,h*.09,'#a4ad7240')}
function block(A,x,y,w,h,depth,front='#c7c3b2',side='#888d84',roof='#deded1',floors=1){const {poly,rect,line}=A;const dx=depth,dy=depth*.45;poly([[x,y],[x+w,y],[x+w+dx,y-dy],[x+dx,y-dy]],'#18293030');rect(x,y-h,w,h,front);poly([[x+w,y],[x+w+dx,y-dy],[x+w+dx,y-dy-h],[x+w,y-h]],side);poly([[x,y-h],[x+dx,y-h-dy],[x+w+dx,y-h-dy],[x+w,y-h]],roof);
 for(let f=0;f<floors;f++){let yy=y-h+(f+.24)*h/floors;for(let j=0;j<Math.max(1,Math.floor(w/25));j++){let xx=x+7+j*25;if(xx+13>x+w)continue;rect(xx,yy,13,Math.min(14,h/floors*.48),'#344e57');rect(xx+2,yy+2,4,Math.min(10,h/floors*.34),'#b3c8cb');line([xx,yy+Math.min(14,h/floors*.48)+1],[xx+13,yy+Math.min(14,h/floors*.48)+1],'#e7dfc9',1)}}}
function sky(A,ground=315){const {rect,poly,line}=A;rect(0,0,W,H,gradient(A,0,0,0,ground,[[0,'#8da9b3'],[.48,'#b8c9cc'],[1,'#eae2ce']]));
 for(let k=0;k<7;k++){let x=R(k+90)*W,y=45+R(k+20)*88;ellipse(A,x,y,90+R(k+81)*80,10+R(k+42)*17,'#ffffff22')}
 for(let layer=0;layer<3;layer++){let pts=[[0,ground]];for(let x=-40;x<=1000;x+=26){let y=ground-85-layer*8+22*Math.sin(x*.012+layer*1.9)+19*Math.sin(x*.024+layer*4)+12*R(x+layer*7);pts.push([x,y+(2-layer)*-18])}pts.push([W,ground]);poly(pts,['#899fa0','#7e9286','#697e69'][layer])}
 rect(0,ground,W,H-ground,gradient(A,0,ground,0,H,[[0,'#a6a18a'],[1,'#6b6c59']]));
 for(let k=0;k<110;k++){let x=R(k+40)*W,y=ground+R(k+11)*(H-ground);line([x,y],[x+3+R(k)*13,y+1],k%2?'#d7cead55':'#5b604850',1)}
}
function water(A,x,y,w,h,t,seed=0){const {c,rect,line}=A;rect(x,y,w,h,gradient(A,0,y,0,y+h,[[0,'#92aaa8'],[.16,'#739b9e'],[.65,'#456f78'],[1,'#304e5a']]));for(let i=0;i<62;i++){let a=(R(i+seed)*w+t*(6+i%7))%w,b=y+R(i*3+seed)*h,len=Math.min(w-a,7+R(i+19)*40);line([x+a,b],[x+a+len,b],i%3?'#e0ded14f':'#143a4c54',i%6===0?1.4:.65)}}
function road(A,x,y,w,h){A.rect(x,y,w,h,gradient(A,0,y,0,y+h,[[0,'#767d7c'],[.19,'#454c4e'],[.78,'#343a3b'],[1,'#818886']]));A.line([x,y+2],[x+w,y+2],'#e6e1cf',1);for(let xx=x+7;xx<x+w-8;xx+=25) A.line([xx,y+h*.5],[Math.min(xx+12,x+w),y+h*.5],'#d6ceae',1)}
function concrete(A,x,y,w,h,d=12){const {rect,poly,line}=A;if(h<=0)return;rect(x,y,w,h,gradient(A,x,y,x+w,y,[[0,'#cfcfc5'],[.4,'#a8aaa4'],[1,'#777f7c']]));poly([[x+w,y],[x+w+d,y-d*.42],[x+w+d,y+h-d*.42],[x+w,y+h]],'#777d77');poly([[x,y],[x+d,y-d*.42],[x+w+d,y-d*.42],[x+w,y]],'#dddcd0');for(let j=0;j<Math.min(40,Math.ceil(w*h/140));j++){let u=x+R(j+13)*w,v=y+R(j+117)*h;rect(u,v,.8,.7,j%2?'#faf8e450':'#515a5338')}for(let i=1;i<Math.min(20,Math.ceil(h/18));i++)line([x,y+h*i/Math.ceil(h/18)],[x+w,y+h*i/Math.ceil(h/18)],'#5c6a673d',.7)}
function steel(A,p,q,w,col,steel='#4e5b5f'){const {line}=A;line([p[0]+2,p[1]+3],[q[0]+2,q[1]+3],'#15272c6e',w+3);line(p,q,steel,w);line([p[0]-1,p[1]-1],[q[0]-1,q[1]-1],col,Math.max(1,w*.38));}
function vehicle(A,x,y,type=1){const {c,rect,poly,dot,line}=A;let w=[41,70,99][type]??70;ellipse(A,x,y+1,w*.56,4,'#18252b66');rect(x-w/2,y-11,w,8,'#34383a');let cw=type?25:20;let left=x+w/2-cw;if(type){rect(x-w/2,y-34,w-cw-4,23,gradient(A,0,y-34,0,y-11,[[0,'#e1e1d3'],[.45,'#b7bbb0'],[1,'#787f7a']]));for(let xx=x-w/2+6;xx<left-5;xx+=7)line([xx,y-31],[xx,y-14],'#68736f66',.7)}else poly([[x-w/2,y-13],[x-12,y-24],[x+6,y-25],[x+w/2,y-13]],'#d2d5cf');poly([[left,y-13],[left,y-29],[x+w/2-9,y-29],[x+w/2,y-17],[x+w/2,y-11]],type?'#be8e47':'#e1e5df');poly([[left+4,y-26],[x+w/2-10,y-26],[x+w/2-5,y-18],[left+4,y-18]],'#233f4d');rect(x+w/2-4,y-15,4,3,'#fdf6bf');for(let dx of [-w/2+9,w/2-10,...(type===2?[-w/2+23]:[])]){dot(x+dx,y-4,6,'#25292b');dot(x+dx,y-4,3,'#9a9b97');dot(x+dx,y-4,1.1,'#3d4445')}}
function human(A,x,y,seed){const {line,rect,dot}=A;ellipse(A,x+3,y,7,2.4,'#24332b49');line([x-1,y-10],[x-4,y],'#354247',3);line([x+2,y-10],[x+5,y],'#354247',3);rect(x-4,y-22,8,12,'#dd9c41');line([x-1,y-15],[x+4,y-15],'#e9e4a8',1.5);dot(x,y-25,3,'#a27e61');A.rect(x-4,y-29,8,3,'#e9cf83')}
function crane(A,x,y,h){const {line,rect,poly}=A;let yy=y-h;for(let i=0;i<2;i++)line([x+i*13,y],[x+i*13,yy],'#ad7b39',3);for(let i=0;i<h-10;i+=17){line([x,y-i],[x+13,y-i-17],'#cc9b4b',1.5);line([x,y-i-17],[x+13,y-i],'#a67b3a',1.2)}rect(x-60,yy,249,5,'#bc8b3e');line([x-55,yy],[x+8,yy-32],'#434b46',1.1);line([x+8,yy-32],[x+185,yy],'#434b46',1.1);rect(x+13,yy-3,16,18,'#bda46a');rect(x+17,yy+1,9,9,'#3c5761');rect(x-57,yy+5,26,12,'#777c73');line([x+146,yy+4],[x+146,yy+77],'#393e3d',1.1);rect(x+139,yy+77,14,8,'#6b6a60')}
function elevationBridge(A,s,t,down,cursor){const {c,line,rect,poly,dot,txt}=A;const has=backdrop(A,0,405);if(!has)sky(A,325);photoWater(A,0,0,337,W,163,t);if(!has){for(let i=0;i<8;i++)tree(A,20+i*17,290,30+R(i+20)*47,i+12);for(let i=0;i<8;i++)tree(A,940-i*16,290,28+R(i+36)*55,i+55)}
 for(let j=0;j<2;j++){c.save();if(j){c.translate(W,0);c.scale(-1,1)}poly([[0,291],[132,291],[121,331],[99,365],[68,385],[0,406]],'#9c9379');poly([[0,301],[125,301],[111,327],[80,336],[0,353]],'#777b53');for(let k=0;k<25;k++)rock(A,R(k+31)*100,340+R(k+43)*45,12+R(k)*19,5+R(k+1)*9,k);road(A,0,269,132,15);concrete(A,110,284,22,58,9);c.restore()}
 const k=174/s.n,n=s.n,raw=i=>[132+(i<=n?i:i-n-.5)*696/n,i<=n?284:284-522/n],xy=i=>s.fall?[132+s.fall[i][0]*k,284-s.fall[i][1]*k]:s.result?.d?[raw(i)[0]+24*s.result.d[2*i]*k,raw(i)[1]-24*s.result.d[2*i+1]*k]:raw(i);
 for(let i of s.piers){let [x,y]=xy(i);concrete(A,x-10,y,20,385-y,10);concrete(A,x-16,y+1,32,9,8)}
 const all=[...s.edges,...Array.from({length:n},(_,i)=>[i,i+1,3])];
 // Depth cue is a visually extruded representation of each modeled member, not extra structural elements.
 for(let [j,[a,b,m]] of all.entries()){if(s.failure&&s.broken===j)continue;let p=xy(a),q=xy(b),depth=m===3?11:7;line([p[0]+depth,p[1]-depth*.7],[q[0]+depth,q[1]-depth*.7],'#43535899',m===3?10:m===2?2:6);if(m===3)poly([p,q,[q[0]+depth,q[1]-depth*.7],[p[0]+depth,p[1]-depth*.7]],'#7d8380')}
 for(let [j,[a,b,m]] of all.entries()){let p=xy(a),q=xy(b);if(s.failure&&s.broken===j){dot(...p,11,'#b44434ab');dot(...q,11,'#b44434ab');continue}let f=s.result?.forces?.[j],col=f==null?['#b2bdba','#d5cdb8','#a0aaa8','#adb4b0'][m]:Math.abs(f)<.01?'#b9c0ba':f>0?'#71beff':'#ffb36e';steel(A,p,q,[9,13,3,15][m],col,m===1?'#97958c':'#334950')}
 if(s.hint){c.setLineDash([8,6]);line(xy(s.hint[0]),xy(s.hint[1]),'#f6c45e',4);c.setLineDash([])}
 if(down)line(down,cursor,'#fff0ad',3);
 for(let i=0;i<=2*n;i++){let [x,y]=xy(i);dot(x,y,12,s.result?.joint===i?'#a74032':s.pick===i?'#ca9641':'#29414a');dot(x,y,9,s.pick===i?'#ffcf69':'#fffdf3');txt(i+1,x,y+4,12,dark,'center')}
 function truck(p,type){let j=clamp(Math.floor(p),0,n-1),a=xy(j),b=xy(j+1),u=clamp(p-j,0,1);let [x,y]=p<=0?[66,276]:p>n?[Math.min(910,828+(p-n)*80),275]:mix(a,b,u);vehicle(A,x,p<=0||p>n?y:y-5,type)}
 truck(s.pos||0,s.vehicle);if(s.l>=12&&s.pos>=1.5)truck(s.pos-1.5,0);
 pill(A,'RIVER CROSSING  /  '+n*4+' m',20,30);pill(A,s.load+' kN design vehicle',940,30,'right');pill(A,'Tension  ●',20,474,'left','#85ccff');pill(A,'Compression  ●',130,474,'left','#ffb36e');pill(A,'Displacement magnified ×24',940,474,'right')
}
function frameSite(A,s,t){const {line,rect,poly,dot,txt}=A;const has=backdrop(A,1);if(!has){sky(A,350);for(let i=0;i<12;i++){let x=i*84-17;block(A,x,349,50+R(i)*18,32+R(i+8)*68,12,'#acb1a6','#7d8b87','#c9c9bc',3)}}road(A,0,350,960,15);if(!has)rect(0,365,960,135,gradient(A,0,365,0,500,[[0,'#a19d8e'],[1,'#6c6b60']]));
 const n=s.n,h=240/n;for(let j=0;j<2;j++){let X=237+j*480,m=s.models[j],u=m?.u||Array(n+1).fill(0),scale=Math.min(h*6,132/Math.max(.0001,...u.map(Math.abs))),x=k=>X+u[k]*scale,b=350,w=155,dx=35,dy=18;
 concrete(A,x(0)-103,b+3,206,11,dx);if(j&&s.foundation===2)for(let k=-2;k<=2;k++)concrete(A,x(0)+k*38-3,b+15,7,42,3);
 if(j&&s.iso)for(let k of [-58,0,58]){rect(x(0)+k-8,b-5,16,10,'#323c3e');for(let p=0;p<3;p++)line([x(0)+k-8,b-3+p*3],[x(0)+k+8,b-3+p*3],'#c6a560',1)}
 for(let k=1;k<=n;k++){let y=b-k*h,l=x(k-1),r=x(k),damage=m?.damage[k]>.03;poly([[l-w/2+dx,y+h-dy],[r-w/2+dx,y-dy],[r+w/2+dx,y-dy],[l+w/2+dx,y+h-dy]],'#b4bcb8ab');for(let i of [-1,1])steel(A,[l+i*w/2+dx,y+h-dy],[r+i*w/2+dx,y-dy],6,'#9ca59d','#66736f');poly([[r-91,y],[r-91+dx,y-dy],[r+91+dx,y-dy],[r+91,y]],'#d1d0c5');if(j&&s.wall)poly([[l-22,y+h],[r-22,y],[r+22,y],[l+22,y+h]],'#a9b8b0');if(j&&s.brace)for(let i of [-1,1])steel(A,[l+i*w/2,y+h],[r-i*w/2,y],4,'#9abbb7','#3e777d');
 for(let i of [-1,0,1]){const width=j?7+s.col*3:7;steel(A,[l+i*w/2,y+h],[r+i*w/2,y],width,damage?'#cf735e':'#d5d4c8',damage?'#70433e':j&&s.mat?'#455c66':'#818982');if(damage)line([r+i*w/2-4,y+9],[r+i*w/2+3,y+15],'#a93b32',2)}steel(A,[r-91,y],[r+91,y],j&&s.beam?12:8,'#d8d7cb','#7c8580')}
 pill(A,j?'PROPOSED FRAME':'REFERENCE FRAME',X,33,'center');pill(A,'Peak drift '+((m?.peak||0)*100).toFixed(2)+'%',X,391,'center');const v=m?.trace||[];rect(X-209,414,418,73,'#172d35e8');line([X-198,451],[X+198,451],'#607782',1);txt('ROOF DISPLACEMENT  /  ±0.6 m',X-195,431,11,'#dfebe9');if(v.length>1)poly(v.map((u,i)=>[X-199+i/299*398,451-clamp(u/.6*29,-29,29)]),j?'#ffc477':'#83cbe1',1.8);}
 pill(A,'Synthetic shaking • '+s.time.toFixed(1)+' s',480,68,'center');line([480,84],[480,380],'#24373b8a',1)
}
function reservoirSite(A,s,t){const {c,rect,poly,line,txt}=A;const has=backdrop(A,2);if(!has){sky(A,295);poly([[0,270],[90,245],[240,269],[405,304],[470,399],[0,455]],'#909778')}let y=438-s.h*16;photoWater(A,0,0,y,500,500-y,t);poly([[0,500],[0,450],[160,464],[330,445],[440,432],[520,500]],'#818575');const tail=450-71*(s.out||0)/s.cap-Math.min(35,s.damage/300);if(!has)poly([[518,310],[655,295],[960,312],[960,500],[518,500]],'#a5a586');photoWater(A,0,553,tail,407,500-tail,t*2);for(let i=0;i<7;i++){let x=600+i*50,yy=342+R(i+44)*34;block(A,x,yy,42,32,10,'#e2d7bb','#a79c85','#b3a38b');poly([[x-4,yy-32],[x+19,yy-45],[x+46,yy-32]],'#84604e');tree(A,x+49,yy+7,28,i+4)}
 poly([[433,161],[526,161],[645,478],[414,478]],gradient(A,440,180,608,480,[[0,'#dedbd1'],[.5,'#a3aaa4'],[1,'#747d78']]));poly([[510,161],[559,146],[686,463],[645,478]],'#737b76');poly([[433,161],[470,146],[559,146],[526,161]],'#e2dfd2');for(let i=0;i<9;i++){let f=i/9;line([435-f*21,166+f*300],[526+f*114,166+f*300],'#65726b70',1)}
 concrete(A,460,127,52,34,15);rect(468,137,36,11,'#40545b');for(let x=435;x<531;x+=15)line([x,156],[x,143],'#485b5d',1.5);line([434,144],[532,144],'#485b5d',2);
 rect(485,378,49,50,'#24363a');rect(485,378,49,50*(1-s.gate/100),gradient(A,485,0,534,0,[[0,'#b5aba0'],[.5,'#797d76'],[1,'#565f59']]));for(let i=0;i<4;i++)line([491+i*12,380],[491+i*12,378+50*(1-s.gate/100)],'#333f3e77',1);
 let O=release(s);if(O>0){c.beginPath();c.moveTo(534,420);c.quadraticCurveTo(585,388,691,tail+8);c.strokeStyle='#c7e4dec2';c.lineWidth=3+clamp(O/11,1,24);c.stroke();for(let i=0;i<12;i++)line([555+i*10,420-(i*2.5)+4*Math.sin(t*5+i)],[563+i*10,421-i*2.7],'#f4f9e6ad',1.1)}
 for(let v of [5,9,16]){let yy=438-v*16;line([320,yy],[431,yy],v===16?'#e6a372':'#f4f3cc',1);txt(v+' m',312,yy+4,12,'#fff','right')}
 const Q=inflow(s,Math.min(119,s.k)),rain=clamp((Q-32)/2.7,0,100);rect(0,0,W,H,'rgba(18,32,42,'+(Math.max(0,Math.cos(s.k/120*Math.PI*2))*.20)+')');
 for(let i=0;i<rain;i++){let x=R(i+80)*W,yy=(R(i+3)*H+t*420)%H;line([x,yy],[x-3,yy+12],'#e8f7f55e',.8)}
 rect(15,14,402,105,'#142a32e8');txt('24 h INFLOW FORECAST  ·  m³/s',30,34,12,'#e4ebe7');let max=Math.max(1,...Array.from({length:24},(_,i)=>inflow(s,i*5)));for(let i=0;i<24;i++){let h=inflow(s,i*5)/max*63;rect(30+i*15.5,103-h,11,h,i===Math.floor(s.k/5)?gold:'#89b3bc')}
 pill(A,'Reservoir '+s.h.toFixed(2)+' m',32,470);pill(A,'Gate '+s.gate+'%  /  '+O.toFixed(1)+' m³/s',940,33,'right');pill(A,'Village limit '+s.cap+' m³/s',940,471,'right')
}
function constructionSite(A,s,t){const {rect,poly,line,txt,c}=A;const has=backdrop(A,3);if(!has){sky(A,310);for(let i=0;i<11;i++)block(A,i*93-16,310,63,30+R(i+77)*52,14,'#aaa99c','#78857f','#d9d3bd',3);rect(0,311,W,189,gradient(A,0,311,0,500,[[0,'#a7a08a'],[1,'#827460']]))}for(let i=0;i<60;i++){let x=R(i+4)*W,y=318+R(i+69)*177;line([x,y],[x+7+R(i)*16,y-1],'#d4bda053',1)}
 let f=clamp(s.work/(s.size||1),0,1),type=s.type;const title=['Residential building','Road construction','Apartment block','Bridge contract'][type];
 if(type===1){poly([[333,305],[560,305],[954,499],[0,499]],'#b8a78c');poly([[360,309],[534,309],[850,496],[111,496]],'#636a68');let k=1-f,y=309+187*k;poly([[360-249*k,y],[534+316*k,y],[850,496],[111,496]],'#394446');if(f>0)for(let i=0;i<8;i++){let a=309+i*25;if(a>=y)line([445,a],[460,a+12],'#ded9b2',4)}}
 else if(type===3){water(A,0,352,W,148,t);for(let i=0;i<5;i++){let x=130+i*175,amount=clamp(f*6-i,0,1);if(amount>0)concrete(A,x,424-153*amount,26,153*amount,12)}
  if(f>.23){let w=clamp((f-.23)/.77,0,1)*950;concrete(A,0,270,w,15,18);road(A,0,269,w,11)}}
 else{let floors=type===2?6:2,hh=type===2?39:76,x=322,w=310,b=352;poly([[x-15,b],[x+w+20,b],[x+w+85,b-32],[x+49,b-32]],'#5a605d55');concrete(A,x-9,b,w+18,11,64);for(let i=0;i<floors;i++){let y=b-i*hh,level=clamp(f*floors-i,0,1);if(level===0)continue;if(level>=1){for(let j=0;j<5;j++)concrete(A,x+j*74,y-hh,9,hh,5);if(f>(i+.65)/floors){block(A,x+12,y,w-24,hh-7,60,'#c5bba5','#8b8f84','#d0c9b8',1)}
 concrete(A,x-5,y-hh,w+10,7,62)}else{for(let j=0;j<5;j++)concrete(A,x+j*74,y-hh*level,10,hh*level,5);if(level>.65)concrete(A,x-5,y-hh,w+10,6,62);for(let k=0;k<4;k++)line([x+k*74,y],[x+(k+1)*74,y-hh*level],'#a89a76',1)}}
 if(type===0&&f>=1)poly([[x-8,b-floors*hh],[x+155,b-floors*hh-41],[x+w+9,b-floors*hh]],'#726052')}
 if(s.accepted||s.done){crane(A,145,367,249);if(s.plant)vehicle(A,789,407,2);for(let i=0;i<Math.min(12,s.workers);i++)human(A,210+i*42+Math.sin(t*.8+i)*6,397+i%3*17,i);for(let i=0;i<Math.min(8,Math.ceil(s.stock/6));i++)rect(55+(i%4)*17,398+Math.floor(i/4)*9,15,8,'#beb497')}
 for(let i=0;i<14;i++){let x=i*70;line([x,469],[x,487],'#3d4e4c',3);rect(x,468,66,10,i%2?'#dde0c5':'#bd995c')}
 pill(A,title.toUpperCase(),20,32);pill(A,s.accepted?'DAY '+s.day+' / '+s.days:s.done?'PROJECT HANDED OVER':'CONTRACT SITE  /  NOT STARTED',940,32,'right');pill(A,'Completed '+Math.round(f*100)+'%  ·  '+s.work+' / '+(s.size||'—')+' work units',20,456);pill(A,'Illustrative site progress',940,456,'right')
}
export const siteDraw={bridge:elevationBridge,quake:frameSite,dam:reservoirSite,works:constructionSite};
