import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=pi*2
const primitives=new Map()
function proto(key,fn){
 if(!primitives.has(key))primitives.set(key,fn().toNonIndexed())
 return primitives.get(key).clone()
}
// Bake local transforms and paint into shared vertex streams. One draw per assembly.
export function brush(material){
 const bag=[]
 function add(g,x,y,z,c,m=0,rx=0,ry=0,rz=0){
   if(g.index)g=g.toNonIndexed()
   if(rx||ry||rz)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
   g.translate(x,y,z)
   const color=new T.Color(c).convertLinearToSRGB(),n=g.attributes.position.count
   const a=new Float32Array(n*4)
   for(let i=0;i<n;i++){color.toArray(a,i*4);a[i*4+3]=m}
   g.setAttribute('ink',new T.BufferAttribute(a,4))
   if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
   bag.push(g)
 }
 function box(x,y,z,w,h,d,c,m=0,rx=0,ry=0,rz=0){
   add(proto('b',()=>new T.BoxGeometry()).scale(w,h,d),x,y,z,c,m,rx,ry,rz)
 }
 function egg(x,y,z,w,h,d,c,m=0,n=8,rx=0,ry=0,rz=0){
   add(proto('e'+n,()=>new T.SphereGeometry(1,n,Math.max(4,n/2|0))).scale(w,h,d),x,y,z,c,m,rx,ry,rz)
 }
 function pole(x,y,z,rb,rt,h,c,m=0,n=10,rx=0,ry=0,rz=0){
   add(new T.CylinderGeometry(rt,rb,h,n),x,y,z,c,m,rx,ry,rz)
 }
 function beam(a,b,r,c,m=0,n=6,top=r){
   const p=V(...a),q=V(...b),g=new T.CylinderGeometry(top,r,p.distanceTo(q),n,1,true)
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),q.clone().sub(p).normalize()))
   add(g,...p.lerp(q,.5).toArray(),c,m)
 }
 function rope(a,b,r,fall,c,m=0,n=9){
   const p=V(...a),q=V(...b),mid=p.clone().lerp(q,.5);mid.y-=fall
   add(new T.TubeGeometry(new T.CatmullRomCurve3([p,mid,q]),n,r,4),0,0,0,c,m)
 }
 function group(x,y,z,rot,fn,s=1){
   const start=bag.length;fn()
   for(let i=start;i<bag.length;i++)bag[i].scale(s,s,s).rotateY(rot).translate(x,y,z)
 }
 function mesh(){
   const g=mergeGeometries(bag)
   bag.forEach(x=>x.dispose());bag.length=0
   return new T.Mesh(g,material)
 }
 return {add,box,egg,beam,pole,rope,group,mesh}
}
export const pine=0x3d7161,ink=0x352837,wood=0x995637,sun=0xffca61,red=0xd64429,cream=0xffedbd,blue=0x234366
export function torii(b,x,y,z,size,angle=0){
 const {group,pole,box}=b
 group(x,y,z,angle,()=>{
   for(const k of [-1,1]){
     pole(k*1.61,2.1,0,.204,.158,4.44,0xe94429)
     pole(k*1.61,.43,0,.244,.225,.9,ink)
     pole(k*1.61,.86,0,.237,.239,.087,sun)
     box(2.52*k,4.59,0,1.38,.18,.6,ink,0,0,0,k*.13)
   }
   box(0,3.37,0,4.86,.244,.237,red);box(0,4.18,0,5.72,.26,.38,red)
   box(0,4.41,0,5.99,.19,.48,ink);box(0,3.79,.135,.56,.72,.108,sun)
   box(0,3.79,.212,.495,.654,.084,blue)
   b.rope([-1.6,3.14,0],[1.6,3.14,0],.049,.48,0xdcb078)
   for(let i=-2;i<3;i++)box(i*.51,2.47+.07*i*i,0,.12,.39,.04,cream,0,0,0,.17)
 },size)
}
export function bough(b,x,y,z,size,kind,angle=0){
 for(let j=0;j<3;j++){
   const g=new T.PlaneGeometry(1.87*size,1.51*size,3,3),p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const u=p.getX(i)/size,v=p.getY(i)/size
     p.setZ(i,(.29-u*u*.32-v*v*.21)*size)
   }
   g.computeVertexNormals()
   b.add(g,x,y+j*.053*size,z,0xffffff,10+kind,-.27-j*.24,angle+j*2.09,.05*Math.sin(x+j))
 }
}
export function tree(b,x,y,z,sz,r,blossom=false){
 const {group,beam}=b
 const tilt=r()*.83-.415,species=blossom?2:Math.abs(Math.floor(tilt*37))%3
 const kind=blossom?2:species===2?3:species
 group(x,y,z,r()*tau,()=>{
   beam([0,-.24,0],[-tilt*.22,.68,0],.166,0x584333,0,8,.105)
   beam([-tilt*.22,.68,0],[tilt,2.36,0],.113,0x604233,0,8,.023)
   for(let j=0;j<8;j++){
     const a=j*2.4,d=.84*(1-j/9),u=tilt+d*Math.cos(a),v=d*Math.sin(a),h=1.14+j*.193
     const branch=[u*.72,h*.81,v*.8]
     beam([tilt*(h*.47-.34),h*.61,0],branch,.057,0x4b3d33,0,5,.038)
     beam(branch,[u,h,v],.042,0x6d5141,0,5,.015)
     bough(b,u,h,v,.78+r()*.44,kind,a)
   }
 },sz)
}
export function lantern(b,x,y,z,k=1){
 b.egg(x,y,z,.184*k,.265*k,.184*k,0xff5630,5,14)
 for(const sign of [-1,1])b.pole(x,y+sign*.23*k,z,.124*k,.124*k,.065*k,ink,0,8)
 b.pole(x,y-.36*k,z,.024*k,.039*k,.201*k,sun)
}
