import * as T from 'three'
import {brush,ink,red,sun,cream,wood,blue,lantern,pi,tau,torii} from './brush.mjs'
import {random,clamp,ease,arc} from './world.mjs'
import {floorY} from './beyond.mjs'
import {hoop} from './places.mjs'
const jade=0x287171,brass=0xb27c39,iron=0x182839
function tram(mat,set,p){
 const motor=new T.Group();set.add(motor)
 const b=brush(mat),{box,pole,egg,beam}=b
 box(0,.745,0,8.11,1.02,2.32,0xa72a22)
 box(0,1.991,0,8.084,1.64,2.28,0xfce7a9,3)
 box(0,.233,0,8.31,.32,2.45,iron)
 box(0,2.849,0,8.36,.237,2.602,jade)
 box(0,2.997,0,7.33,.18,2.27,iron)
 for(let j=-4;j<=4;j++)box(j*.736,3.139,0,.38,.122,1.16,0x465166)
 for(const d of [-1,1]){
   for(const y of [.409,1.14,2.71])box(0,y,d*1.164,8.14,.081,.069,sun)
   for(let j=-4;j<=4;j++){
     const x=j*.858
     box(x,1.96,d*1.15,.812,1.21,.062,iron)
     box(x,1.976,d*1.187,.703,1.083,.042,j%2===0?0xffbc58:0xff893a,14)
     if(j%3!==2){
       egg(x,1.96,d*1.221,.139,.164,.051,0x553023)
       egg(x,1.59,d*1.216,.278,.232,.051,0x553023)
       if(j%3===1)pole(x,2.089,d*1.25,.233,.12,.105,iron)
     }
     box(x,2.243,d*1.248,.759,.048,.038,iron)
   }
   for(const s of [-1,1]){
     box(d*4.06,2.,s*.509,.106,1.205,.98,iron)
     box(d*4.13,2.,s*.509,.05,1.043,.87,0xffb554,14)
     egg(d*4.19,.762,s*.721,.074,.156,.165,cream,14,12)
     for(let j=0;j<2;j++){
       const x=s*(2.49+j*.696)
       pole(x,.21,d*1.022,.432,.432,.146,iron,0,15,pi/2)
       pole(x,.21,d*1.112,.213,.213,.073,brass,26,12,pi/2)
     }
   }
   beam([0,3.03,0],[d*1.21,4.07,0],.057,ink)
   beam([d*1.21,4.07,0],[0,4.96,0],.057,ink)
 }
 box(0,4.96,0,.082,.095,1.3,iron)
 const car=b.mesh()
 for(let j=0;j<3;j++){
   const m=j?car.clone():car;m.position.x=j*8.73;motor.add(m)
 }
 const sign=brush(mat)
 for(let i=0;i<2;i++){
   sign.pole(-10+i*20,3.65,-16.49,.13,.093,7.3,iron)
   sign.box(-10+i*20,6.46,-16.49,.779,1.81,.51,iron)
   sign.egg(-10+i*20,6.93,-16.19,.28,.28,.13,red,14,10)
 }
 const lights=sign.mesh();set.add(lights)
 return (s,q,t)=>{
   const age=s.t-q.finale
   const passed=q.bits&4
   const u=passed?(age<22?age:(age-22)%28):0
   // Arrival, a short station stop, and departure over the flooded streets.
   const x=passed?40-48*ease(0,5.2,u)-72*ease(8.33,14.71,u)+120*ease(17,21.85,u):39
   motor.position.set(x,1.27+.021*Math.sin(t*9),-19.48)
   lights.visible=!passed
   motor.visible=!passed||u<16||u>22
 }
}
export function carp(mat,colour){
 const b=brush(mat)
 // Carved silk head and articulated taper. Every colour patch wraps the flank.
 const g=new T.Group(),bones=[]
 b.egg(.14,0,0,.81,.68,.657,cream,0,22)
 b.egg(.239,.342,0,.653,.367,.583,colour,0,17)
 b.pole(.87,-.061,0,.303,.295,.14,0xc54023,0,20,0,0,pi/2)
 b.pole(.955,-.061,0,.24,.24,.027,0x6a2822,0,20,0,0,pi/2)
 for(const side of [-1,1]){
   b.egg(.351,.08,side*.563,.177,.201,.084,sun,14,16)
   b.egg(.388,.077,side*.633,.128,.138,.061,ink,0,14)
   b.egg(.443,.135,side*.677,.048,.049,.025,cream,14)
   b.rope([.83,-.19,side*.179],[.06,-.47,side*.933],.024,.25,sun)
 }
 g.add(b.mesh())
 let last=g
 for(let i=0;i<10;i++){
   const f=brush(mat),w=.681-.053*i
   f.egg(-.14,0,0,.482,w,w*.95,i%4===0?cream:colour,0,15)
   for(let j=0;j<14;j++){
     const a=j*tau/14+.118*(i%2)
     f.egg(-.12,w*Math.cos(a),w*.935*Math.sin(a),.198,w*.058,w*.206,(i*3+j)%7===0?cream:i%3===0?0xe28931:colour,17,7,a)
   }
   f.egg(-.1,w,0,.28,.18,.069,0xffc159,0,8,0,0,-.33)
   if(i===1)for(const d of [-1,1])f.egg(-.34,-.224,d*.76,.517,.087,.37,cream,0,12,0,d*.65,d*.11)
   if(i===9)for(const d of [-1,1])f.egg(-.512,.246*d,0,.711,.254,.113,colour,0,14,0,0,-d*.66)
   const m=f.mesh();last.add(m);m.position.x=-.34;bones.push(m);last=m
 }
 g.userData.swim=t=>bones.forEach((m,j)=>{m.rotation.y=.116*Math.sin(t-j*.56);m.rotation.z=.051*Math.cos(t-j*.49)})
 return g
}
function shoal(mat,set,p){
 const mount=carp(mat,0xe33316)
 set.add(mount)
 const fish=[0xf35729,0x237da4,0xe6ac34].map((c,i)=>{
   const m=carp(mat,c);m.scale.setScalar(2.31-i*.37);set.add(m);return m
 })
 return (s,q,t)=>{
   const u=s.t-q.entered
   mount.visible=!!q.hop
   if(mount.visible){
     const age=s.t-q.hop.at,f=ease(0,1.17,age)*(1-ease(7.67,8.8,age))
     mount.scale.setScalar(1.18*f)
     mount.rotation.y=pi/2-s.yaw
     mount.position.set(q.x+Math.sin(s.yaw)*.78*f,s.h-.72*f-.025,q.z-Math.cos(s.yaw)*.78*f)
     mount.userData.swim(t*3)
   }
   fish.forEach((m,i)=>{
     const free=i===2||!!(q.bits&1<<i)
     const start=q.released?.[i]??-80
     const f=free?ease(0,3.36,s.t-start):0
     const a=u*(.221+i*.025)+i*2.1
     const point=q.points[i+2],x=point.x,z=point.z
     m.position.set(x+(Math.sin(a)*17-x)*f,10+i*1.3+.85*Math.cos(a*4)+f*4,z-4+(-18+13*Math.cos(a)-z+4)*f)
     // Leave clear air around Mio and the moving chase camera. The
     // school peels away from the cradle, then flanks her at altitude.
     const flight=s.t-q.finale
     const escort=q.hop?ease(0,.93,flight)*(1-ease(7.43,8.8,flight)):0
     const side=i===1?-1:1
     const phase=t*.72+i*2.44
     const buffer=ease(1,7,m.position.z-q.z+8)*(1-ease(7,15,m.position.z-q.z))
     m.position.z-=buffer*f*(1-ease(5,15,Math.abs(m.position.x-q.x)))*12
     if(escort>0){
       m.position.x+=(q.x+side*(i===2?24:14)+Math.sin(phase)*2.1-m.position.x)*escort
       m.position.z+=(q.z-10.42+Math.cos(phase)*3.88-m.position.z)*escort
       m.position.y+=(s.h+2.32+1.89*Math.sin(phase)-m.position.y)*escort
     }
     m.rotation.set(.2*Math.sin(a*3),a*f+arc(a*f,side>0?pi:0)*escort,-.1+.148*Math.sin(a*2),'YXZ')
     m.userData.swim(3*t+i)
   })
 }
}
export function kit(mat,fur){
 const g=new T.Group(),b=brush(mat)
 b.egg(0,.358,.05,.247,.221,.398,fur,48,16)
 b.egg(0,.361,.286,.208,.206,.211,cream,48,14)
 for(const d of [-1,1])for(const j of [-1,1]){
   b.egg(d*.133,.17,j*.217,.081,.177,.088,0x63323a,0,10)
   b.egg(d*.133,.053,j*.217+.011,.079,.056,.095,cream,0,9)
 }
 g.add(b.mesh())
 const face=brush(mat)
 face.egg(0,0,0,.28,.231,.25,fur,48,17)
 face.egg(0,-.07,.16,.217,.118,.178,cream,48,15)
 face.egg(0,-.032,.329,.041,.033,.024,0x221830)
 for(const sign of [-1,1]){
   face.pole(.175*sign,.184,0,.111,.009,.337,fur,48,6,0,0,-.33*sign)
   face.pole(.175*sign,.19,.055,.076,.006,.229,0x663133,0,4,0,0,-.33*sign)
   face.egg(.123*sign,.02,.217,.033,.047,.028,ink,0,12)
   face.egg(.113*sign,.04,.24,.009,.013,.01,cream,14,6)
   face.egg(.197*sign,-.064,.126,.105,.059,.071,cream,48,9,0,0,.37*sign)
 }
 const head=face.mesh();head.position.set(0,.58,.325);g.add(head)
 const tail=brush(mat)
 tail.egg(0,.162,-.222,.131,.164,.303,fur,48,13,.574)
 tail.egg(0,.324,-.443,.113,.121,.19,cream,48,11,.612)
 const plume=tail.mesh();plume.position.set(0,.351,-.252);g.add(plume)
 g.userData.move=(t,w)=>{head.rotation.set(-.11+.1*Math.sin(t*2),.23*Math.cos(t*2.1),.16*Math.sin(t*1.69));plume.rotation.y=.77*Math.sin(t*3.3);g.rotation.x=w*.11*Math.cos(t*17)}
 return g
}
function family(mat,set,p){
 const foxes=[0xffe2af,0xed5c22,0xf66d2b].map((fur,i)=>{
   const m=kit(mat,fur)
   set.add(m);m.scale.setScalar(i===2?1.85:1.02);return m
 })
 return (s,q,t)=>{
   const home=q.points[4],together=!!(q.bits&4)
   foxes.forEach((m,i)=>{
     const a=q.points[i+2],k=i?1:-1
     const follow=i<2&&!!(q.bits&1<<i)&&!together
     const past=q.trail[i*11+7]||q
     const x=follow?past.x+.74*k:together&&i<2?home.x+1.24*k:a.x
     const z=follow?past.z+.11:together&&i<2?home.z-1.51:a.z-(i===2?2.33:1.45)
     const d=Math.hypot(q.x-x,q.z-z),b=follow?ease(.1,1.8,s.speed):0
     m.position.set(x,floorY(2,x,z)+.109*b*Math.abs(Math.sin(11*t)),z)
     m.rotation.y=d<5.4?Math.atan2(q.x-x,q.z-z):.24*Math.sin(t+i)
     m.userData.move(t+i*1.73,b)
   })
 }
}
function shrine(mat,set,p){
 const b=brush(mat)
 b.egg(0,0,0,3.48,1.833,2.97,0xd6432e,0,23)
 for(let i=-7;i<=7;i++)b.egg(i*.364,.8,2.169-.095*i*i,.227,.173,.261,0xffab43,0,9)
 b.pole(0,1.44,0,2.191,2.61,.66,0x384b49,4,10)
 torii(b,0,1.71,0,1.28,0)
 for(const d of [-1,1]){
   b.beam([d,1,1.91],[d*1.27,1.96,2.64],.176,0xc54a31)
   b.egg(d*1.27,2,2.66,.439,.578,.42,cream,0,15)
   b.egg(d*1.27,2,2.99,.247,.367,.175,ink,0,13)
   b.egg(d*1.27+.083,2.13,3.13,.078,.094,.072,cream,14)
   lantern(b,d*2.33,2.15,.19,1.97)
 }
 const giant=b.mesh();giant.scale.setScalar(1.73);set.add(giant)
 const legs=[]
 for(const d of [-1,1]){
   for(let j=0;j<4;j++){
     const l=brush(mat)
     l.beam([0,0,0],[d*2.28,1.11,0],.33,0xe64626,0,8,.244)
     l.egg(d*2.28,1.11,0,.29,.289,.29,0xfba942)
     l.beam([d*2.28,1.11,0],[d*3.49,-2.04,0],.246,0xfa6336,0,8,.045)
     const m=l.mesh();m.position.set(2.07*d,0,j*1.094-1.77);m.rotation.y=d*(j-1.5)*-.43;legs.push(m);giant.add(m)
   }
 }
 return (s,q,t)=>{
   const f=q.bits&4?ease(0,3,s.t-q.finale):.071*q.strikes
   const step=t*3.6
   giant.position.set(4.12*f*Math.sin(.43*t),.09+f*(3.62+.21*Math.sin(step)),-28+1.5*Math.cos(t*.5)*f)
   giant.rotation.z=.056*Math.sin(step)*f
   legs.forEach((m,i)=>{m.rotation.x=f*.29*Math.sin(step+i*2.17);m.position.y=f*.29*Math.max(0,Math.sin(step+i*pi))})
 }
}
function atlas(mat,set,p){
 const sun=brush(mat)
 sun.egg(0,0,0,2.07,2.07,2.07,0xffab35,14,28)
 for(let j=0;j<32;j++){
   const a=j*tau/32
   sun.beam([0,0,0],[3.2*Math.sin(a),3.2*Math.cos(a),0],.071,0xffc55a,14)
 }
 const centre=sun.mesh();centre.position.set(0,8.84,-21);set.add(centre)
 const planets=[]
 for(let i=0;i<5;i++){
   const m=brush(mat),r=4.6+i*1.19
   hoop(m,0,0,0,r,.061,brass,26)
   hoop(m,0,0,0,r+.181,.018,cream,14)
   m.egg(r,0,0,.57+i*.12,.57+i*.12,.57+i*.12,[0xdd6944,0xbafff4,0x8170bb,0xffc291,0x469cb2][i],15,19)
   if(i===3)hoop(m,r,0,0,1.58,.12,sun,14,1.2)
   for(let j=0;j<36;j++){
     const a=tau*j/36
     m.box(Math.sin(a)*r,Math.cos(a)*r,0,.054,.353,.051,sun,0,0,0,-a)
   }
   const orb=m.mesh();orb.position.copy(centre.position);planets.push(orb);set.add(orb)
 }
 return (s,q,t)=>{
   const age=s.t-q.finale,v=q.bits&4?ease(0,4,age):.04
   const turn=q.bits&4?Math.max(0,age-1.65)*v:0
   centre.rotation.z=t*.14
   planets.forEach((m,i)=>m.rotation.set(.32+1.02*i+.33*Math.sin(i+t*.68)*v,i*.33+turn*.19,i*1.28+turn*(.36+i*.04),'YXZ'))
 }
}
export function performance(mat,group,p){
 return [tram,shoal,family,shrine,atlas][p.k](mat,group,p)
}
