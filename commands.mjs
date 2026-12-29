import {clone,edit,create,need,point,units,dist,add,num,mul,polar,sub,unit,fmt,box} from './geometry.mjs'
export const groups={
 Draw:'line polyline rectangle circle arc dimension text',Modify:'offset trim extend fillet chamfer copy move rotate mirror scale array erase stretch hatch',Organise:'layer block explode measure'}
export const commands=Object.values(groups).join(' ').split(' ')
export const help={
 line:'Start and end · LINE 0,0 4,0',polyline:'Pick vertices, then Finish. Repeat start to close.',rectangle:'Opposite corners · RECTANGLE 0,0 4,3',circle:'Centre and rim, or CIRCLE 2,2 1',arc:'Centre, start, then end direction CCW',dimension:'Two measured points. Optional third argument is signed offset.',text:'Insertion point then contents · TEXT 2,3 Room A',
 offset:'Select a line, polyline or circle and enter signed distance. Positive means left or outward for circles.',trim:'Select target LINE then cutter LINE. Tap the target side to discard.',extend:'Select LINE then boundary LINE. Press Enter.',fillet:'Two LINEs then radius. Keeps the farther ends.',chamfer:'Two LINEs then equal cutback.',copy:'Select objects. Pick base point and destination.',move:'Select objects. Pick base point and destination.',rotate:'Select, then pivot and degrees CCW · ROTATE 0,0 90',mirror:'Select and pick two mirror axis points. Replaces originals.',scale:'Select, then pivot and factor · SCALE 0,0 2',array:'Select, then columns rows dx dy · ARRAY 3 2 5 4',erase:'Remove selection.',stretch:'Select a line or polyline. Pick vertex and new location.',hatch:'Select a closed shape to toggle hatch.',layer:'Enter layer name to add or activate it.',block:'Select several objects with Multi. Enter block name or Finish.',explode:'Break a block or polyline into components.',measure:'Pick two points to read distance, Δx and Δy.'}
export const numeric={line:2,rectangle:2,arc:3,measure:2,mirror:2,copy:2,move:2,stretch:2,dimension:2,circle:2,trim:1,text:1,rotate:1,scale:1}
export const aliases={l:'line',pl:'polyline',rec:'rectangle',c:'circle',a:'arc',o:'offset',tr:'trim',ex:'extend',f:'fillet',cha:'chamfer',co:'copy',m:'move',ro:'rotate',mi:'mirror',sc:'scale',ar:'array',e:'erase',s:'stretch',h:'hatch',dim:'dimension',t:'text',la:'layer',b:'block',x:'explode',di:'measure'}
export function execute(d,cmd,ids,args,role){
 let u=units[d.units],p=[],rest=[...args]
 while(rest.length&&/[,<]/.test(rest[0])&&p.length<(numeric[cmd]|| (cmd==='polyline'?500:0)))p.push(point(rest.shift(),u,p.at(-1)))
 if(cmd==='circle'&&p.length===1&&rest.length)p.push(add(p[0],[u*num(rest.shift(),true),0]))
 if(cmd==='layer'){
 let k=rest.join(' ').trim();need(/^[a-zA-Z0-9 _-]{1,32}$/.test(k)&&!Object.hasOwn(Object.prototype,k),'Use a short layer name.')
 d.layers[k]||='#86cced';d.layer=k;d.hidden=d.hidden.filter(x=>x!==k);return 'Layer '+k}
 need(cmd==='polyline'?p.length>=2:p.length===(numeric[cmd]||0),help[cmd])
 if(cmd==='measure'){let [x,y]=mul(sub(p[1],p[0]),1/u);return 'Length '+fmt(dist(...p)/u)+' '+d.units+' · Δx '+fmt(x)+' · Δy '+fmt(y)}
 if(groups.Draw.split(' ').includes(cmd)){
 need(!d.hidden.includes(d.layer),'Show the current layer first.')
 need(cmd==='text'||rest.length<=(cmd==='dimension'?1:0),'Check command parameters.')
 let e=create(cmd,p,{layer:d.layer,floor:d.floor,role:cmd==='dimension'||cmd==='text'?'':role,text:rest.join(' '),offset:cmd==='dimension'&&rest.length?num(rest[0])*u:undefined})
 d.entities.push(e)
 }else{
 if(['offset','fillet','chamfer'].includes(cmd))rest[0]=num(rest[0])*u
 if(cmd==='array'){rest[2]=num(rest[2])*u;rest[3]=num(rest[3])*u}
 d.entities=edit(d.entities,cmd,ids,rest,p)}
 need(d.entities.length<=3000,'This mobile edition supports 3,000 top-level entities.')
 return cmd.toUpperCase()+' complete.'
}
