import * as T from 'three'
import {glaze} from './mio.mjs'
import {ease,clamp} from './world.mjs'

// The keeper tracks the visitor from behind the counter. Forearm, shoulders
// and head turn at different rates. All transformations use the neutral mesh.
export function keeper(village,source,uni){
 const mat=glaze(source,uni)
 const glance={value:new T.Vector3()},wave={value:0}
 mat.uniforms.eyes=glance;mat.uniforms.offer=wave
 mat.vertexShader=mat.vertexShader.replace('void main(){',`
   uniform vec3 eyes;uniform float offer;
   mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
   void main(){`).replace('st=uv;',`
   vec3 rest=position;
   float shoulder=sign(rest.x);
   float hand=smoothstep(.135,.182,abs(rest.x))*(1.-smoothstep(.59,.725,rest.y));
   vec2 elbow=vec2(.598,.005);
   transformed.yz=elbow+rot(-hand*(.85+.14*sin(time*.77)+(shoulder>0.?offer*.48:0.)))*(rest.yz-elbow);
   float head=smoothstep(.742,.82,rest.y);
   transformed.yz=vec2(.783,0.)+rot(eyes.y*head)*(transformed.yz-vec2(.783,0.));
   transformed.xz=rot(-eyes.x*head)*transformed.xz;
   objectNormal.xz=rot(-eyes.x*head)*objectNormal.xz;
   float torso=smoothstep(.34,.73,rest.y);
   transformed.z+=torso*(eyes.z+.006*sin(time*1.73));
   st=uv;`)
 mat.fragmentShader=mat.fragmentShader.replace('gl_FragColor=vec4(value,1.);','gl_FragColor=vec4(value*vec3(1.21,1.14,1.02)+vec3(.06,.038,.018),1.);')
 const npc=new T.Mesh(source.geometry,mat);npc.scale.setScalar(1.69)
 npc.position.set(15.03,.936,-5.94);npc.rotation.y=-Math.PI*.5
 npc.layers.enable(1);village.add(npc)
 return s=>{
   const dx=npc.position.x-s.x,dz=npc.position.z-s.z
   const face=1-ease(3,7,Math.hypot(dx,dz))
   const gift=ease(.05,.65,s.t-s.print)*(1-ease(1,2.3,s.t-s.print))
   const u=s.t-(s.delivery?.at??-40)
   const reach=ease(.66,2.29,u)*(1-ease(3.24,4.24,u))
   const nod=ease(3.39,4.27,u)*(1-ease(4.61,5.87,u))
   glance.value.set(face*clamp(dz*.32,-.59,.59)+.048*Math.sin(s.t*.9),.29*(1-face)+.18*gift+.31*nod-.13*reach+.022*Math.sin(s.t*2),.015*face+.035*gift)
   wave.value=gift+reach*1.06
 }
}
