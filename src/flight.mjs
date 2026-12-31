import * as T from 'three'
import {brush,V,pi} from './brush.mjs'
import {paper,trace,motif} from './pattern.mjs'
import {ease,clamp,random} from './world.mjs'

export function nightFlight(scene,mat,uni,boat){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const sheet=new T.CanvasTexture(canvas)
 sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=4
 const faces=new T.MeshBasicMaterial({map:sheet})
 const b=brush(mat)
 for(const k of [-1,1])for(const j of [-1,1])b.box(.158*k,.155,.158*j,.018,.338,.018,0x603326)
 for(const y of [-.019,.332])b.box(0,y,0,.357,.035,.357,0xbb6628,2)
 b.rope([-.16,.35,0],[.16,.35,0],.009,-.139,0xe1a256)
 const carrier=b.mesh()
 const panel=new T.PlaneGeometry(.309,.307)
 for(let i=0;i<4;i++){
   const a=i*pi*.5
   const m=new T.Mesh(panel,faces)
   m.position.set(.157*Math.sin(a),.155,.157*Math.cos(a));m.rotation.y=a
   carrier.add(m)
 }
 scene.add(carrier)
 const count=484,r=random(172)
 const g=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(1,1)
 g.index=quad.index;g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv)
 g.instanceCount=count
 const stamp=new T.InstancedBufferAttribute(new Float32Array(count*3),3)
 g.setAttribute('stamp',stamp)
 g.setAttribute('randoms',new T.InstancedBufferAttribute(Float32Array.from({length:count*4},()=>r()),4))
 const shader=new T.ShaderMaterial({uniforms:{...uni,ageOfWish:{value:0},skyOffset:{value:V()},extent:{value:1}},
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
   attribute vec4 randoms;attribute vec3 stamp;
   uniform float time,ageOfWish,extent;uniform vec3 skyOffset;
   varying vec3 fire;varying vec2 st;varying float intensity;
   void main(){
     st=uv-.5;
     vec4 f=randoms;
     float age=ageOfWish;
     float delay=1.35+f.y*2.52;
     float t=clamp((age-delay)/4.8,0.,1.);
     float u=smoothstep(.0,1.,t);
     float curl=sin(t*3.14159);
     float phi=f.x*6.283+t*4.6;
     vec3 sea=vec3(4.28-8.*f.x,.4,3.52-16.*f.z);
     vec3 sky=vec3(15.4+(stamp.x-.5)*extent,24.55+(.5-stamp.y)*extent,-34.+(f.w-.5)*1.28);
     vec3 pos=mix(sea,sky,u)+curl*vec3(sin(phi)*9.,3.*sin(2.3*phi),cos(phi)*8.);
     pos.y+=.093*sin(2.*time+9.*f.z);
     pos+=skyOffset;
     vec4 view=viewMatrix*vec4(pos,1.);
     float twinkle=.74+.26*sin(1.97*time+32.*f.x);
     float size=(.69+.98*f.z)*twinkle;
     view.xy+=position.xy*size;
     intensity=smoothstep(delay-.35,delay+.21,age)*twinkle*(1.-smoothstep(12.,16.,age));
     fire=stamp.z<.5?vec3(.31,.74,1.):stamp.z<1.5?vec3(1.,.36,.14):stamp.z<2.5?vec3(1.,.78,.27):vec3(.23,1.,.74);
     gl_Position=projectionMatrix*view;
   }`,
   fragmentShader:`
   varying vec3 fire;varying vec2 st;varying float intensity;
   void main(){
    float d=dot(st,st);
    float core=1.-smoothstep(.001,.013,d);
    float halo=exp(-20.*d);
    gl_FragColor=vec4(fire+.28*core,(.32*halo+.89*core)*intensity);
   }`
 })
 const stars=new T.Mesh(g,shader);stars.frustumCulled=false;stars.renderOrder=14;scene.add(stars)
 let last=null
 const palm=V(),hook=V(),mount=new T.Quaternion(),swing=new T.Quaternion()
 return (s,aspect,quiet)=>{
   const age=s.t-s.festival
   const have=s.finds.has('ink')
   if(have&&last!==s.drawing){
     last=s.drawing
     const strokes=s.drawing?.length?s.drawing:motif()
     paper(canvas.getContext('2d'),strokes,true)
     sheet.needsUpdate=true
     trace(strokes,count).forEach((p,i)=>stamp.setXYZ(i,p.x,p.y,p.ink))
     stamp.needsUpdate=true
   }
   const inTown=s.mode==='bay'||s.mode==='sail'&&Math.hypot(s.x,s.z)<40
   const fired=s.finds.has('wish')&&s.festival>=0&&s.festival>=s.print
   stars.visible=inTown&&fired&&age<16
   shader.uniforms.ageOfWish.value=quiet?Math.max(8,age):age
   shader.uniforms.extent.value=Math.min(21.5,aspect*33.4)
   shader.uniforms.skyOffset.value.set(-s.x,0,-s.z)
   const launch=fired?ease(0,1.29,age):0
   const hand=ease(.04,.75,s.mix)
   // The lantern replaces the stock lamp on the skiff and stays attached
   // to the moving hull through reeling, boarding and both gravity changes.
   const fitted=have&&!fired
   carrier.visible=fitted||fired&&age<5.5&&inTown
   boat.lanternMesh.visible=!fitted||hand>.56
   boat.lanternMesh.scale.setScalar(fitted?ease(.56,.97,hand):1)
   if(carrier.visible){
     boat.actor.palm.localToWorld(palm.set(0,-.041,-.018))
     palm.y-=.49
     const support=boat.lanternMesh.parent
     support.localToWorld(hook.set(-.938,1.095,.926))
     support.getWorldQuaternion(mount)
     carrier.position.copy(hook).lerp(palm,hand)
     carrier.position.y+=.15*Math.sin(pi*hand)
     if(fired){
       carrier.position.lerp(V(4.39-age*.44-s.x,.055+.041*Math.sin(age*3),4.67-age*1.7-s.z),launch)
       carrier.position.y+=.22*Math.sin(pi*launch)
     }
     carrier.rotation.set(Math.sin(s.t*2.)*.089,s.t*.43,.117*Math.cos(2.57*s.t))
     swing.copy(carrier.quaternion)
     carrier.quaternion.copy(mount).multiply(swing).slerp(swing,hand)
     carrier.scale.setScalar(fired?1-ease(4.41,5.5,age):1)
   }
 }
}
