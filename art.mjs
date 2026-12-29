// Original vector scenery. World coordinates are 960 x 500.
export function art(canvas,quality='Medium'){
 let ratio={Low:.75,Medium:1,High:1.6}[quality]||1
 canvas.width=960*ratio;canvas.height=500*ratio
 const c=canvas.getContext('2d');c.scale(ratio,ratio)
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const poly=(pts,color,w=0)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}}
 const line=(a,b,col,w=2)=>poly([a,b],col,w)
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 const txt=(s,x,y,size=18,col='#fff',align='left')=>{c.fillStyle=col;c.font='bold '+size+'px system-ui';c.textAlign=align;c.fillText(s,x,y)}
 function sky(t=0,sunset=false){
 let g=c.createLinearGradient(0,0,0,310);g.addColorStop(0,sunset?'#dfa68e':'#83c8cd');g.addColorStop(1,'#fff0c9');rect(0,0,960,500,g)
 dot(736,87,49,'#fff0bd')
 for(let j=0;j<4;j++){let x=(j*277+t*4)%1200-100,y=48+j%3*32;poly([[x,y],[x+34,y-8],[x+64,y-5],[x+86,y-21],[x+110,y-10],[x+140,y]],'#fff6debb')}
 for(let j=0;j<3;j++)for(let i=-1;i<8;i++){
 let x=i*166+55*j,y=105+j*65+Math.sin(i*8+j)*44
 poly([[x-196,375],[x-91,y+80],[x-50,y+62],[x,y],[x+43,y+37],[x+175,375]],['#a6b9b1','#769997','#477777'][j])
 poly([[x,y],[x+16,y+43],[x-6,y+45],[x+90,375],[x+175,375],[x+43,y+37]],['#8fa9a4','#608586','#37666b'][j])
 if(!j)poly([[x-37,y+46],[x,y],[x+43,y+37],[x+9,y+23],[x-5,y+36],[x-10,y+28]],'#f4efdb')
 }
 rect(0,341,960,159,'#377675')
 }
 function water(y,t,w=960,x=0){
 rect(x,y,w,500-y,'#348b98');rect(x,y,w,6,'#92d7cd')
 for(let i=0;i<(quality==='Low'?24:86);i++)rect(x+((i*137+t*(14+i%9))%w),y+6+(i*57%181)/182*(495-y),13+i%33,2,i%3?'#76c6bd88':'#164e6977')
 }
 function tree(x,y,h){rect(x-h*.035,y-h*.7,h*.07,h*.7,'#59403b');for(let j=0;j<3;j++){let b=y-h*(.14+.17*j),a=h*(.29-.04*j);poly([[x-a,b],[x,b-h*.53],[x+a,b]],['#193f43','#245950','#347061'][j]);poly([[x,b-h*.53],[x+a,b],[x,b-h*.06]],'#163f4366')}}
 function banks(t){
 sky(t);water(352,t)
 for(let j of [0,1]){c.save();if(j){c.translate(960,0);c.scale(-1,1)}
 poly([[0,295],[139,295],[125,346],[105,369],[91,435],[0,500]],'#534846')
 poly([[0,297],[136,297],[95,338],[60,333],[38,383],[0,404]],'#bb8762')
 poly([[0,340],[45,349],[96,338],[75,403],[0,452]],'#8c624f')
 for(let i=0;i<8;i++)tree(i*16,293,48+Math.sin(i*7+j)*30+i%2*31)
 rect(0,284,138,13,'#26363d');rect(0,282,138,4,'#f8dbac');rect(116,296,27,44,'#c7bda7');c.restore()}
 }
 function block(x,y,w,h,col='#e3cca5',window='#365361'){
 rect(x,y-h,w,h,col);rect(x+w*.77,y-h,w*.23,h,'#36344144');rect(x-2,y-h,w+4,4,'#5f5b57')
 for(let v=0;v<Math.floor(h/19);v++)for(let u=0;u<Math.floor(w/14);u++)rect(x+5+u*14,y-h+8+19*v,7,10,window)
 }
 function car(x,y,type=0){c.save();c.translate(x,y);let w=[46,74,100][type];rect(-w/2,-18,w,12,'#b34429');rect(w/2-23,-29,21,15,'#ffb241');rect(w/2-17,-26,12,8,'#29475b');if(type){rect(-w/2,-39,w-26,28,type===1?'#fff2d6':'#eb803d');for(let j=5;j<w-28;j+=7)rect(-w/2+j,-37,2,22,'#0002')}else rect(-12,-26,17,10,'#fbc257')
 for(let p of [-w/2+9,w/2-9,...(type===2?[-25]:[])]){dot(p,-6,7,'#1b2933');dot(p,-6,3,'#ccc')}c.restore()}
 function crane(x,y,h){for(let j=0;j<2;j++)rect(x+j*19,y-h,5,h,'#d97c28');for(let i=0;i<h-25;i+=22)line([x,y-i],[x+21,y-i-22],'#f6a837',4)
 poly([[x-79,y-h],[x+11,y-h-54],[x+179,y-h]],'#8f4931',4);rect(x-95,y-h,295,12,'#eca334');rect(x-90,y-h+12,44,27,'#414852');rect(x+16,y-h+10,33,30,'#fdc466');line([x+151,y-h+10],[x+151,y-h+114],'#293944',3);rect(x+130,y-h+113,42,30,'#883a33')}
 return {c,rect,poly,line,dot,txt,sky,water,tree,banks,block,car,crane}
}
export function cover(canvas,id){
 let {c,sky,water,rect,tree,banks,car,block,poly,line,crane,dot}=art(canvas)
 sky(20,id===1||id===3)
 if(id===0){
 banks(1)
 for(let i=0;i<6;i++){
 let x=130+i*116
 for(let w of [17,10]){let col=w===17?'#583c3b':'#e37942'
 poly([[x,284],[x+58,150],[x+116,284]],col,w);if(i<5)line([x+58,150],[x+174,150],col,w)}
 dot(x+58,150,9,'#f8c975')}
 rect(130,282,700,19,'#33313b');rect(130,300,700,5,'#db6d35');car(535,281,2);car(318,281,0)
 }else if(id===2){
 water(219,0);poly([[0,500],[230,207],[810,224],[960,395],[960,500]],'#576368')
 for(let i=0;i<6;i++){let x=240+85*i;poly([[x,229],[x+67,229],[x+10,450],[x-90,450]],'#a6dbdb');poly([[x-8,210],[x+6,210],[x-68,430],[x-102,430]],'#ede0c7')}
 rect(220,199,590,24,'#e9cf9d');rect(220,198,590,5,'#8c4126');water(426,4);for(let j=0;j<8;j++)tree(820+j*19,450,130+j%2*52)
 }else{
 rect(0,357,960,143,'#84a17e')
 for(let i=0;i<14;i++)block(i*72,357,69,66+(i*71%136),'#90aba5')
 if(id===3){crane(208,404,299);for(let i=0;i<5;i++){rect(430,169+i*52,335,12,'#cb8d55');rect(440+i*76,131,14,277,'#744236')}rect(0,408,960,92,'#b38259');car(505,411,2)}
 if(id===1){for(let j=0;j<3;j++){c.save();c.translate(203+j*215,401);c.rotate(j===0?-.11:.025);block(0,0,141,216+j%2*99,j===1?'#cf7442':'#f3cf98');for(let i=0;i<4;i++)poly([[0,-i*52],[135,-(i+1)*52],[135,-i*52],[0,-(i+1)*52]],'#fff2cd',6);c.restore()}
 rect(0,401,960,99,'#423b40');poly(Array.from({length:121},(_,i)=>[i*8,449+32*Math.sin(i*8)*Math.sin(i/15)]),'#f7af68',5)}
 if(id===4){for(let i=0;i<7;i++)block(87+i*114,384,86,110+(i*91)%190,['#dfad78','#577c85','#e97d4f'][i%3]);rect(0,401,960,50,'#324655');for(let i=0;i<19;i++){rect(i*54,424,27,3,'#f5e1b8');if(i%3)tree(i*54,404,75)}car(338,421);car(687,443,1);water(460,3)}
 }
}
