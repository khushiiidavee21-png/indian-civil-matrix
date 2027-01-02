const files=["virtual-lab46.bundle.js","virtual-lab46.css","virtual-lab46.mjs","virtual-apparatus46.mjs","virtual-operations46.mjs","premium44.css","calculator-cover44.webp","virtual-lab-cover44.webp","virtual-lab.html","virtual-lab44.css","virtual-lab44.mjs","virtual-models44.mjs","virtual-apparatus44.mjs","premium41.css","home41.js","bridge-panorama41.webp","cad-preview41.webp","construction-preview41.webp","premium40.css","premium39.css","home39.js","bridge-brand.svg","bridge-hero.webp","diagram-beam.svg","diagram-footing.svg","diagram-road.svg","diagram-channel.svg","compat.js","civil-library.js","home.css","mark.svg","studio22.js","palette.css","worked.js","notebook.css","model-viewer.js", "methods.js", "design.html", "about.html", "design-lab.js", "civil.css", "smart.css", "advanced-engine.js", "advanced-ui.js", "advanced.html", "compare.js", "index.html", "advanced.css", "report-pdf.js", "review.js", "transport.html", "records.js", "analysis-engine.js", "smart-ui.js", "brand.css", "workspace.css", "practice.html", "theme.js", "transport.css", "lab.css", "rcc.html", "lab-ui.js", "desk.css", "practice-engine.js", "references.html", "roads.js", "studio.css", "analysis.html", "transport.js", "practice-ui.js", "practice.css", "tools.html", "engine.js", "matrix.js", "toolbox.js", "theme.css", "extras.js", "matrix.css", "analysis-ui.js", "smart-engine.js"];
const cacheName='icm-'+self.registration.scope+'-46';
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files).then(()=>self.skipWaiting()))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(let key of await caches.keys())if(key.startsWith('icm-'+self.registration.scope+'-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);u.search='';u.hash='';
 if(event.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 let name=u.href.slice(self.registration.scope.length)||'index.html';
 if(!files.includes(name)){
 if(!['world43.mjs','mission43.mjs','site-environments42.webp','site42.mjs','field40.mjs','guide40.mjs','town-guide40.mjs','simulation.html','style.css','art.mjs','main.mjs','town.html','town.css','town.mjs','survey.mjs','ui.mjs','bridge.mjs','quake.mjs','dam.mjs','works.mjs','site.html','workspace.mjs','bim.mjs','guide.mjs','projects.mjs','gpu.mjs','career.mjs','estimate.mjs','planning.mjs','inspector.mjs','generator.mjs', 'cad-office.html', 'model.mjs', 'office.mjs', 'draw.mjs', 'residence.mjs', 'io.mjs', 'cad-workspace.css', 'light.mjs', 'store.mjs', 'geometry.mjs', 'review.mjs', 'studio.mjs', 'survey.svg', 'commands.mjs', 'pdf.min.mjs', 'pdf.worker.min.mjs', 'city.mjs', 'ICM-CAD.html'].includes(name))return
 event.respondWith((async()=>{let cache=await caches.open(cacheName)
 try{let result=await fetch(event.request);if(result.ok)await cache.put(name,result.clone()).catch(()=>{});return result}
 catch{return (await cache.match(name))||Response.error()}})())
 return
 }
 event.respondWith(fetch(event.request).catch(async()=>await (await caches.open(cacheName)).match(name)||Response.error()))
});
