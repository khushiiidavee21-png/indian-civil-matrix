(function(){
function box(parent,title){
 const el=document.createElement('section');el.className='matrix-box';el.innerHTML='<h3></h3>';el.firstChild.textContent=title;parent.prepend(el);return el
}
function line(el,text,tag='p',cls=''){
 let a=document.createElement(tag);a.textContent=text;a.className=cls;el.append(a);return a
}
window.reviewDesign=(el,r,member)=>{
 const failed=r.checks.filter(x=>x.status==='FAIL'),pending=r.checks.filter(x=>!['PASS','FAIL'].includes(x.status)),n=r.checks.length;
 const b=box(el,failed.length?'Revise the section':pending.length?'Checks still open':'Design review');
 line(b,(n-failed.length-pending.length)+' passed · '+failed.length+' failed · '+pending.length+' pending in this report');
 if(Number.isFinite(r.util)&&r.util>=0&&member==='beam'){
 line(b,'Flexural demand / resistance · '+(100*r.util).toFixed(2)+'%');
 let bar=line(b,'','progress');bar.max=Math.max(1,r.util);bar.value=r.util;bar.setAttribute('aria-label','Flexural demand relative to resistance');if(r.util>1)bar.style.accentColor='#dc534a'
 }
 for(let x of failed){
 let d=line(b,'','div','bad');line(d,x.title+' · '+x.clause,'strong');line(d,x.actual+' compared with '+x.limit);if(x.fix)line(d,x.fix)
 }
 if(pending.length){let d=line(b,'','details');line(d,'Review outstanding checks ('+pending.length+')','summary');for(let x of pending)line(d,x.title+' · '+x.clause+' — '+(x.fix||x.limit))}
 if(n)line(b,'Results cover the listed checks only. Recheck loads, detailing and serviceability for each trial.');
 let btn=line(b,'Compare revised trials','button','primary no-print');btn.type='button';btn.onclick=()=>{document.getElementById('suggest').click();document.getElementById('suggestions').scrollIntoView({block:'center'})};
};
window.trialCost=(el,trials)=>{
 if(!trials.length)return;
 let b=box(el,'Material comparison per metre');
 b.innerHTML+='<p>Enter local rates for gross concrete and listed longitudinal steel. Links, laps, wastage, formwork and labour are excluded.</p><div class="amounts"><label>Concrete (₹/m³)<input type="number" min="0" step="any" placeholder="Local rate"></label><label>Steel (₹/kg)<input type="number" min="0" step="any" placeholder="Local rate"></label></div><div role="status"></div>';
 let [c,s]=b.querySelectorAll('input'),d=b.lastChild;
 function update(){let valid=c.valueAsNumber>0&&s.valueAsNumber>0;
 let rows=trials.map(x=>({v:x.volume/1e6,m:x.steel*.00785}));let costs=rows.map(x=>x.v*c.valueAsNumber+x.m*s.valueAsNumber);
 d.innerHTML='<table><tr><th>Trial</th><th>m³/m</th><th>kg/m</th><th>₹/m</th></tr>'+rows.map((x,i)=>'<tr><td>'+(i+1)+'</td><td>'+x.v.toFixed(4)+'</td><td>'+x.m.toFixed(2)+'</td><td>'+(valid?costs[i].toFixed(2):'—')+'</td></tr>').join('')+'</table>';
 if(valid&&rows.length>1)line(d,'Lowest subtotal among these trials · '+(costs.indexOf(Math.min(...costs))+1)+'. Pending design checks still apply.')
 }
 b.oninput=e=>{e.stopPropagation();update()};b.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};update()
};
})();
