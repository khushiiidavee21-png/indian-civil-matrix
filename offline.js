const files=["desk.css","studio.css","brand/mark.svg","model-viewer.js", "methods.js", "design.html", "about.html", "design-lab.js", "civil.css", "smart.css", "advanced-engine.js", "advanced-ui.js", "advanced.html", "compare.js", "index.html", "advanced.css", "report-pdf.js", "review.js", "transport.html", "records.js", "analysis-engine.js", "smart-ui.js", "brand.css", "workspace.css", "practice.html", "theme.js", "transport.css", "lab.css", "rcc.html", "lab-ui.js", "practice-engine.js", "references.html", "roads.js", "analysis.html", "transport.js", "practice-ui.js", "practice.css", "tools.html", "engine.js", "matrix.js", "toolbox.js", "theme.css", "extras.js", "matrix.css", "analysis-ui.js", "smart-engine.js", "brand/icm.png", "brand/frame.png", "brand/favicon.png"];
const cacheName='icm-'+self.registration.scope+'-20';
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(let key of await caches.keys())if(key.startsWith('icm-'+self.registration.scope+'-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);u.search='';u.hash='';
 if(event.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 let name=u.href.slice(self.registration.scope.length)||'index.html';
 if(!files.includes(name))return;
 event.respondWith(caches.open(cacheName).then(cache=>cache.match(name)).then(hit=>hit||fetch(event.request)))
});
