import {row,btn,select,round} from './ui.mjs'
const types=['House','Road','Apartments','Bridge'],phases=['Earthwork','Construction','Finishing'],events=['Rain delay','Defective batch','Equipment fault','Safety inspection']
const tier=l=>l?Math.floor((l-1)/5):3
export const goal=l=>l?types[tier(l)]+' · '+(35+5*l+10*tier(l))+' work units':'Open contracts'
export const guide=['Select a contract. An express bid pays extra for a shorter deadline. Accept to receive the mobilisation advance. Costs are in thousands of rupees.',
 'Purchase one material unit per work unit. Hire crews and upgrade the plant to raise daily output. Wages are charged on every workday. Watch the two project events.',
 'Use a safety briefing and quality inspection before risky work. Deliver on time with at least 80 quality, 80 safety and a profit. Reinvest on the next contract.']
export const info='Daily production is the minimum of crew capacity, equipment capacity, material stock and work remaining. Costs, event impacts and ratings are fictional management rules.'
export function init(l){return {l,type:tier(l),bid:0,day:0,cash:180,workers:2,engineers:0,plant:0,stock:0,q:90,safe:90,work:0,done:0,log:[],accepted:false}}
function quote(s){
 let size=35+5*(s.l||6)+10*s.type+10*s.done
 return {size,days:Math.ceil(size/(5+s.type*2))+(s.bid?0:3),price:Math.ceil(size*(7+.5*s.type)*(s.bid?1.2:1))}
}
function rate(s){return Math.min(s.workers*2+s.engineers,6+s.plant*5,s.stock,s.size-s.work)}
const wages=s=>s.workers*2+s.engineers*4+s.plant*2+3
function record(s,text){s.log.unshift('Day '+s.day+' · '+text);s.log.length=Math.min(4,s.log.length);s.msg=text}
export function act(s,a,v){
 if(a==='point')return
 if(a==='type'||a==='bid'){s[a]=+v;return}
 if(a==='accept'){
 Object.assign(s,quote(s));s.begin=s.cash;s.day=s.work=0;s.accepted=true;s.q=s.safe=90;s.advance=Math.floor(s.price*.6);s.cash+=s.advance;record(s,'Advance received. Buy supplies and plan your workforce.');return}
 if(a==='next'){s.accepted=false;s.work=0;return}
 if(a==='finish'&&s.done&&!s.accepted){s.score=500+s.cash+s.done*150;s.end='win';s.msg='Company value ₹'+s.cash+'k after '+s.done+' completed contracts.';return}
 if(!s.accepted)return
 if(s.event!=null&&a!=='resolve')return
 let pay=(n)=>{if(s.cash<n){s.msg='Insufficient cash. Review your last purchase or undo.';return false}s.cash-=n;return true}
 if(a==='resolve'){
 if(+v){if(!pay(16))return;record(s,'Mitigation cost ₹16k. Production protected.')}
 else {if(s.event===0)s.day++;if(s.event===1)s.q-=14;if(s.event===2)s.stock=Math.max(0,s.stock-6);if(s.event===3)s.safe-=14;record(s,'Event impact applied. Review resources.')}
 s.event=null
 }
 if(a==='buy'&&Number.isSafeInteger(+v)&&+v>0&&pay(+v*2))s.stock+=+v
 if(a==='lab'&&pay(4))s.workers++
 if(a==='eng'&&pay(10))s.engineers++
 if(a==='plant'&&s.plant<Math.min(3,1+s.type+s.done)&&pay(42))s.plant++
 if(a==='safety'&&pay(9))s.safe=Math.min(100,s.safe+15)
 if(a==='qa'&&pay(12))s.q=Math.min(100,s.q+15)
 if(a==='work'){
 let units=rate(s)
 if(!units){s.msg='Purchase materials before starting a shift.';return}
 if(!pay(wages(s)))return
 s.day++;s.stock-=units;s.work+=units
 s.safe-=Math.max(1,Math.ceil(units/3)-s.engineers)
 s.q-=Math.max(0,Math.ceil(units/4)-s.engineers*2)
 record(s,units+' units completed at ₹'+wages(s)+'k shift cost.')
 if((s.day===3||s.day===7)&&s.work<s.size)s.event=(s.day+s.l+s.done+(s.day===7?1:0))%4
 }
 if(s.safe<60||s.q<60||s.day>s.days||s.day===s.days&&s.work<s.size){s.end='loss';s.msg=s.safe<60?'Site closed after unsafe working. Schedule briefings.':s.q<60?'Rejected workmanship. Hire supervision and inspect earlier.':'Deadline missed. Increase plant and crew output together.'}
 if(a==='deliver'){
 if(s.work!==s.size){s.msg='Complete all work units before handover.';return}
 if(s.q<80||s.safe<80){s.msg='Inspection requires quality and safety of 80 each.';return}
 s.cash+=s.price-s.advance;s.done++;s.accepted=false
 if(s.cash<=s.begin){s.end='loss';s.msg='The contract lost money. Reduce idle wages and excess purchases.';return}
 record(s,'Project accepted. Profit ₹'+(s.cash-s.begin)+'k. Carry your plant and workforce into a larger project or bank the score.')}
}
export function controls(s){
 if(!s.accepted){
 let q=quote(s)
 return (s.done?row(btn('finish','Bank score','',true)):'')+select(s,'type','Contract',types.slice(s.l&&!s.done?s.type:0,s.l&&!s.done?s.type+1:Math.min(4,tier(s.l)+1+s.done))).replace(/<label>Contract.*?<\/label>/,x=>s.l&&!s.done?'<p>'+types[s.type]+'</p>':x)+select(s,'bid','Bid',['Standard','Express'])+'<p>'+q.size+' work units · ₹'+q.price+'k · '+q.days+' days</p>'+row(btn('accept','Accept contract','',true))}
 if(s.event!=null)return '<h3>'+events[s.event]+'</h3><p>Pay for mitigation or accept '+['a lost day','−14 quality','loss of six materials','−14 safety'][s.event]+'.</p>'+row(btn('resolve','Mitigate ₹16k',1),btn('resolve','Accept impact',0))
 return '<p>'+types[s.type]+' · '+s.work+' / '+s.size+' units · '+s.stock+' in stock</p>'+row(btn('buy','+10 stock ₹20k',10),btn('buy','+30 stock ₹60k',30),s.size-s.work-s.stock>0&&s.size-s.work-s.stock<30?btn('buy','Buy remaining '+(s.size-s.work-s.stock)+' units',s.size-s.work-s.stock):'')+
 '<p>'+s.workers+' workers · '+s.engineers+' engineers · '+['Hand tools','Mixer','Excavator','Fleet'][s.plant]+'</p>'+row(btn('lab','Hire worker ₹4k'),btn('eng','Engineer ₹10k'),s.plant<Math.min(3,1+s.type+s.done)?btn('plant','Plant +1 ₹42k'):'')+
 row(btn('qa','Inspect ₹12k'),btn('safety','Safety ₹9k'))+
 (s.work===s.size?row(btn('deliver','Deliver project','',true)):row(btn('work','Work '+rate(s)+' units · ₹'+wages(s)+'k','',true)))+
 '<p>Handover needs 80 quality and safety.</p>'+s.log.map(x=>'<p>'+x+'</p>').join('')
}
export const stats=s=>[['Funds','₹'+s.cash+'k'],['Day',s.day+' / '+(s.days||'–')],['Quality',s.q],['Safety',s.safe]]
export function draw(A,s,t){
 let {sky,block,crane,rect,poly,line,dot,txt,car,tree}=A;sky(t,true)
 for(let j=0;j<13;j++)block(78*j,342,71,56+j*57%127,'#729298')
 rect(0,332,960,168,'#cc9b68')
 let p=s.work/(s.size||1)
 if(s.type===3){A.water(352,t);for(let j=0;j<p*5;j++)rect(165+j*152,269,35,156,'#bcb9a9');rect(0,256,960*p,26,'#594640');if(p===1)car(480,253)}
 if(s.type===1){poly([[321,303],[541,303],[960,500],[0,500]],'#a77451');let k=1-p;poly([[321*k,500-197*k],[960-419*k,500-197*k],[960,500],[0,500]],'#39464c');for(let j=0;j<p*6;j++)rect(459,488-j*31,9,13,'#f7dfad')}
 if(s.type===2||!s.type){
 let n=s.type?6:2;for(let j=0;j<n;j++){let y=346-j*43
 if(p*n>=j+1)block(310,y,362,43,'#e7bd8d')
 else if(p*n>j){for(let i=0;i<6;i++)rect(311+i*70,y-43,11,43,'#8b573a');rect(305,y-43,380,9,'#643f38')}}
 if(!s.type&&p===1)poly([[280,260],[490,161],[710,260]],'#9c442e')}
 crane(116,365,279);if(s.plant)car(796,401,2)
 for(let i=0;i<Math.min(9,s.workers);i++){let x=173+i*39+Math.sin(t+i)*6,y=436-i%2*19;line([x-6,y],[x,y-20],'#293948',6);line([x+6,y],[x,y-20],'#293948',6);rect(x-7,y-32,14,18,'#e07632');dot(x,y-38,8,'#76452e');rect(x-10,y-47,20,8,'#fff65e')}
 rect(652,18,290,75,'#213844df');txt(types[s.type],670,48,22);txt(s.accepted?p===1?'Handover':phases[p<.25?0:p<.85?1:2]:'Contract desk',670,78,20)
}
