(function(){
'use strict';
const S=window.SmartCivil,$=id=>document.getElementById(id),q=$('question'),topic=$('topic'),status=$('state'),rev=$('review'),sol=$('solution');
const make=(tag,text,cls)=>{let e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function clearSolution(){delete sol.worksheet;document.getElementById('preview').hidden=false;sol.hidden=true;sol.replaceChildren();}
function reset(){$("answer").hidden=true;clearSolution();rev.replaceChildren(make('p','Question or method changed. Identify the problem again.'));status.textContent='Awaiting review';}
q.addEventListener('input',reset);topic.onchange=reset;
for(let cat of [...new Set(Object.values(S.C).map(c=>c.cat))]){let g=document.createElement('optgroup');g.label=cat;for(let [k,c] of Object.entries(S.C))if(c.cat===cat){let o=make('option',c.name);o.value=k;g.append(o)}topic.append(g)}
for(let b of document.querySelectorAll('[data-example]'))b.onclick=()=>{q.value=S.samples[b.dataset.example];topic.value=b.dataset.example==='rcc'?'rcc':S.C[b.dataset.example]?b.dataset.example:'auto';analyze()};
function notice(t){rev.append(make('p',t,'notice'))}
function analyze(){document.getElementById('preview').replaceChildren();$('answer').hidden=false;requestAnimationFrame(()=>$('answer').scrollIntoView({block:'start'}));clearSolution();rev.replaceChildren();let text=q.value.trim();if(!text){status.textContent='Question missing';notice('Type or paste a question first.');return}
 if(topic.value==='auto'){
 let parts=[...text.matchAll(/(?:^|\n)\s*(?:\([a-z0-9]{1,3}\)|[a-z0-9]{1,3}[.)])\s+/gi)];
 let inlineParts=[...text.matchAll(/(?:^|\s)\([a-f]\)\s+/gi)];
 if((parts.length>=2||inlineParts.length>=2)&&!(/overtaking sight distance|\bosd\b/i.test(text)&&/overtaking zone/i.test(text)&&!/\bssd\b|superelevation|extra widening/i.test(text))){status.textContent='Multiple question parts';notice('This appears to contain multiple numbered parts. Review each requested result separately. Select a method manually or paste one part at a time so no part is silently omitted.');return;}
 const chosen=S.classify(text)?.key;
 if(S.library?.[chosen])topic.value=chosen;
 if(topic.value==='auto'){
 let adv=/\b(?:bar centreline|bar centerline|bend radius|dxf)\b/i.test(text)&&!/\b(?:bbs|bar bending schedule)\b/i.test(text)?'bar':/\b(?:wind pressure|wind speed|wind force)\b/i.test(text)?'wind':/\b(?:base shear|seismic forces?|equivalent[- ]static)\b/i.test(text)?'seismic':/\b(?:steel (?:plate|member|section|column)|is\s*800)\b/i.test(text)&&/\b(?:compression|compressive|buckling|column)\b/i.test(text)?'compression':/\b(?:steel (?:plate|member|section)|is\s*800)\b/i.test(text)&&/\b(?:tension|rupture|block shear)\b/i.test(text)?'steel':null;
 if(adv&&!S.detect(text)){status.textContent='Advanced Design workspace';rev.append(make('h3','Potential advanced calculation'),make('p','Review the supported method and enter verified parameters. This route does not constitute full steel, wind, seismic or construction design.'));let b=make('button','Open Advanced Design','primary');b.onclick=()=>location.href='advanced.html?mode='+adv;rev.append(b);return;}
 let route=/\b(?:bar bending schedule|bbs)\b/i.test(text)?'bbs':/\b(?:bill of quantities|boq)\b/i.test(text)?'boq':/\b(?:load combinations?|partial safety factors? for loads)\b/i.test(text)?'loads':null;
 if(route){status.textContent='Quantity & Loads workspace';rev.append(make('h3',route==='bbs'?'Bar bending schedule':route==='boq'?'Quantity & BOQ':'Load combinations'),make('p','Open the dedicated workspace to enter and verify the required values. The typed question is not treated as a complete drawing or load schedule.'));let b=make('button','Open calculation workspace','primary');b.onclick=()=>location.href='practice.html?mode='+route;rev.append(b);return;}
 }
 }
 let labKey=topic.value==='auto'&&/\b(?:design|check|calculate)\b/i.test(text)?(/\bcombined\b.*\bfooting\b/i.test(text)?'combined':/\btwo[- ]way\b.*\bslab\b/i.test(text)?'two':/\b(?:one[- ]way|simply supported)\b.*\bslab\b/i.test(text)&&!/\bstair/i.test(text)?'slab':/\b(?:staircase|stair|waist[- ]slab)\b/i.test(text)?'stair':/\b(?:isolated|square)\b.*\bfooting\b/i.test(text)?'foot':/\bretaining wall\b/i.test(text)&&/stability|sliding|overturning/i.test(text)?'wall':null):null;if(labKey){status.textContent='Potential Design Lab configuration';rev.append(make('h3','Review the applicable design configuration'),make('p','This question may match a bounded Design Lab method. Verify its assumptions before entering numerical values.'));let b=make('button','Open Design Lab','primary');b.onclick=()=>{try{sessionStorage.setItem('civi-lab-question',JSON.stringify({key:labKey,text}));location.href='design.html'}catch{location.href='design.html'}};rev.append(b);return}
 let a=topic.value==='auto'?S.classify(text):topic.value==='rcc'?{kind:'rcc'}:{kind:'tool',key:topic.value,values:S.extract(topic.value,text),candidates:[topic.value]};
 if(a.kind==='unsupported'||a.kind==='none'){status.textContent='Not automatically supported';notice(a.reason||'Choose a supported numerical method.');return}
 if(a.kind==='rcc'){status.textContent='RCC design module';rev.append(make('h3','Reinforced concrete beam or column'),make('p','Open the detailed RCC workflow to verify the member type, loads, dimensions, materials, assumptions and applicable IS 456 checks. No design is approved here.'));let b=make('button','Open RCC design review','primary');b.onclick=()=>{try{sessionStorage.setItem('civimatrix-question',text);location.href='rcc.html'}catch{notice('Copy the question manually into RCC Design.');}};rev.append(b);return}
 let c=S.C[a.key];status.textContent=c.cat+' · '+c.name;rev.append(make('h3',c.name),make('p',c.desc));if(c.steps&&text===S.samples[a.key].trim())notice('Sample inputs loaded. Replace them with your values and check each unit.');if(a.candidates?.length>1)notice('Other possible topics: '+a.candidates.filter(k=>k!==a.key).map(k=>S.C[k].name).join(', ')+'. Confirm the intended method before continuing.');
 if(window.Roads[a.key]){let link=make('a','Open transportation worksheet','secondary');link.href='transport.html?tool='+a.key;link.style.display='inline-block';link.onclick=()=>{try{sessionStorage.setItem('roadInput',JSON.stringify({key:a.key,text}))}catch{}};rev.append(link)}if(c.cat==='Wind & earthquake'){let link=make('a','Open Advanced Design for surface forces or storey distribution','secondary');link.href='advanced.html?mode='+(a.key.startsWith('base')?'seismic':'wind');rev.append(link)}let grid=make('div',null,'review-fields'),fields={};for(let f of c.fields){let x=a.values[f.key]||{value:null,status:'Missing',source:''};let div=make('div',null,'review-field'+(x.value==null?' missing':'')),label=make('label',f.label+(f.unit?' ('+f.unit+')':'')),input=document.createElement('input');input.type='number';input.step='any';input.min=f.min;input.max=f.max;input.placeholder='Required';input.id='field-'+f.key;label.htmlFor=input.id;if(x.value!=null)input.value=x.value;let src=make('small',x.status+(x.source?' · '+x.source:''));div.append(label,input,src);grid.append(div);fields[f.key]=input;input.oninput=()=>{div.classList.toggle('missing',!input.value);src.textContent=input.value?'Manually reviewed / edited':'Missing';confirmed.checked=false;calc.disabled=true;clearSolution()}}
 rev.append(grid);window.setupReview(a.key,c,fields);let label=make('label',null,'confirm'),confirmed=document.createElement('input');confirmed.type='checkbox';label.append(confirmed,document.createTextNode('I checked the method, values, units and assumptions.'));let calc=make('button','Calculate','primary');calc.disabled=true;confirmed.onchange=()=>{calc.disabled=!confirmed.checked;clearSolution()};let clear=make('button','Clear inputs','secondary'),example=make('button','Load sample inputs','secondary')
clear.dataset.clearInputs='yes'
function refill(sample){
 const values=sample?defaults22(a.key):{}
 for(let [k,input] of Object.entries(fields)){
 input.value=values[k]??''
 input.oninput()
 if(sample)input.parentNode.querySelector('small').textContent='Sample · replace before design'
 }
 if(sample)text='Sample inputs · '+c.name
 else text='Manual inputs · '+c.name
 fields[c.fields[0].key].dispatchEvent(new Event('input'))
 fields[c.fields[0].key].focus()
}
clear.onclick=()=>refill(false);example.onclick=()=>refill(true)
rev.append(label,calc,clear,example);
 calc.onclick=()=>{clearSolution();sol.hidden=false;let vals={};for(let f of c.fields){let input=fields[f.key];if(!input.value.trim()||!input.validity.valid){sol.append(make('p','Check '+f.label+' ('+f.min+' to '+f.max+' '+f.unit+')','notice'));input.focus();return}vals[f.key]=Number(input.value)}try{let r=S.evaluate(a.key,vals);document.getElementById('preview').hidden=true;window.rememberTool(a.key);window.writeSolution(sol,a.key,{...c,fields:c.fields.map(f=>({...f,initial:a.values[f.key]?.value}))},text,vals,r);
requestAnimationFrame(()=>sol.scrollIntoView({block:'start'}));let p=make('button','Download PDF','primary');p.onclick=()=>ICMReport.download(sol,c.name,[],p);sol.prepend(p);let save=make('button','Save calculation locally','secondary');save.onclick=()=>{save.textContent=CiviRecords.save({module:'Question Solver',method:a.key,question:text,title:c.name,inputs:vals,inputLabels:Object.fromEntries(c.fields.map(f=>[f.label,vals[f.key]+' '+f.unit])),status:'Calculated',rows:r.steps,output:r.out})?'Saved locally':'Unable to save'};p.after(save);compareInputs(sol,c,vals,r,trial=>S.evaluate(a.key,trial))}catch(e){document.getElementById('preview').hidden=true;sol.append(make('p',e.message,'notice'));sol.scrollIntoView({block:'nearest'})}}
}
$('analyze').onclick=analyze;
try{if(location.hash==='#restore'&&sessionStorage.getItem('icmRestore')){
let rec=JSON.parse(sessionStorage.getItem('icmRestore'));sessionStorage.removeItem('icmRestore');topic.value=rec.method;q.value=rec.question||rec.title;analyze();
for(let f of S.C[rec.method].fields){let el=$('field-'+f.key);el.value=rec.inputs[f.key];el.dispatchEvent(new Event('input'))}status.textContent='Saved inputs restored';return}
let text=sessionStorage.getItem('civi-smart-question');if(text){sessionStorage.removeItem('civi-smart-question');q.value=text;analyze()}}catch{}
})();
