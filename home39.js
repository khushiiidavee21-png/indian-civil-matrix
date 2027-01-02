(()=>{"use strict";
const $=id=>document.getElementById(id);
$('heroSearch').addEventListener('submit',e=>{e.preventDefault();const q=$('heroQuery').value.trim();if(!q){switch22('all')}else{$('filterTool').value=q;$('filterTool').dispatchEvent(new Event('input'))} $('directory').scrollIntoView({block:'start'});$('filterTool').focus({preventScroll:true})});
document.querySelectorAll('[data-popular]').forEach(b=>b.addEventListener('click',()=>{if(Tools22[b.dataset.popular]){show22(b.dataset.popular);$('answer').scrollIntoView({block:'start'})}}));
document.querySelector('[data-all39]').addEventListener('click',()=>{switch22('all');$('directory').scrollIntoView({block:'start'})});
})();