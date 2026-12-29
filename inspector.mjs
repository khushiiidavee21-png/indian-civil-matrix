import {fields,flight} from './planning.mjs'
import {esc} from './draw.mjs'
import {review,quantities,extract} from './review.mjs'
import {fmt,need,num} from './geometry.mjs'
const $=id=>document.getElementById(id)
export function editRules(d,show,done){
 let registry={}
 try{registry=JSON.parse(localStorage.getItem('icm.cad.rules.30')||'{}')}catch{}
 let rule=d.rules||{},keys=Object.keys(registry)
 show('Site rules','<p>Use adopted local limits from your own source. Blank fields are unassessed. No jurisdiction is assumed. Changes apply to this drawing.</p><label>Load saved limits<select id="profile"><option>Current drawing</option>'+keys.map(k=>'<option>'+esc(k)+'</option>').join('')+'</select></label><label>Location / profile<input id="district" maxlength="64" value="'+esc(rule.district||'')+'"></label><label>Source and revision<input id="authority" maxlength="160" value="'+esc(rule.authority||'')+'"></label><div class="ruleFields">'+Object.entries(fields).map(([key,t])=>'<label>'+t+'<input type="number" step="any" min="0" id="pl-'+key+'" value="'+esc(rule[key]??'')+'"></label>').join('')+'</div><p>Coverage and FAR use the room centreline areas. For setbacks, the supplied wall half-thickness is added to room axes. The opening check uses a common window height and operable fraction. Straight stairs use one less going than risers. These are exercise approximations.</p><button id="applyRules" class="gold">Apply limits</button> <button id="unsetRules">Clear for drawing</button><p id="invalid"></p>')
 $('profile').onchange=()=>{let r=registry[keys[$('profile').selectedIndex-1]]||rule
 for(let k of ['district','authority',...Object.keys(fields)])$(Object.hasOwn(fields,k)?'pl-'+k:k).value=r[k]??''}
 $('unsetRules').onclick=()=>done({})
 $('applyRules').onclick=()=>{try{
 let r={district:$('district').value.trim(),authority:$('authority').value.trim()}
 need(r.district&&r.authority&&!Object.hasOwn(Object.prototype,r.district),'Specify location and reference, or label it as an exercise.')
 for(let k of Object.keys(fields)){
 let el=$('pl-'+k);need(!el.validity.badInput,'Check numeric values.')
 if(el.value==='')continue
 let n=num(el.value);need(n>=0&&(n>0||['east','west','north','south','diagonal'].includes(k)),fields[k]+' needs a valid value.')
 if(['coverage','air','fraction'].includes(k))need(n<=(k==='fraction'?1:100),'Check ratios and percentages.')
 r[k]=n
 }
 need(Object.keys(r).length>2,'Enter at least one limit.')
 registry[r.district]=r
 try{localStorage.setItem('icm.cad.rules.30',JSON.stringify(registry))}catch{}
 done(r)
 }catch(e){$('invalid').textContent=e.message}}
}
export function inspection(d){
 let r=review(d),m=r.metrics,q=quantities(d),rules=d.rules||{},missing=Object.keys(fields).filter(k=>rules[k]==null)
 let costs='₹'+Math.round(q.subtotal).toLocaleString('en-IN')
 let stairs=extract(d).rooms.filter(e=>e.role==='Stair').map(e=>{
 let f=flight(e,d.rates.height)
 return f?'Stair · '+f.n+' rises at '+(1000*f.rise).toFixed(1)+' mm · going '+(1000*f.going).toFixed(1)+' mm':'Stair reserve only · supply floor height and riser count.'
 })
 return '<section class="insight"><small>Live checks · '+(r.issues.length?r.issues.length+' open':'No flagged geometry')+'</small>'+
 (m.coverage!=null?'<div class="criteria"><span>Coverage '+m.coverage.toFixed(1)+'%</span><span>FSI '+m.far.toFixed(3)+'</span></div>':'')+
 '<div>BOQ subtotal '+costs+' · '+q.priced+'/'+q.rows.length+' priced</div>'+
 (q.priced?'<div>Materials ₹'+Math.round(q.materials)+' · labour ₹'+Math.round(q.labour)+'</div>':'')+
 '<details><summary>'+esc(rules.district||'Local rules not configured')+'</summary><p>'+esc(rules.authority)+'</p>'+esc(missing.length?'Unchecked limits · '+missing.map(k=>fields[k]).join(', '):'User limits entered. Verify independently.')+'</details>'+
 stairs.map(s=>'<p>'+s+'</p>').join('')+
 (r.issues.length?'<details><summary>Corrections</summary>'+r.issues.slice(0,25).map(e=>'<p>'+esc(e.text)+'</p>').join('')+'</details>':'')+'</section>'
}
