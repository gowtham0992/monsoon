import * as T from 'three'
import {wood,red,cream,blue,sun,ink,lantern,pi,tau,brush,V} from './brush.mjs'
import {basin,fork,landingHeight,trades} from './neighbours.mjs'
import {random,deckY,ease} from './world.mjs'
import {rainfall} from './rain.mjs'
const maple=0xd19456,cedar=0x713d2c,jade=0x276858,celadon=0x409398
const band=(b,x,y,z,r,w,c)=>b.add(new T.TorusGeometry(r,w,5,28),x,y,z,c,0,pi/2)
function parasol(b,x,z,h,c){
 const {beam,pole,add}=b
 pole(x,h*.5,z,.05,.034,h,cedar)
 for(let j=0;j<24;j++){
   const a=j*pi/12,u=Math.sin(a),v=Math.cos(a)
   const g=new T.CylinderGeometry(.075,1.98,.58,3,2,true,a,pi/12+.002)
   add(g,x,h-.29,z,j%6===0?0xf7d090:c,47)
   add(new T.CylinderGeometry(1.88,2.007,.064,3,1,true,a,pi/12+.002),x,h-.559,z,ink)
   beam([x,h-.06,z],[x+u*2.01,h-.622,z+v*2.01],.014,maple)
   beam([x,h-.865,z],[x+u*1.23,h-.37,z+v*1.23],.012,cedar)
   if(j%6===3)lantern(b,x+u*1.96,h-.835,z+v*1.96,.65)
 }
 pole(x,h,z,.139,.106,.174,ink)
 pole(x,h+.118,z,.08,.041,.165,sun)
 for(let j=0;j<4;j++)pole(x,h-.87+j*.033,z,.071,.067,.021,sun)
}
export function porch(b,a){
 const {box,egg,beam,pole,rope}=b
 const h=landingHeight(a),Z=fork(a),rnd=random(a.seed+138)
 const tone=trades[a.type][3]
 // A short sloped neck marries the pitched pier to a level floating deck.
 for(let i=0;i<7;i++){
   const x=-1.264-i*.218
   const r=(2.66+x)/1.5,tilt=Math.atan(2.15/(a.size*.58+3.65))*r
   box(x,h-.084,Z,.219,.166,2.41,0xdda36e,2,tilt)
 }
 b.group(0,h,Z,0,()=>{
   for(let j=0;j<19;j++){
     const z=-2.19+.218*j
     box(-5.17,-.084,z,5.59,.167,.214,j%3===0?0xe0b57e:0xdfa268,2)
     for(const x of [-7.66,-2.62])pole(x,.001,z,.018,.018,.006,ink,0,5)
   }
   for(const x of [-7.72,-5.43,-2.56])box(x,-.23,-.21,.165,.265,4.1,wood,2)
   for(const z of [-2.24,1.79]){
     box(-5.195,-.232,z,5.58,.29,.104,cedar,2)
     for(const x of [-7.74,-5.22,-2.57]){
       pole(x,-h*.5+.165,z,.125,.116,h+.86,wood,2)
       for(let i=0;i<4;i++)pole(x,.33+i*.045,z,.139,.139,.032,0xdeaa60)
       pole(x,.61,z,.136,.125,.046,ink)
     }
   }
   for(const z of [-2.24,1.79])for(const x of [-7.74,-5.22])rope([x,.48,z],[x+2.56,.48,z],.019,.15,cream)
   pole(-7.74,-h*.5+.16,-.14,.127,.119,h+.917,wood,2)
   pole(-7.74,.593,-.14,.136,.126,.056,ink)
   for(const x of [-7.7,-2.53])lantern(b,x,.865,-2.21,1.06)
   parasol(b,-4.74,-1.962,3.31,tone)
   // A workbench with seed packets, tied journals, tea cups and a pot.
   box(-5.12,.439,-1.878,2.81,.108,.653,0xc18343,2)
   for(const x of [-6.32,-3.92])box(x,.218,-1.88,.119,.436,.526,cedar,2)
   for(let j=0;j<4;j++){
     box(-5.68,.532+.06*j,-1.9,.54,.056,.365,j%2?cream:blue,0,0,j*.12)
     box(-5.68,.538+.06*j,-1.9,.478,.027,.369,0xf5daaa,0,0,j*.12)
   }
   for(const x of [-5.1,-4.29,-4.029]){
     pole(x,.575,-1.74,.054,.082,.134,celadon,0,12)
     pole(x,.644,-1.74,.069,.068,.005,0x663324)
   }
   egg(-6.23,.66,-1.81,.199,.167,.171,ink,0,14)
   beam([-6.13,.64,-1.81],[-5.972,.791,-1.81],.053,ink)
   band(b,-6.23,.799,-1.81,.109,.019,sun)
   b.add(new T.TorusGeometry(.141,.018,6,20,pi),-6.23,.773,-1.81,wood)
   for(let j=0;j<16;j++){
     const x=-7.55+rnd()*.73,z=-2.06+rnd()*.7,H=.33+rnd()*.96
     beam([x,0,z],[x+.1,H,z],.019,jade)
     for(let i=0;i<3;i++)egg(x+.12,rnd()*H,z,.166,.051,.07,0x598d4b,0,6,0,rnd()*pi,rnd()*pi)
     egg(x+.097,H,z,.098,.069,.116,j%2?0xe87e46:cream,0,6)
   }
   const {x,z}=basin
   pole(x,.16,z,.366,.288,.352,wood,2,12)
   pole(x,.485,z,.322,.621,.361,0x1d566b,0,32)
   for(let j=0;j<28;j++){
     const q=j*pi/14
     egg(x+.534*Math.cos(q),.574,z+.534*Math.sin(q),.031,.061,.03,cream,0,6)
   }
   pole(x,.668,z,.6,.6,.021,0x367481,0,32)
   band(b,x,.686,z,.61,.033,celadon);band(b,x,.62,z,.59,.014,sun)
   for(let j=0;j<7;j++){
     const q=j*tau/7
     egg(x+.337*Math.cos(q),.697,z+.337*Math.sin(q),.209,.021,.141,j%2?0x4b8653:0x62894b,0,12,0,-q)
   }
   // Hanging wind catchers mark the route from the pier.
   pole(-2.618,1.29,-1.756,.071,.042,2.69,cedar)
   beam([-2.759,2.51,-1.756],[-1.764,2.57,-1.756],.037,wood)
   for(let j=0;j<3;j++){
     const x=-2.451+j*.269,y=2.21-.15*Math.sin(j*1.9)
     beam([x,2.55,-1.76],[x,y,-1.76],.009,sun)
     pole(x,y,-1.76,.111,.071,.139,j%2?cream:celadon)
     box(x,y-.243,-1.76,.057,.322,.009,j%2?red:cream,7)
   }
 })
}

