(()=>{
const lookup=document.querySelector('#lookup');
if(lookup){
 const index=[
 ['Minimum eccentricity','IS 456 · 25.4','Check each axis using unsupported length and the corresponding lateral dimension.','rcc'],
 ['Durability and cover','IS 456 · 8.2, 26.4 · Tables 5 and 16','Confirm exposure, grade, cover and separate fire requirements.','rcc'],
 ['Development length','IS 456 · 26.2.1','Compare available anchorage with the length needed to develop the bar stress.','rcc'],
 ['Spacing and minimum steel','IS 456 · 26.3 and 26.5','Check clear spacing, bar size and the specific member limits.','rcc'],
 ['Deflection','IS 456 · 23.2 and Annex C','A span-to-depth screen does not evaluate the actual long-term deflection.','rcc'],
 ['Flexure','IS 456 · 38 and Annex G','Check section assumptions and limiting neutral axis before using the resistance.','rcc'],
 ['Columns','IS 456 · 39','Review slenderness, eccentricity and bending about both axes.','rcc'],
 ['Shear','IS 456 · 40 · Tables 19 and 20','Check concrete contribution, maximum stress and links separately.','rcc'],
 ['Torsion','IS 456 · 41','Check combined shear and bending as well as reinforcement detailing.','rcc'],
 ['Steel tension','IS 800:2007 · 6.2–6.4','Check yielding, rupture and block shear.','advanced']
 ];
 lookup.oninput=()=>{let el=document.querySelector('#clauses');el.replaceChildren();for(let [name,ref,help,url] of index){
 if(!(name+' '+ref+' '+help).toLowerCase().includes(lookup.value.trim().toLowerCase()))continue;
 let a=document.createElement('details');a.innerHTML='<summary>'+name+' · '+ref+'</summary><p>'+help+'</p><a class="matrix-link" href="'+url+'.html">Open design tools</a>';el.append(a)
 }if(!el.children.length)el.textContent='No entry in this selected index.'};lookup.oninput()
}
if('serviceWorker' in navigator&&location.protocol==='https:'){
 navigator.serviceWorker.register('./offline.js').then(()=>navigator.serviceWorker.ready).then(()=>{let a=document.getElementById('offlineState');if(a)a.textContent='Calculation pages cached for offline use on this browser. Reconnect for updates.'}).catch(()=>{})
}
})();
(()=>{
 const menu=document.querySelector('.toolmenu'),header=document.querySelector('.header-inner');
 if(!menu||!header)return;
 header.append(menu);
 document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
 document.addEventListener('keydown',e=>{if(menu.open&&e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}});
})();
