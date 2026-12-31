import * as T from 'three'
import {brush,tree,torii,bough,lantern,ink,sun,wood,blue,cream,red,pi,tau} from './brush.mjs'
import {random} from './world.mjs'
import {floorY} from './beyond.mjs'
const dark=0x163039,gold=0xc38d48,teal=0x167578,dusk=0x382344
export function hoop(b,x,y,z,r,w,c,m=0,rx=0,ry=0,rz=0){
 b.add(new T.TorusGeometry(r,w,5,44),x,y,z,c,m,rx,ry,rz)
}
function paths(b,p,r){
 const {k}=p
 const hues=[0xba7254,0xebbc73,0x528562,0x468880,0x93b8d5],c=hues[k]
 for(const {a,b:end,w} of p.paths){
   const dx=end.x-a.x,dz=end.z-a.z,d=Math.hypot(dx,dz),angle=Math.atan2(dx,dz)
   const n=Math.ceil(d/[.49,.46,.83,.88,.77][k])
   for(let j=0;j<=n;j++){
     const u=j/n,x=a.x+dx*u,z=a.z+dz*u,y=floorY(k,x,z)
     if(j*d/n<a.r-.33||(n-j)*d/n<end.r-.33)continue
     if(k===2){
       const size=w*.67
       b.pole(x,y-.082,z,size*.89,size,.161,j%2?0x537f72:0x386a4d,0,15)
       for(let q=0;q<8;q++)b.beam([x,y,z],[x+size*.91*Math.sin(q*.785),y,z+size*.91*Math.cos(q*.785)],.014,0xc6a45d)
     }else if(k===3){
       b.pole(x,y-.44,z,w*.68,w*.635,.87,j%2?0x578b80:0x6a9484,4,10)
     }else{
       b.box(x,y-.12,z,w+.07,.22,d/n+.044,c,k===4?4:2,Math.atan((floorY(k,x,z)-floorY(k,x+dx/n,z+dz/n))/(d/n)),angle)
       for(const sign of [-1,1]){
         const px=x+Math.cos(angle)*(w/2-.065)*sign,pz=z-Math.sin(angle)*(w/2-.065)*sign
         if(k===4)b.box(px,y+.002,pz,.052,.018,d/n+.036,0xffd276,14,0,angle)
         else if(j%3===0){
           b.pole(px,y-.24,pz,.063,.057,1.55,wood)
           b.pole(px,y+.58,pz,.087,.069,.106,gold)
           if(j%6===0)lantern(b,px,y+.78,pz,.59)
           if(j+3<=n&&k===1)b.rope([px,y+.513,pz],[px+dx*3/n,floorY(k,x,z+dz*3/n)+.513,pz+dz*3/n],.034,.133,cream)
         }
       }
     }
   }
 }
 for(const [i,{x,z,r:R}] of p.points.entries()){
   const y=floorY(k,x,z)
   if(k===0){
     const rows=Math.ceil(2*R/.291),w=2*R/rows
     for(let j=0;j<rows;j++){
       const Z=z-R+(j+.5)*w
       b.box(x,y-.106,Z,2*R,.209,w*.985,j%2?0xdba779:0xbe8556,2)
       for(const d of [-1,1])b.pole(x+d*(R-.38),y,Z,.026,.028,.009,ink,0,6)
     }
     for(const d of [-1,1]){
       b.box(x+d*(R-.224),y,z,.101,.009,2*R,0xffc569,15)
       b.box(x,y-.27,z+d*(R-.059),2*R+.09,.26,.135,0x443228)
       for(const f of [-1,1]){
         b.pole(x+f*(R-.22),y*.435,z+d*(R-.22),.144,.142,y+.55,wood)
         b.pole(x+f*(R-.22),y+.208,z+d*(R-.22),.17,.169,.086,gold)
       }
     }
     if(i!==1&&i!==4){
       const X=x+(x<0?-1:1)*(R-.54)
       for(let j=0;j<3;j++)b.box(X+(j-1)*.154,y+.453,z,.136,.076,1.862,0x953d29,2)
       for(const d of [-1,1])b.box(X,y+.24,z+.71*d,.42,.46,.091,dark)
       for(let j=0;j<3;j++){
         const Z=z+.87+j*.311
         b.box(X-.19,y+.272,Z,.563,.539,.244,[teal,0x805031,red][j],2)
         b.box(X-.19,y+.61,Z,.192,.094,.034,gold)
       }
     }
     continue
   }
   const tilt=Math.atan((floorY(k,x,z-1)-floorY(k,x,z+1))*.5)
   b.pole(x,y-.233,z,R*.966,R,.45,c,k===4?15:0,36,tilt)
   b.pole(x,y-.41,z,R*.616,R*.98,.335,k===4?0x5e829f:dark,4,28,tilt)
   if(k===1||k===4){
     b.pole(x,y-1.16,z,.67,R*.86,1.73,dark,4,12,tilt)
     for(let n=0;n<11;n++){
       const a=tau*n/11,h=1.16+r()*4.15
       b.pole(x+R*.592*Math.sin(a),floorY(k,x,z+R*.592*Math.cos(a))-.4-h/2,z+R*.592*Math.cos(a),.1,.58,h,k===4?0x83bbce:0x574333,4,6)
     }
   }
   if(k===4)for(let j=0;j<2;j++)hoop(b,x,y+.008,z,R-.112-j*.123,.037,j?gold:cream,j?0:15,pi/2+tilt)
   if(k===2){
     for(let j=0;j<19;j++){
       const a=j*2.398
       const X=x+Math.sin(a)*R*.94,Z=z+Math.cos(a)*R*.94
       b.beam([x,y-.003,z],[X,y-.003,Z],.017,0x90b761)
       b.egg(X,y-.033,Z,.47,.076,.493,0x538d51,6,10)
     }
     for(let j=0;j<76;j++){
       const a=r()*tau,h=r()*R
       b.egg(x+h*Math.sin(a),y+.012,z+h*Math.cos(a),.082,.013,.042,j%2?0xf98cb1:0xffc9bd,17,6,0,a)
     }
   }
   if(k===4)for(let j=0;j<24;j++){
     const a=j*tau/24
     b.box(x+(R-.38)*Math.sin(a),y,z+(R-.38)*Math.cos(a),.053,.023,j%3===0?.253:.093,k===3?0x8eeabb:gold,0,0,a)
   }
   if(k===1)for(let j=0;j<15;j++)b.egg(x+R*Math.sin(j*2.4),floorY(k,x,z+R*Math.cos(j*2.4))-.18,z+R*Math.cos(j*2.4),.726,.25,.73,0xc5832b,6,8)
   if(k===2||k===3)for(let j=0;j<11;j++){
     const a=tau*j/11
     b.egg(x+R*.878*Math.sin(a),y-.41,z+R*.878*Math.cos(a),.766,.391,.714,k===3?0x386863:0x467248,4,7)
   }
 }
}
function city(b,p,r){
 const {box,beam,pole}=b
 // Two brass rails over water, overhead catenary and a maintenance trestle.
 const Z=-19.5
 box(0,.654,Z,155,.39,3.3,0x353141,4)
 for(const s of [-1,1])box(0,1,Z+s*.799,153,.147,.128,0xc99058,26)
 for(let j=-84;j<=84;j++)box(j*.88,.876,Z,.221,.099,2.78,wood,2)
 for(let j=-6;j<=6;j++){
   const x=j*11.4
   pole(x,.16,Z,.64,.49,1.28,ink,4,10)
   pole(x,3.38,Z-1.91,.125,.096,7.1,0x312c36)
   box(x,6.44,Z-.96,.148,.18,2.89,0x332638)
   if(j<6)b.rope([x,6.34,Z],[x+11.4,6.34,Z],.036,.54,ink)
   for(let s of [-1,1])lantern(b,x+s*.68,6.,Z-1.61,.94)
 }
 for(let i=0;i<96;i++){
   const a=tau*(i+r()*.6)/96,R=36+r()*48,x=Math.sin(a)*R,z=Math.cos(a)*R
   const w=3.2+r()*6,h=5+r()**2*32
   box(x,h*.5-1,z,w,h,5.4,[0x5d3941,0x273244,0x604250][i%3],4)
   box(x,h-1,z,w+.53,.451,6.4,ink)
   box(x,h-.52,z,w*.65,.65,4.12,0x4e3742)
   for(let j=0;j<4;j++){
     const X=x+(j-1.5)*w*.31
     box(X,h/2-1,z-Math.sign(z)*2.79,.119,h,.14,dark)
   }
   if(i%2===0){
     pole(x+.262*w,h+.13,z,.46,.37,1.66,0x964735)
     box(x+.28*w,h*.42,z-Math.sign(z)*3.14,.947,Math.min(h*.61,6),.62,red)
     for(let j=0;j<4&&j<h*.49;j++)box(x+.28*w,h*.42+j-1,z-Math.sign(z)*3.52,.466,.17,.1,sun,14)
   }
   for(let n=1;n<h-2;n+=2.3)for(let l=-1;l<=1;l++)if(r()>.3)box(x-Math.sign(x)*(w*.5+.012),n,z+l*1.55,.063,.887,.74,r()>.72?0xff9851:0xffb676,14)
   if(i%4===0){pole(x,h+1,z,1.16,1.08,2.6,teal);pole(x,h+3,z,.057,.039,5.2,ink);b.egg(x,h+5.6,z,.167,.16,.167,red,14)}
   for(let n=1;n<h-2;n+=2.3)for(let l=-1;l<=1;l++)if(r()>.31)box(x+l*w*.28,n,z-Math.sign(z)*2.71,w*.157,.856,.11,r()>.3?0xffad45:0xff7554,14)
 }
 for(const sign of [-1,1]){
   const x=sign*6.4
   for(let j=0;j<3;j++){
     const z=-10-j*2.54
     pole(x,2.83,z,.129,.114,4.51,teal)
     box(x,5.12,z,5.72,.254,.22,0x285459)
     beam([x,3.75,z],[x+sign*1.62,5.16,z],.09,gold)
     lantern(b,x-sign*1.96,4.61,z,1.24)
   }
   box(x,5.34,-12.61,6.12,.21,7.62,0x1c3945,1)
   for(let j=-4;j<=4;j++)box(x+j*.67,5.53,-12.6,.061,.139,7.63,0x325759)
 }
 // Tall, double-rimmed station clock with the departure time painted on it.
 const x=-12,z=-18
 pole(x,5,z,.52,.314,11,teal,0,12)
 b.egg(x,9.92,z,2.383,2.383,.477,0xffdb81,14,28)
 for(const R of [2.11,2.42])hoop(b,x,9.92,z+.28,R,.129,0x293242)
 for(let j=0;j<12;j++){
   const a=j*tau/12
   box(x+1.75*Math.sin(a),9.92+1.75*Math.cos(a),z+.43,.132,.432,.073,ink,0,0,0,-a)
 }
 for(const [j,str] of p.clock.split(':').entries()){
   const a=Number(str)*tau/(j?60:12),l=j?1.65:1.22
   beam([x,9.92,z+.51],[x+l*Math.sin(a),9.92+l*Math.cos(a),z+.51],.085,ink)
 }
 for(let j=-1;j<=1;j+=2){
   box(j*2.02,2.02,11,.12,3.83,.14,ink)
   lantern(b,j*2.02,4.17,11,1.01)
   b.rope([j*2.02,4.66,11],[j*6.44,6.01,-12],.046,.79,ink)
 }
}
function wind(b,p,r){
 for(let i=0;i<46;i++){
   const a=i*2.4,R=(Math.cos(a)<-.4?47:24)+r()*55,x=R*Math.sin(a),z=R*Math.cos(a),y=2+r()*10,W=2.3+r()*5
   b.egg(x,y-1,z,W,1.8,W*.83,0xc7a03b,6,11)
   b.pole(x,y-4,z,.245,W*.84,6.1,0x835344,4,8)
   if(i%3===0){
     b.pole(x,y+3,z,1.06,.521,5.83,cream,3,12)
     b.pole(x,y+6.22,z,1.093,.097,1.,red)
     for(let l=0;l<4;l++){
       const phi=l*pi/2+.6*i
       b.box(x+1.42*Math.sin(phi),y+5.61+1.42*Math.cos(phi),z+1,.52,2.98,.126,l%2?cream:red,0,0,0,-phi)
     }
   }
 }
 for(const {x,z,r:R} of p.points){
   const y=floorY(1,x,z)
   for(let j=0;j<108;j++){
     const a=j*2.4,d=R*(.81+r()*.146),h=.32+r()*.86
     const X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d
     if(Math.abs(Math.cos(a))<.35||j%7===0)continue
     const ground=floorY(1,X,Z)
     b.beam([X,ground-.17,Z],[X+.1,ground+h,Z],.016,0xa8752e,18,4)
     b.egg(X+.12,ground+h,Z,.053,.175,.057,j%4?0xffc64f:cream,18,5,0,0,-.23)
   }
   b.pole(x+R*.71,y+2,z,.086,.052,4.21,wood)
   for(let q=0;q<3;q++){
     const d=new T.PlaneGeometry(1.54,.265,10,2)
     b.add(d,x+R*.71+.76,y+3.7-q*.42,z,q===1?cream:red,27)
   }
 }
}
function bloom(b,p,r){
 const hero=p.points[4]
 for(let i=0;i<29;i++){
   const a=i*2.399,R=22+r()*29
   const x=i?Math.sin(a)*R:hero.x,z=i?Math.cos(a)*R:hero.z-5.42,H=i?1.9+r()*3.6:6.3
   b.egg(x,-.27,z,H*(i?1.8:.72),i?1.46:.63,H*(i?1:.53),0x403559,4,10)
   tree(b,x,.38,z,H,r,true)
   if(i<15)for(let j=0;j<8;j++){
     const X=x+(r()-.5)*H*2.7,Z=z+(r()-.5)*H*1.17,h=2.25+r()*H*1.33
     b.beam([X,h,Z],[x,H*2.3,z],.024,0x612c39)
     lantern(b,X,h-.26,Z,.91+r()*1.72)
   }
 }
 for(let j=0;j<159;j++){
   const x=(r()-.5)*64,z=(r()-.5)*61,d=.29+r()*.73
   b.egg(x,.03,z,d,.088,d*.84,j%3?0x315049:0x477461,0,9)
   if(j%3===0)for(let q=0;q<7;q++){
     const a=q*tau/7
     b.egg(x+.205*Math.sin(a),.215,z+.205*Math.cos(a),.149,.076,.241,0xff8aaf,14,7,-.46,a)
   }
 }
 for(const edge of p.paths){
   if(edge.j===5)continue
   for(const m of [-1,1]){
     const {a,b:end}=edge,d=Math.hypot(end.x-a.x,end.z-a.z)
     const X=(a.x+end.x)*.5+(end.z-a.z)*m*1.48/d,Z=(a.z+end.z)*.5-(end.x-a.x)*m*1.48/d
     b.pole(X,.624,Z,.093,.071,1.68,red)
     lantern(b,X,1.68,Z,1.13)
   }
 }
}
function reef(b,p,r){
 for(let i=0;i<62;i++){
   const a=i*2.399,R=22+r()*38
   const x=R*Math.sin(a),z=R*Math.cos(a),H=2+r()**2*21
   b.pole(x,H/2-1,z,2+r()*4,1+r(),H,0x244758,4,8)
   b.egg(x,H-.92,z,1.9,1.12,1.77,0x28676c,6)
   if(i%3===0)torii(b,x,H,z,1+r()*1.74,-a)
 }
 const grow=(x,y,z,length,a,depth,c)=>{
   const X=x+Math.sin(a)*length,Y=y+Math.cos(a)*length,Z=z+(r()-.5)*.62
   b.beam([x,y,z],[X,Y,Z],length*.139,c,0,5,length*.081)
   if(depth){
     for(const sign of [-1,1])grow(X,Y,Z,length*(.58+.24*r()),a+sign*(.24+r()*.63),depth-1,c)
   }else b.egg(X,Y,Z,.063,.103,.069,0xffac80,14,5)
 }
 for(let i=0;i<60;i++){
   const a=i*2.4,R=16+r()*22
   if(Math.cos(a)<-.73)continue
   grow(R*Math.sin(a),-.11,R*Math.cos(a),.61+r()*2.63,(r()-.5)*.61,4,i%2?0xd64e53:0xe48342)
 }
 for(const {x,z,r:R} of p.points){
   for(let j=0;j<4;j++){
     const X=x+(j%2?1:-1)*(R-.16),Z=z+(j-1.5)*.65
     grow(X,.04,Z,.49+r()*.46,0,3,j%2?0xd85e60:0xfc8d47)
   }
 }
 for(let j=0;j<4;j++)torii(b,0,.022,11-j*4.8,1.1+.18*j,0)
}
function polar(b,p,r){
 for(let j=0;j<109;j++){
   const a=j*2.4,R=25+r()*56,x=R*Math.sin(a),z=R*Math.cos(a),h=r()**2*29+3,w=1+r()*6
   b.pole(x,h*.43-1,z,w,w*.32,h,0x456586,4,6)
   b.pole(x,h*.97-1,z,w*.4,.025,h*.39,0xcdeaff,15,6)
   if(j%3===0){
     b.pole(x,h*.29,z,w*.6,.21,h*.93,0x98e4fe,15,6,.34)
     b.egg(x,.12,z,w*1.39,.87,w*1.29,0xdceaff,15,9)
   }
 }
 for(const {x,z,r:R} of p.points){
   const y=floorY(4,x,z)
   for(let j=0;j<7;j++){
     const a=j*.64
     b.pole(x+(j%2?1:-1)*R,y-.26,z+Math.sin(a)*1.86,.295,.056,.48+r()*1.31,0x82e8ff,15,6,.05,a,.16)
   }
   hoop(b,x,y+.02,z,R*.62,.018,gold,14,pi/2+Math.atan(.032))
 }
 for(let i=0;i<14;i++){
   const a=i*.392+pi*.69
   const x=27*Math.cos(a),z=-24+18*Math.sin(a)
   b.pole(x,4,z,.63,.47,10,blue,4,14)
   for(const y of [2.21,7.81,8.68,9.03])b.pole(x,y,z,.743,.784,.148,gold,26,14)
   b.egg(x,9.59,z,.49,.49,.49,i%2?0x95ddff:sun,14,12)
 }
}
export function place(mat,p){
 const b=brush(mat),r=random(p.seed^0x943b)
 paths(b,p,r)
 ;[city,wind,bloom,reef,polar][p.k](b,p,r)
 const m=b.mesh();m.layers.enable(1)
 return m
}
