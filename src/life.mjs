import * as T from 'three'
import {V,pi,tau} from './brush.mjs'
import {random,ease,clamp,arc} from './world.mjs'
export function migrations(scene,uni,original){
 const geometry=original.geometry
 geometry.translate(0,-.184,0)
 const weather=new T.ShaderMaterial({uniforms:{...uni,skin:{value:original.material.map}},
 vertexShader:`
 uniform float time;
 varying vec3 wp,wn; varying vec2 st;
 void main(){
   vec3 p=position;
   // A travelling spinal wave, widening into the tail stock.
   float a=(p.x+.5),phase=time*1.03-a*6.4,w=smoothstep(.14,.98,a);
   float fin=smoothstep(.097,.239,abs(p.z))*(1.-smoothstep(.59,.72,a));
   float flex=sin(phase);
   p.y+=.018*sin(time*1.03)+.132*w*w*flex+fin*(.042*sin(time*.77+.43*sign(p.z))+.019);
   p.z+=.032*w*w*cos(phase*.7);
   p.x-=.029*w*w*abs(cos(phase));
   vec3 N=normal;N.x+=N.y*(.74*w*w*cos(phase)-.25*w*flex);
   wn=normalize(mat3(modelMatrix)*N);st=uv;
   vec4 pos=modelMatrix*vec4(p,1.);wp=pos.xyz;
   gl_Position=projectionMatrix*viewMatrix*pos;
 }`,fragmentShader:`
 varying vec3 wp,wn;varying vec2 st;uniform sampler2D skin;uniform float time,night;
 void main(){
   vec3 n=normalize(wn);
   vec3 tex=pow(texture2D(skin,st).rgb,vec3(.455));
   float gloss=pow(1.-abs(dot(normalize(wp-cameraPosition),n)),3.);
   float key=max(dot(n,normalize(vec3(.44,.76,.48))),0.);
   float ripple=sin(wp.x*.53+wp.y*.44+time)*cos(wp.z*.8+time*.51);
   float gold=smoothstep(.18,.47,tex.r-tex.b);
   vec3 c=tex*(vec3(.69,.79,.91)+vec3(.39,.31,.22)*key);
   c+=vec3(.94,.81,.47)*gloss*.35+vec3(.09,.23,.23)*smoothstep(.58,.96,ripple)*.61;
   c=mix(c,c*vec3(.31,.43,.63),night);
   c+=gold*vec3(.68,.39,.09)*(.31+.52*night);
   gl_FragColor=vec4(mix(c,mix(vec3(.73,.906,.92),vec3(.11,.22,.31),night),smoothstep(30.,161.,length(wp-cameraPosition))*.87),1.);
 }`})
 const whale=new T.Mesh(geometry,weather);scene.add(whale)
 const fish=new T.BufferGeometry()
 const verts=[]
 function ring(j,i){
  const a=tau*i/6,w=[.026,.159,.128,.033][j]
  return [[-.55,-.26,.005,.28][j],w*Math.sin(a),w*.61*Math.cos(a)]
 }
 for(let j=0;j<3;j++)for(let i=0;i<6;i++)verts.push(...ring(j,i),...ring(j,i+1),...ring(j+1,i),...ring(j+1,i),...ring(j,i+1),...ring(j+1,i+1))
 for(let k of [-1,1])verts.push(.241,0,0,.555,k*.183,0,.445,0,0,-.252,0,0,.096,-.05,k*.214,.018,0,0)
 fish.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 const r=random(92453),n=474
 fish.setAttribute('swim',new T.InstancedBufferAttribute(Float32Array.from({length:n*4},()=>r()),4))
 const school=new T.InstancedMesh(fish,new T.ShaderMaterial({uniforms:uni,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:`
 uniform float time,turnover;uniform vec3 whale;
 attribute vec4 swim;varying vec4 col;
 void main(){
   vec4 f=swim;
   float band=floor(f.x*4.);
   float t=time+f.y*6.;
   float ang=band*1.5708-.13*time+.91*f.z;
   vec3 at=band<1.?whale+vec3(f.z*55.-17.,-5.+f.w*5.+3.*sin(f.z*6.+time*.4),f.y*17.-6.):
     vec3(sin(ang)*(34.+21.*f.w),19.+8.*sin(ang*2.)+f.w*6.+3.*band,cos(ang)*(32.+16.*f.w));
   at.y+=sin(t*2.+swim.x)*.66;
   if(band>.5)at.y+=turnover*18.;
   vec3 p=position*(.29+.61*f.y);
   p.z+=.17*smoothstep(.05,.47,p.x)*sin(time*15.+f.y*29.);
   float a=band<1.?.02:ang;
   p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
   col=vec4(mix(vec3(.052,.245,.35),vec3(1.,.831,.41),step(.91,f.y)),.69);
   gl_Position=projectionMatrix*viewMatrix*vec4(at+p,1.);
 }`,fragmentShader:`varying vec4 col;void main(){gl_FragColor=col;}`}),n)
 school.frustumCulled=false;scene.add(school)
 // Water streams and pebbles pulled through the upper ocean by the hook.
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xbef6fa,transparent:true,opacity:.71,depthWrite:false}),430)
 const stars=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    varying vec2 st;varying float glow;
    void main(){
      vec4 v=modelViewMatrix*instanceMatrix[3];
      st=uv-.5;
      glow=smoothstep(.88,2.7,-v.z);
      v.xy+=position.xy*min(.032*-v.z,instanceMatrix[0].x)*4.7;
      gl_Position=projectionMatrix*v;
    }`,
   fragmentShader:`
    varying vec2 st;varying float glow;
    void main(){
      float d=dot(st,st);
      gl_FragColor=vec4(1.,.74,.31,glow*(exp(-151.*d)+.35*exp(-19.*d)));
    }`
 }),125)
 const sparks=Array.from({length:drops.count},()=>[r()*tau,r(),r(),r()]),obj=new T.Object3D()
 scene.add(drops,stars);drops.frustumCulled=stars.frustumCulled=false
 return (s,aspect=1.7)=>{
   const t=s.t,angle=s.mode==='roof'?-.135+.227*Math.sin(t*.21):s.orbit??0
   const high=ease(.01,.98,s.surface)
   const orbit=angle+high*(arc(angle,s.yaw)+.37*Math.sin(t*.31))
   whale.position.set(-69*Math.sin(angle)+6,20.1+Math.sin(t*.52)*1.56,-46*Math.cos(angle)+9)
   whale.position.lerp(V(44*Math.sin(orbit),46+Math.cos(t*.35)*2,-44*Math.cos(orbit)),high)
   whale.rotation.set(-.18*Math.cos(.52*t),Math.atan2(46*Math.sin(angle),69*Math.cos(angle)),.105*Math.cos(t*.44),'YXZ')
   whale.rotation.y+=high*arc(whale.rotation.y,-s.yaw)
   whale.rotation.x+=high*pi
   // Give the whale more sky on a tall display, keeping the same world scale.
   const tall=1-ease(.44,.87,aspect)
   const path=(s.mode==='roof'?1:s.mode==='launch'?1-ease(0,3.1,s.age):0)*tall
   whale.position.x*=1-.64*path
   whale.position.z-=30*path
   whale.position.y+=11.9*path
   if(high>0){
     whale.position.addScaledVector(V(Math.sin(orbit),-.286,-Math.cos(orbit)),21*high*tall)
   }
   whale.scale.setScalar(44)
   uni.whale.value.copy(whale.position)
   const a=s.cast??s.burst
   drops.visible=!!a
   if(a){
     const burst=s.burst?t-s.burst.t:-1,fall=s.cast?s.age:10
     for(let i=0;i<sparks.length;i++){
       const [ang,u,v,j]=sparks[i]
       let y,d,w
       if(burst<0){
         d=a.size*(.6+v*.41)
         const f=(u+t*.51)%1
         y=(a.y-4)*(1-f)
         w=.04*(.4+j)*ease(.2,.85,fall)*Math.sin(pi*f)
       }else{
         const b=burst-u*.29
         d=a.size*(.82+.31*v)+b*(1.7+v*4)
         y=.09+b*(4+j*8)-5.7*b*b
         w=b<0||y<0?0:.04+.118*v
       }
       obj.position.set(a.x-s.x+d*Math.cos(ang),y,a.z-s.z+d*Math.sin(ang))
       obj.scale.set(w,w*(burst<0?18:2.65),w)
       obj.updateMatrix();drops.setMatrixAt(i,obj.matrix)
     }
     drops.instanceMatrix.needsUpdate=true
   }
   const pulse=s.ring?clamp((t-s.ring.t)*.24):1
   for(let i=0;i<stars.count;i++){
     const [ang,u,v,j]=sparks[i]
     const q=ang+t*.047
     obj.position.set(Math.cos(q)*(3+u*15),.95+((j*8+t*.31)%9),Math.sin(q)*(3+u*14))
     if(pulse<1){
       const r=.24+pulse*(5+u*10)
       obj.position.set(r*Math.cos(q+pulse*4),1.7+pulse*(9*j+3),r*Math.sin(q+pulse*4)-1.45)
     }
     obj.scale.setScalar((.023*v+.053*(1-pulse))*(1+Math.sin(t*2+ang*12)));obj.updateMatrix();stars.setMatrixAt(i,obj.matrix)
   }
   stars.instanceMatrix.needsUpdate=true
 }
}
