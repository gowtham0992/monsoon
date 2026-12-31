import * as T from 'three'
import {brush,ink,red,sun,cream,wood,blue,lantern,pi,tau,V} from './brush.mjs'
import {ease,random} from './world.mjs'
import {floorY,nextStop} from './beyond.mjs'
import {hoop} from './places.mjs'

function forgotten(b,k){
 if(k===0){
   b.pole(0,.26,0,.43,.513,.292,0x235370,0,16)
   b.pole(0,.135,0,.431,.439,.079,sun)
   b.egg(0,.086,.44,.416,.037,.265,ink)
   b.egg(0,.278,.466,.119,.114,.038,sun,26)
 }else if(k===1){
   b.pole(0,.273,0,.229,.229,.57,red,48,18)
   for(const y of [.023,.576])b.pole(0,y,0,.351,.351,.067,wood)
   for(let j=0;j<12;j++)hoop(b,0,.074+j*.041,0,.232,.017,j%2?red:sun,0,pi/2)
 }else if(k===2){
   b.egg(0,.341,0,.526,.362,.521,0x568b76,15,18)
   hoop(b,0,.61,0,.296,.038,brass,26,pi*.5)
   hoop(b,-.49,.397,0,.176,.041,0x51806c)
   b.beam([.3,.2,0],[.748,.58,0],.139,0x82b293,15,13,.085)
 }else if(k===3){
   for(let j=0;j<36;j++){
     const q=j*2.399,x=.33*Math.sin(q),z=.33*Math.cos(q)
     b.beam([0,0,0],[x,.51+.16*Math.sin(2*q),z],.051,0xd45168,0,7,.028)
     b.egg(x,.51+.16*Math.sin(2*q),z,.051,.064,.051,0xffcb7e,14)
   }
 }else{
   b.pole(0,.12,0,.494,.421,.251,brass,26,18)
   for(let i=0;i<4;i++)hoop(b,0,.631,0,.462,.018,0x86defc,15,0,i*.791)
   b.egg(0,.358,0,.351,.211,.351,cream,15,12)
   b.pole(0,.597,0,.126,.089,.37,blue)
   b.pole(0,.849,0,.143,.012,.099,sun)
   b.egg(0,.76,0,.097,.1,.097,cream,14)
 }
}
const brass=0xc7914b
function trinket(b,k){
 if(k===0){
   for(let j=-1;j<=1;j++){
     const x=j*.235
     b.egg(x,-.043,-.027,.104,.144,.113,0xbc9466,17,13)
     b.egg(x,.036,0,.093,.11,.119,0xe3c59a,17,14)
     for(const d of [-1,1]){
       b.egg(x+d*.069,.118,0,.053,.062,.038,0xef9199,17,11)
       b.egg(x+d*.036,.051,.109,.015,.017,.011,ink)
       b.egg(x+d*.061,-.085,.095,.029,.026,.033,cream,17,9)
     }
     b.egg(x,.023,.132,.028,.019,.022,red,17)
   }
 }else if(k===1){
   b.box(0,.14,0,.491,.5,.034,red,0,0,0,.785)
   b.box(0,.14,.026,.223,.223,.03,cream,0,0,0,.785)
   b.rope([0,-.12,0],[.21,-.662,.19],.012,.229,sun)
 }else if(k===2){
   b.egg(0,0,0,.16,.194,.154,0xbe623b,17,16)
   b.pole(0,.122,0,.174,.069,.117,0x422538)
   for(const sign of [-1,1])b.egg(.051*sign,0,.145,.037,.012,.017,ink)
 }else if(k===3){
    b.pole(0,0,0,.184,.184,.076,0xf3cefc,15,26,pi/2)
    hoop(b,0,0,.041,.16,.014,cream,14)
    for(const d of [-1,1])for(const j of [-1,1])b.egg(.044*d,.044*j,.042,.021,.021,.009,ink)
   }
 else for(let i=0;i<29;i++)b.egg(.356*Math.sin(i*2.36),.47*Math.cos(i*17),.31*Math.sin(i),.022,.022,.022,cream,14,5)
}
export function curios(mat,set,p){
 const k=p.k,gear=[]
 for(let i=0;i<4;i++){
   const {x,z}=p.points[i+2],y=floorY(k,x,z)
   const b=brush(mat)
   if(i===3){
     b.pole(0,.316,0,.482,.382,.678,wood,2,14)
     b.group(0,.684,0,0,()=>forgotten(b,k))
   }else if(k===0){
     if(i===0){
       b.box(0,.6,0,.784,1.21,.483,0x286057,2)
       b.box(0,1.23,0,1.01,.114,.682,brass,26)
       b.box(0,1.51,0,.677,.569,.376,red)
       b.box(0,1.497,.203,.491,.11,.033,ink)
       b.box(.06,1.497,.34,.247,.031,.32,cream,15)
       for(let j=-2;j<=2;j++)b.box(.12*j,1.71,.195,.037,.078,.053,cream)
     }else if(i===1){
       b.box(0,.31,0,.514,.62,.51,blue)
       b.beam([0,.48,0],[.368,1.61,.09],.043,brass)
       b.egg(.368,1.61,.09,.138,.141,.138,red,17,12)
     }else{
       b.pole(0,.716,0,.16,.12,1.47,blue)
       b.pole(0,1.55,0,.393,.26,.325,brass,26,19)
       b.egg(0,1.74,0,.268,.182,.268,sun,26)
     }
   }else if(k===1){
     b.pole(0,.442,0,.113,.098,.89,wood)
     if(i<2)for(let j=0;j<3;j++)hoop(b,0,.564+j*.108,0,.137,.057,cream,0,pi/2)
     else for(let j=0;j<4;j++)hoop(b,0,.3+j*.416,0,.54+j*.088,.04,0xbafffb,14,pi/2)
   }else if(k===2){
     b.pole(0,.17,0,.35,.41,.282,0x584d3b,4)
   }else if(k===3&&i===2){
     b.pole(0,.486,0,.651,.659,.884,red,0,22)
     b.pole(0,.939,0,.654,.643,.031,cream,0,23)
     for(let j=0;j<24;j++)b.egg(.666*Math.cos(j*pi/12),.811,.666*Math.sin(j*pi/12),.044,.044,.044,sun)
   }else if(k===3){
     for(let j=0;j<14;j++){
       const a=j*2.399
       b.egg(0,.437,.019*j,.524-.032*j,.354-.019*j,.17,j%2?cream:0xdf926c,15,11,0,0,a)
     }
   }else{
     b.pole(0,.397,0,.4,.29,.869,0x325079)
     for(let h=0;h<5;h++)b.pole(0,.17*h,0,.44-.021*h,.44-.021*h,.034,brass,26)
     for(let j=0;j<3;j++)hoop(b,0,1.42,0,.532,.032,sun,26,j,0,j*.5)
     b.egg(0,1.42,0,.252,.252,.252,i===0?sun:0x9ddcfc,14,19)
   }
   const m=b.mesh();set.add(m);m.position.set(x,y,z-1.12)
   const d=brush(mat)
   if(i===3)trinket(d,k)
   else{
     hoop(d,0,0,0,.207,.034,0xffd687,14)
     d.box(0,0,0,.156,.156,.073,cream,14,0,0,.785)
   }
   const jewel=d.mesh();set.add(jewel)
   gear.push({jewel,m,x,y,z})
 }
 return (s,q,t)=>{
   const next=nextStop(q)
   gear.forEach(({jewel,m,x,y,z},i)=>{
     const secret=i===3,found=!!(q.bits&(1<<i))
     jewel.visible=secret?found:!found
     jewel.position.set(x,y+(secret?1.473:2.369)+.14*Math.sin(t*2+i),z-.99)
     if(secret&&k===0)jewel.position.y=y+1.177+.023*Math.sin(t*2)
     if(secret&&k===1)jewel.position.y+=.386
     if(secret&&k===4)jewel.position.y-=.082
     jewel.rotation.y=secret?-.37+.13*Math.sin(t*2):t*1.6
     jewel.scale.setScalar(secret?1:i===next?1.31:.74)
     if(k===0&&i===1)m.rotation.y=found?pi:0
     if(k===4&&!secret)m.rotation.z=.12*Math.sin(t)
     if(k===2&&!secret)m.visible=false
   })
 }
}
export function drift(set,p){
 const r=random(p.seed+3645),n=1040
 const geo=new T.PlaneGeometry(1,1)
 geo.setAttribute('speck',new T.InstancedBufferAttribute(Float32Array.from({length:4*n},()=>r()),4))
 const mat=new T.ShaderMaterial({uniforms:{kind:{value:p.k},clock:{value:0},flare:{value:0}},
   transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`
    uniform float kind,clock,flare;attribute vec4 speck;
    varying vec2 q;varying float alpha;
    void main(){
      q=uv-.5;
      vec4 v=speck;
      float t=clock*(.38+v.z*.6);
      float life=fract(v.y+t*(kind==0.?.21:.089));
      vec3 at=vec3((v.x-.5)*46.+sin(t+v.x*30.)*1.4,life*17.,(v.w-.5)*47.);
      if(kind==1.)at.x=mod(at.x+3.*t+24.,48.)-24.;
      if(kind!=3.)at.y=17.-at.y;
      float a=kind==0.?.094:t*4.+v.z*22.;
      vec2 scale=kind==0.?vec2(.014,.53):kind==2.?vec2(.101,.057):vec2(.077);
      vec4 e=modelViewMatrix*vec4(at,1.);
      e.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*scale)*(1.+flare);
      alpha=smoothstep(0.,.19,life)*(1.-smoothstep(.72,1.,life))*smoothstep(.62,3.7,-e.z);
      gl_Position=projectionMatrix*e;
    }`,
   fragmentShader:`
    uniform float kind;varying vec2 q;varying float alpha;
    void main(){
      float v=length(q);
      vec3 c=kind==2.?vec3(1.,.51,.69):kind==1.?vec3(1.,.8,.26):vec3(.81,1.,1.);
      gl_FragColor=vec4(c,alpha*(kind==3.?smoothstep(.19,.39,v)*.78:kind==0.?.37:.96)*(1.-smoothstep(.34,.5,v)));
    }`})
 const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;set.add(m)
 return (s,q,t)=>{mat.uniforms.clock.value=t;mat.uniforms.flare.value=ease(0,2,s.t-q.finale)*(1-ease(5.,9.,s.t-q.finale))}
}
