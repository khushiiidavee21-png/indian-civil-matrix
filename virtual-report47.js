/* Local multi-page A4 PDF export. Rasterised page content retains Unicode and diagrams.
   No remote requests, external dependency or browser print dialog. */
(function(root){
'use strict';
const enc=new TextEncoder(),W=595.28,H=841.89;
function jpegPDF(pages){
 if(!pages.length)throw Error('No report pages to export.');
 let chunks=[],offsets=[0],length=0;const put=v=>{v=typeof v==='string'?enc.encode(v):v;chunks.push(v);length+=v.length;};
 function obj(id,head,stream){offsets[id]=length;put(id+' 0 obj\n'+head);if(stream){put('\nstream\n');put(stream);put('\nendstream');}put('\nendobj\n');}
 put('%PDF-1.4\n%ICM\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 pages.forEach((p,i)=>{let page=3+i*3,img=page+1,content=page+2,code=enc.encode('q\n'+W+' 0 0 '+H+' 0 0 cm\n/Im'+i+' Do\nQ\n');
 obj(page,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im'+i+' '+img+' 0 R >> >> /Contents '+content+' 0 R >>');
 obj(img,'<< /Type /XObject /Subtype /Image /Width '+p.width+' /Height '+p.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.bytes.length+' >>',p.bytes);
 obj(content,'<< /Length '+code.length+' >>',code);});
 let start=length;put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n');put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');let bytes=new Uint8Array(length),off=0;for(let c of chunks){bytes.set(c,off);off+=c.length}return bytes;
}
const clean=s=>String(s??'').replace(/\r/g,'').replace(/[\t ]+/g,' ').trim();
function collect(el){
 const out=[],blocked=new Set(['BUTTON','INPUT','SELECT','TEXTAREA','SCRIPT','STYLE','NOSCRIPT','SUMMARY','NAV','A']);
 function visit(node){if(node.nodeType===3){let t=clean(node.nodeValue);if(t)out.push({type:'text',text:t});return}if(node.nodeType!==1)return;
 const tag=node.tagName.toUpperCase(),cl=node.classList;
 if(cl.contains('no-print')||blocked.has(tag)||node.hidden||node.getAttribute('aria-hidden')==='true'||cl.contains('report-actions')||cl.contains('lab-actions')||cl.contains('report-nav')||cl.contains('pdf-export-state')||cl.contains('confirm')||getComputedStyle(node).display==='none')return;

 if(cl.contains('step')&&node.querySelector('.formula')){
   const get=sel=>clean(node.querySelector(sel)?.textContent);
   const title=get('.step-title strong,h3'),formula=get('.formula');
   const sub=get('.substitution,.sub').replace(/^Substitute\s*:\s*/i,'');
   const answer=get('.answer,:scope > strong');
   const notes=[...node.children].filter(c=>c.matches('.why,p:not(.sub):not(.substitution)')).map(c=>clean(c.textContent)).filter(Boolean);
   out.push({type:'working',title,formula,sub,answer,notes});return;
 }
 if(cl.contains('result-head')||cl.contains('summary')){
   const entries=[...node.children].map(c=>[clean(c.querySelector('small')?.textContent),clean(c.querySelector('strong')?.textContent)]);
   if(entries.length&&entries.every(pair=>pair.every(Boolean))){out.push({type:'totals',entries});return}
 }
 if(tag==='SVG'||tag==='CANVAS'||tag==='IMG'){out.push({type:'image',el:node});return}
 if(tag==='TABLE'){const rows=[...node.rows],head=rows[0]?[...rows[0].cells].map(x=>clean(x.innerText)):[];for(let [i,r] of rows.entries()){let vals=[...r.cells].map(x=>clean(x.innerText));out.push({type:i===0?'heading':'text',text:i===0?vals.join(' | '):vals.map((v,j)=>head[j]&&v?head[j]+': '+v:v).filter(Boolean).join(' | ')})}return}
 if(tag==='LABEL'&&node.querySelector('input,select,textarea')){const ctl=node.querySelector('input,select,textarea');if(ctl.type==='range'||ctl.type==='checkbox'||!ctl.value)return;out.push({type:'text',text:clean(node.innerText)+': '+ctl.value});return}
 if(/^H[1-6]$/.test(tag)){out.push({type:'heading',text:clean(node.innerText)});return}
 if(!node.querySelector('svg,canvas,img,table,button,input,select,textarea')&&(['P','PRE','LI','STRONG','SMALL','SPAN','LABEL'].includes(tag)||cl.contains('formula')||cl.contains('substitution')||cl.contains('answer')||cl.contains('check-top')||cl.contains('compare')||cl.contains('metric')||cl.contains('summary')||cl.contains('result-head')||cl.contains('check-data')||cl.contains('check-title'))){let t=clean(node.innerText);if(t)out.push({type:cl.contains('formula')?'formula':'text',text:t,style:cl.contains('answer')?'bold':''});return}
 // Preserve inline phrasing without breaking a mathematical expression into separate lines.
 let inline='';const flush=()=>{let t=clean(inline);if(t)out.push({type:'text',text:t});inline=''};
 for(let c of node.childNodes){if(c.nodeType===3){inline+=c.nodeValue;continue}if(c.nodeType===1&&['B','I','EM','STRONG','SUB','SUP','CODE','SPAN','BR'].includes(c.tagName.toUpperCase())&&!c.querySelector('svg,canvas,img,button,input,select')){inline+=c.tagName==='BR'?'\n':' '+c.innerText;continue}flush();visit(c)}flush();
 }
 const closed=[...el.querySelectorAll('details:not([open]):not(.no-print)')];try{closed.forEach(d=>d.open=true);visit(el);return out}finally{closed.forEach(d=>d.open=false)}
}

function solution(el,title,info){
 const raw=collect(el),steps=raw.filter(x=>x.type==='working');
 const list=[],add=(type,text)=>{if(clean(text))list.push({type,text:clean(text)})};
 const heading=t=>add('heading',t);
 if(!steps.length){
   info.forEach(t=>add('text',t));
   for(const x of raw)if(x.type==='totals')x.entries.forEach(p=>add('text',p.join(' = ')));else list.push(x);
   return list;
 }
 const rcc=!!el.querySelector('#worked'),smart=el.id==='solution',road=el.id==='sheet';
 const question=clean(rcc?el.querySelector('.question-source')?.textContent:document.getElementById(smart?'question':road?'questionText':'')?.value);
 if(question&&question!=='Manual design input'){heading('Question');add('text',question)}
 const data=[],skip=new Set();
 for(const x of raw){
   if(/^Given\s*:/i.test(x.text)||road&&x.text?.includes(' = ')&&x.text.includes(' · ')&&!data.length){
     data.push(...x.text.replace(/^Given\s*:\s*/i,'').split(' · '));skip.add(x)
   }
 }
 if(rcc||document.querySelector('#fields input')&&!smart&&!road&&!info.some(t=>/^Status:/.test(t))&&el.id==='report'){
   for(const c of document.querySelectorAll('#fields input,#fields select')){
     const label=c.closest('label'),val=c.selectedOptions?.[0]?.textContent??c.value;
     if(!label||c.disabled||c.type==='hidden'||!val||!c.getClientRects().length)continue;
     const name=clean([...label.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join(' '))||c.name;
     if(name)data.push(name+' = '+val);
   }
 }
 for(const t of info)if(/^Question:/.test(t))continue;else if(/^Status:|preliminary/i.test(t))add('text',t);else data.push(t);
 if(data.length){heading('Given data');data.forEach(t=>add('text',t))}
 const totals=raw.filter(x=>x.type==='totals').flatMap(x=>x.entries);
 heading('To find');add('text',smart||road||el.id==='result'?totals.map(p=>p[0]).join(' · ')||title:title);
 heading('Solution');
 steps.forEach((x,i)=>{
   add('step','Step '+(i+1)+'   '+x.title.replace(/^\d+[.)]\s*/,''));
   x.notes.forEach(t=>add('text',t));
   add('formula',x.formula);
   if(x.sub&&x.sub!==x.formula)add('sub','Substituting values,  '+x.sub);
   if(x.answer)add('answer',x.answer);
 });
 const rest=raw.filter(x=>!skip.has(x)&&!['working','totals'].includes(x.type)&&x.text!==question&&!/^(Calculation result|Calculation steps|Step-by-step design solution|Worked calculation|Manual design input)$/i.test(x.text));
 if(rest.length){if(rest[0].type!=='heading')heading(rcc?'Design review':'Checks and notes');list.push(...rest)}
 if(totals.length){
   heading(rcc?'Trial reinforcement · subject to checks above':el.querySelector('.check-card')?'Check summary':'Final answer');
   totals.forEach(([k,v])=>add('answer',k+' = '+v));
 }
 return list;
}
function mark(ctx,x,y){
 ctx.save();ctx.translate(x,y);ctx.scale(.82,.82);
 ctx.fillStyle='#562236';ctx.beginPath();ctx.roundRect(0,0,52,52,9);ctx.fill();
 ctx.strokeStyle='#fffefa';ctx.lineWidth=1.7;ctx.lineJoin='round';ctx.lineCap='round';
 ctx.stroke(new Path2D('M5 37Q14 33 25 35H47M5 37q8-1 14 4M25 42V9l2 1v32'));
 ctx.lineWidth=.8;ctx.stroke(new Path2D('M25 11 6 35M25 15 12 35M25 19 17 35M25 23 21 35M27 11l20 24M27 15l15 20M27 19l10 16M27 23l5 12'));ctx.restore();
}
async function figure(el){
 if(el.tagName.toUpperCase()==='CANVAS')return el;
 if(el.tagName.toUpperCase()==='IMG'){if(el.complete&&el.naturalWidth)return el;await el.decode();return el}
 const copy=el.cloneNode(true),vb=el.viewBox?.baseVal,rect=el.getBoundingClientRect(),width=vb?.width||rect.width||640,height=vb?.height||rect.height||240;
 copy.setAttribute('xmlns','http://www.w3.org/2000/svg');copy.setAttribute('width',Math.ceil(width*2));copy.setAttribute('height',Math.ceil(height*2));if(!copy.hasAttribute('viewBox'))copy.setAttribute('viewBox','0 0 '+width+' '+height);
 const blob=new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob);
 try{const img=new Image();img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
}
const SCALE=2,margin=36,right=W-margin,usable=right-margin;
async function createReport(element,title,info=[]){
 if(!element)throw Error('Run a calculation before downloading.');
 const items=element.worksheet||solution(element,title,info);if(!items.some(x=>x.type==='text'||x.type==='heading'))throw Error('No calculated report found.');
 const figures=await Promise.all(items.map(async x=>{if(x.type!=='image')return x;try{return {...x,img:await figure(x.el)}}catch{return {type:'text',text:'Diagram could not be embedded; see the live report.'}}}));
 const pages=[];let cv,ctx,y,pageNo=0;const date=new Date().toLocaleString();
 const newPage=()=>{cv=document.createElement('canvas');cv.width=Math.round(W*SCALE);cv.height=Math.round(H*SCALE);ctx=cv.getContext('2d');ctx.scale(SCALE,SCALE);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff4df';ctx.fillRect(0,0,W,70);if(element.labReport44){ctx.fillStyle='#562236';ctx.font='bold 24px Arial';ctx.fillText('ICM',margin,36);['#d59b42','#183b63','#448250'].forEach((color,i)=>{ctx.fillStyle=color;ctx.fillRect(margin+i*14,41,14,3)})}else mark(ctx,margin,14);ctx.fillStyle='#681d36';ctx.font='bold 17px Arial';ctx.fillText('Indian Civil Matrix',margin+54,33);ctx.font='11px Arial';ctx.fillText(element.labReport44?'Virtual laboratory record':'Worked solution',margin+54,50);ctx.textAlign='right';ctx.fillText(date,right,40);ctx.textAlign='left';pageNo++;y=90;};
 function finish(){ctx.fillStyle='#d4e0e4';ctx.fillRect(margin,H-47,usable,1);ctx.fillStyle='#526c7a';ctx.font='9px Arial, "DejaVu Sans", "Segoe UI Symbol", sans-serif';ctx.fillText('Engineering trial · Verify applicable codes and project-specific requirements.',margin,H-32);ctx.textAlign='right';ctx.fillText('Page '+pageNo,right,H-17);ctx.textAlign='left';let data=cv.toDataURL('image/jpeg',.94).split(',')[1];pages.push({width:cv.width,height:cv.height,bytes:Uint8Array.from(atob(data),c=>c.charCodeAt(0))});cv.width=0;cv.height=0;}
 function space(h){if(y+h>H-62){finish();newPage()}}
 function lines(text,font,width){ctx.font=font;let result=[];for(let paragraph of String(text).split('\n')){let words=paragraph.split(/\s+/).filter(Boolean),line='';for(let word of words){if(ctx.measureText(word).width>width){if(line){result.push(line);line=''}let part='';for(let c of word){if(ctx.measureText(part+c).width>width&&part){result.push(part);part=''}part+=c}line=part;continue}let t=line?line+' '+word:word;if(ctx.measureText(t).width>width&&line){result.push(line);line=word}else line=t}if(line)result.push(line)}return result.length?result:['']}
 function write(t,type='text',bold=false){
 const head=['title','heading','step'].includes(type),size=type==='title'?19:type==='heading'?14:type==='step'?12:11.5;
 const font=(head||bold||type==='answer'?'bold ':'')+size+'px Arial, "DejaVu Sans", "Segoe UI Symbol", sans-serif',lh=size*1.42,pad=['formula','answer','sub'].includes(type)?9:0;
 const rows=lines(t,font,usable-2*pad);
 space(Math.min(rows.length*lh,350)+(type==='step'?85:type==='heading'?54:head?36:10));
 for(const line of rows){
   space(lh+5);ctx.font=font;
   if(type==='formula'||type==='answer'){ctx.fillStyle=type==='answer'?'#f8edf0':'#fff6e7';ctx.fillRect(margin,y,usable,lh+4);ctx.fillStyle='#842d45';ctx.fillRect(margin,y,2,lh+4)}
   ctx.fillStyle=head||type==='answer'?'#681d36':'#30282c';ctx.fillText(line,margin+pad,y+size+2);y+=lh+4;
 }
 y+=head?5:4;
 }
 newPage();write(title,'title');
 for(let i=0;i<figures.length;i++){let x=figures[i];if(x.type==='step'&&element.worksheet){
 let h=0;
 for(let t of figures.slice(i)){if(t!==x&&['heading','step'].includes(t.type))break;
 if(t.img)h+=Math.min(250,usable*t.img.height/t.img.width)+18;
 else h+=lines(t.text||'','bold 12px Arial',usable-20).length*22+5}
 space(Math.min(h+10,560));}
 if(x.type==='heading'&&figures[i+1]?.type==='image'){let im=figures[i+1].img,iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(iw&&ih)space(Math.min(250,usable*ih/iw)+55)}if(x.type!=='image'){if(x.text)write(x.text,x.type,x.style==='bold');continue}let im=x.img,iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(!iw||!ih)continue;let ratio=Math.min(usable/iw,250/ih),ww=iw*ratio,hh=ih*ratio;space(hh+18);ctx.fillStyle='#f8fafb';ctx.fillRect(margin,y,usable,hh+8);ctx.drawImage(im,margin+(usable-ww)/2,y+4,ww,hh);y+=hh+18;}
 finish();return jpegPDF(pages);
}
let lastURL=null;
async function download(element,title,info=[],button){
 if(button?.disabled)return;let original=button?.textContent;
 if(button){button.disabled=true;button.textContent='Creating PDF…'}
 const holder=document.createElement('div');holder.className='pdf-export-state';holder.setAttribute('role','status');holder.style.cssText='margin:12px 0;padding:10px;border:1px solid #bed3dc;border-radius:6px;background:#edf6f7;color:#18384a;font-size:14px';holder.textContent='Preparing your local PDF report…';
 const prev=element.parentElement?.querySelector('.pdf-export-state');if(prev)prev.remove();element.append(holder);
 try{const bytes=await createReport(element,title,info);if(lastURL)URL.revokeObjectURL(lastURL);lastURL=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const filename='ICM-'+title.replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,65)+'-'+new Date().toISOString().slice(0,10)+'.pdf';let a=document.createElement('a');a.href=lastURL;a.download=filename;a.textContent='Download PDF again';a.style.cssText='font-weight:700;color:#12677c;margin-right:14px';const open=document.createElement('a');open.href=lastURL;open.target='_blank';open.rel='noopener';open.textContent='Open PDF';open.style.color='#12677c';holder.replaceChildren(document.createTextNode('PDF ready. If the download does not start, use these links: '),a,open);a.click();}
 catch(e){holder.textContent='PDF could not be generated: '+e.message+'. Please try again in Chrome.'}
 finally{if(button){button.disabled=false;button.textContent=original}}
}
const api={jpegPDF,createReport,download};if(typeof module==='object')module.exports=api;else root.ICMReport=api;
})(typeof window==='object'?window:globalThis);
