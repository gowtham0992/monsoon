import {kettle} from './harbour.mjs'
import * as T from 'three'
import {brush,cream,ink,red,sun,V,pi,tau,lantern} from './brush.mjs'
import {ease,clamp,random} from './world.mjs'
import {DECK,WEST} from './quay.mjs'
const ginger=0xcf7634,white=0xffedca,coffee=0x702c1a
// A small ginger cat built around a spine, four separate paws and a tapered tail.
function tabby(mat){
 const cat=new T.Group()
 const b=brush(mat)
 b.egg(0,.256,.03,.138,.163,.294,ginger,0,16)
 b.egg(0,.258,-.114,.131,.149,.171,white,0,14)
 for(let j=0;j<5;j++)b.egg(0,.311,-.091+j*.076,.133,.123,.022,coffee,0,10,-.09)
 b.egg(0,.278,.203,.144,.146,.156,ginger,0,14)
 const body=b.mesh();cat.add(body)
 const face=brush(mat)
 face.egg(0,0,0,.158,.141,.149,ginger,0,18)
 face.egg(0,-.041,-.101,.124,.084,.071,white,0,16)
 face.egg(0,.072,-.127,.017,.054,.018,coffee)
 for(const k of [-1,1]){
   face.pole(k*.102,.131,0,.084,.004,.177,ginger,0,3,.14,0,-k*.28)
   face.pole(k*.105,.132,-.037,.051,.002,.117,0xc56753,0,3,.16,0,-k*.28)
   face.egg(k*.075,.007,-.13,.032,.041,.021,ink,0,10)
   face.egg(k*.078,.001,-.147,.021,.027,.011,0xb7b55e,0,9)
   face.egg(k*.078,.002,-.155,.009,.026,.009,ink,0,7)
   face.egg(k*.074,.019,-.162,.009,.01,.007,white)
   face.egg(k*.029,-.053,-.149,.043,.031,.035,white)
   for(let i=-1;i<=1;i++)face.beam([k*.048,-.061,-.174],[k*.185,-.053+.032*i,-.213],.0024,white,0,4,.0006)
   face.beam([k*.052,.087,-.106],[k*.029,.046,-.129],.009,coffee)
 }
 face.egg(0,-.036,-.183,.018,.012,.013,coffee)
 face.add(new T.TorusGeometry(.101,.016,6,24),0,-.095,.035,red,0,pi/2)
 face.egg(0,-.147,-.042,.034,.034,.033,sun,26)
 const head=face.mesh();cat.add(head)
 const feet=[]
 for(let j=0;j<4;j++){
   const p=brush(mat)
   p.egg(0,-.081,0,.052,.129,.054,ginger,0,9)
   p.egg(0,-.199,-.01,.044,.087,.045,white,0,9)
   p.egg(0,-.258,-.027,.05,.033,.077,white,0,9)
   const leg=p.mesh();leg.position.set(j%2?.085:-.085,.29,j<2?-.145:.186)
   cat.add(leg);feet.push(leg)
 }
 const tail=[]
 let base=body
 for(let j=0;j<8;j++){
   const t=brush(mat)
   t.egg(0,0,.047,.035,.035,.076,j===7?white:j%2?ginger:coffee)
   const tuft=t.mesh();tuft.position.set(0,j?0:.299,j?.083:.269)
   base.add(tuft);base=tuft;tail.push(tuft)
 }
 cat.scale.setScalar(1.24)
 function tick(s){
   const t=s.t,fed=s.finds.has('cat'),age=t-s.catStart
   const lead=fed?ease(.8,2.36,age):0,inside=fed?ease(2.25,4.68,age):0
   const run=Math.sin(pi*clamp((age-.8)/3.88))
   cat.position.set(-6.61-.87*lead-5.27*inside,DECK+.019,-4.4-2.26*lead)
   const look=-Math.atan2(s.x-cat.position.x,cat.position.z-s.z)
   const trotting=ease(.79,1.11,age)*(1-ease(4.42,4.7,age))
   const dir=1.46*ease(1.6,2.62,age)
   cat.rotation.y=look+Math.atan2(Math.sin(dir-look),Math.cos(dir-look))*trotting
   const step=t*13
   body.position.y=.017*Math.sin(t*2.7)+.04*run*Math.abs(Math.sin(step))
   head.position.set(0,.411+body.position.y+.022*Math.cos(t*1.6),-.235)
   head.rotation.set(.19+.18*Math.sin(t*1.41)+.29*ease(.04,.5,age)*(1-ease(.5,.8,age)),.13*Math.sin(t*1.73),.126*Math.cos(t*.91))
   feet.forEach((o,i)=>o.rotation.x=run*.67*Math.sin(step+(i===1||i===2?pi:0)))
   tail.forEach((o,i)=>o.rotation.set(i===0?-.85:i<4?-.21:.153,.15*Math.cos(t*2.4-i*.22),.06))
 }
 return {cat,tick}
}
export function villageLife(village,mat,uni){
 const {cat,tick}=tabby(mat);village.add(cat)
 const ware=brush(mat)
 kettle(ware,0,0,0)
 const pot=ware.mesh();pot.rotation.order='YXZ'
 const pourB=brush(mat);pourB.pole(0,-.5,0,.012,.017,1,0xd1ac5b)
 const stream=pourB.mesh()
 village.add(pot,stream)
 const kettleHook=brush(mat)
 kettleHook.pole(0,.5,0,.014,.014,1,ink,0,7)
 const hook=kettleHook.mesh()
 village.add(hook)
 const ripple=brush(mat)
 ripple.pole(0,0,0,.085,.085,.009,0xa16020)
 const surface=ripple.mesh();village.add(surface)
 const wheel=brush(mat)
 for(const k of [-1,1]){
   wheel.add(new T.TorusGeometry(1.69,.116,7,46),0,0,k*.341,0x754328)
   wheel.add(new T.TorusGeometry(1.42,.072,7,46),0,0,k*.341,0xa6774d)
   for(let j=0;j<10;j++){
     const u=j*tau/10
     wheel.box(.84*Math.cos(u),.84*Math.sin(u),k*.34,1.64,.098,.085,0xa4592b,2,0,0,u)
   }
 }
 for(let j=0;j<26;j++){
  const a=tau*j/26
  wheel.box(1.72*Math.cos(a),1.72*Math.sin(a),0,.329,.086,.899,0xc48d5e,2,0,0,a)
 }
 wheel.pole(0,0,0,.247,.247,1.36,0x4c291a,0,12,pi*.5)
 const w=wheel.mesh();w.position.set(-9.663,2.392,-16.75);w.rotation.order='YXZ';w.rotation.y=pi/2;village.add(w)
 const b=brush(mat)
 for(const z of [-18.92,-14.58]){
  b.box(-10.44,2.04,z,.47,3.06,.465,0x906743,2)
  b.box(-9.12,1.425,z,.39,1.041,.384,0x7f674d,4)
 }
 b.box(-10.249,1.116,-16.75,2.77,.46,4.811,0x777573,4)
 b.box(-9.45,1.361,-16.75,1.45,.077,4.036,0x357375)
 b.beam([-9.31,1.45,-16.75],[-8.66,2.29,-16.75],.063,0x97603e)
 b.egg(-8.66,2.29,-16.75,.122,.105,.108,red)
 village.add(b.mesh())
 const frame=brush(mat)
 frame.box(0,.059,0,.48,.109,.481,0x6d4126)
 frame.box(0,.321,0,.324,.466,.325,0xffb954,5)
 for(const k of [-1,1])for(const l of [-1,1])frame.box(k*.165,.326,l*.165,.019,.501,.019,0x93502c)
 frame.box(0,.564,0,.379,.037,.38,0xa55c24)
 const sample=frame.mesh()
 const lights=new T.InstancedMesh(sample.geometry,mat.clone(),54)
 lights.material.uniforms=uni
 lights.material.vertexShader=lights.material.vertexShader.replace('vec4 p=modelMatrix*vec4(position,1.);','vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);')
 lights.frustumCulled=false;village.add(lights)
 const pickup=sample.clone();pickup.position.set(14.07,2.011,WEST+1.59);village.add(pickup)
 const o=new T.Object3D(),rng=random(6589),line=Array.from({length:54},()=>[rng(),rng()])
 const vapour=new T.PlaneGeometry(.7,.699)
 vapour.setAttribute('cloud',new T.InstancedBufferAttribute(Float32Array.from({length:90},()=>rng()),3))
 const steam=new T.InstancedMesh(vapour,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:uni,vertexShader:`
   uniform float time;uniform vec3 kettlePos;attribute vec3 cloud;varying vec2 st;varying float alpha;
   void main(){
    float f=fract(time*(.348+cloud.y*.09)+cloud.x);
    vec3 p=kettlePos+vec3(.12*sin(6.*f+time+cloud.y),.49+f*1.51,.23*cos(4.*f+cloud.z+time));
    vec4 q=modelViewMatrix*vec4(p,1.);
    q.xy+=position.xy*(.21+f);
    alpha=.18*sin(3.14159*f);
    st=uv;gl_Position=projectionMatrix*q;
   }`,fragmentShader:`varying float alpha;varying vec2 st;void main(){gl_FragColor=vec4(1.,.91,.81,exp(-16.*dot(st-.5,st-.5))*alpha);}`}),30)
 steam.frustumCulled=false;village.add(steam)
 return s=>{
   const u=s.t-s.pour,carry=ease(0,.67,u)*(1-ease(2.36,3.18,u))
   const tilt=ease(.51,.95,u)*(1-ease(2.1,2.49,u))
   pot.rotation.set(0,-pi/2,-tilt*.98)
   pot.position.set(-14.201+carry*.055,2.125+carry*.39,-7.59+carry*.27)
   uni.kettlePos.value.copy(pot.position)
   const top=V(0,.845,0).applyQuaternion(pot.quaternion).add(pot.position)
   hook.position.copy(top);hook.scale.y=4.56-top.y
   const lip=V(.67,.59,0).applyQuaternion(pot.quaternion).add(pot.position)
   stream.visible=tilt>.64;stream.position.copy(lip)
   stream.scale.y=Math.max(.01,lip.y-2.126)
   surface.visible=u>1&&s.finds.has('tea')
   surface.position.set(-14.142,2.127+.016*ease(.99,2.12,u),-6.446)
   pickup.position.y=2.011+.41*ease(.043,.59,s.t-s.print)*(1-ease(1.17,2,s.t-s.print))
   pickup.rotation.y=.64*Math.sin(2.68*clamp(s.t-s.print,0,1.17))
   tick(s);w.rotation.z=s.finds.has('wheel')?Math.max(0,s.t-s.wheel)*.68:0
   pickup.visible=!s.finds.has('ink')
   lights.visible=s.finds.has('wish')&&s.festival>=0
   if(lights.visible){
    const age=s.t-s.festival
    for(let i=0;i<54;i++){
      const [a,b]=line[i],t=(age-i*.172)%24
      const f=clamp(t/4)
      o.position.set(4.52-f*(1.33+5.85*a)+.33*Math.sin(t+b*16),.085+.046*Math.sin(s.t*2+b*23),4.43-t*(1.81+b*.68))
      o.scale.setScalar(ease(0,.39,t)*(1-ease(17,24,t))*(.75+.44*b))
      o.rotation.set(.047*Math.cos(t*2),b*7+.19*t,.084*Math.sin(t*2+b))
      o.updateMatrix();lights.setMatrixAt(i,o.matrix)
    }
    lights.instanceMatrix.needsUpdate=true
   }
 }
}
