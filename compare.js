window.compareInputs=function(el,c,v,r,evaluate){
 let b=document.createElement('details');b.className='matrix-box no-print';
 b.innerHTML='<summary>What if I change one input?</summary><div class="amounts"><label>Change<select></select></label><label>New value<input type="number" step="any"></label></div><p role="status"></p><div></div>';
 let sel=b.querySelector('select'),input=b.querySelector('input'),msg=b.querySelector('p'),table=b.lastChild;
 for(let a of c.fields)sel.add(new Option(a.label+' '+a.unit,a.key));
 function update(){table.replaceChildren();try{
 let f=c.fields.find(x=>x.key===sel.value);
 let next=evaluate({...v,[f.key]:input.valueAsNumber});
 msg.textContent='Original '+f.label.toLowerCase()+' = '+v[f.key]+' '+f.unit+'. Other inputs unchanged.';
 let t=document.createElement('table');t.innerHTML='<tr><th>Measure</th><th>Original</th><th>Trial</th></tr>';
 for(let [i,x] of next.out.entries()){let row=t.insertRow();for(let s of [x.label,r.out[i]?.label===x.label?r.out[i].value:'—',x.value])row.insertCell().textContent=s}
 table.append(t);
 for(let a of next.steps)if(/FAIL|PASS|REVIEW/i.test(String(a.result))||/review the model/i.test(a.why||'')){let p=document.createElement('p');p.textContent=a.title+' · '+a.result+' '+(a.why||'');table.append(p)}
 }catch(e){msg.textContent=e.message}}
 sel.onchange=()=>{input.value=v[sel.value];update()};input.oninput=update;sel.onchange();el.append(b)
};
const compareTrial=window.compareInputs;
window.compareInputs=function(el,c,v,r,evaluate){
 compareTrial(el,c,v,r,evaluate);
 let rows=r.steps.map((a,i)=>({a,i,value:parseFloat(a.result)})).filter(x=>Number.isFinite(x.value)&&/^-?\d+(\.\d+)?(?:\s|%|$)/.test(String(x.a.result)));
 if(!rows.length)return;
 let b=document.createElement('details');b.className='matrix-box no-print';
 b.innerHTML='<summary>Check my working</summary><p>Enter your results in the units shown, using the same assumptions. This compares numeric steps to the displayed answers with a 0.1% tolerance.</p>';
 let result=document.createElement('p');result.setAttribute('role','status');
 for(let x of rows){
 let label=document.createElement('label');label.className='step-review';label.textContent=(x.i+1)+'. '+x.a.title+' '+String(x.a.result).replace(/^-?[\d.]+/,'');
 let input=document.createElement('input');input.type='number';input.step='any';input.placeholder='Your value';label.append(input);b.append(label);x.input=input
 }
 b.append(result);b.oninput=()=>{
 let n=0;
 for(let x of rows){if(!x.input.value)continue;n++;
 if(Math.abs(x.input.valueAsNumber-x.value)>Math.max(1e-9,Math.abs(x.value)*.001)){result.textContent='First difference at step '+(x.i+1)+' · '+x.a.title+'. Recheck '+x.a.formula+' with '+x.a.sub+'. Expected '+x.a.result+'.';return}}
 result.textContent=n?n+' entered step(s) match within tolerance.':''
 };el.append(b)
};
