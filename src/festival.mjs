import * as T from 'three'
import {V,pi,tau} from './brush.mjs'
import {random} from './world.mjs'

// A tapered windsock with a sewn rim and a notched tail. Each ring shares
// the displacement of the cloth on the other side of its seam.
function carpGeo(){
 const g=new T.PlaneGeometry(1,1,34,16),p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),a=uv.getY(i)*tau
  const x=u-.135*Math.pow(u,10)*Math.pow(Math.cos(a),2)
  const w=.062+.044*Math.sin(pi*Math.min(1,x*1.62))-.034*x+.056*Math.pow(u,9)
  p.setXYZ(i,x,w*Math.sin(a),w*Math.cos(a)*(.99-.61*u))
 }
 g.computeVertexNormals();return g
}
export function festival(village,scene,uni){
 const geometry=carpGeo()
 const silks=[0x244565,0xb73829,0x287c76].map(color=>new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{pigment:{value:new T.Color(color).convertLinearToSRGB()},time:uni.time,night:uni.night},
  vertexShader:`uniform float time;varying vec2 st;
  void main(){
    st=uv;vec3 p=position;
    float a=time*2.9+modelMatrix[3].y*1.3-uv.x*7.;
    p.y+=.062*uv.x*sin(a)+.021*sin(2.23*a)*uv.x;
    p.z+=.154*uv.x*cos(.79*a);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,fragmentShader:`uniform vec3 pigment;uniform float night;varying vec2 st;
  void main(){
    vec3 ivory=vec3(1.,.895,.704);
    float x=st.x,y=fract(st.y*2.+.5);
    vec3 c=pigment*mix(.88,1.24,st.x);
    vec2 z=vec2(x*11.,y*5.);
    z.x+=.5*floor(z.y);
    float arc=length((fract(z)-vec2(.16,.5))*vec2(.99,1.25));
    if(x>.24&&x<.81)c=mix(c,ivory,.75*(1.-smoothstep(.045,.085,abs(arc-.68))));
    if(x<.034||abs(x-.223)<.012||abs(x-.26)<.006||abs(x-.822)<.014)c=ivory;
    float d=length((vec2(x,y)-vec2(.137,.544))*vec2(1.,.246));
    if(d<.065)c=ivory;
    if(d<.049)c=vec3(.958,.593,.135);
    if(d<.034)c=vec3(.073,.091,.14);
    if(length((vec2(x,y)-vec2(.13,.589))*vec2(1.,.246))<.009)c=ivory;
    c*=.81+.19*sin(6.283*st.y);
    gl_FragColor=vec4(c*mix(vec3(1.),vec3(.41,.49,.68),night),1.);
  }`
 }))
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const m=new T.Mesh(geometry,silks[(i+(side>0?1:0))%3])
   m.position.set(side*4.2,9.37-i*.66,11.32)
   m.scale.setScalar(2.39-.39*i)
   m.rotation.set(0,side===1?.24:pi-.31,-.044,'YXZ')
   m.frustumCulled=false;village.add(m)
  }
 }
 const r=random(210)
 function drifting(count,steam){
   const g=new T.PlaneGeometry(1,1,3,2)
   const a=Float32Array.from({length:count*4},()=>r())
   g.setAttribute('phase',new T.InstancedBufferAttribute(a,4))
   const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:uni,defines:{MIST:steam?1:0},
    vertexShader:`
    attribute vec4 phase;uniform float time;varying vec2 st;varying float alpha;varying float tint;
    void main(){
      st=uv;vec4 f=phase;tint=f.y;
      float t=time*(.64+f.y*.56)+f.z*97.;
      vec3 p=position;
      #if MIST == 1
       float life=fract(.24*t);
       float side=sign(f.x-.5);
       vec3 source=vec3(side*(12.7+f.z*.55),5.86,floor(f.x*8.)*6.87-20.6);
       source.y+=life*5.8;
       source.x+=life*life*3.6+.37*sin(1.83*t)*life;
       vec4 eye=modelViewMatrix*vec4(source,1.);
       eye.xy+=p.xy*(1.2+life*3.);
       alpha=.141*smoothstep(0.,.16,life)*(1.-smoothstep(.44,.99,life));
       gl_Position=projectionMatrix*eye;
      #else
       float life=fract(f.x+.113*t);
       vec3 at=vec3(mod(f.y*24.+2.*t,24.)-12.,10.-life*11.,f.w*23.-11.);
       at.z+=.56*sin(t*2.3);
       p.x+=.23*p.y*p.y;
       p.xy=mat2(cos(t),sin(t),-sin(t),cos(t))*p.xy;
       p.z+=sin(4.*t)*p.y;
       p*=.035+f.z*.068;
       alpha=.78*smoothstep(.15,1.5,length(at-cameraPosition))*(1.-smoothstep(.82,1.,life));
       gl_Position=projectionMatrix*viewMatrix*vec4(at+p,1.);
      #endif
    }`,fragmentShader:`
    varying vec2 st;varying float alpha,tint;uniform float night;
    void main(){
      vec2 q=st-.5;
      #if MIST == 1
        float a=exp(-dot(q,q)*17.)*alpha;
        gl_FragColor=vec4(mix(vec3(1.,.927,.77),vec3(.52,.62,.85),night),a);
      #else
        q.x+=q.y*q.y*.68;
        if(dot(q*vec2(1.7,1.),q*vec2(1.7,1.))>.19)discard;
        gl_FragColor=vec4(mix(vec3(.987,.669,.506),vec3(1.,.911,.857),tint),alpha);
      #endif
    }`})
   const inst=new T.InstancedMesh(g,m,count);inst.frustumCulled=false
   return inst
 }
 village.add(drifting(184,true))
 const petals=drifting(146,false)
 scene.add(petals)
 return s=>{petals.visible=s.mode==='walk'||Math.hypot(s.x,s.z)<42||!!s.ring}
}
