import * as T from 'three'
import {CONTACT,trajectory} from './landing.mjs'
import {random} from './world.mjs'

// A rolling curtain of spray born at successive points on the hull.
// Aft points hit progressively later as the bow lifts back out of the water.
export function spray(scene,uni){
 const r=random(481)
 const origin=trajectory(CONTACT).z
 const uniforms={...uni,seconds:{value:10},impact:{value:new T.Vector2()}}
 const material=new T.ShaderMaterial({uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`
  uniform float seconds;
  uniform vec2 impact;
  varying vec2 st;varying float alpha;
  void main(){
    st=uv;
    float side=position.x;
    float t=max(0.,seconds-uv.x*.29);
    float u=uv.x,v=uv.y;
    float wave=sin(u*47.+sin(34.*u))*.43+.2*sin(u*88.);
    float jump=(4.55+wave+.84*sin(u*6.28))*v;
    float rise=(jump*t-5.9*t*t*v)+.042;
    vec3 p=vec3(impact.x+side*(.32+sin(u*3.14)*.38+t*(1.95+1.8*v+wave*.92)),rise,impact.y-1.54+u*1.66-t*(2.67-2.5*u));
    alpha=smoothstep(0.,.055,t)*(1.-smoothstep(.43,.82,t));
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,
 fragmentShader:`
 varying vec2 st;varying float alpha;uniform float seconds;
 void main(){
    float breaks=sin(st.x*209.+st.y*4.)*.18+sin(st.x*91.-st.y*11.)*.12;
    float opacity=clamp(.61+breaks+.43*st.y,.1,1.)*alpha;
    if(alpha<.001)discard;
    gl_FragColor=vec4(mix(vec3(.16,.76,.79),vec3(1.,1.,.92),smoothstep(.02,.93,st.y+breaks)),opacity);
 }`})
 const sheets=[]
 for(const k of [-1,1]){
   const g=new T.PlaneGeometry(1,1,96,9),p=g.attributes.position
   for(let i=0;i<p.count;i++)p.setX(i,k)
   const m=new T.Mesh(g,material);m.renderOrder=21;m.frustumCulled=false;scene.add(m);sheets.push(m)
 }
 const count=1100,geometry=new T.SphereGeometry(1,5,3)
 geometry.setAttribute('launch',new T.InstancedBufferAttribute(Float32Array.from({length:count*4},()=>r()),4))
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`
 uniform vec2 impact;uniform float seconds;attribute vec4 launch;varying vec4 col;
 void main(){
   vec4 q=launch;
   float side=sign(q.w-.5),t=max(0.,seconds-.3*q.x-.058*q.y);
   float y=.04+t*(1.8+q.z*5.1)-5.64*t*t;
   vec3 at=vec3(impact.x+side*(.33+.34*q.z+t*(1.2+q.y*3.4)),y,impact.y-1.64+2.*q.x+t*(q.w*6.-3.9));
   float fade=smoothstep(0.,.042,t)*(1.-smoothstep(.76,1.68,t))*smoothstep(-.035,.14,y);
   float size=(.011+.061*pow(q.y,4.))*fade;
   vec3 d=position*vec3(1.,1.27+abs(2.-4.*t),.83);
   d.x+=side*.53*d.y;
   col=vec4(mix(vec3(.33,.87,.91),vec3(1.,1.,.9),.46+.54*q.z),fade);
   gl_Position=projectionMatrix*viewMatrix*vec4(at+size*d,1.);
 }`,fragmentShader:'varying vec4 col;void main(){gl_FragColor=col;}'})
 const drops=new T.InstancedMesh(geometry,mat,count);drops.frustumCulled=false;drops.renderOrder=22;scene.add(drops)
 const track=Array.from({length:16},()=>new T.Vector3())
 let index=0,stamp=-10
 return s=>{
   const age=s.impact==null?20:s.t-s.impact
   uni.since.value=uniforms.seconds.value=age
   uni.strike.value.set(-s.x,origin-s.z)
   uniforms.impact.value.copy(uni.strike.value)
   for(const o of sheets)o.visible=age>=0&&age<1.18
   drops.visible=age>=0&&age<1.79
   const wet=s.mode==='sail'||s.mode==='launch'&&age<5
   if(!wet||s.t<stamp||s.t-stamp>1.4){
     for(const v of track)v.set(s.x,s.z,-100)
     stamp=s.t-.13
   }
   if(wet&&s.t-stamp>.104){
     stamp=s.t
     if(Math.abs(s.speed)>1.1){
       track[index].set(s.x,s.z,s.t)
       index=(index+1)%track.length
     }
   }
   for(let i=0;i<16;i++){
     const a=track[i]
     uni.traces.value[i].set(a.x-s.x,a.y-s.z,s.t-a.z)
   }
 }
}
