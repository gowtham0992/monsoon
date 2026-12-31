import * as T from 'three'
import {blue,cream,ink,red,wood,sun,pi} from './brush.mjs'

// Each folded letter refers to a physical keepsake beside its island bell.
export function keepsake(b,kind,y,z){
 const {egg,box,beam,pole}=b
 if(kind===0){
   // A little spoon tied to the pull. It shares the bell's stroke.
   b.group(-.026,y+1.63,z+.047,0,()=>{
     beam([0,.115,.023],[-.127,-.29,.109],.022,0xe3b069,44)
     egg(-.16,-.357,.126,.078,.125,.029,0xeeb863,44,16,-.17,.19,-.26)
     egg(-.16,-.357,.146,.058,.095,.014,0xab6141,44,16,-.17,.19,-.26)
     for(let j=0;j<3;j++)pole(0,.013+j*.027,0,.066,.063,.023,red,44)
   })
 }else if(kind===1){
   // Three stitched scraps from a blue coat.
   for(let j=0;j<3;j++){
     const x=j*.192-.91,h=2.74-j*.15
     beam([x,y+3.22,z],[x,y+h,z+.08],.012,cream)
     box(x,y+h-.28,z+.096,.168,.57,.042,j===1?0x3b86a5:blue)
     for(let i=-3;i<=3;i++)box(x-.055,y+h-.28+.071*i,z+.119,.012,.036,.011,cream)
     for(const sign of [-1,1])beam([x+.04*sign,y+h-.32,z+.122],[x,y+h-.19,z+.121],.009,sun)
   }
 }else if(kind===2){
   // An unlit lamp with a hollow frame, reserved for the keeper.
   const x=-.703
   beam([x,y+3.24,z],[x,y+2.35,z],.016,cream)
   for(const h of [1.72,2.34])pole(x,y+h,z,.18,.18,.074,ink)
   for(let i=-4;i<=4;i++)b.add(new T.TorusGeometry(.262-.005*i*i,.011,5,24),x,y+2.03+i*.071,z,sun,0,pi/2)
   beam([x,y+1.73,z],[x,y+1.49,z],.046,red)
 }else if(kind===3){
   b.group(-.761,y+.053,z+.223,.22,()=>{
     egg(0,.049,0,.222,.055,.403,0xdcb064,2,20)
     for(let i=-7;i<=7;i++)box(0,.095,i*.045,.353*Math.sqrt(1-(i*.12)**2),.017,.019,cream)
     for(const side of [-1,1])beam([0,.14,-.218],[side*.199,.14,.06],.036,red)
     egg(0,.201,0,.139,.094,.106,0xee5035,0,15)
     for(const side of [-1,1]){
       for(let j=0;j<3;j++){
         const d=j*.074-.097
         beam([.078*side,.166,d],[.217*side,.156,d+.013],.019,0xf26133,45)
         beam([.217*side,.156,d+.013],[.238*side,.099,d+.038],.014,red,45)
       }
       beam([.079*side,.21,.044],[.164*side,.28,.103],.027,red,45)
       egg(.184*side,.29,.114,.064,.052,.039,0xfa6029,45,10)
       egg(.151*side,.333,.114,.019,.038,.018,red,45,8)
       egg(.051*side,.275,.062,.027,.046,.026,cream)
       egg(.051*side,.293,.079,.02,.021,.015,ink)
     }
   },1.21)
 }else{
   // A model of the keeper's lighthouse, under a glass fishing float.
   const x=-.771
   for(let j=0;j<5;j++)pole(x,y+.09+j*.158,z,.222-j*.021,.201-j*.021,.158,j%2?red:cream,0,12)
   pole(x,y+.817,z,.189,.19,.058,ink)
   egg(x,y+.964,z,.111,.129,.111,sun,5,12)
   pole(x,y+1.132,z,.209,.017,.132,blue,0,12)
   beam([x,y+1.19,z],[x,y+3.26,z],.008,sun)
   egg(x,y+1.44,z,.069,.081,.069,0x54bbb4)
 }
}
