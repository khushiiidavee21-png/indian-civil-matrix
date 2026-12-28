
window.compareInputs=function(el,c,v,r,evaluate){
 const panel=document.createElement('details');panel.className='matrix-box no-print';
 panel.innerHTML='<summary>Compare two calculations</summary><p>Edit one or more trial values. The reported solution stays unchanged.</p><div class="amounts"></div><p role="status"></p><table></table>';
 const fields=panel.querySelector('.amounts'),status=panel.querySelector('[role=status]'),table=panel.querySelector('table'),inputs={};
 for(let f of c.fields){
 const label=document.createElement('label'),input=document.createElement('input');label.textContent=f.label+(f.unit?' ('+f.unit+')':'');input.type='number';input.step='any';input.value=v[f.key];inputs[f.key]=input;label.append(input);fields.append(label)
 }
 function update(){
 table.replaceChildren();status.textContent='';
 try{const trial=evaluate(Object.fromEntries(Object.entries(inputs).map(([k,input])=>[k,input.valueAsNumber])));
 const row=values=>{let tr=table.insertRow();for(let t of values)tr.insertCell().textContent=t};
 row(['Measure','Original','Trial']);for(let y of trial.out)row([y.label,r.out.find(x=>x.label===y.label)?.value??'—',y.value]);
 status.textContent=trial.steps.filter(x=>/FAIL|unsafe|REVIEW/i.test(String(x.result))).map(x=>x.title+' · '+x.result).join(' · ');
 }catch(e){status.textContent=e.message}
 }
 fields.oninput=update;update();el.append(panel);
 let rows=r.steps.map((a,i)=>({a,i,value:parseFloat(String(a.result).replace(/,/g,''))})).filter(x=>Number.isFinite(x.value)&&/^-?\d+(\.\d+)?(?:e[+-]?\d+)?(?:\s|%|$)/.test(String(x.a.result)));
 if(!rows.length)return;
 let b=document.createElement('details');b.className='matrix-box no-print';
 b.innerHTML='<summary>Check my working</summary><p>Enter your results in the units shown, using the same assumptions. This compares numeric steps to the displayed answers with a 0.1% tolerance.</p>';
 let result=document.createElement('p');result.setAttribute('role','status');
 for(let x of rows){
 let label=document.createElement('label');label.className='step-review';label.textContent=(x.i+1)+'. '+x.a.title+' '+String(x.a.result).replace(/^-?[\d.]+(?:e[+-]?\d+)?/,'');
 let input=document.createElement('input');input.type='number';input.step='any';input.placeholder='Your value';label.append(input);b.append(label);x.input=input
 }
 b.append(result);b.oninput=()=>{
 let n=0;
 for(let x of rows){if(!x.input.value)continue;n++;
 if(Math.abs(x.input.valueAsNumber-x.value)>(x.value===0?1e-12:Math.abs(x.value)*.001)){result.textContent='First difference at step '+(x.i+1)+' · '+x.a.title+'. Recheck '+String(x.a.formula).replace(/\[([^|\]]+)\|([^\]]+)\]/g,'($1) / ($2)')+' with '+String(x.a.sub).replace(/\[([^|\]]+)\|([^\]]+)\]/g,'($1) / ($2)')+'. Expected '+x.a.result+'.';return}}
 result.textContent=n?n+' entered step(s) match within tolerance.':''
 };el.append(b)
};