export function flower(mat,kind){
 const base=new T.Group(),petals=[]
 const b=brush(mat)
 for(let j=0;j<17;j++){
   const a=j*2.399
   const r=.028*Math.sqrt(j)
   b.egg(r*Math.sin(a),.05+.03*Math.cos(j),r*Math.cos(a),.039,.08,.037,sun,46,8)
 }
 const heart=b.mesh();base.add(heart)
 for(let j=0;j<3;j++){
   const bloom=brush(mat),n=8+j
   for(let i=0;i<n;i++){
     const phi=i*tau/n+.317*j
     const g=new T.SphereGeometry(1,10,9),pos=g.attributes.position
     for(let u=0;u<pos.count;u++){
       const v=.5+.5*pos.getY(u),w=pos.getX(u)
       pos.setXYZ(u,w*.166*(1.05-.52*v),v*(.52-.082*j),.042*pos.getZ(u)+.056*w*w+.044*v*v)
     }
     g.computeVertexNormals()
     bloom.add(g,Math.sin(phi)*.072,0,Math.cos(phi)*.072,j===1?0xffe7c8:trades[kind][4],46,1.32-.31*j,phi)
   }
   const m=bloom.mesh();base.add(m);petals.push(m)
 }
 return {base,update(f,wet,t){
   for(let j=0;j<3;j++){
     const w=.22+.13*wet+f*(.72-.11*j)
     petals[j].scale.set(w,1.45-.56*f+.103*j,w)
     petals[j].rotation.y=.052*Math.sin(t*1.4+j)
   }
   base.position.y=.723+.057*Math.sin(t*2)*wet+.128*f
   heart.scale.setScalar(.01+f)
   base.rotation.y=.11*Math.sin(t)
 }}
}

