(function(){
let root=document.documentElement,theme='light';try{theme=localStorage.getItem('icm-theme')==='dark'?'dark':'light'}catch{}root.dataset.theme=theme;
function ready(){let h=document.querySelector('.header-inner');if(!h)return;let b=document.createElement('button');b.type='button';b.className='theme-toggle';const render=()=>{b.textContent=theme==='dark'?'Light mode':'Dark mode';b.setAttribute('aria-label',b.textContent);b.setAttribute('aria-pressed',String(theme==='dark'));};render();b.onclick=()=>{theme=theme==='dark'?'light':'dark';root.dataset.theme=theme;try{localStorage.setItem('icm-theme',theme)}catch{}render()};h.appendChild(b);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
