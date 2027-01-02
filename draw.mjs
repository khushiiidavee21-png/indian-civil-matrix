import {outline,edges,mid,sub,add,mul,perp,unit,dist,len,fmt,bbox,units,polygonArea,rect,box} from './geometry.mjs'
export const esc=t=>String(t??'').replace(/[<>&"']/g,x=>'&#'+x.charCodeAt(0)+';')
export function chart(d,{w,h,scale,origin,sel=[],error=[],ghost=[],draft=[],reference,print=false,survey=true,labels=true,grid=0}){
 let u=units[d.units],xy=([x,y])=>[origin[0]+x*scale,origin[1]-y*scale],path=p=>p.map(q=>xy(q).join(',')).join(' '),ink=print?'#183440':'#dfedf5'
 const text=(p,t,c=ink,size=12,align='middle')=>{let [x,y]=xy(p);return '<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" font-family="monospace" text-anchor="'+align+'">'+esc(t)+'</text>'}
 const stroke=(p,c=ink,fill='none',width=1.4,dash='')=>'<polyline points="'+path(p)+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'
 let out='<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 9L9 0" stroke="'+ink+'" stroke-width=".6"/></pattern></defs>'
 if(!print)out+='<rect width="100%" height="100%" fill="#0b1823"/>'
 if(reference&&!print){let [x,y]=xy([reference.x,reference.y+reference.h]);out+='<image href="'+reference.src+'" opacity=".43" x="'+x+'" y="'+y+'" width="'+reference.w*scale+'" height="'+reference.h*scale+'"/>'}
 if(grid>0&&!print){
 let v=grid*scale;while(v<9)v*=5
 for(let i=0;i<2;i++){let k=v*(i?5:1);out+='<defs><pattern id="g'+i+'" x="'+origin[0]+'" y="'+origin[1]+'" width="'+k+'" height="'+k+'" patternUnits="userSpaceOnUse"><path d="M0 '+k+' V0 H'+k+'" stroke="'+(i?'#395164':'#263c4b')+'" stroke-width="1" fill="none"/></pattern></defs><rect width="100%" height="100%" fill="url(#g'+i+')"/>'}
 out+=stroke([[0,0],[30/scale,0]],'#e58171',undefined,2)+stroke([[0,0],[0,30/scale]],'#60c594',undefined,2)
 }
 if(d.site){
 let {w:a,h:b}=bbox(d.site),c=print?'#754620':'#f0b865'
 out+=stroke([...d.site,d.site[0]],c,'none',1.8,'7 4')
 if(survey){
 out+=text([a/2,b+8/scale],fmt(a/u)+' '+d.units,c)+text([a/2,-16/scale],fmt(polygonArea(d.site))+' m² · '+fmt(b/u)+' '+d.units+' deep',c)+text([0,b+8/scale],'N ↑',c)
 if(d.road){out+=stroke([[a+9/scale,0],[a+9/scale,b]],c,'none',1,'9 4')+text([a+16/scale,b/2],'E · '+fmt(d.road/u)+' '+d.units,c,10,'start')}
 for(let [x,y,r,k] of d.obstacles||[])out+=stroke(outline({k:'circle',p:[[x,y]],r}),c,'#96604150')+text([x,y],k,c)
 if(d.contours){for(let i=1;i<5;i++){let y=i*b/5;out+=stroke([[0,y],[a*.44,y-.05*b],[a,y-.11*b]],'#82997d','none',1,'3 5')+text([a*.15,y-.025*b],(d.rl+i*.15).toFixed(2),'#98af94',10)}
 out+=text([a*.8,b*.87],'Drain ↘ SE','#9abda2')+text([a,b*.1],'⊕ Pole',c)}
 }}
 function entity(e,color){
 if(e.children)return e.children.map(x=>entity(x,color)).join('')
 let c=color||(print?'#16384c':e.color||d.layers[e.layer]||ink),p=e.p,t=''
 if(e.k==='text')return text(p[0],e.text,c,Math.max(6,e.size*scale),'start')
 if(e.k==='dimension'){
 let [a,b]=p,n=mul(perp(unit(sub(b,a))),e.offset),x=add(a,n),y=add(b,n)
 return stroke([a,x,y,b],c,'none',1)+text(add(mid(x,y),[0,4/scale]),fmt(dist(a,b)/u)+' '+d.units,c,11)+[x,y].map(q=>stroke([sub(q,[3/scale,3/scale]),add(q,[3/scale,3/scale])],c)).join('')}
 t=stroke(outline(e),c,e.hatch?'url(#hatch)':e.closed&&!print&&e.role&&e.role!=='Outline'?'#69beb818':'none',color?2.5:e.role==='Door'||e.role==='Window'?4:1.5)
 if(e.role==='Door'&&e.k==='line'){
 let [a,b]=p,n=perp(sub(b,a)),q=add(a,n)
 t+=stroke([a,q],c)+stroke(Array.from({length:17},(_,i)=>add(a,add(mul(sub(b,a),Math.cos(i*Math.PI/32)),mul(n,Math.sin(i*Math.PI/32))))),c,'none',1,'3 2')}
 if(e.closed&&labels&&e.role&&e.role!=='Outline'){
 let b=bbox(p),o=b.o,name=e.name||e.role
 if(e.height){
 if(b.w*scale>name.length*6.2&&b.h*scale>18)t+=text(o,name,c,10)
 else if(!print&&color)t+=text(o,name,c,11)
 }else if(e.landing&&e.steps&&b.w>b.h){
 for(let i=0;i<e.steps;i++){let x=b.a+e.landing+i*(b.w-2*e.landing)/(e.steps-1);t+=stroke([[x,b.b],[x,b.d]],c,'none',.65)}
 t+=text([o[0],b.d-12/scale],'UP →',c,11)
 }else{
 let font=Math.min(12,b.w*scale/(.68*name.length))
 if(font>=7)t+=text(o,name,c,font)
 if(b.h*scale>34&&b.w*scale>65)t+=text(add(o,[0,-13/scale]),polygonArea(p).toFixed(2)+' m²',c,10)
 }}
 return t
 }
 for(let e of ghost)if(e.floor===d.floor)out+=entity(e,'#df80ae')
 d.entities.forEach((e,i)=>{if(e.floor!==d.floor||d.hidden.includes(e.layer))return
 out+=entity(e,error.includes(i)?'#ff614c':sel.includes(i)?'#f7cb73':null)
 if(!print&&sel.includes(i))for(let [x,y] of e.p.map(xy))out+='<rect x="'+(x-3)+'" y="'+(y-3)+'" width="6" height="6" fill="#ffd588"/>'
 if(error.includes(i)){let p=bbox(outline(e));out+=stroke([...box([p.a-5/scale,p.b-5/scale],[p.c+5/scale,p.d+5/scale]),[p.a-5/scale,p.b-5/scale]],'#ff5139','none',1.7,'5 3')}
 })
 if(draft.length)out+=stroke(draft,'#f9ca71','none',1.6,'6 4')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+out+'</svg>'
}
export function frame(d,w,h){
 let p=[...(d.site||[]),...d.entities.filter(e=>e.floor===d.floor).flatMap(e=>outline(e))]
 let a=bbox(p.length?p:[[0,0],[16,10]]),scale=Math.min(w*.78/Math.max(.1,a.w),h*.78/Math.max(.1,a.h))
 return {scale,origin:[w/2-a.o[0]*scale,h/2+a.o[1]*scale]}
}
