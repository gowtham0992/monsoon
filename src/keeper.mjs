import * as T from 'three'
import {brush,cream,red,ink,pi,tau,wood,sun,lantern,V} from './brush.mjs'
import {ease,clamp} from './world.mjs'
import {trades} from './neighbours.mjs'
const soot=0x2b2026,rice=0xffdfaa,straw=0xca8344
// The five keepers share a joint hierarchy. Meshes are made from the local
// species' ear profile, mask, undercoat, robe, markings and tools.
export function makeKeeper(mat,k){
 const bear=k===0,bunny=k===1,fox=k===2,otter=k===3,panda=k===4
 const coat=trades[k][3],fur=[0xa65c33,0xedd7b6,0xe97325,0x845137,0xb24924][k]
 const mask=[0x452932,0xc78765,0xc74c21,0x563528,0x481f27][k]
 const body=new T.Group(),root=new T.Group();root.add(body)
 const b=brush(mat),m=brush(mat),eyes=brush(mat)
 // Padded wrap jacket with contrasting lapel, hem and a braided cord.
 b.egg(0,.504,0,.358,.398,.271,coat,48,20)
 b.pole(0,.429,0,.369,.304,.355,coat,48,20)
 b.pole(0,.277,0,.372,.369,.046,0x233044,0,20)
 b.pole(0,.483,0,.351,.341,.116,0x313145,0,20)
 b.pole(0,.49,0,.356,.351,.024,0xf9a43e,0,20)
 b.egg(.061,.471,.35,.066,.049,.025,0xc68633,26,12)
 for(const sign of [-1,1]){
   b.beam([sign*.217,.797,.098],[-sign*.077,.539,.323],.046,cream)
   b.beam([sign*.212,.758,.123],[-sign*.091,.527,.329],.026,ink)
   for(let j=0;j<4;j++){
     const a=sign*(j+.5)*.342
     b.egg(.362*Math.sin(a),.352,.362*Math.cos(a),.024,.032,.016,sun,0,6,0,a)
   }
 }
 b.egg(0,.777,0,.336,.096,.331,0x263140,48,18)
 b.egg(0,.814,0,.324,.076,.337,k===0||panda?0xf99425:red,48,18)
 b.egg(-.219,.79,.268,.109,.094,.074,red)
 b.egg(-.247,.712,.286,.07,.128,.044,red,0,9,0,0,-.44)
 body.add(b.mesh())
 m.egg(0,.052,0,.408,.342,.325,fur,48,30)
 m.egg(0,-.044,.021,.446,.243,.297,fur,48,26)
 m.egg(0,-.116,.137,.365,.156,.231,rice,48,24)
 const ears=[],arms=[],feet=[]
 for(const e of [-1,1]){
   const ear=brush(mat)
   if(bunny){
     ear.egg(0,.213,0,.092,.324,.081,fur,48,16)
     ear.egg(0,.225,.05,.059,.256,.041,0xd67c70,48,14)
   }else if(fox){
     ear.pole(0,.094,0,.159,.017,.383,fur,48,8)
     ear.pole(0,.103,.055,.107,.009,.277,soot,0,6)
   }else{
     ear.egg(0,0,0,.14,.148,.079,panda?cream:mask,48,15)
     ear.egg(0,-.005,.04,.094,.098,.057,otter?0xe68d66:0x623334,48,14)
   }
   const E=ear.mesh()
   E.position.set(e*(bunny?.16:.298),otter?.138:.246,-.022)
   ears.push(E)
   if(bear||panda){
     m.egg(e*.206,.034,.248,.177,.122,.065,mask,48,18,0,e*.39,-e*.31)
     m.egg(e*.18,.152,.242,.106,.04,.044,rice,48,14,0,e*.4,e*.29)
   }
   if(fox||panda){
     for(let j=0;j<3;j++)m.egg(e*(.359+j*.008),-.124+j*.06,.079,.111,.049,.13,rice,48,10,0,0,e*.38)
     m.egg(e*.27,-.063,.242,.151,.067,.078,rice,48,16,0,e*.28,e*.35)
   }
   const ex=e*.169
   eyes.egg(ex,0,.301,.056,.071,.038,soot,0,16,0,e*.31)
   eyes.egg(ex,-.018,.326,.038,.042,.018,0x74442c,0,12)
   eyes.egg(ex,-.002,.339,.027,.043,.012,0x140f1a,0,12)
   eyes.egg(ex-.014,.026,.351,.015,.016,.009,0xfffbcd,49,8)
   eyes.egg(ex+.014,-.021,.351,.006,.007,.005,sun)
   m.egg(e*.254,-.082,.298,.065,.025,.018,0xd4795a,0,12,0,.43*e)
   m.egg(e*.055,-.091,.353,.094,.07,.045,rice,48,15)
   m.rope([0,-.115,.395],[e*.069,-.122,.392],.008,.014,mask)
   for(let j=0;j<3;j++)m.beam([e*.142,-.106+j*.018,.341],[e*(.407+.04*(j%2)),-.112+j*.041,.388],.004,0xf7d993,0,5,.001)
   const arm=brush(mat)
   arm.pole(0,-.131,0,.128,.096,.276,coat,48,14)
   arm.pole(0,-.247,0,.136,.139,.043,0x293645,0,14)
   arm.pole(0,-.213,0,.129,.128,.015,sun)
   arm.egg(0,-.321,.003,.102,.113,.098,bunny?rice:mask,48,16)
   arm.egg(-e*.069,-.307,.048,.062,.073,.063,bunny?rice:fur,48,10)
   const A=arm.mesh();A.position.set(.298*e,.697,.045);arms.push(A);body.add(A)
   const leg=brush(mat)
   leg.egg(0,-.069,0,.113,.171,.105,mask,48,14)
   leg.egg(0,-.186,.058,.122,.079,.156,soot,0,15)
   leg.egg(0,-.241,.057,.126,.028,.163,straw,0,12)
   const F=leg.mesh();F.position.set(e*.164,.275,0);feet.push(F);root.add(F)
 }
 m.egg(0,-.064,.389,bunny?.033:.061,.038,.033,bunny?0xc66f5c:soot,0,14)
 m.egg(-.015,-.05,.417,.013,.007,.006,cream)
 if(bear||otter){
   // Straw travelling hat. A dark under-brim and alternating ribs cast
   // an actual shadow. The ears sit either side of the band.
   m.pole(0,.415,-.035,.521,.07,.195,0xda9f52,48,32,.127)
   m.pole(0,.32,-.049,.523,.527,.025,0x8b522e,0,32,.127)
   for(let j=0;j<32;j++){
     const a=j*pi/16,x=Math.sin(a),z=Math.cos(a)
     m.beam([0,.549,-.02],[x*.526,.33-z*.068,z*.521-.039],.007,0xf4c277)
   }
   m.pole(0,.535,-.018,.083,.071,.042,mask)
 }else{
   m.egg(-.236,.279,.155,.089,.048,.077,sun,0,10)
   for(let j=0;j<6;j++)m.egg(-.232+.063*Math.sin(j*pi/3),.292+.054*Math.cos(j*pi/3),.185,.042,.038,.027,cream)
 }
 const head=m.mesh(),lids=eyes.mesh();lids.position.y=.026
 head.add(lids,...ears);body.add(head)
 const tail=brush(mat)
 if(bunny)tail.egg(0,.067,-.071,.159,.163,.156,cream,48)
 else for(let i=0;i<9;i++){
   const u=i/8,w=.09+Math.sin(pi*u)*.069
   tail.egg(.135*Math.sin(pi*u),u*.517,-u*.474,w,w,w*.72,fox&&i>=6?cream:i%3===0?mask:fur,48,10)
 }
 const plume=tail.mesh();plume.position.set(0,.304,-.22);body.add(plume)
 const props=[]
 for(let i=0;i<5;i++){
   const p=brush(mat)
   if(i===0){
     p.beam([0,-.18,0],[0,1.23,1.43],.026,wood,0,8,.009)
     p.beam([0,1.23,1.43],[0,-2.13,1.62],.004,cream)
     p.egg(0,-.61,1.59,.029,.075,.03,red)
   }else if(i===1){
     p.pole(0,.041,0,.076,.098,.133,0x74aaa5,0,16)
     p.pole(0,.111,0,.086,.082,.008,0x703726)
   }else if(i===2){
     p.beam([0,-.29,0],[0,.296,0],.018,wood)
     p.beam([-.06,-.031,0],[.066,.09,0],.024,0x56936a)
     for(let j=0;j<5;j++)p.egg(.068*Math.sin(j*tau/5),.316+.065*Math.cos(j*tau/5),0,.058,.065,.046,cream)
     p.egg(0,.315,.051,.049,.05,.027,sun)
   }else if(i===3){
     p.add(new T.TorusGeometry(.093,.009,5,16),0,-.09,0,ink)
     lantern(p,0,-.321,0,.81)
   }else{
     p.pole(0,.037,0,.085,.072,.144,0x44787c)
     p.egg(0,.131,0,.07,.046,.07,cream)
   }
   const obj=p.mesh();body.add(obj);props.push(obj)
 }
 const tip=V()
 return {root,animate(s,g,quiet){
   const t=s.t,a=g.step,peace=g.sleep
   const age=s.t-(s.story?.at??-100),react=s.story?.id===g.id?ease(0,.4,age)*(1-ease(3.2,4.64,age)):0
   const wave=react*(1-ease(1.29,2.18,age)),pace=quiet?0:g.pace
   const breath=Math.sin(2.49*t+k*.87),tap=.5+.5*Math.sin(t*3.31)
   const blink=1-ease(.016,.085,Math.abs((t+k)%3.09-1.11))
   const prop=['fish','tea','work','lamp','shelter'].indexOf(g.job)
   const drink=prop===1||prop===4?ease(.31,.78,tap):0
   body.position.y=.014*breath+.049*pace*Math.abs(Math.sin(a))-.191*peace
   body.rotation.set(.041+.11*peace+.134*react*Math.sin(age*2.41),.04*breath,.038*Math.sin(a)*pace)
   head.position.set(0,1.04+.012*breath,.032)
   head.rotation.set(.035+.226*peace-.1*g.attention+.08*react*Math.cos(4*age),.117*Math.sin(1.78*t)*(1-g.attention),.084*Math.cos(t*.83)+.138*react+.24*peace)
   lids.scale.y=1-.938*Math.max(peace,blink)
   plume.rotation.y=.29+(.29+wave*.45)*Math.sin(t*2.64)
   for(let j=0;j<2;j++){
     const side=j*2-1,step=pace*Math.sin(a+pi*j)
     ears[j].rotation.z=-side*(.292+.052*breath+.19*blink+.17*wave)
     feet[j].rotation.x=.71*step
     feet[j].position.z=.067*step
     feet[j].position.y=.275+.094*Math.max(0,pace*Math.cos(a+pi*j))
     arms[j].rotation.set(-.56-step*.52-(j?wave*1.51:.29+drink*.96+tap*.12),0,side*(.49+.06*breath+(j?wave*(.5+.29*Math.sin(13*age)):-.57)))
   }
   arms[0].localToWorld(tip.set(0,-.36,.042));body.worldToLocal(tip)
   props.forEach((m,i)=>{m.visible=i===prop&&!(i===0&&g.attention>.08);if(m.visible){m.position.copy(tip);m.rotation.z=(i===1||i===4)?.31*drink:.073*breath}})
   root.rotation.y=g.yaw
 }}
}
