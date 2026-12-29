import {row,btn,select,round,clamp} from './ui.mjs'
export const step=.2,live=true,
 guide=['Open the gates in small steps. Each simulated second advances an hour. You can also advance a single 12-minute interval. Keep the level between 5 and 16 m.',
 'The forecast shows upcoming inflow. Make space before a storm, but keep enough storage for farms and drinking water. Exceeding the village channel limit causes flood damage.',
 'The turbine releases up to 30 m³/s. It earns energy points. Finish the day with at least 9 m of water. Account for both rainfall runoff and demands.'],
 info='Forecast bars show 24 hourly inflows. Gate discharge follows an idealised bottom gate for free outflow. The downstream threshold is a game channel capacity. No real forecasts.'
export const goal=l=>l?'Route a '+(105+9*l)+' m³/s peak':'Custom 24-hour storm'
export function init(l){return {l,h:12,gate:0,power:1,storm:1,k:0,energy:0,farm:7+l*.35,drink:4,damage:0,out:0,input:0,delivered:0,balance:0,cap:205-l*2,running:false}}
export function inflow(s,k){
 let l=s.l||[2,11,20][s.storm],x=k/5,p=9+l%7
 return 32+Math.max(0,1-Math.abs(x-p)/(3+l*.14))*(73+l*9)+Math.max(0,1-Math.abs(x-(p-6))/2)*l*3
}
export const release=s=>.62*20*s.gate/100*Math.sqrt(19.62*s.h)+30*s.power
export function act(s,a,v){
 if(a==='gate')s.gate=clamp(+v,0,100)
 if(a==='change')s.gate=clamp(s.gate+Number(v),0,100)
 if(a==='power')s.power=1-s.power
 if(a==='storm')s.storm=+v
 if(a==='run')s.running=!s.running
 if(a==='one'&&!s.running)tick(s)
 if(!s.end)s.msg=release(s)>s.cap?'Warning! Proposed release exceeds village capacity.':'Gate '+s.gate+'% · planned release '+round(release(s))+' m³/s. Village limit '+s.cap+' m³/s.'
}
export function tick(s){
 let Q=inflow(s,s.k),O=release(s),D=s.farm+s.drink
 s.out=O;s.input=Q;s.energy+=.85*9.81*30*s.power*s.h/1000*.2
 s.delivered+=D*720;s.balance+=(Q-O-D)*720;s.h=12+s.balance/450000;s.k++
 s.damage+=Math.max(0,O-s.cap)*720
 s.msg='Next inflow '+round(inflow(s,s.k))+' m³/s · village limit '+s.cap+' m³/s · '+Math.round(s.delivered)+' m³ supplied.'
 if(s.damage>12000||s.h>16||s.h<5||s.k===120&&s.h<9){
 s.end='loss';s.msg=s.h>16?'Crest overtopped. Release more water before the storm.':s.damage>12000?'Village flooded. Reduce the gate opening or shut the turbine.':'Storage too low. Retain more inflow for water demand.'}
 else if(s.k===120){s.end='win';s.msg='Day complete. Net storage change '+Math.round(s.balance)+' m³. Delivered '+Math.round(s.delivered)+' m³.';s.score=1000+s.energy*40-s.damage/20-Math.abs(s.h-12)*20}
}
export function controls(s){return (s.l?'':select(s,'storm','Storm',['Mild','Heavy','Extreme']))+'<p>Farms '+round(s.farm)+' + drinking '+s.drink+' m³/s. Keep 5–16 m and finish at 9 m or more. Channel limit '+s.cap+' m³/s.</p><label>Gate '+s.gate+'%<input data-a="gate" type="range" value="'+s.gate+'" min="0" max="100"></label>'+row(btn('change','−5%',-5),btn('change','+5%',5),btn('power',s.power?'Turbine on':'Turbine off','',s.power))+row(btn('run',s.running?'Hold':'Run clock','',true),btn('one','+12 min'))+'<p>Running changes apply immediately. Hold to plan.</p>'}
export const stats=s=>[['Hour',round(s.k/5)],['Level',round(s.h)+' m'],['In / out m³/s',round(s.input)+' / '+round(s.out)],['Energy',round(s.energy)+' MWh']]
export function draw(A,s,t){
 let {sky,water,rect,poly,tree,txt,block,line,c}=A;sky(t)
 let night=Math.max(0,Math.cos(s.k/120*2*Math.PI))*.44,rain=(inflow(s,s.k)-32)/2.7,y=438-s.h*16
 water(y,t,510);rect(488,320,472,180,'#69875e')
 for(let i=0;i<10;i++){tree(610+i*39,345+20*Math.sin(i),72);if(i%2){let x=595+i*34;block(x,365,49,44,'#eedab5','#ffc672');poly([[x-5,321],[x+23,300],[x+54,321]],'#ad4b38')}}
 let tail=444-71*s.out/s.cap-Math.min(40,s.damage/300);water(tail,t*3,405,555)
 poly([[441,180],[517,180],[641,478],[417,478]],'#918978');poly([[453,184],[490,184],[533,478],[435,478]],'#dcd4bd')
 for(let i=0;i<5;i++)line([478+i*3,185+i*58],[516+i*24,185+i*58],'#655e51')
 rect(423,170,113,15,'#6d4833');block(455,169,51,34)
 rect(485,378,49,50,'#263d47');rect(485,378,49,50*(1-s.gate/100),'#cf6d36')
 if(s.out>0){c.beginPath();c.moveTo(530,408);c.quadraticCurveTo(600,388-s.out*.23,688,tail+20);c.strokeStyle='#a9efea';c.lineWidth=4+s.out*.12;c.stroke()}
 rect(0,0,960,500,'rgba(16,27,64,'+night+')')
 for(let i=0;i<rain*3;i++){let x=i*173%960,b=(i*77+t*570)%500;line([x,b],[x-5,b+14],'#e4f6ff90')}
 for(let m of [5,9,16]){line([290,438-m*16],[439,438-m*16],'#fff6ce',2);txt(m+' m',281,444-m*16,19,'white','right')}
 rect(16,15,445,117,'#1d3843e8');txt('Inflow forecast · 24 h',32,44,19)
 for(let i=0;i<24;i++){let h=inflow(s,i*5)/4;rect(32+17*i,119-h,13,h,Math.floor(s.k/5)===i?'#ffb351':'#85cdc9')}
 rect(562,15,370,77,'#1d3843dc');txt('Village excess '+Math.round(s.damage)+' / 12000 m³',578,45,20);txt('Δ storage '+Math.round(s.balance)+' m³',578,76,20)
}