import {makeKeeper} from './keeper.mjs'
import {herons} from './herons.mjs'
import {resident,inGarden} from './neighbours.mjs'
import {distance,clamp} from './world.mjs'
function moths(group,mat,uni){
 const r=random(134),n=64
 const p=brush(mat)
 for(const sign of [-1,1]){
   p.egg(.57*sign,0,.42,.66,.11,.45,0xffdb89,46,7,0,-sign*.42)
   p.egg(.436*sign,0,-.21,.432,.081,.37,0xff9e44,46,7)
 }
 p.egg(0,0,0,.093,.09,.421,cream,49)
 const m=p.mesh(),g=m.geometry
 g.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:n*4},()=>r()),4))
 const shader=new T.ShaderMaterial({uniforms:{time:uni.time,age:{value:0},palm:{value:V()},strength:{value:0},resting:{value:0}},
 vertexShader:`
  uniform float time,age,strength,resting;
  uniform vec3 palm;
  attribute vec4 seed;attribute vec4 ink;
  varying vec3 paint;
  void main(){
    float t=time+seed.x*12.;
    float a=t*(.4+seed.w*.6),r=.52+seed.z*1.1;
    vec3 flower=vec3(-6.58,1.,.15);
    vec3 p=flower+vec3(sin(a)*r,.41+seed.y*1.22+.28*sin(t*2.25),cos(a)*r);
    float call=smoothstep(.16,2.75,age)*(1.-smoothstep(6.,9.,age));
    float f=call*(1.-step(.012,seed.x));
    if(seed.x<.38)p=mix(p,palm+vec3(.54*sin(t*2.),.44+.5*seed.z+.16*sin(a*4.),.42*cos(t*2.)),call);
    p=mix(p,palm+vec3(0.,.083,0.),f*resting);
    vec3 local=position;
    float flap=1.+.78*sin(18.*t);
    local.y+=abs(position.x)*sin(flap);
    local.x*=cos(flap);
    local.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*local.xz;
    float size=smoothstep(seed.w*.73,.3+seed.w*.73,strength);
    paint=ink.rgb*vec3(1.31,1.2,1.06);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p+local*size*(.031+.041*seed.x),1.);
  }`,fragmentShader:'varying vec3 paint;void main(){gl_FragColor=vec4(paint,1.);}'})
 const flock=new T.InstancedMesh(g,shader,n)
 flock.frustumCulled=false;group.add(flock)
 return (s,boat,open)=>{
   const age=s.t-s.glowAt
   const u=shader.uniforms
   u.age.value=age
   const called=ease(0,1.25,age)*(1-ease(7.3,10,age))
   u.strength.value=open*Math.max(.044,uni.night.value*.81,called)
   flock.visible=open>.01
   u.resting.value=s.speed<.09?1:0
   boat.actor.palm.localToWorld(u.palm.value.set(0,-.048,-.067)).sub(group.position)
 }
}

export function gardens(scene,mat,uni,boat){
 const garden=new T.Group();scene.add(garden)
 const cast=trades.map((_,i)=>{
   const actor=makeKeeper(mat,i),lily=flower(mat,i)
   garden.add(actor.root,lily.base)
   return {actor,lily}
 })
 const egret=herons(garden,mat),light=moths(garden,mat,uni),visitor=moonMoth(garden,mat,uni)
 garden.traverse(o=>{if(o.material===mat)o.layers.enable(1)})
 const mark=uni.awning.value
 return (s,quiet)=>{
   let a=s.mode==='walk'?s.shore:s.mode==='transfer'?s.trip?.a:null
   let d=65
   if(!a&&s.surface<.57){
     for(const cell of s.area){
       if(!s.landed.has(cell.id))continue
       const dd=distance(s,cell)
       if(dd<d){a=cell;d=dd}
     }
   }
   garden.visible=!!a
   uni.mothLight.value.w=0
   if(!a){mark.set(1000,1000);return}
   const oy=landingHeight(a)
   garden.position.set(a.x-s.x,oy,a.z+fork(a)-s.z)
   mark.set(garden.position.x-4.74,garden.position.z-1.962)
   for(let j=0;j<cast.length;j++)cast[j].actor.root.visible=cast[j].lily.base.visible=j===a.type
   const {actor,lily}=cast[a.type]
   const g=s.guest?.id===a.id&&(s.mode==='walk'||s.mode==='transfer')?s.guest:resident(s,a,0)
   actor.root.position.set(g.x,0,g.z)
   actor.animate(s,g,quiet)
   const bloom=s.homes.get(a.id)?.bloom
   const f=bloom?(s.shore?.id===a.id?ease(0,2.19,s.t-s.flowerAt):1):0
   lily.base.position.x=basin.x;lily.base.position.z=basin.z
   lily.update(f,rainfall(s),s.t)
   egret(s,a,quiet);light(s,boat,f);visitor(s,boat,f,quiet)
 }
}

