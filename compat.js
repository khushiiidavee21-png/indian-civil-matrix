// Older web views may expose dialog elements without modal methods.
for(const panel of document.querySelectorAll('dialog')){
 if(!panel.showModal||!panel.close){
 panel.showModal=function(){
 this.setAttribute('open','')
 Object.assign(this.style,{position:'fixed',inset:'4vh 3vw',zIndex:'9999',maxHeight:'92vh',overflow:'auto'})
 }
 panel.close=function(){
 if(!this.hasAttribute('open'))return
 this.removeAttribute('open');this.dispatchEvent(new Event('close'))
 }
 }
}
window.addEventListener('error',e=>{
 if(e.target?.tagName!=='SCRIPT')return
 const notice=document.createElement('aside')
 notice.style.cssText='position:fixed;inset:auto 8px 8px;z-index:9999;background:#462128;color:white;padding:16px;font:15px system-ui'
 notice.textContent=location.protocol==='file:'?'This workspace needs a local web server or GitHub Pages. For local drafting open ICM-CAD.html.':'Could not load '+e.target.src.split('/').pop()+'. Check the uploaded files and refresh.'
 document.body.append(notice)
},true)
