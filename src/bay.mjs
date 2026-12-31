import {porch} from './garden.mjs'
import {fork} from './neighbours.mjs'
import {keepsake} from './keepsakes.mjs'
import {beacon} from './beacon.mjs'
import {paths,rooms} from './harbour.mjs'
import {details,mooring,stoneLamp,meadow} from './street.mjs'
import * as T from 'three'
import {brush,bough,tree,torii,lantern,wood,sun,red,cream,ink,blue,pi,tau} from './brush.mjs'
import {random} from './world.mjs'
const bark=0x653c32
function roof(b,w,d,y,rise,color=0xafcae0){
 const {box,beam}=b,angle=Math.atan2(rise,d*.5),slope=Math.hypot(d*.5,rise)
 for(const k of [-1,1]){
  // Curve the ends of each tiled roof and bring the rafters out with them.
  const g=new T.BoxGeometry(w,.152,slope,18,1,4)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.29*Math.pow(2*p.getX(i)/w,4))
  g.computeVertexNormals()
  b.add(g,0,y+rise*.5,k*d*.25,color,1,angle*k)
  box(0,y-.101,k*d*.5,w+.08,.154,.159,bark)
  box(0,y-.22,k*(d*.5-.11),w-.17,.112,.21,0xdf9a5a)
  for(const i of [-1,1]){
    beam([i*w*.5,y+.344,k*d*.5],[i*w*.5,y+rise+.34,0],.079,blue)
    beam([i*w*.5,y+.158,k*d*.5],[i*w*.5,y+rise+.16,0],.106,cream)
  }
  for(const sign of [-1,1]){
    const x=sign*(w/2-.24)
    beam([x,y+rise+.1,0],[x+sign*.33,y+rise+.46,0],.102,ink)
    b.egg(x+sign*.33,y+rise+.47,0,.092,.143,.092,0xd19b55)
  }
  for(let x=-w/2+.21;x<w/2;x+=.36){
   beam([x,y-.102,k*(d*.5-.28)],[x,y-.109,k*(d*.5+.044)],.048,wood)
  }
 }
 beam([-w*.52,y+rise+.085,0],[w*.52,y+rise+.085,0],.14,blue,0,9)
}
function house(b,r,index){
 const {box,pole,beam}=b,h=r()>.46?5.15:3.51,w=4.3+r()*1.13,d=4.66
 const accent=[0xe14b2e,0x226975,0x30436c,0xe7a342,0x654064][index%5]
 box(0,h/2,0,w,h,d,0xffefdb,3)
 box(0,.53,.01,w+.04,1.13,d+.077,0xca9777,2)
 for(const k of [-1,1]){
   for(const x of [-w/2,0,w/2])box(x,h/2,k*d/2,.154,h,.184,bark)
   for(const y of [.22,2.52,h-.16])box(0,y,k*d/2,w,.17,.18,bark)
   box(k*w/2,h/2,0,.22,h,.22,wood)
   for(const x of [-w/4,w/4]){
    const z=k*(d/2+.046)
    box(x,1.33,z,w*.405,2.19,.07,ink)
    box(x,1.48,z+k*.061,w*.377,1.76,.066,0xffbe68,8)
    for(let i=-3;i<=3;i++)box(x+i*w*.05,1.5,z+k*.105,.041,1.82,.052,bark)
    for(let y of [.67,1.57,2.33])box(x,y,z+k*.109,w*.402,.054,.062,bark)
    if(h>4){
     box(x,3.67,z,1.66,1.46,.134,ink)
     box(x,3.67,z+k*.094,1.47,1.26,.045,0xffcb86,8)
     for(let i=-2;i<=2;i++)box(x+i*.284,3.67,z+k*.134,.049,1.37,.059,bark)
     box(x,3.71,z+k*.146,1.6,.066,.049,bark)
     box(x,2.93,z+k*.18,1.83,.128,.48,bark)
    }
   }
 }
 roof(b,w+1.01,d+.96,h,.96+r()*.57,index%4===1?0xffba8a:0xbdd9ec)
 details(b,index,w)
 box(0,2.64,2.79,w+.29,.143,1.21,0xd4d4d1,1,.19)
 for(let i=-3;i<=3;i++){
  box(i*.54,2.254,3.12,.519,.421+.077*r(),.036,accent,7)
  if(i%2===0)pole(i*.54,2.246,3.151,.085,.085,.025,cream,0,12,pi/2)
 }
 for(const k of [-1,1]){
  lantern(b,k*(w*.48),2.23,3.06,1.37)
  box(k*w*.48,1.26,3.01,.098,2.51,.099,bark)
  for(let j=0;j<3;j++)box(k*(w*.44),.22+.315*j,3.72,.63,.29,.61,0xcf976e,2)
 }
 box(w*.34,h+.42,-1,.59,1.22,.58,0xddccb4,4)
 box(w*.34,h+1.08,-1,.75,.19,.73,blue)
}
export function harbour(mat){
 const b=brush(mat),{box,beam,pole,rope,egg,group}=b,r=random(831)
 // Two hillside streets frame an unobstructed canal.
 for(const side of [-1,1]){
  for(let j=-3;j<=3;j++){
   const z=j*6.87,x=side*(15.34+r()*.68)
   box(x,-.24,z,8.35,2.21,6.94,0xbfcacc,4)
   if(j!==-1&&!(side===-1&&j===-2)){
     group(x,.92,z,-side*pi/2,()=>house(b,r,j+4+(side<0?3:1)))
   }
   if(j===-2&&side===-1){
     group(-15.7,.92,z,pi/2,()=>house(b,r,5),1.15)
   }
   if(j===-3||j===1)mooring(b,x-side*5.45,z+1.5,side)
   const back=x+side*7.72
   box(back,1.77,z,8.48,5.31,6.99,0xe2d9ca,4)
   if(j%3!==0)group(back,4.42,z,-side*1.49,()=>house(b,r,Math.abs(j)+1))
   tree(b,back-side*2.75,4.4,z+2.45,2.1,r,j===1||j===-2)
   egg(back+side*5.3,-.45,z,6.52,8+r()*6,6.5,0x568460,6,10)
   tree(b,back+side*5.61,8.3,z,2+r()*2,r)
   bough(b,back+side*3.44,8.5,z,4.5,0,j*1.19)
  }
  // Keep the cable posts off the route between the shop doors and the bridge.
  // Suspend each paper lantern from the same parabola as its cable.
  const p=side*5.03
  for(const z of [-18.12,-4.28]){
    pole(p,3.34,z,.104,.078,6.25,wood)
    pole(p,6.36,z,.16,.164,.112,sun)
    for(let j=0;j<5;j++)pole(p,5.92+j*.058,z,.123,.123,.043,cream)
    if(side===1){
      for(const sag of [1.32,1.74])rope([p,6.18,z],[-p,6.18,z],.017,sag,ink,0,32)
      for(let n=-4;n<=4;n++){
        const x=n*1.05,y=6.18-1.74*(1-(x/p)**2)
        beam([x,y,z],[x,y-.19,z],.013,wood)
        lantern(b,x,y-.36,z,.9)
      }
    }
  }
 }
 paths(b,r);rooms(b,roof)
 const launch=brush(mat)
 // The boat rests on the tiled boathouse. The eaves dip toward the channel.
 launch.box(0,1.58,15,11.71,4.51,10.41,0xe2be9c,2)
 launch.group(0,0,15,0,()=>roof(launch,12.19,10.74,3.88,1.26))
 for(let j=-8;j<=8;j++){
  const x=j*.686
  launch.beam([x,5.21,15],[x,3.95,9.61],.063,0x456486)
 }
 for(const k of [-1,1]){
   pole(k*4.19,6.51,11.32,.061,.048,6.81,wood)
   rope([k*4.19,9.84,11.31],[k*7.48,6.15,4.1],.021,.95,bark)
   for(let i=0;i<4;i++)lantern(b,k*(4.52+i*.63),8.99-i*.96,10.61-i*1.31,1.03)
 }
 box(-15.1,1.36,-25.4,9.7,5.86,5.3,0xbdb6b1,4)
 torii(b,-15.1,4.2,-25.2,1.95,.31)
 tree(b,-19,4.1,-24,2,r,true)
 const town=b.mesh(),ramp=launch.mesh()
 town.add(ramp);town.userData.ramp=ramp
 return town
}
function landing(b,a,r){
 const {box,beam,pole,egg,rope,group}=b,R=a.size,Z=R*.52
 const len=R+3.65-R*.42,n=Math.ceil(len/.31)
 const height=u=>.85+2.15*u
 for(let j=0;j<=n;j++){
   const u=j/n,z=R+3.65-u*len,y=height(u)
   box(0,y-.075,z,2.36,.14,len/n*.97,0xefbd8c,2)
   for(const k of [-1,1]){
     if(k<0&&Math.abs(z-fork(a))<1.25)continue
     if(j%5===0){
       pole(k*1.19,y*.5,z,.076,.072,y+2.04,0x6d3924)
       pole(k*1.19,y+.91,z,.081,.082,.108,sun)
       if(j+5<=n&&(k>0||z<fork(a)-1.25||z-5*len/n>fork(a)+1.25))rope([k*1.19,y+.82,z],[k*1.19,height((j+5)/n)+.82,z-5*len/n],.029,.16,0xe7ba71)
       if(j%10===0)lantern(b,k*1.19,y+1.12,z,.82)
     }
   }
 }
 const y=height((R+3.65-Z)/len)
 keepsake(b,a.type,y,Z)
 for(const k of [-1,1]){
   box(k*1.19,y+1.68,Z,.183,3.46,.187,red)
   box(k*1.19,y+.54,Z,.243,1.21,.243,ink)
   box(k*1.19,y+1.1,Z,.247,.066,.247,sun)
   lantern(b,k*1.46,y+2.87,Z,1.34)
 }
 box(0,y+3.28,Z,3.55,.24,.31,bark)
 group(0,y+3.48,Z,0,()=>roof(b,3.9,1.63,0,.47))
 pole(0,y+3,Z,.073,.066,.57,ink)
 pole(0,y+2.52,Z,.426,.291,.66,0xa97432,26,24)
 egg(0,y+2.83,Z,.296,.198,.296,0xc49955,26,16)
 for(let j=0;j<20;j++){
   const a=tau*j/20
   for(const h of [.31,.39])egg(Math.cos(a)*.373,y+2.17+h,Z+Math.sin(a)*.373,.029,.031,.029,0xb89550,26,6)
 }
 for(let k of [0,.065,.443,.52])pole(0,y+2.18+k,Z,.459-k*.207,.461-k*.207,.044,sun,0,20)
 egg(0,y+2.07,Z,.087,.145,.087,ink,44)
 beam([0,y+2.04,Z],[0,y+1.15,Z],.041,0xe4b161,44)
 for(let i=0;i<14;i++)pole(0,y+1.2+i*.056,Z,.045,.045,.019,0xb47d44,44,9,.28)
 pole(0,y+1.1,Z,.083,.044,.33,red,44)
 for(let j=-4;j<=4;j++)beam([0,y+1.18,Z],[.017*j,y+.782,Z+.025*Math.sin(j)],.014,red,44,4)
 for(const k of [-1,1]){
   stoneLamp(b,1.91*k,2.37,Z+.91)
   stoneLamp(b,1.86*k,1.92,Z+R*.243)
   for(let j=0;j<9;j++)bough(b,k*(1.99+r()),2.49-j*.08,Z+j*.49,.59+r()*.37,j%4,j*1.1)
 }
 for(let i=0;i<125;i++){
  const ang=r()*tau,q=R*(.49+r()*.235),x=Math.cos(ang)*q,z=Math.sin(ang)*q
  if(z>0&&Math.abs(x)<1.6)continue
  const h=1.24+1.79*Math.sqrt(Math.max(0,1-(x/(R*.88))**2-(z/(R*.85))**2))
  beam([x,h-.03,z],[x+.054,h+.237,z],.023,0x47753f)
  egg(x+.054,h+.245,z,.095,.073,.089,[0xffc749,0xf59869,0xffeac5][i%3],0,5)
 }
}
export function landform(mat,a){
 const b=brush(mat),{egg,box,beam,pole,group}=b,r=random(a.seed),R=a.size
 // Clues to the interior are visible even while the island is airborne.
 const turf=[0x768550,0xd9a947,0x948254,0x337b74,0xcde7ef][a.type]
 const rock=[0x946e53,0x9f7445,0x764b5d,0x315768,0x5f799d][a.type]
 const local=random(a.seed^117)

 egg(0,-.32,0,R,3.16,R*.95,rock,6,15)
 egg(0,1.24,0,R*.88,1.79,R*.85,turf,6,14)
 pole(0,-2.71,0,R*.19,R*.91,6.6,rock,4,12)
 for(let i=0;i<23;i++){
  const u=i/23*tau,x=Math.sin(u),z=Math.cos(u),h=2.5+r()*7.1
  if(z>0&&Math.abs(x*R)<3.7)continue
  pole(.81*R*x,-h/2+.92,.81*R*z,.53+r(),1.57+r(),h,rock,4,6)
  egg(.8*R*x,1.09,.8*R*z,1.76,.92+r(),1.61,turf,6,7)
  if(a.type===4){
    const slope=local()*2+.82
    pole(x*R*.844,1+slope/2,z*R*.824,1.35,.045,slope,0xd6faff,15,5,0,u)
    pole(x*R*.84,-h*.57,z*R*.81,.026,1.03,h+2,0x89bad8,15,6)
  }else if(a.type===3){
    const m=x*R*.842,n=z*R*.832
    for(let j=0;j<5;j++){
      const d=(j-2)*.387,top=1.89+local()*2
      beam([m,1.1,n],[m+d,top,n+.2],.085,j%2?red:0xea8651)
      egg(m+d,top,n+.2,.106,.144,.121,0xffb767,14)
    }
  }else if(a.type===1){
    for(let j=0;j<11;j++){
      const X=x*R*.887+local()*1.43,Z=z*R*.78+local(),Y=1.91+local()
      beam([X,1.1,Z],[X+.21,Y,Z],.019,0xbb8339,18)
      egg(X+.21,Y,Z,.055,.241,.061,0xffdd78,18,6)
    }
  }else bough(b,.881*R*x,1.76,.873*R*z,1.154+r()*.91,i%4===0?1:3,u)
  if(i%2===0){
    b.rope([x*R*.92,1.3,z*R*.92],[x*.76*R,-h-.7,z*R*.73],.065,.28,0x377047)
    if(a.type===2){lantern(b,x*.78*R,-h*.65,z*.78*R,1.73)}
   if(a.type===4||a.type===3)continue
   bough(b,.922*R*x,-.45,.928*R*z,1.64,3,u)
    bough(b,.908*R*x,-1.84,.914*R*z,1.08,3,u)
    bough(b,.895*R*x,-2.71,.901*R*z,.73,3,u)
  }
 }
 for(let i=0;i<11;i++){
   const u=i*2.398,q=(.48+.21*r())*R
   if(Math.cos(u)>0&&Math.abs(Math.sin(u)*q)<2.97)continue
   if(a.type===0||a.type===2||a.type===1&&i%3===0)tree(b,Math.sin(u)*q,2,Math.cos(u)*q,.75+r()*1.22,r,a.type===2||i%6===1)
 }
 if(a.type===0){
  for(let j=0;j<3;j++){
    const w=5.23-j*.99
    box(0,4.24+j*2.9,0,w,2.93,w,0xffdca1,3)
    for(const sx of [-1,1])for(const sz of [-1,1])pole(sx*w/2,4.25+j*2.9,sz*w/2,.175,.14,3.11,red)
    for(const side of [-1,1])for(const face of [0,pi/2]){
     group(0,3.99+j*2.90,0,face,()=>{
       box(0,0,side*(w*.5+.018),w*.812,1.94,.097,ink)
       box(0,0,side*(w*.5+.084),w*.741,1.77,.076,0xffb567,23)
       for(let k=-4;k<=4;k++)box(k*w*.086,0,side*(w*.5+.154),.054,1.83,.052,bark)
       for(let k of [-1,0,1])box(0,k*.63,side*(w*.5+.154),w*.8,.064,.061,wood)
       box(0,-.99,side*w*.5,w+.75,.184,1.38,red)
       for(let k=-5;k<=5;k++)box(k*w*.094,-.583,side*(w*.5+.586),.06,.71,.065,red)
       box(0,-.215,side*(w*.5+.586),w+.55,.082,.098,bark)
     })
    }
    roof(b,w+2.4,w+1.6,5.3+j*2.9,1.31)
    for(let k=-2;k<=2;k++)lantern(b,k*w*.225,5+j*2.9,w*.5+.53)
  }
  pole(0,13.35,0,.17,.024,3.21,sun)

 }else if(a.type===4){
  beacon(b)
  for(let i=0;i<3;i++)b.add(new T.TorusGeometry(4.1+i*.6,.056,5,48),0,15.3,0,0xffcd71,15,1.14+i*.52,i*.78)
 }else if(a.type===1){
  group(-1,2.74,0,.49,()=>house(b,r,1),.92)
  for(let i=0;i<3;i++){
   const x=-4.4+i*4.54,h=7.4+r()*3
   pole(x,h/2+2.4,-2.76,.66,.26,h,0xf7deba)
   for(let j=0;j<4;j++){
     const ang=j*pi/2+.33*i
     // Hub coordinates are encoded in the paint selector for the wind shader.
     const motor=50+i*16+h
     box(x+1.41*Math.cos(ang),2.42+h+1.41*Math.sin(ang),-2.13,2.77,.49,.082,i===1?red:cream,motor,0,0,ang)
     box(x+1.365*Math.cos(ang),2.42+h+1.365*Math.sin(ang),-2.01,2.93,.087,.093,bark,motor,0,0,ang)
     for(let n=0;n<6;n++){
       const d=.5+n*.405;box(x+d*Math.cos(ang),2.42+h+d*Math.sin(ang),-2.067,.044,.56,.042,wood,motor,0,0,ang)
     }
   }
   egg(x,2.4+h,-2.04,.31,.31,.22,sun)
  }
 }else if(a.type===2){
  tree(b,0,2.56,0,5.12,r,true)
  for(let i=0;i<24;i++){
   const x=r()*11-5.5,z=r()*9-4.5,h=r()*4+6
   beam([x,h,z],[x,10.87,z],.026,bark);lantern(b,x,h,z,1.4)
  }
 }else{
  for(let i=-1;i<1;i++)torii(b,0,2.47,i*R*.42,2.15-i*.57)
  for(let i=0;i<8;i++)egg(r()*6-3,3,r()*9-4.5,1,1.85,1,0x7a7b77,4)
 }
 meadow(b,R,a.seed)
 landing(b,a,r)
 porch(b,a)
 return b.mesh()
}