// A single silk moth follows the moving joint. Its wings are hinged at
// the thorax, with translucent-looking amber tips and a separate eyespot.
function moonMoth(group,mat,uni){
 const body=brush(mat)
 body.egg(0,0,0,.027,.026,.089,0xf7c95c,46,12)
 body.egg(0,.005,.076,.035,.032,.031,cream,46,10)
 for(let i=0;i<4;i++)body.egg(0,.001,-.023*i,.028,.021,.009,0x744322)
 const obj=body.mesh()
 const wings=[]
 for(const d of [-1,1]){
   const b=brush(mat)
   b.egg(.102*d,0,.054,.135,.011,.073,0x9f491f,17,18,0,-.438*d)
   b.egg(.094*d,.007,.049,.117,.008,.063,0xffb950,17,16,0,-.438*d)
   b.egg(.084*d,0,-.056,.093,.011,.068,0xc25916,17,16,0,.53*d)
   b.egg(.113*d,.001,-.126,.022,.009,.09,0xf6b458,17,12,0,.28*d)
   b.egg(.067*d,.007,-.051,.068,.009,.048,0xffce76,17,16,0,.5*d)
   b.beam([0,.007,.071],[.044*d,.063,.139],.003,cream,17)
   for(let i=0;i<5;i++){
     const a=i*.26-.03
     b.beam([d*.033,.015,.017],[d*(.033+.162*Math.cos(a)),.015,.009+.137*Math.sin(a)],.0027,0x9e5726,17,4)
   }
   for(const k of [-1,1]){
     const x=(k<0?.094:.147)*d,z=k<0?-.063:.08
     b.egg(x,.014,z,.021,.005,.02,0x402332,0,12)
     b.egg(x,.017,z,.012,.004,.012,0x55cfc7,49,10)

   }
   const wing=b.mesh();wings.push(wing);obj.add(wing)
 }
 group.add(obj);const dest=V(),anchor=V()
 let contact=0,last=-100
 return (s,boat,open,quiet)=>{
   const age=s.t-s.glowAt
   obj.visible=!!(s.mode==='walk'&&open>.4&&age<9.8&&inGarden(s))
   if(!obj.visible){contact=0;last=s.t;return}
   const still=1-ease(.16,1.11,s.speed)
   contact=Math.abs(s.t-last)>.24?still:contact+(still-contact)*(1-Math.exp(-Math.abs(s.t-last)*9))
   last=s.t
   const grip=ease(.16,2.86,age)*(1-ease(6.11,9.54,age))*contact
   const curve=4*grip*(1-grip)
   boat.actor.palm.localToWorld(dest.set(.027,-.04,-.047)).sub(group.position)
   dest.y+=.044;dest.x+=.009
   anchor.set(basin.x+.18*Math.sin(s.t),1.34+.23*Math.cos(s.t*2),.19)
   obj.position.copy(anchor).lerp(dest,grip)
   obj.position.y+=curve*.373
   obj.position.z+=curve*.28
   obj.scale.setScalar(ease(0,.74,age)*(1-ease(8.32,9.8,age)))
   obj.rotation.set(.49,-.51+.34*Math.cos(s.t*2.7)*(1-grip),.1*Math.sin(s.t*4))
   const flap=.774+(.7-.41*grip)*Math.sin(s.t*(quiet?4:8)+5*age-7*grip)
   wings[0].rotation.z=-flap;wings[1].rotation.z=flap
   const v=obj.position
   uni.mothLight.value.set(v.x+group.position.x,v.y+group.position.y,v.z+group.position.z,.53*obj.scale.x)
 }
}
