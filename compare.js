window.compareInputs=function(el,c,v,r,evaluate){
 const panel=document.createElement('details');panel.className='matrix-box no-print';panel.style.minWidth='0';
 panel.innerHTML='<summary>Compare two calculations · What if?</summary><p>Change trial inputs. The original solution stays unchanged. Differences use displayed precision.</p><div class="amounts"></div><p role="status" aria-live="polite"></p><div style="overflow:auto"><table></table></div><button type="button">Reset trial</button><hr><h4>Explore one input</h4><p>Other inputs stay at their trial values. Invalid cases are marked separately.</p><div class="amounts"><label>Vary<select></select></label><label>Track<select></select></label><label>From<input type="number" step="any"></label><label>To<input type="number" step="any"></label></div><p data-note></p><div data-chart></div><button type="button" data-csv>Export comparison CSV</button>';
 const fields=panel.querySelector('.amounts'),status=panel.querySelector('[role=status]'),table=panel.querySelector('table'),inputs={};
 const [vary,track]=panel.querySelectorAll('select'),[start,end]=panel.querySelectorAll('input');
 for(let s of [vary,track]){s.style.width='100%';s.style.minWidth='0'}
 const chart=panel.querySelector('[data-chart]'),note=panel.querySelector('[data-note]'),csv=panel.querySelector('[data-csv]');
 const labelOf=f=>f.label+(f.unit?' ('+f.unit+')':'');
 const option=(s,label,key)=>{let o=document.createElement('option');o.textContent=label;o.value=key;s.append(o)};
 for(let f of c.fields){
 let label=document.createElement('label'),input=document.createElement('input');label.textContent=labelOf(f);input.type='number';input.step='any';input.value=v[f.key];inputs[f.key]=input;label.append(input);fields.append(label);option(vary,labelOf(f),f.key)
 }
 for(let [i,x] of r.out.entries())option(track,x.label,i);
 function value(x){
 let m=String(x??'').trim().replace(/−/g,'-').match(/^(₹?)\s*([+-]?(?:\d[\d,]*\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([^\d].*|)$/i)
 if(!m)return null
 let n=Number(m[2].replaceAll(',',''));return Number.isFinite(n)?{n,u:m[1]+m[3]}:null
 }
 const fmt=n=>Number(n.toPrecision(6)).toString()
 const delta=(a,b)=>{
 let x=value(a),y=value(b)
 if(!x||!y||x.u!==y.u)return a===b?'Same':'Changed'
 let d=y.n-x.n
 return (d>0?'+':'')+fmt(d)+' '+x.u+(x.n>0?' ('+fmt(100*d/x.n)+'%)':'')
 }
 function bounds(){
 let n=v[vary.value],a=Math.abs(n)*.2||1
 start.value=fmt(n-a);end.value=fmt(n+a)
 }
 let data=[]
 function update(){
 table.replaceChildren();chart.replaceChildren();status.textContent=note.textContent='';csv.disabled=true
 let trial=Object.fromEntries(Object.entries(inputs).map(([k,x])=>[k,x.valueAsNumber]))
 data=[[c.name||'ICM','Original','Trial'],...c.fields.map(f=>[labelOf(f),v[f.key],trial[f.key]])]
 try{
 if(Object.values(trial).some(n=>!Number.isFinite(n)))throw Error('Enter every trial value.')
 const t=evaluate({...trial})
 const row=values=>{data.push(values);const tr=table.insertRow();for(let y of values)tr.insertCell().textContent=y}
 row(['Measure','Original','Trial','Change'])
 for(let y of t.out){let a=r.out.find(x=>x.label===y.label)?.value;row([y.label,a??'—',y.value,a==null?'—':delta(a,y.value)])}
 status.textContent=t.steps.filter(x=>/FAIL|unsafe|REVIEW/i.test(String(x.result))).map(x=>x.title+' · '+x.result).join(' · ')
 let a=start.valueAsNumber,b=end.valueAsNumber,k=vary.value,out=r.out[+track.value]
 if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a)throw Error('Enter a range with To greater than From.')
 const list=[]
 for(let i=0;i<5;i++){
 let n=Number((a+(b-a)*i/4).toPrecision(12))
 try{let q=evaluate({...trial,[k]:n}),x=q.out.find(z=>z.label===out.label)
 list.push([n,x?.value??'Unavailable',value(x?.value),q.steps.filter(y=>/FAIL|unsafe/i.test(String(y.result))).map(y=>y.title).join(', ')])}
 catch(e){list.push([n,e.message,null,'Invalid'])}
 }
 let max=Math.max(...list.map(x=>Math.abs(x[2]?.n||0)))
 note.textContent='Bar length shows absolute magnitude. Read the sign in each value.'
 data.push([], [vary.selectedOptions[0].textContent,out.label,'Review'])
 for(let [n,y,num,warning] of list){
 let line=document.createElement('div');line.style.cssText='display:grid;grid-template-columns:22% 26% 1fr;gap:8px;padding:7px 0;align-items:center;overflow-wrap:anywhere'
 let bar=document.createElement('div'),caption=document.createElement('span')
 bar.style.cssText='height:9px;border-radius:2px;background:'+(num?.n<0?'#bf7539':'#368579')+';width:'+(num&&max?100*Math.abs(num.n)/max:0)+'%'
 caption.textContent=(warning?warning+' · ':'')+y
 line.append(String(n),bar,caption);chart.append(line);data.push([n,y,warning])
 }
 csv.disabled=false
 }catch(e){note.textContent=e.message}
 }
 csv.onclick=()=>{
 let text=data.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/csv;charset=utf-8'}));a.download='ICM-comparison.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 panel.querySelector('button').onclick=()=>{for(let k in inputs)inputs[k].value=v[k];bounds();update()}
 panel.oninput=e=>{if(e.target===vary)bounds();update()}
 bounds();panel.ontoggle=()=>{if(panel.open)update()};el.append(panel);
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
