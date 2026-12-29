import {units,create,flat,polar,add,angle,sub,need,num} from './geometry.mjs'
import {frame,chart,esc} from './draw.mjs'
export function dxf(d){
 let a=[0,'SECTION',2,'HEADER',9,'$INSUNITS',70,6,0,'ENDSEC',0,'SECTION',2,'ENTITIES']
 for(let e of flat(d.entities).filter(e=>e.floor===d.floor)){
 let [p,q,r]=e.p,k=e.k
 if(!['circle','arc','polyline','text','line','dimension'].includes(k))continue
 a.push(0,k==='polyline'?'LWPOLYLINE':k==='dimension'?'LINE':k.toUpperCase(),8,e.layer.replace(/[\r\n]/g,' '))
 if(k==='polyline'){a.push(90,e.p.length,70,e.closed?1:0);for(let [x,y] of e.p)a.push(10,x,20,y);continue}
 a.push(10,p[0],20,p[1])
 if(e.r)a.push(40,e.r)
 if(k==='arc')a.push(50,angle(sub(q,p))*180/Math.PI,51,angle(sub(r,p))*180/Math.PI)
 if(k==='line'||k==='dimension')a.push(11,q[0],21,q[1])
 if(k==='text')a.push(40,e.size,1,e.text.replace(/[\r\n]/g,' '))
 }
 return [...a,0,'ENDSEC',0,'EOF',''].join('\r\n')
}
export function parseDXF(s,d){
 let rows=s.replaceAll('\r','').split('\n'),parts=[],inSection=false,u=units[d.units],ignored=0,es=[]
 for(let i=0;i<rows.length-1;i+=2){
 let c=rows[i].trim(),v=rows[i+1].trim()
 if(c==='9'&&v==='$INSUNITS'){let n=+rows[i+3];if(n){u=({1:.0254,2:.3048,4:.001,5:.01,6:1})[n];need(u,'Unsupported DXF units.')}}
 if(c==='2'&&v==='ENTITIES'){inSection=true;continue}
 if(!inSection)continue
 if(c==='0'&&v==='ENDSEC')break
 if(c==='0')parts.push({kind:v.toLowerCase(),tags:{}})
 else if(parts.length)(parts.at(-1).tags[c]??=[]).push(v)
 }
 need(parts.length<5000,'Use a smaller drawing.')
 for(let {kind:k,tags:t} of parts){
 if(!['circle','arc','line','lwpolyline','text'].includes(k)||t[42]?.some(Number)||t[210]||t[230]&&+t[230][0]!==1){ignored++;continue}
 let read=(c,i=0)=>num(t[c]?.[i]),p=[read(10)*u,read(20)*u],points=[p],args={layer:d.layer,floor:d.floor,role:'Outline'}
 if(k==='line')points.push([read(11)*u,read(21)*u])
 if(k==='lwpolyline'){k='polyline';points=t[10].map((_,i)=>[read(10,i)*u,read(20,i)*u]);if(+t[70]?.[0]&1)points.push(p)}
 if(k==='circle'||k==='arc'){let r=read(40)*u;need(r>0,'Invalid radius.');for(let deg of k==='arc'?[read(50),read(51)]:[0])points.push(add(p,polar(deg*Math.PI/180,r)))}
 if(k==='text'){args.text=t[1]?.[0];args.size=num(read(40),true)*u}
 es.push(create(k,points,args))
 }
 need(es.length,'No supported 2D entities.');return {es,ignored}
}
export function sheet(d,paper,ratio,title){
 let [w,h]=paper==='A3'?[1680,1188]:[1188,840],f=frame(d,w,h-84),scale=ratio?4000/ratio:f.scale
 need(scale<=f.scale*1.13,'Drawing exceeds paper margins. Choose Fit or a larger denominator.')
 let origin=f.origin.map((x,i)=>{let mid=(i?h-84:w)/2;return mid+(x-mid)*scale/f.scale})
 let svg=chart(d,{w,h:h-84,scale,origin,print:true})
 let out='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="white"/>'+svg+
 '<rect x="15" y="15" width="'+(w-30)+'" height="'+(h-30)+'" fill="none" stroke="#183745" stroke-width="2"/><rect x="15" y="'+(h-85)+'" width="'+(w-30)+'" height="70" fill="#183745"/><g font-family="sans-serif" fill="white"><text x="34" y="'+(h-56)+'" font-size="20">'+esc(title.slice(0,60))+'</text><text x="34" y="'+(h-31)+'" font-size="15">INDIAN CIVIL MATRIX   /   F'+d.floor+'   /   R'+d.rev.length+'   /   EDUCATIONAL DRAWING</text><text x="'+(w-40)+'" y="'+(h-42)+'" text-anchor="end" font-size="19">'+paper+'  ·  '+(ratio?'1:'+ratio:'FIT')+'  ·  '+d.units+'</text></g></svg>'
 return {w,h,out:out.replace('width="'+w+'" height="'+h+'"','width="'+w/4+'mm" height="'+h/4+'mm"')}
}
export async function raster({w,h,out}){
 let img=new Image(),url=URL.createObjectURL(new Blob([out],{type:'image/svg+xml'}));img.src=url
 try{await img.decode();let c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(url)}
}
export async function pdf(canvas){
 let img=await new Promise(done=>canvas.toBlob(done,'image/jpeg',.96)),w=canvas.width*72/203.2,h=canvas.height*72/203.2
 let parts=[],offsets=[0],size=0,push=v=>{parts.push(v);size+=typeof v==='string'?v.length:v.size},obj=(n,s)=>{offsets.push(size);push(n+' 0 obj\n'+s+'\nendobj\n')}
 push('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /I 5 0 R >> >> /Contents 4 0 R >>')
 let op='q '+w+' 0 0 '+h+' 0 0 cm /I Do Q\n'
 obj(4,'<< /Length '+op.length+' >>\nstream\n'+op+'endstream')
 offsets.push(size);push('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.size+' >>\nstream\n');push(img);push('\nendstream\nendobj\n')
 let start=size;push('xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
 return new Blob(parts,{type:'application/pdf'})
}
export async function trace(file){
 let c=document.createElement('canvas'),ctx=c.getContext('2d')
 if(/\.pdf$/i.test(file.name)){
 let lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',import.meta.url).href
 let doc=await lib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise
 try{let p=await doc.getPage(1),v=p.getViewport({scale:1}),viewport=p.getViewport({scale:2048/Math.max(v.width,v.height)});c.width=viewport.width;c.height=viewport.height;await p.render({canvasContext:ctx,viewport}).promise}finally{await doc.destroy()}
 }else{
 let img=await createImageBitmap(file),s=Math.min(1,2048/Math.max(img.width,img.height));c.width=img.width*s;c.height=img.height*s;ctx.drawImage(img,0,0,c.width,c.height);img.close()
 }
 return {x:0,y:0,w:10,h:10*c.height/c.width,blob:await new Promise(r=>c.toBlob(r))}
}
