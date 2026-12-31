import * as T from 'three'
import {brush,lantern,ink,cream,wood,red,blue,sun,pi,tau,bough,tree,torii,V} from './brush.mjs'
import {stoneLamp} from './street.mjs'
import {DECK,SPAN,bridgeY,WEST} from './quay.mjs'
const cedar=0x78432c,walnut=0x472c2c,brass=0xc08b49,clay=0x996048,celadon=0x96bdb2,indigo=0x2b5368

function vessel(b,x,y,z,size,color,style=0){
 // Profiles go from the foot over a turned bead and back down inside the rim.
 const forms=[
 [[0,0],[.055,0],[.055,.017],[.07,.022],[.089,.093],[.084,.098],[.078,.096],[.06,.034],[0,.026]],
 [[0,0],[.061,0],[.061,.018],[.091,.027],[.145,.118],[.16,.198],[.145,.284],[.081,.327],[.068,.39],[.084,.392],[.084,.421],[.055,.421],[.055,.36]],
 [[0,0],[.09,0],[.12,.024],[.173,.08],[.198,.173],[.175,.225],[.11,.247],[.102,.232],[.099,.21]],
 [[0,0],[.079,0],[.082,.044],[.136,.136],[.217,.182],[.23,.212],[.222,.224],[.202,.215],[.123,.157],[.066,.07],[0,.056]]]
 const g=new T.LatheGeometry(forms[style].map(([a,h])=>new T.Vector2(a*size,h*size)),18)
 b.add(g,x,y,z,color)
 const [r,h]=forms[style][[4,10,6,5][style]]
 b.add(new T.TorusGeometry(r*size,.006*size,4,18),x,y+h*size,z,style===1?brass:indigo,0,pi/2)
 if(style===0)b.pole(x,y+.081*size,z,.071*size,.071*size,.002,0x905122)
}
export function kettle(b,x,y,z){
 const {pole,add,egg,beam}=b
 vessel(b,x,y,z,1.54,0x3b4445,2)
 pole(x,y+.382,z,.177,.107,.063,ink,0,16)
 egg(x,y+.44,z,.054,.037,.054,brass)
 add(new T.TorusGeometry(.224,.019,7,24,pi),x,y+.334,z,0x352f33)
 for(let i=0;i<14;i++){
   const a=.94+i*.097
   egg(x+.224*Math.cos(a),y+.334+.224*Math.sin(a),z,.026,.026,.024,0xcc9e68,0,6)
 }
 beam([x+.21,y+.19,z],[x+.412,y+.325,z],.072,ink,0,11,.043)
 beam([x+.41,y+.325,z],[x+.448,y+.402,z],.043,ink,0,11,.053)
 pole(x+.447,y+.402,z,.043,.043,.006,0x171e23)
}
function tableware(b){
 const {box,pole,egg,beam,add}=b
 box(0,.47,-.96,4.66,.916,.826,0xd4a575,2)
 box(0,.965,-.96,4.96,.123,1.16,0xf8c697,2)
 box(0,1.038,-.765,4.68,.024,.68,0x465657)
 for(const x of [-1.71,1.69]){
  pole(x,.36,.234,.091,.067,.68,cedar)
  pole(x,.659,.234,.291,.291,.082,0x895339,2)
  egg(x,.729,.234,.276,.074,.266,0xb94836)
  for(let i=0;i<4;i++)beam([x,.43,.234],[x+.277*Math.sin(i*pi/2),.032,.234+.277*Math.cos(i*pi/2)],.033,bark)
 }
 box(-.16,1.078,-.758,1.084,.067,.471,walnut)
 for(let i=-1;i<=1;i++)vessel(b,-.14+i*.319,1.112,-.742,1.2,i===0?cream:celadon)
 vessel(b,-1.685,1.052,-.81,1.49,0xf8deac,3)
 for(let j=0;j<4;j++)egg(-1.75+.103*j,1.297,-.768-.078*(j%2),.076,.067,.073,j%2?0xf09d31:0xffd995)
 for(const z of [-.597,-.633])beam([-1.9,1.37,z],[-1.32,1.36,z],.009,bark)
 pole(1,1.106,-.804,.38,.34,.112,0x37403b)
 pole(1,1.168,-.804,.264,.264,.026,0xef5425,5)

 for(let i=-3;i<=3;i++){
   const x=i*.816
   for(let j=0;j<3;j++){
     const y=.47+.717*j
     box(x,y,-2.6,.83,.068,.52,wood,2)
     if(j===2&&i%2===0){
       for(let h=0;h<4;h++)vessel(b,x,y+.034+h*.081,-2.62,.98,h%2?cream:blue,3)
     }else for(let k=0;k<2;k++){
       const col=[0x497879,0xbe805d,0x375064,0xd5c099][Math.abs(i+2*k+j)%4]
       vessel(b,x+k*.369-.17,y+.034,-2.61,.81+.28*((j+i+4+k)%3),col,1)
     }
   }
   box(x-.416,1.2,-2.6,.061,2.41,.512,cedar)
 }
 for(const x of [-2.93,2.93]){
   box(x,.277,1.053,.893,.074,1.58,0xc99c66,2)
   for(let i=-1;i<=1;i+=2)box(x,.124,1.053+i*.53,.703,.26,.132,wood)
   vessel(b,x,.319,1.26,1.31,cream);vessel(b,x,.319,.776,.94,blue,3)
 }
}
const bark=0x613920
function studio(b){
 const {box,pole,beam,egg,rope,add}=b
 box(0,.46,-.903,5.12,.911,.97,0xc19971,2)
 box(0,.96,-.86,5.34,.13,1.18,0xd2b99e,2)
 box(0,1.038,-.79,1.72,.014,.67,cream)
 for(let j=0;j<7;j++){
   const a=j*.897
   egg(.216*Math.cos(a),1.049,-.768+.205*Math.sin(a),.142,.005,.063,red,0,8,0,-a)
 }
 pole(0,1.06,-.758,.092,.092,.006,sun,0,13)
 for(let i=0;i<9;i++){
   const x=1.03+.128*i
   pole(x,1.061,-.616,.048,.058,.065,[red,blue,indigo,cream][i%4])
   if(i<5)beam([x,1.07,-.614],[x+.076,1.413,-.706],.012,wood)
 }
 for(let i=0;i<11;i++){
   const x=-2.73+i*.529,y=2.28+.32*Math.sin(i*3.49)
   beam([x,3.48,-1.985],[x,y,-1.985],.012,ink)
   lantern(b,x,y,-1.985,1.13)
 }
 for(let j=0;j<14;j++){
   const x=-2.63+j*.41
   const h=1.84+.32*Math.cos(j*1.7)
   pole(x,h*.5,-2.67,.147,.146,h,[cream,indigo,clay,red][j%4],0,12)
   pole(x,h+.013,-2.67,.086,.084,.013,walnut)
   pole(x,.76,-2.67,.15,.15,.122,0xd9a455)
 }
 for(let i=0;i<5;i++){
   add(new T.TorusGeometry(.274,.018,5,24),-1.51,1.084+i*.072,-.83,brass,0,pi/2)
 }
 for(let k=0;k<8;k++){
   const a=k*pi/4
   beam([-1.51+.273*Math.cos(a),1.078,-.83+.273*Math.sin(a)],[-1.51+.273*Math.cos(a),1.442,-.83+.273*Math.sin(a)],.011,wood)
 }
}
export function rooms(b,roof){
 const {box,group,beam,add,egg,pole}=b
 for(const side of [-1,1]){
   const tea=side<0
   group(side*13.4,DECK,WEST,-side*pi/2,()=>{
    const accent=tea?indigo:0x873531
    // Open middle bay between a pair of timber-and-paper sliding screens.
    for(let j=0;j<18;j++)box(0,-.052,2.99-j*.354,7.93,.11,.349,0xd9b18b,2)
    box(0,1.84,-3.21,8,3.73,.14,cream,3)
    for(const k of [-1,1]){
      box(k*3.95,1.84,0,.14,3.73,6.36,cream,3)
      for(const z of [-2.4,-.8,.8,2.4]){
        box(k*3.856,1.96,z,.057,1.81,1.43,0xeab981,23)
        for(let l=-2;l<=2;l++)box(k*3.81,1.96,z+.3*l,.084,1.93,.039,bark)
        for(let l=-2;l<=2;l++)box(k*3.81,1.96+l*.44,z,.079,.049,1.51,bark)
      }
      box(k*2.61,1.66,3.162,2.65,3.35,.12,0xc28f67,2)
      for(let j=0;j<2;j++){
        box(k*(1.935+1.34*j),1.72,3.253,1.215,2.18,.066,cream,23)
        for(let m=0;m<4;m++)box(k*(1.41+j*1.34+m*.336),1.72,3.31,.04,2.25,.086,bark)
      }
      for(let j=0;j<5;j++)box(k*2.61,.72+j*.491,3.323,2.58,.042,.074,bark)
      for(const x of [1.29,3.88])box(k*x,1.79,3.31,.17,3.67,.187,walnut)
      for(let i=0;i<3;i++){
        const x=k*(1.84+i*.77)
        box(x,2.597,3.697,.74,.889,.047,accent,7)
        pole(x,2.67,3.727,.137,.137,.013,cream,0,15,pi/2)
      }
      box(k*2.772,3.157,3.613,3.13,.078,.097,bark)
      beam([k*1.33,3.6,3.33],[k*1.33,3.1,4.27],.059,wood)
      lantern(b,k*1.38,2.76,4.08,1.46)
      for(let j=-1;j<2;j++)vessel(b,k*3.22,0,4.04+j*.41,1.18,j?clay:celadon,1)
      bough(b,k*3.22,.556,4.24,.632,tea?0:3,k)
      box(k*2.46,3.61,0,.18,.241,6.85,walnut)
    }
    for(let j=-2;j<=2;j++){
      box(0,3.65,1.58*j,8.6,.203,.197,bark)
      if(Math.abs(j)===1)for(const x of [-2,2]){
        beam([x,3.6,j*1.58],[x,2.59,j*1.58],.016,ink)
        lantern(b,x,2.47,j*1.58,1.29)
      }
    }
    box(0,3.23,3.46,8.37,.154,.71,wood,2)
    box(0,3.263,3.87,8.51,.19,1.58,0x89a3b9,1,.246)
    box(0,3.579,3.47,2.51,.53,.094,ink)
    add(new T.PlaneGeometry(.551,1.893),3.82,2.54,3.54,cream,tea?34:37)
    roof(b,8.94,7.72,3.89,2.25)
    if(tea)tableware(b);else studio(b)
   })
 }
}

