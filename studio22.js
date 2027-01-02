
'use strict';
const $22=id=>document.getElementById(id),S22=window.SmartCivil,Tools22=S22.C;
const paths22={arrow:'M3 12h17m-7-7 7 7-7 7',down:'M6 9l6 6 6-6',folder:'M3 6V4h7l3 3h8v13H3z',book:'M12 6Q6 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14',star:'M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1z',clock:'M12 3a9 9 0 1 0 .1 0M12 7v5l4 2',search:'M10 3a7 7 0 1 0 .1 0M15 15l6 6',moon:'M20 15A9 9 0 0 1 9 3 9.3 9.3 0 1 0 20 15Z',sun:'M12 7a5 5 0 1 0 .1 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2',swap:'M3 8h17l-4-4M21 16H4l4 4',close:'M5 5l14 14M5 19L19 5',open:'M5 19 19 5M6 5h13v13'};
function icon22(k){return `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${paths22[k]}"/></svg>`}
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon22(e.dataset.i));
function read22(k,def){try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}}
function store22(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{note22('Local storage unavailable.')}}
let timer22;
function note22(t){$22('toast').textContent=t;clearTimeout(timer22);timer22=setTimeout(()=>$22('toast').textContent='',2400)}
function theme22(t){document.documentElement.dataset.theme=t;$22('theme').innerHTML=icon22(t==='light'?'moon':'sun')}
try{theme22(localStorage.getItem('icm-theme')==='dark'?'dark':'light')}catch{theme22('light')}
$22('theme').onclick=()=>{theme22(document.documentElement.dataset.theme==='dark'?'light':'dark');try{localStorage.setItem('icm-theme',document.documentElement.dataset.theme)}catch{}};
$22('question').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))$22('analyze').click()};
$22('closeSolve').onclick=()=>{$22('answer').hidden=true;$22('question').focus()};
document.addEventListener('click',e=>{if(!$22('navtools').contains(e.target))$22('navtools').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$22('navtools').open=false});
const spaces22=[['rcc','RCC Design','Beam & column checks'],['analysis','Structural Analysis','Beams and 2D trusses'],['design','Design Lab','Slabs, stairs & foundations'],['transport','Transportation','Sight distances and curves'],['tools','Civil Toolbox','General civil calculations'],['practice','Quantity & Loads','BOQ, BBS & load combinations'],['advanced','Advanced Design','Steel, wind & seismic loads'],['references','Notebook','Reopen saved calculations']];
for(const [url,name,text] of spaces22){$22('designList').insertAdjacentHTML('beforeend',`<a href="${url}.html">${name}</a>`);$22('workspaces').insertAdjacentHTML('beforeend',`<a href="${url}.html" class="workspace"><strong>${name}</strong><small>${text}</small><i>${icon22('open')}</i></a>`)}
const sketches22={
'Engineering Mechanics':['M5 53H111V61H5z M13 61l-7 11h14z M98 61l-7 11h14z','M10 19h96M10 19v29l-4-6m4 6 4-6M34 19v29l-4-6m4 6 4-6M58 19v29l-4-6m4 6 4-6M82 19v29l-4-6m4 6 4-6M106 19v29l-4-6m4 6 4-6M4 75h18m66 0h20'],
'Wind & earthquake':['M34 68V24L61 8l23 12v48z M61 8v60','M39 31l17-9m-17 18 17-9m-17 18 17-9m-17 18 17-9m12-27v39m7-36v36M6 32h23m-23 8h15m-15 8h23M90 24h18q9-6 0-8M89 34h15M89 44h20q8 6 0 8M10 70h100'],
Transportation:['M49 10h18l42 62H5z','M56 13v9m1 7v12m0 9v17M46 20l-30 49M69 20l30 49M16 50V22h17v12H16m81 13V18m-8 8 8-13 8 13z'],
Geotechnical:['M5 32l34-7 28 6 42-7v42l-40 7-64-5z','M5 44l34-6 28 7 42-8M5 56l34-5 28 7 42-7M52 8h17v45H52zM48 8h25M11 61l7 5m12-8 8 8m36-4 8 6m11-9 7 6'],
Estimation:['M7 30l38-15 33 12-38 15zM7 30v14l33 14 38-16V27M40 42v16M34 53v10l30 11 44-18V42L79 31v12z','M19 25l34 12m-20-18 32 13M54 52l10 6 44-16M64 58v16M18 34v14M30 39v14M85 51v13'],
Hydraulics:['M12 32h34V10h28v31H46V32z M74 10c27 0 28 30 28 40H81q0-15-7-15z','M7 57q9-7 18 0t18 0t18 0t18 0t18 0t18 0M7 68q9-7 18 0t18 0t18 0t18 0t18 0t18 0M18 26v13M39 22v22M78 49h27'],
Environmental:['M13 22q0-13 38-13t38 13v39q0 11-38 11T13 61z','M13 22q0 12 38 12t38-12M15 46h66m-60 9h46m-45 6h20M94 25q-24 31 0 31t0-31Z'],
Surveying:['M26 17l63-6v20l-63-3zM43 30h24v13H43z','M30 13v19m53-22v23M43 43 20 74m35-31v31m12-31 19 31M38 48h35M100 4v70m0-57h8m-8 12h8m-8 12h8m-8 12h8'],
Construction:['M23 71V14h12v57zM7 14h100v9H7z','M29 3v13M7 14l22-10 53 10M23 28l12 9-12 10 12 10-12 10M89 23v27m-9 7 9-7 9 7M75 57h29v11H75zM12 72h34'],
Steel:['M10 23l47-16h45L60 23v7H42v31h18v8H10v-8h19V30H10zM60 23l42-16v7L60 30zM60 61l42-16v8L60 69z','M42 61l43-16V21M10 23h50M85 45h17'],
Irrigation:['M8 27h23l13 33h28l15-33h22v42H8z','M31 35h53M38 42h42M4 23h30m49 0h30M57 7v19m-16-8q16-13 32 0M14 39l11 20m79-21L92 60']
};
const inks22=[['#814154','#edc3bc','#fff0ed'],['#42675f','#b2d2bf','#edf5ec'],['#8b542e','#efc28c','#fff3df'],['#4d607c','#b8cce0','#eef3f9']];
Object.assign(sketches22,{
'Strength of Materials':['M11 30H36L44 37H74L82 30H107V52H82L74 45H44L36 52H11Z','M25 41H3l6-5m-6 5 6 5M94 41h21l-6-5m6 5-6 5M44 56v12m30-12v12M44 62h30'],
'Structural Analysis':['M8 56L59 14l51 42H8Z','M8 56h102M34 35v21l25-42v42l25-21v21M8 56l-7 12h14zM110 56l-7 12h14z'],
'Foundation Engineering':['M46 8h26v34l28 12v11H18V54l28-12Z','M8 31h38m26 0h38M18 54h82M11 66h96M20 73l7-6m14 6 7-6m14 6 7-6m14 6 7-6M53 9v50h-26m38-50v50h26'],
Hydrology:['M31 40a14 14 0 0 1 2-28Q50-4 65 16Q86 6 90 23a10 10 0 0 1-1 20Z','M31 47l-6 11m23-11-6 11m23-11-6 11m23-11-6 11M8 68q9-6 18 0t18 0t18 0t18 0t18 0'],
'Rail & Airport':['M38 9h42v50H38ZM45 17h28v18H45Z','M38 59 19 77M80 59l20 18M22 69h73M32 63h55M46 47h6m14 0h6M58 18v16'],
'Concrete Technology':['M35 11H80L93 66H23Z','M8 66h100M31 25h52M29 39h57M26 53h64M41 6h34M100 11v55m-5-55h10m-10 55h10'],
RCC:['M30 6H88V75H30ZM38 14H80V67H38Z','M42 19h5v5h-5zM71 19h5v5h-5zM42 57h5v5h-5zM71 57h5v5h-5zM56 57h5v5h-5zM24 6v69m-5-69h10M19 75h10'],
'Engineering Economics':['M18 51h16v16H18ZM50 36h16v31H50ZM82 22h16v45H82Z','M8 67h102M14 41 52 21l14 3L94 6H82m12 0-5 10'],
'Bridge Engineering':['M6 39h106v8H6ZM22 47h9v22h-9zM87 47h9v22h-9z','M6 39Q59-25 112 39M25 39V21m18 18V10m16 29V8m16 31V10m18 29V21M8 72h102'],
'Remote Sensing & GIS':['M9 23l32-10 36 10 32-10v48l-32 10-36-10L9 71Z','M41 13v48m36-38v48M14 50q13-21 32-10t58-12M56 25h13v13H56z'],
'Engineering Mathematics':['M16 63Q50 63 94 13v50Z','M16 8v55h92M31 60v3M46 55v8M61 44v19M76 33v30M92 18v45'],
'Prestressed Concrete':['M8 22h102v38H8Z','M8 31Q59 77 110 31M8 26Q59 72 110 26M3 20v21m112-21v21M13 60l-7 12h14zM105 60l-7 12h14z'],
'Water Supply & Sanitation':['M26 10h66v27L61 48 26 37ZM53 47h12v26H53Z','M26 22h66M32 72h54M65 59h27V40M42 42v30m35-30v30']
});
Object.assign(sketches22,{
RCC:['M13 70V21L59 7l45 14v49M13 21l46 14 45-14M13 45l46 14 45-14M13 70h91M59 35v35','M24 25v43M94 24v44M13 24l46 14 45-14M36 28v40M82 28v40M59 9v26M10 71h98'],
Geotechnical:['M7 29H46V6h17v42l25 9v12H21V57l25-9V29M63 29h48','M7 35l6-6m5 6 6-6m5 6 6-6m35 6 6-6m5 6 6-6m5 6 6-6m5 6 6-6M22 57h65M27 63h3m10 0h3m10 0h3m10 0h3M11 75h97'],
Transportation:['M17 52h84l11 16H6zM17 52l-11 16m95-16 11 16M29 52V23l6-5h8m46 34V23l-6-5h-8','M50 52l-3 16m20-16 3 16M59 54v4m0 4v4M4 71h110M5 75h108'],
Environmental:['M11 34a48 20 0 1 1 96 0v19a48 20 0 0 1-96 0zM11 34a48 20 0 0 0 96 0M20 34a39 13 0 1 0 78 0','M59 34l43 0M59 30l39-1M59 34v-8M59 14v4M32 23v4M87 23v4M16 44v4m87-4v4'],
Hydraulics:['M6 21h22l21 43h24L94 21h18M29 21l20 43h24l21-43','M35 36h53M41 42h40m-37 8h33m-30 7h24M5 17h25m58 0h25M27 11h67m-67-3v6m67-6v6'],
Surveying:['M48 7h23l5 13v21H43V20zM51 12h17v9H51zM51 41h17v9H51zM59 50v24M54 50 29 75M64 50l25 25','M52 28a8 8 0 1 0 16 0 8 8 0 1 0-16 0M43 41h33M43 47h33M42 55h34M26 76h8m53 0h8']
});
const category22=Object.keys(sketches22),entries22=Object.entries(Tools22);
$22('total23').textContent=entries22.length+' calculators · '+category22.length+' subjects';
function art22(k){let [a,b]=sketches22[k];return `<svg class="art" aria-hidden="true" viewBox="0 0 118 82" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="${a}" fill="none"/><path d="${b}" fill="none"/></svg>`}
const title41={RCC:'Reinforced Concrete',Geotechnical:'Geotechnical Engineering',Transportation:'Transportation Engineering',Environmental:'Environmental Engineering',Estimation:'Estimation & Costing',Steel:'Steel Design',Irrigation:'Irrigation Engineering',Construction:'Construction Management','Wind & earthquake':'Wind & Earthquake'};
const subjectTitle41=k=>title41[k]||k;
const order41=['RCC','Geotechnical','Transportation','Environmental','Hydraulics','Surveying','Structural Analysis','Engineering Mechanics','Strength of Materials','Concrete Technology','Foundation Engineering','Steel','Construction','Estimation','Wind & earthquake','Irrigation'];
const sorted41=[...new Set([...order41.filter(k=>category22.includes(k)),...category22])];
const fav22=new Set(read22('icm-stars',[]));let recent22=read22('icm-recent',[]),view22='subjects';
function show22(key){$22('popup').close();$22('topic').value=key;$22('question').value=S22.samples[key]||Tools22[key].name;$22('analyze').click()}
function switch22(v){view22=v;$22('filterTool').value='';draw22()}
function star22(key,b){const on=fav22.has(key);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Unfavourite ':'Favourite ')+Tools22[key].name);b.innerHTML=icon22('star');b.onclick=()=>{if(on)fav22.delete(key);else fav22.add(key);store22('icm-stars',[...fav22]);star22(key,b);if(view22==='fav')draw22()}}
function rememberTool(key){recent22=[key,...recent22.filter(k=>k!==key)].slice(0,12);store22('icm-recent',recent22);if(view22==='recent')draw22()}
function draw22(){
 const grid=$22('catalogue'),route=$22('route'),q=$22('filterTool').value.toLowerCase().trim();grid.replaceChildren();route.replaceChildren();
 const inSubject=category22.includes(view22),browsing=view22==='subjects'&&!q;
 grid.classList.toggle('subject-grid41',browsing);
 $22('directoryTitle41').textContent=browsing?'Browse by Subject':inSubject?subjectTitle41(view22):view22==='fav'?'Favourites':view22==='recent'?'Recent calculators':'Search results';
 $22('total23').textContent=browsing?entries22.length+' calculators · '+category22.length+' subjects':inSubject?entries22.filter(([,c])=>c.cat===view22).length+' calculators in this subject':'';
 $22('filterTool').placeholder=inSubject?'Search this subject':'Search calculators';
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view22||(inSubject&&b.dataset.view==='subjects')));
 if(browsing){
 for(let k of sorted41){
 const b=document.createElement('button');b.className='tile';let count=entries22.filter(([,c])=>c.cat===k).length;
 b.dataset.subject=k;b.innerHTML=art22(k)+`<strong>${subjectTitle41(k)}</strong><small>${count} calculator${count===1?'':'s'}</small><i>${icon22('open')}</i>`;b.onclick=()=>{switch22(k);$22('directory').scrollIntoView({block:'start'})};grid.append(b)}
 return}
 let back=document.createElement('button');back.textContent='← All subjects';back.onclick=()=>switch22('subjects');route.append(back);
 if(inSubject){
 let label=document.createElement('span');label.textContent=subjectTitle41(view22);route.append(label);
 if(view22==='RCC'){let link=document.createElement('a');link.className='related41';link.href='rcc.html';link.textContent='RCC beam & column design ↗';route.append(link)}
 }
 let keys=view22==='recent'?recent22:entries22.map(([k])=>k);
 for(let k of keys){let c=Tools22[k];if(!c||view22==='fav'&&!fav22.has(k)||inSubject&&view22!==c.cat)continue;
 if(q&&!([c.name,k,c.cat,subjectTitle41(c.cat),...(c.terms||[]),S22.samples[k]||''].join(' ').toLowerCase().includes(q)))continue;
 let card=document.createElement('div'),b=document.createElement('button'),star=document.createElement('button');card.className='method';star.className='favorite';b.innerHTML='<small>'+subjectTitle41(c.cat)+'</small><strong>'+c.name+'</strong>';b.onclick=()=>show22(k);star22(k,star);card.append(b,star);grid.append(card)}
 if(!grid.children.length)grid.innerHTML='<p class="empty">'+(view22==='fav'?'Star a calculator to keep it here.':view22==='recent'?'Your recent calculations will appear here on this device.':'No match. Try a shorter search.')+'</p>'
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>switch22(b.dataset.view));
$22('filterTool').oninput=()=>{if(!category22.includes(view22)&&!['fav','recent'].includes(view22))view22=$22('filterTool').value?'all':'subjects';draw22()};
draw22();

