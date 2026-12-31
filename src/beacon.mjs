import * as T from 'three'
import {ink,red,blue,cream,wood,lantern,pi,tau} from './brush.mjs'
export function beacon(b){
 const {box,pole,beam,egg,add}=b
 // Limewashed masonry, oxidized copper lantern room, gallery and storm shutters.
 pole(0,3.09,0,3.05,2.48,1.12,0xc4b599,4,18)
 for(let j=0;j<6;j++){
   const y=3.61+j*1.73,w=2.27-j*.161
   pole(0,y+.865,0,w,w-.161,1.73,j===2||j===4?0xb64331:0xf2dfb9,3,22)
   pole(0,y+.04,0,w+.043,w+.041,.1,0x9e795c,0,22)
   for(const sign of [-1,1]){
     box(sign*(w-.089),y+.84,0,.123,.8,.43,ink)
     box(sign*(w-.023),y+.84,0,.037,.611,.31,cream,8)
     if(j>0){
       box(0,y+.84,sign*(w-.026),.521,.84,.103,ink)
       box(0,y+.84,sign*(w+.035),.365,.65,.032,cream,8)
     }
   }
 }
 box(0,4.07,2.19,1.07,2.14,.152,blue)
 for(let i=-2;i<=2;i++)box(.212*i,4.07,2.27,.039,2.21,.091,wood)
 for(let i=0;i<4;i++)box(0,2.98-.125*i,2.49+.28*i,1.93,.25,.381,0xbdb09e,4)
 lantern(b,1.1,4.9,2.29)
 pole(0,14.15,0,1.46,2.39,.51,0x334a4a,0,24)
 pole(0,14.46,0,2.39,2.39,.17,0x61433a,0,24)
 for(let j=0;j<24;j++){
   const a=tau*j/24,s=Math.sin(a),c=Math.cos(a)
   pole(2.24*s,15,2.24*c,.042,.034,.993,ink)
   if(j%3===0){
      pole(1.23*s,15.58,1.23*c,.083,.079,2.19,blue)
      beam([1.32*s,13.36,1.32*c],[2.21*s,14.34,2.21*c],.074,ink)
   }
 }
 for(let y of [14.91,15.47])add(new T.TorusGeometry(2.24,.043,5,36),0,y,0,ink,0,pi*.5)
 egg(0,15.69,0,.936,1,.936,0xffbe63,5,20)
 pole(0,16.98,0,1.93,1.032,.856,0x225055,0,16)
 pole(0,17.74,0,1.065,.158,.74,0x3e7067,0,16)
 pole(0,18.54,0,.092,.04,1.27,wood)
 egg(0,19.12,0,.141,.154,.141,0xffb341)
}
// Two beams revolve in the same local frame as their Fresnel lens.
export function lamp(scene,uni){
 const geom=new T.CylinderGeometry(2.69,.26,31,24,1,true)
 geom.translate(0,15.5,0);geom.rotateZ(-pi/2)
 const mat=new T.ShaderMaterial({uniforms:uni,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying float v;uniform float night;void main(){gl_FragColor=vec4(1.,.843,.536,(.066+.216*night)*(1.-v)*(1.-v));}`})
 const heads=new T.Group()
 for(let i=0;i<2;i++){const light=new T.Mesh(geom,mat);light.rotation.y=pi*i;heads.add(light)}
 scene.add(heads)
 return (s,alt)=>{
  let a,dd=96
  for(const cell of s.area){
   if(cell.type!==4)continue
   const d=Math.hypot(cell.x-s.x,cell.z-s.z)
   if(d<dd){a=cell;dd=d}
  }
  heads.visible=!!a
  if(a){heads.position.set(a.x-s.x,alt(s,a)+15.69,a.z-s.z);heads.rotation.y=s.t*.63}
 }
}
