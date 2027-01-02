(()=>{"use strict";
const $=id=>document.getElementById(id);
$('heroSearch').addEventListener('submit',e=>{e.preventDefault();const q=$('heroQuery').value.trim();switch22(q?'all':'subjects');if(q){$('filterTool').value=q;$('filterTool').dispatchEvent(new Event('input'))} $('directory').scrollIntoView({block:'start'});if(q)$('filterTool').focus({preventScroll:true})});
$('subjects41').addEventListener('click',()=>switch22('subjects'));
})();
document.getElementById('calc-card44')?.addEventListener('click',()=>document.getElementById('subjects41')?.click());