const unit22={Length:{mm:.001,cm:.01,m:1,km:1000,ft:.3048,in:.0254},Force:{N:1,kN:1000,MN:1e6},Pressure:{Pa:1,'N/m²':1,kPa:1000,'kN/m²':1000,MPa:1e6,'N/mm²':1e6},Area:{'mm²':1e-6,'cm²':1e-4,'m²':1,'ft²':.09290304,ha:10000},Volume:{'m³':1,L:.001,'ft³':.028316846592},Speed:{'km/h':1/3.6,'m/s':1},Flow:{'L/s':.001,'m³/s':1,'m³/day':1/86400},Mass:{g:.001,kg:1,t:1000},Moment:{'N·m':1,'kN·m':1000,'N·mm':.001},Load:{'kN/m':1000,'N/m':1,'N/mm':1000},Time:{s:1,min:60,h:3600,days:86400}};
function units22(body){
 body.innerHTML='<label>Quantity<select id="quantity"></select></label><div class="unitrow"><label>From<select id="from"></select></label><label>To<select id="to"></select></label></div><label>Value<input type="number" step="any" id="amount" value="1"></label><div class="unitrow"><button class="action" id="swap">Swap units</button><output id="conversion"></output></div>';
 let quantity=$22('quantity'),from=$22('from'),to=$22('to'),amount=$22('amount');
 for(let k in unit22)quantity.add(new Option(k,k));
 const update=()=>{let u=unit22[quantity.value],n=amount.valueAsNumber*u[from.value]/u[to.value];$22('conversion').textContent=Number.isFinite(n)?Number(n.toPrecision(10))+' '+to.value:'Enter a finite number.'};
 quantity.onchange=()=>{for(let e of [from,to]){e.replaceChildren();for(let k in unit22[quantity.value])e.add(new Option(k,k))}from.selectedIndex=0;to.selectedIndex=quantity.value==='Length'?2:1;update()};
 $22('swap').onclick=()=>{let a=from.value;from.value=to.value;to.value=a;update()};quantity.onchange();from.onchange=to.onchange=amount.oninput=update
}
function defaults22(k){
 const local={impact:[1047,354],crushing:[3000,600],pressure:[1000,5],continuity:[100,2],flexure:[250,400,25],proctor:[1950,12],detention:[120,60]};
 let c=Tools22[k],x=S22.topics[k]?S22.extract(k,S22.samples[k]):{};
 return Object.fromEntries(c.fields.map((a,i)=>[a.key,x[a.key]?.value??a.d??local[k]?.[i]]))
}
function formula22(body,examples=false){
 body.innerHTML='<div class="unitrow"><input type="search" id="findFormula" aria-label="Search formulas" placeholder="Search formulas…"><select id="chooseCat" aria-label="Filter by subject"><option value="">All subjects</option></select></div><div id="library"></div>';
 const cat=$22('chooseCat'),find=$22('findFormula'),list=$22('library');
 for(let k of category22)cat.add(new Option(k,k));
 function render(){
 list.replaceChildren();
 const pick=(k,name)=>{const b=document.createElement('button');b.className='pick';b.textContent=name+' ↗';b.onclick=()=>show22(k);list.append(b)};
 if(examples&&!cat.value&&'rcc beam design'.includes(find.value.toLowerCase()))pick('rcc','RCC beam design');
 for(let [k,c] of entries22){
 if(cat.value&&c.cat!==cat.value||!([c.name,k,c.cat].join(' ').toLowerCase().includes(find.value.trim().toLowerCase())))continue;
 if(examples){if(S22.samples[k])pick(k,c.name);continue}
 const d=document.createElement('details'),title=document.createElement('summary');title.textContent=c.name;d.append(title);list.append(d);
 d.ontoggle=()=>{if(!d.open||d.children.length>1)return;
 const add=(t,cls='')=>{let p=document.createElement('p');p.textContent=t;p.className=cls;d.append(p)};
 add(c.desc);try{const r=S22.evaluate(k,defaults22(k));for(let x of r.steps){add(x.title);add(String(x.formula).replace(/\[([^|\]]+)\|([^\]]+)\]/g,'($1) / ($2)'),'equation')}}catch{add('Check the calculator for the selected formula.')};
 let b=document.createElement('button');b.className='action';b.textContent='Open calculator →';b.onclick=()=>show22(k);d.append(b)}
 }if(!list.children.length)list.textContent='No matching formula.'
 }if(examples){find.placeholder='Search questions';find.setAttribute('aria-label',find.placeholder)}cat.onchange=find.oninput=render;render()
}
function open22(k){
 const body=$22('popBody');body.replaceChildren();$22('popTitle').textContent={checks:'Coverage & checks',units:'Unit converter',examples:'Choose a question',formulas:'Formula library'}[k];
 if(k==='units')units22(body);else if(k!=='checks')formula22(body,k==='examples');else{
 const methods=Object.entries(S22.library),fail=[];
 for(let [key,c] of methods){
 try{const y=parseFloat(S22.evaluate(key,defaults22(key)).out.at(-1).value);
 if(!Number.isFinite(y)||Math.abs(y-c.expected)>Math.max(1e-12,Math.abs(c.expected)*1e-6))fail.push(c.name)}catch{fail.push(c.name)}
 }
 body.innerHTML='<h3>'+ (methods.length-fail.length)+' of '+methods.length+' sample checks matched</h3><p>Run on this device for the new V23 methods. Each check compares the last result for one sample with a stored value. Other inputs, older tools and code compliance need separate review.</p><p>Use for preliminary calculations. Verify loads, assumptions, current standards and detailing with a qualified engineer before construction.</p>';
 if(fail.length){const p=document.createElement('p');p.textContent='Review required for '+fail.join(', ');body.append(p)}
 for(let cat of category22){const b=document.createElement('button');b.className='pick';b.textContent=cat+' · '+entries22.filter(([,c])=>c.cat===cat).length+' ↗';b.onclick=()=>{$22('popup').close();switch22(cat);$22('directory').scrollIntoView()};body.append(b)}
 }
 $22('popup').showModal()
}
document.querySelectorAll('[data-dialog]').forEach(b=>{b.setAttribute('aria-label',b.dataset.dialog==='units'?'Unit converter':b.textContent.trim());b.onclick=()=>open22(b.dataset.dialog)});
$22('dismiss').onclick=()=>$22('popup').close();
function setupReview(key,c,fields){
 const preview=$22('preview');const star=document.createElement('button');star.className='favorite';star22(key,star);$22('review').querySelector('h3').append(star);
 const check=()=>{
 preview.replaceChildren();let vals={},missing=[];
 for(let f of c.fields){const x=fields[f.key];if(!x.value.trim()||!x.validity.valid)missing.push(f.label);vals[f.key]=x.valueAsNumber}
 function note(t,tag='p',cls=''){const e=document.createElement(tag);e.className=cls;e.textContent=t;preview.append(e)}
 note('Calculation preview','h3');
 if(missing.length){note('Enter or review '+missing.join(', ')+'.');return}
 try{let r=S22.evaluate(key,vals);
 if(S22.topics[key]){
 let tmp=document.createElement('div');writeSolution(tmp,key,c,'Preview',vals,r);
 let img=tmp.querySelector('.sheetArt');if(img)preview.append(img)
 }else preview.insertAdjacentHTML('beforeend',art22(c.cat));
 note('Review the inputs before calculating. Diagrams are schematic.');
 for(let a of r.steps){note(a.title,'h4');if(a.why&&!/PASS|FAIL|unsafe/i.test(a.result))note(a.why);note(String(a.formula).replace(/\[([^|\]]+)\|([^\]]+)\]/g,'($1) / ($2)'),'p','equation')}
 }catch(e){note(e.message,'p','alert')}
 };
 for(const f of c.fields){const x=fields[f.key];x.addEventListener('input',check);
 const units=Object.values(unit22).find(t=>Object.hasOwn(t,f.unit));if(!units)continue;
 const select=document.createElement('select');select.setAttribute('aria-label','Convert to '+f.unit+' for '+f.label);
 for(let u of Object.keys(units))select.add(new Option(u,u));select.value=f.unit;
 const converter=document.createElement('details');converter.className='inlineunit';converter.innerHTML='<summary>Convert units</summary>';
 const row=document.createElement('div');row.className='amounts';let amount=document.createElement('input');amount.type='number';amount.step='any';amount.setAttribute('aria-label',f.label+' value to convert');amount.placeholder='Value';row.append(amount,select);converter.append(row);let b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Apply in '+f.unit;b.onclick=()=>{let val=amount.valueAsNumber*units[select.value]/units[f.unit];if(!Number.isFinite(val))return amount.focus();x.value=Number(val.toPrecision(12));x.dispatchEvent(new Event('input'));converter.open=false};converter.append(b);x.parentElement.append(converter)
 }
 check()
}

