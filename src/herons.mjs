import * as T from 'three'
import {brush,pi,tau,cream,ink,V} from './brush.mjs'
import {ease,clamp,arc} from './world.mjs'
const white=0xfdf0cd,ice=0xb7cacc
// A long-legged reef egret folds its neck into the shoulder in flight.
// The outer primaries flex separately from the upper wing.
function egret(mat){
 const root=new T.Group(),b=brush(mat)
 b.egg(0,0,.032,.159,.175,.319,white,0,15,.23)
 for(let i=-3;i<=3;i++)b.egg(i*.028,.058,-.206,.042,.036,.24,ice,0,8,-.16,.07*i)
 root.add(b.mesh())
 const throat=brush(mat)
 const vertebrae=[[0,.031,.209],[0,.132,.255],[0,.236,.197],[0,.33,.133],[0,.429,.162],[0,.506,.238]]
 for(let i=0;i<vertebrae.length;i++){
   const p=vertebrae[i],r=.096-i*.009
   throat.egg(...p,r,r,r,white,0,10)
   if(i)throat.beam(vertebrae[i-1],p,r+.009,white,0,9,r)
 }
 throat.egg(0,.537,.293,.084,.083,.129,white,0,14)
 throat.beam([0,.545,.156],[0,.512,-.072],.028,ice,0,6,.004)
 throat.beam([0,.523,.374],[0,.499,.647],.036,0xf4a72b,0,8,.002)
 for(const j of [-1,1]){
   throat.egg(j*.074,.557,.326,.019,.019,.018,0xea9923)
   throat.egg(j*.085,.557,.326,.013,.013,.013,ink)
 }
 const neck=throat.mesh();root.add(neck)
 const wings=[],tips=[]
 for(const sign of [-1,1]){
   const wing=brush(mat),feathers=brush(mat)
   wing.egg(.17*sign,.016,-.035,.279,.058,.184,white,0,13)
   for(let i=0;i<7;i++){
     wing.egg((.052+i*.057)*sign,0,-.137,.052,.034,.214-i*.007,i%2?white:ice,0,8,-.08,-.21*sign)
     const a=(.21+i*.145)*sign
     feathers.egg(.176*Math.sin(a),-.022,.019-.202*Math.cos(a),.062,.026,.291-i*.005,i>4?white:ice,0,9,-.08,-a)
   }
   const W=wing.mesh(),T=feathers.mesh()
   T.position.set(.381*sign,0,.007);W.add(T)
   W.position.set(.101*sign,.059,.049);root.add(W)
   wings.push(W);tips.push(T)
 }
 const legs=brush(mat)
 for(const j of [-1,1]){
   legs.beam([j*.054,0,0],[j*.061,-.225,-.053],.013,ink)
   legs.beam([j*.061,-.225,-.053],[j*.065,-.473,.006],.012,ink)
   for(let i=-1;i<2;i++)legs.beam([j*.065,-.473,.006],[j*.065+i*.061,-.479,.132],.01,0xf19726)
 }
 const L=legs.mesh();root.add(L)
 return {root,move(t,lift,look,quiet){
   const beat=Math.sin(9*t),wind=quiet?beat*.24:beat
   neck.rotation.x=-lift*.41+.034*Math.sin(3*t)
   neck.rotation.y=look*(1-lift)
   neck.scale.y=1-.58*lift+.023*Math.sin(t*2)
   L.rotation.x=lift*1.37
   for(let j=0;j<2;j++){
     const sign=j*2-1
     wings[j].rotation.set(0,sign*1.19*(1-lift),sign*(-.31*(1-lift)+lift*(.21+.793*wind)),'YZX')
     tips[j].rotation.z=sign*(.23+.47*Math.sin(t*9-.63))*lift
   }
 }}
}
export function herons(group,mat){
 const list=Array.from({length:3},()=>egret(mat))
 const spots=[[-2.57,.621,1.79],[-7.74,.621,-.14],[-7.74,.621,1.79]]
 for(const b of list)group.add(b.root)
 return (s,a,quiet)=>{
   const h=s.scare?.id===a.id?s.scare:null
   list.forEach(({root,move},j)=>{
     const [x,y,z]=spots[j],u=s.t-(h?.at??-99)-j*.207
     const back=s.t-(h?.back??-99)-j*.38
     const air=h&&h.at>0?ease(0,1.86,u)*(h.away?1:1-ease(.1,3.4,back)):0
     const lift=h&&h.at>0?ease(-.03,.41,u)*(h.away?1:1-ease(2.71,3.65,back)):0
     const a0=u*(.59+.035*j)+j*.5
     const heading=-2.53+j*.99
     const pitch=air*(.76*Math.sin(1.94*u)+.16*Math.cos(8*u))
     const approach=Math.hypot(group.position.x+x,group.position.z+z)
     const duck=1-ease(1.49,3.35,approach)
     root.position.set(x+air*(5.8*Math.sin(a0)-1),y+.474+air*(3.89+j*.66)+pitch+lift*.28,z+air*(5.36+4.79*Math.cos(a0)))
     const takeoff=heading+arc(heading,j*.5+pi/2)
     const flying=takeoff+Math.max(0,u)*(.59+.035*j)
     const rest=flying+arc(flying,heading)
     const turn=u<2?heading+(flying-heading)*lift:flying+(rest-flying)*(1-lift)
     root.rotation.set(-.18*lift,turn,air*.34)
     move(u,clamp(Math.max(lift,air)),.224*Math.sin(s.t*1.83+j)+.61*duck,quiet)
   })
 }
}
