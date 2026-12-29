// Fast orbit pass. The still frame uses the software material and shadow renderer.
export function orbitPass(){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:false,antialias:true})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,src){
 const s=gl.createShader(type)
 gl.shaderSource(s,src);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(program,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`attribute vec3 position,albedo;
 uniform vec3 eye;uniform vec4 angles;uniform vec2 gain;
 uniform float ortho,farZ,night;
 varying mediump vec3 rgb;
 void main(){
 vec3 p=position-eye;
 float d=dot(p.xy,angles.xy);
 vec3 c=vec3(dot(p.xy,vec2(-angles.y,angles.x)),angles.z*p.z-angles.w*d,angles.z*d+angles.w*p.z);
 float n=.035;
 float z=mix(((farZ+n)*c.z-2.*farZ*n)/(farZ-n),2.*c.z/farZ-1.,ortho);
 gl_Position=vec4(c.xy*gain,z,mix(c.z,1.,ortho));
 rgb=mix(albedo,.48*albedo+vec3(0.,0.,.07),night);
 }`)
 shader(gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 rgb;void main(){gl_FragColor=vec4(rgb,1.);}')
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const buf=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 for(const [i,k] of ['position','albedo'].entries()){
 const l=gl.getAttribLocation(program,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,i*12)
 }
 let count=0,last
 const loc=k=>gl.getUniformLocation(program,k)
 function upload(boxes){
 const data=new Float32Array(boxes.length*216)
 let j=0
 for(const b of boxes){
 const c=b.color
 for(const [a,h,i,l,f] of [[0,1,3,2,.7],[4,5,7,6,1.05],[0,1,5,4,.92],[2,3,7,6,.74],[0,2,6,4,.8],[1,3,7,5,.99]]){
 for(const t of [a,h,i,a,i,l]){
 data[j++]=t&1?b.X:b.x;data[j++]=t&2?b.Y:b.y;data[j++]=t&4?b.Z:b.z
 data[j++]=(c>>16)*f/255;data[j++]=(c>>8&255)*f/255;data[j++]=(c&255)*f/255
 }}}
 count=j/6;gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);last=boxes
 }
 return {draw(ctx,boxes,v){
 if(v.ghost||isFinite(v.cut)||gl.isContextLost())return false
 let {width:w,height:h}=ctx.canvas
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 if(last!==boxes)upload(boxes)
 gl.viewport(0,0,w,h);gl.clearColor(...(v.ortho?[.14,.2,.26,1]:[.77,.84,.9,1]));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform3fv(loc('eye'),v.eye)
 gl.uniform4f(loc('angles'),Math.cos(v.yaw),Math.sin(v.yaw),Math.cos(v.pitch),Math.sin(v.pitch))
 let k=v.ortho?Math.min(w,h)/v.size:w*.78*(v.focal||1)
 gl.uniform2f(loc('gain'),2*k/w,2*k/h)
 gl.uniform1f(loc('ortho'),+v.ortho);gl.uniform1f(loc('farZ'),Math.max(250,Math.hypot(...v.eye)*4+v.size*10));gl.uniform1f(loc('night'),+v.night)
 gl.drawArrays(gl.TRIANGLES,0,count)
 if(gl.getError()!==gl.NO_ERROR)return false
 ctx.drawImage(canvas,0,0);return true
 },dispose(){gl.deleteBuffer(buf);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}
