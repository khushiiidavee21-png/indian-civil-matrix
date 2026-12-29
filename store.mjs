const ready=new Promise((resolve,reject)=>{
 let r=indexedDB.open('icm.cad.studio.1',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('drawings',{keyPath:'code'})
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
})
async function run(action){
 let db=await ready
 return new Promise((resolve,reject)=>{
 let tx=db.transaction('drawings','readwrite'),r=action(tx.objectStore('drawings'))
 tx.oncomplete=()=>resolve(r.result);tx.onabort=tx.onerror=()=>reject(tx.error)})
}
export const remove=key=>run(s=>s.delete(key))
export const list=()=>run(s=>s.getAll()),load=key=>run(s=>s.get(key)),put=d=>run(s=>s.put(d))
export const uid=()=> 'free-'+crypto.randomUUID()
export function download(file,data,type){
 let href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type})),a=document.createElement('a')
 a.href=href;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(href),30000)
}