export function paths(b,r){
 const {box,beam,pole,rope,group,add,egg}=b
 for(const side of [-1,1]){
   // A continuous boardwalk, with staggered board joints and iron fasteners.
   box(side*9,-.026,-4.46,7.4,1.61,36.21,0xa5a99a,4)
   for(let i=0;i<113;i++){
     const z=-22.29+i*.317
     const size=1.7+r()*2
     box(side*(5.11+size*.5),.848,z,size-.011,.144,.307,0xc39e74,2)
     box(side*(8.35+size*.5),.848,z,6.48-size,.144,.307,0xd8b694,2)
     if(i%2===0)pole(side*5.39,.925,z,.022,.022,.007,ink,0,6)
   }
   for(let j=0;j<=14;j++){
     const z=-21.66+j*2.36
     if(Math.abs(z-SPAN)<1.88||side<0&&Math.abs(z+2.15)<2.23)continue
     pole(side*5.14,.578,z,.135,.124,1.53,cedar)
     for(let n=0;n<4;n++)pole(side*5.14,1.1+.05*n,z,.155,.155,.039,0xcfad75)
     if(j%3===1)lantern(b,side*5.14,1.57,z,.96)
   }
   for(const z of [-20.7,-12.44,-1.7,3.61,11.66]){
     tree(b,side*9.47,.91,z,1.65+r()*.45,r,z===3.61||z===-12.44)
     for(let i=0;i<5;i++)bough(b,side*(9.7+r()),1.43,z+1.4*r()-.7,.73+r()*.52,3,r()*pi)
   }
   for(let i=0;i<6;i++){
     const x=side*5.21,z=-15.71+i*4.43
     pole(x,3.29,z,.077,.062,5.02,bark)
     if(i<5){
       rope([x,5.73,z],[x,5.73,z+4.43],.018,.68,ink)
       for(let j=1;j<5;j++)lantern(b,x,5.42-2.72*(j/5)*(1-j/5),z+j*.886,.79)
     }
   }
   stoneLamp(b,side*5.51,DECK,SPAN+1.8)
   stoneLamp(b,side*5.51,DECK,SPAN-1.8)
 }
 // Waterline access for the skiff at the west quay.
 for(let i=0;i<14;i++)box(-4.86,.84,-4.04+.296*i,1.29,.14,.282,0xeac69a,2)
 for(const z of [-4.18,-.065]){
   pole(-4.29,.44,z,.135,.129,1.46,bark)
   for(let k=0;k<4;k++)add(new T.TorusGeometry(.21,.027,6,18),-4.645,.935+.057*k,z,0xcca87c,0,pi/2)
 }
 // Vermilion footbridge. The same profile drives the walkable surface.
 for(let j=0;j<40;j++){
   const x=-5.8+(j+.5)*.29
   const slope=Math.atan2(bridgeY(x+.145)-bridgeY(x-.145),.29)
   box(x,bridgeY(x)-.092,SPAN,.287,.19,3.53,0xe6b493,2,0,0,slope)
 }
 for(const side of [-1,1]){
  const z=SPAN+side*1.7
  for(let j=-6;j<=6;j++){
    const x=j*.92,y=bridgeY(x)
    box(x,y+.424,z,.135,1.312,.139,red)
    pole(x,y+1.137,z,.143,.098,.149,ink,0,8)
    egg(x,y+1.231,z,.088,.13,.088,brass)
    if(j===6)continue
    for(const h of [-.27,.32,.931,1.008])beam([x,y+h,z],[x+.92,bridgeY(x+.92)+h,z],h<0?.186:.063,h>1?ink:red,0,8)
    for(let k=1;k<=3;k++)box(x+.23*k,bridgeY(x+.23*k)+.621,z,.048,.609,.061,red)
  }
 }
 // Handwritten votive tablets flank the place where lanterns are released.
 for(const x of [5.44,7.04])box(x,1.85,3.65,.124,1.98,.124,red)
 box(6.24,2.8,3.65,2.11,.152,.35,bark)
 for(let i=0;i<3;i++){
  const y=2.62-.33*i
  beam([5.44,y,3.65],[7.04,y,3.65],.016,wood)
  for(let j=0;j<6;j++){
   const x=5.61+j*.252
   box(x,y-.151,3.666,.19,.22,.023,0xf6c97f,7,0,0,r()*.24)
   box(x,y-.088,3.698,.046,.048,.023,red)
   for(let h=0;h<3;h++)box(x-.04+h*.039,y-.174,3.697,.012,.046+r()*.04,.012,bark)
  }
 }
}
