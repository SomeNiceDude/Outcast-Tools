'use strict';
(()=>{
const el=id=>document.getElementById(id), canvas=document.querySelector('canvas');
const labels=['Original','Lan Se','Qi Pan Ge','Xiao Yu Cang Feng'];
let selected=0, angle=.05, pitch=0, zoom=1, panX=0, panY=0, gl, program, buffers=[], loaded=-1;
let idle=!matchMedia('(prefers-reduced-motion: reduce)').matches,clock=0,frame=0,last=0;
const inline=new URLSearchParams(location.search).has('inline');
function setup(){
 gl=canvas.getContext('webgl',{antialias:true,alpha:true});
 if(!gl) return false;
 program=gl.createProgram();
 function attach(type,src){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,src);gl.compileShader(shader);
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 attach(gl.VERTEX_SHADER,`
 attribute vec3 position,normal;
 attribute vec2 uv;
 uniform float angle,pitch,scale,aspect,pivot;
 uniform vec2 breath,pan;
 varying vec3 n;
 varying vec2 coord;
 void main(){
  float height=position.y/(2.*pivot);
  float chest=smoothstep(.48,.78,height);
  float turn=angle+breath.y*(.022*chest+.028*smoothstep(.83,.94,height));
  float c=cos(turn),s=sin(turn);
  float cp=cos(pitch),sp=sin(pitch);
  mat3 r=mat3(1.,0.,0.,0.,cp,sp,0.,-sp,cp)*mat3(c,0.,s,0.,1.,0.,-s,0.,c);
  vec3 body=position-vec3(0.,pivot,0.);
  body.x+=breath.y*pivot*.016*smoothstep(.1,.82,height);
  body.y+=breath.x*pivot*.008*chest;
  body.z+=breath.x*pivot*.006*chest*(1.-smoothstep(.76,.92,height));
  vec3 p=r*body;
  n=r*normal;coord=uv;
  gl_Position=vec4(-p.x*scale/aspect+pan.x,p.y*scale+pan.y,-p.z*.35,1.);
 }`);
 attach(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 n;
 varying vec2 coord;
 uniform sampler2D diffuse;
 uniform float face, darkHair;
 void main(){
  vec3 v=normalize(n);
  float l=max(dot(v,normalize(vec3(.5,.8,.65))),0.);
  float rim=pow(1.-abs(v.z),3.);
  vec3 base=texture2D(diffuse,coord).rgb;
  // The default Chulan diffuse stores a second, light hair tone.
  float tone=dot(base,vec3(.299,.587,.114));
  base=mix(base,base*vec3(.36,.39,.45),darkHair*smoothstep(.285,.38,tone));
  float band=smoothstep(.18,.32,l);
  vec3 shadow=vec3(.69,.73,.80);
  vec3 light=mix(shadow,vec3(.943,.937,.925),band);
  light=mix(light,vec3(.91,.886,.865)+.055*smoothstep(.05,.8,l),face);
  float ink=smoothstep(.52,.98,rim)*(1.-face);
  vec3 color=base*light*(1.-.33*ink);
  color+=vec3(.045,.064,.071)*rim*max(v.y+.35,0.)*(1.-face);
  gl_FragColor=vec4(color,1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl=null;return false}
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 return true;
}
function upload(target,data){
 const b=gl.createBuffer();gl.bindBuffer(target,b);
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 gl.bufferData(target,bytes,gl.STATIC_DRAW);
 return {b,length:bytes.length};
}
function material(key){
 const skin=['zhugeqing','lanse','qipange','xiaoyucangfeng'][selected];
 const part=key.split('_').pop();
 const texture=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([165,181,198,255]));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const img=new Image();
 img.onload=()=>{
  if(!gl.isTexture(texture))return;
  gl.bindTexture(gl.TEXTURE_2D,texture);
  // Decoded BC7 rows already match Unity UV order.
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  draw();
 };
 img.onerror=()=>{if(gl.isTexture(texture))el('note').textContent='Texture unavailable for '+part};
 img.src=window.outfit?maps[key]:maps[skin+'_'+part]||maps['zhugeqing_'+part];
 return texture;
}
// Each frame contains three rows of a skinning matrix per bone.
const picker=document.createElement('select');
picker.setAttribute('aria-label','Game animation');
picker.title='Game animation';
let rig,clip,matrices;
function decode(encoded,Type){
 const str=atob(encoded),bytes=new Uint8Array(str.length);
 for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);
 return new Type(bytes.buffer);
}
function chooseClip(){
 const [label,duration,payload]=rig.clips[picker.selectedIndex];
 clip={duration,data:decode(payload,Int16Array)};
 clock=0;last=performance.now();
}
picker.onchange=()=>{chooseClip();draw()};
function startRig(){
 const previous=picker.value;
 rig=window.gameRig||window.qingRigs?.[selected];
 picker.hidden=!rig;clip=null;
 if(!rig)return;
 picker.replaceChildren(...rig.clips.map(([label])=>new Option(label,label)));
 if(rig.clips.some(([label])=>label===previous))picker.value=previous;
 matrices=new Float32Array(12*rig.bones);
 chooseClip();
}
function skinData(key,v){
 const part=rig?.parts[key];
 if(!part)return null;
 const src=decode(part[0],Float32Array),out=decode(v,Float32Array);
 if(src.length/6!==out.length/8)return null;
 return {src,out,joints:decode(part[1],Uint16Array),weights:decode(part[2],Uint8Array)};
}
function samplePose(){
 const {duration,data}=clip,len=matrices.length;
 const t=(clock%duration)/duration*(data.length/len-1),a=Math.floor(t)*len,b=a+len,f=t%1;
 for(let i=0;i<len;i++)matrices[i]=(data[a+i]*(1-f)+data[b+i]*f)/2048;
}
function deform({src,out,joints,weights}){
 const m=matrices;
 for(let v=0,i=0,j=0;v<src.length;v+=6,i+=8,j+=4){
  const x=src[v],y=src[v+1],z=src[v+2],nx=src[v+3],ny=src[v+4],nz=src[v+5];
  let total=0;
  for(let k=j;k<j+4;k++)total+=weights[k];
  if(!total)continue;
  for(let r=0;r<3;r++){
   let a=0,b=0,c=0,d=0;
   for(let k=j;k<j+4;k++){
    const weight=weights[k];if(!weight)continue;
    const h=joints[k]*12+r*4;
    a+=m[h]*weight;b+=m[h+1]*weight;c+=m[h+2]*weight;d+=m[h+3]*weight;
   }
   out[i+r]=(a*x+b*y+c*z+d)/total;
   out[i+r+3]=(a*nx+b*ny+c*nz)/total;
  }
 }
 gl.bufferSubData(gl.ARRAY_BUFFER,0,out);
}
function draw(){
 if(canvas.hidden||!gl)return;
 const d=Math.min(devicePixelRatio,1.5);
 const w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);
 if(!w||!h)return;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(loaded!==selected){
  for(const p of buffers){gl.deleteBuffer(p.v.b);gl.deleteBuffer(p.i.b);gl.deleteTexture(p.texture)}
  startRig();
  buffers=Object.entries(models[selected][1]).map(([key,[v,i]])=>({
   skin:skinData(key,v),v:upload(gl.ARRAY_BUFFER,v),i:upload(gl.ELEMENT_ARRAY_BUFFER,i),
   texture:material(key),darkHair:window.outfit?.darkHair&&key==='hair'?1:0,face:key.toLowerCase().endsWith('face')?1:0
  }));
  loaded=selected;
 }
 const uniform=name=>gl.getUniformLocation(program,name);
 gl.uniform1f(uniform('pivot'),window.outfit?.pivot??.92);
 gl.uniform2f(uniform('pan'),panX,panY);
 gl.uniform1f(uniform('pitch'),pitch);
 gl.uniform1f(uniform('angle'),angle);gl.uniform1f(uniform('aspect'),w/h);
 if(clip)samplePose();
 gl.uniform2f(uniform('breath'),clip?0:Math.sin(clock*1.63),clip?0:Math.sin(clock*.91));
 gl.uniform1f(uniform('scale'),zoom*(window.outfit?.scale??.87)*Math.min(1,w/h*1.21));
 for(const p of buffers){
  gl.bindBuffer(gl.ARRAY_BUFFER,p.v.b);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,p.i.b);
  if(clip&&p.skin)deform(p.skin);
  for(const [name,offset] of [['position',0],['normal',12],['uv',24]]){
   const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);
   gl.vertexAttribPointer(loc,name==="uv"?2:3,gl.FLOAT,false,32,offset);
  }
  gl.uniform1f(uniform('face'),p.face);
  gl.uniform1f(uniform('darkHair'),p.darkHair);
  gl.bindTexture(gl.TEXTURE_2D,p.texture);
  gl.drawElements(gl.TRIANGLES,p.i.length/2,gl.UNSIGNED_SHORT,0);
 }
}
function select(i){
 selected=i;el('art').src='../actorhead/'+models[i][0];el('look').textContent=labels[i];
 [...el('skins').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 draw();
}
if(!window.outfit)labels.forEach((name,i)=>{
 const b=document.createElement('button'),img=new Image();
 img.src='../actorhead/'+models[i][0];img.alt=name;b.title=name;
 b.append(img);b.onclick=()=>select(i);el('skins').append(b);
});
function mode(show){
 if(show&&!gl&&!setup()){el('note').textContent='3D preview requires WebGL.';return}
 canvas.hidden=el('tools').hidden=!show;el('art').hidden=show;
 el('portrait').setAttribute('aria-pressed',!show);el('mesh').setAttribute('aria-pressed',show);
 el('note').textContent=show?'Drag to rotate. Select a game animation below.':'Original game portraits · Select a look to compare.';
 draw();
}
el('mesh').onclick=()=>mode(true);el('portrait').onclick=()=>mode(false);
let drag=null;
canvas.title='Left drag to turn | Right drag up or down to tilt | Wheel to zoom | Middle drag to pan';
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(drag||![0,1,2].includes(e.button))return;
 e.preventDefault();
 canvas.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan:e.button===1,tilt:e.button===2};
 canvas.style.cursor=drag.pan?'move':'grabbing';
};
canvas.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(drag.pan){
  panX+=2*dx/canvas.clientWidth;
  panY-=2*dy/canvas.clientHeight;
 }else if(drag.tilt){
  pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch+dy*.009));
 }else angle+=dx*.012;
 drag.x=e.clientX;drag.y=e.clientY;draw();
};
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
 if(drag?.id===e.pointerId){drag=null;canvas.style.cursor=''}
};
canvas.onauxclick=e=>{if(e.button===1)e.preventDefault()};
function setZoom(value,x=0,y=0){
 const next=Math.min(4,Math.max(.5,value));
 panX=x+(panX-x)*next/zoom;
 panY=y+(panY-y)*next/zoom;
 zoom=next;draw();
}
canvas.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return;
 e.preventDefault();
 const rect=canvas.getBoundingClientRect();
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?rect.height:1);
 setZoom(zoom*Math.exp(-delta*.0015),2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height);
},{passive:false});
el('left').onclick=()=>{angle-=.4;draw()};el('right').onclick=()=>{angle+=.4;draw()};
el('reset').onclick=()=>{angle=.05;pitch=0;zoom=1;panX=panY=0;draw()};
el('plus').onclick=()=>setZoom(zoom+.2);
el('minus').onclick=()=>setZoom(zoom-.2);
const params=new URLSearchParams(location.search);
const initial=Number(params.get('model'));
if(inline)document.body.classList.add('embedded','inScene');
function tick(now){
 if(!idle||document.hidden){frame=0;return}
 if(now-last>=33&&!canvas.hidden){
  clock+=Math.min(.08,(now-last)/1000);last=now;draw()
 }
 frame=requestAnimationFrame(tick)
}
const motion=document.createElement('button');
motion.textContent=idle?'Pause':'Play';
motion.onclick=()=>{
 idle=!idle;motion.textContent=idle?'Pause':'Play';
 if(idle&&!frame)frame=requestAnimationFrame(tick)
};
el('tools').append(picker,motion);
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&idle&&!frame)frame=requestAnimationFrame(tick)
});
if(idle)frame=requestAnimationFrame(tick);
window.addEventListener('resize',draw);
if(window.outfit){
 mode(true);
}else{
 select(Number.isInteger(initial)&&models[initial]?initial:0);
 mode(params.has('model'));
}
})();
