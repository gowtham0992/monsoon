import * as T from 'three'
import {brush,ink,wood,red,sun,cream,pi,tau} from './brush.mjs'
import {folded,birdMaterial} from './cranes.mjs'
import {ease,clamp} from './world.mjs'
import {echo,pearl,caught,pathLights,posts} from './post.mjs'
const navy=0x132f40,brass=0xd18d43,jade=0x299388
const ring=(b,x,y,z,r,w,c,m=0)=>b.add(new T.TorusGeometry(r,w,6,48),x,y,z,c,m)
const trim=(b,y,r,w,c)=>b.add(new T.TorusGeometry(r,w,6,36),0,y,0,c,2,pi*.5)
const disc=(b,x,y,z,r,d,c,m=0)=>b.pole(x,y,z,r,r,d,c,m,36,pi*.5)
function drop(b,y,k){
 b.egg(0,y,0,.071,.081,.071,sun,2)
 for(let j=-3;j<=3;j++)b.beam([0,y-.04,0],[j*.019,y-.31-.024*Math.cos(j),0],.012,k)
}
function chime(b,i){
 const c=[0x398887,0xc7623c,0x475c87][i]
 b.pole(0,.09,0,.493,.386,.71,c,2,40)
 b.egg(0,.432,0,.387,.254,.387,c,2,28)
 b.pole(0,-.308,0,.605,.493,.158,c,2,40)
 b.egg(0,-.441,0,.105,.179,.105,brass,2)
 for(const [y,r] of [[-.362,.598],[-.24,.51],[.06,.5],[.421,.399]])trim(b,y,r,.021,sun)
 for(let j=0;j<20;j++){
   const x=Math.sin(j*pi*.1),z=Math.cos(j*pi*.1)
   b.egg(x*.459,.146,z*.459,.036,.036,.036,sun,2)
 }
 ring(b,0,.716,0,.112,.034,brass,2)
 for(const h of [-.54,-.47])b.pole(0,h,0,.039,.039,.1,sun)
 drop(b,-.61,c)
 disc(b,0,-.087,.506,.109,.02,navy)
 ring(b,0,-.087,.524,.109,.012,cream)
 for(let n=0;n<=i;n++)b.egg((n-i*.5)*.052,-.09,.538,.018,.044,.016,cream)
}
function sail(b){
 disc(b,0,0,-.055,.243,.163,navy)
 ring(b,0,0,0,.712,.013,sun,2)
 for(let j=0;j<4;j++){
   const a=j*pi/2,s=Math.sin(a),c=Math.cos(a)
   b.box(-s*.478,c*.478,.041,.225,.53,.062,j?cream:red,1,0,0,a)
   for(let n=0;n<6;n++)b.box(-s*(.23+n*.094),c*(.23+n*.094),.081,.238,.014,.014,j?brass:ink,0,0,0,a)
   b.box(-s*.423+.108*c,c*.423+.108*s,.109,.03,.685,.029,wood,0,0,0,a)
 }
 b.egg(0,0,.09,.165,.165,.136,sun,2,18)
 disc(b,0,.71,.095,.052,.026,cream,3)
}
function lamp(b,i){
 const tone=[0xd03924,0x32a08b,0xe9a735,0x32a08b,0xd03924][i]
 b.egg(0,0,0,.415,.608,.415,tone,1,30)
 for(let n=-6;n<=6;n++){
   const y=n*.076
   trim(b,y,.416*Math.sqrt(1-(y/.608)**2),.006,0x573331)
 }
 for(const y of [-.544,.544]){
   b.pole(0,y,0,.229,.229,.083,navy,0,20)
   trim(b,y,.229,.013,brass)
 }
 for(let j=0;j<6;j++){
  const a=j*pi/3
  b.egg(.105*Math.sin(a),.105*Math.cos(a),.414,.05,.105,.013,cream,3,10,0,0,-a)
 }
 b.egg(0,0,.439,.061,.061,.032,sun)
 drop(b,-.626,red)
}
function lens(b){
 disc(b,0,0,0,.366,.126,navy)
 ring(b,0,0,.042,.356,.039,sun,2)
 for(let j=0;j<16;j++)b.egg(.433*Math.sin(j*pi/8),.433*Math.cos(j*pi/8),.078,.027,.027,.024,brass,2)
 b.box(0,0,.113,.128,.829,.12,brass,2)
 b.box(0,0,.186,.071,.742,.036,0x8eeef7,3)
}
const xy=[
 [[-1.8,0],[0,0],[1.8,0]],[[-1.84,0],[0,0],[1.84,0]],
 [[-2.36,.21],[-1.18,-.07],[0,-.2],[1.18,-.07],[2.36,.21]],
 [[-1.81,0],[0,0],[1.81,0]],[[-1.5,-.65],[-1.5,.65],[1.5,.65]]
]
function rack(b,k){
 const w=k===2?3.05:2.89
 for(const h of [-1,1]){
   const y=1.43*h
   b.beam([-w,y,-.48],[w,y,-.48],.081,wood,1,14)
   for(const sign of [-1,1]){
     b.beam([sign*(w-.31),y,-.48],[sign*w,y,-.48],.092,navy)
     for(let j=0;j<3;j++)b.pole(sign*(w-.08-.061*j),y,-.48,.1,.1,.029,sun,2,16,0,0,pi/2)
     b.egg(sign*w,y,-.48,.095,.095,.095,sun,2)
     b.rope([sign*(w-.3),y,-.44],[sign*(w-.61),y-.12*h,-.19],.017,.088*h,brass)
     b.beam([sign*(w-.22),y,-.42],[sign*(w-.22),0,-.42],.012,brass)
   }
 }
 for(const [x,y] of xy[k]){
   if(k===0||k===2){
     b.beam([x,1.43,-.4],[x,y+(k===0?.7:.56),0],.021,sun)
     b.egg(x,1.42,-.4,.074,.122,.117,red)
   }
   if(k===1){
     b.box(x,-.51,-.25,.119,1.71,.122,wood)
     b.box(x,.998,-.172,.155,.155,.09,sun,3,0,0,pi/4)
   }
   if(k===3){
     for(const sign of [-1,1]){
       b.pole(x+sign*.51,-.076,-.32,.063,.05,2.43,red)
       b.pole(x+sign*.51,-1.052,-.32,.079,.079,.553,navy)
       b.pole(x+sign*.51,-.794,-.32,.088,.088,.058,sun)
     }
     b.box(x,1.16,-.34,1.46,.123,.18,red)
     b.box(x,1.26,-.34,1.62,.101,.28,navy)
     b.box(x,.968,-.34,1.247,.074,.112,red)
     b.beam([x,-1.19,-.15],[x,1.12,-.15],.012,brass)
     ring(b,x,0,0,.274,.037,sun,2)
     ring(b,x,0,0,.332,.011,brass)
   }
   if(k===4)disc(b,x,y,-.12,.47,.12,ink)
 }
 if(k===4){
    b.egg(-2.34,-.65,0,.152,.227,.155,0xffc33e,3,20)
    b.pole(-2.34,-.972,.021,.131,.2,.203,red)
    for(let j=0;j<8;j++)b.box(1.5,-.813,0,.078,.72,.07,sun,3,0,0,j*pi/8)
    ring(b,1.5,-.813,0,.411,.021,sun)
 }
}
function finish(){
 return new T.ShaderMaterial({uniforms:{shine:{value:0}},side:T.DoubleSide,
 vertexShader:`attribute vec4 ink;varying vec4 dye;varying vec3 n,p;
 void main(){dye=ink;n=normalMatrix*normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float shine;varying vec4 dye;varying vec3 n,p;
 void main(){
   vec3 N=normalize(n);
   float line=pow(abs(sin(110.*p.y+3.*sin(p.x*6.)+p.z)),8.);
   float face=clamp(dot(N,normalize(vec3(-.43,.8,.62))),0.,1.);
   float rim=pow(1.-abs(N.z),3.);
   vec3 c=dye.rgb*(vec3(.53,.59,.68)+vec3(.69,.6,.43)*face);
   c+=vec3(.42,.24,.14)*rim;
   if(dye.a==1.)c*=1.-.11*line;
   if(dye.a==2.)c+=vec3(.73,.49,.28)*pow(max(0.,dot(N,normalize(vec3(-.51,.43,1.)))),27.);
   if(dye.a==3.)c=mix(c,dye.rgb,.83);
   c=mix(c,vec3(1.,.86,.38)+face*.2,clamp(shine*(.74+rim*.3),0.,1.));
   gl_FragColor=vec4(c,1.);
 }`})
}

// A separate shallow stage keeps the actual harbour or island in motion
// behind the suspended objects. Button bounds use its camera units too.
export function theatre(){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,3,-3,.01,20)
 cam.position.z=8
 const veil=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShaderMaterial({
 uniforms:{shade:{value:1}},transparent:true,depthWrite:false,
 vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float shade;void main(){gl_FragColor=vec4(.013,.065,.103,shade);}'
 }))
 veil.position.z=-4;veil.renderOrder=-4;scene.add(veil)
 const stage=new T.Group();scene.add(stage)
 // Darkening must precede the opaque objects, so the veil has its own pass.
 const fog=new T.Scene();fog.add(veil)
 const cards=xy.map((layout,k)=>{
   const root=new T.Group();stage.add(root)
   const b=brush(finish())
   rack(b,k);root.add(b.mesh())
   const items=layout.map(([x,y],i)=>{
     const tool=brush(finish())
     if(k===3){
       tool.egg(0,0,0,.185,.185,.185,jade,2,22)
       ring(tool,0,0,0,.191,.014,cream)
     }else [chime,sail,lamp,null,lens][k](tool,i)
     const m=tool.mesh()
     root.add(m);m.position.set(x,y,0)
     return m
   })
   return {root,items}
 })
 const bird=new T.Mesh(folded(),birdMaterial(red));scene.add(bird)
 const rays=Array.from({length:4},()=>{
  const r=new T.Mesh(new T.BoxGeometry(1,.042,.012),new T.ShaderMaterial({
   vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'void main(){gl_FragColor=vec4(1.,.84,.42,1.);}'
  }))
  cards[4].root.add(r);return r
 })
 function ray(i,x,y,u,v,active){
   const m=rays[i];m.visible=active
   m.position.set((x+u)/2,(y+v)/2,-.006)
   m.scale.x=Math.hypot(u-x,v-y);m.rotation.z=Math.atan2(v-y,u-x)
 }
 function draw(renderer,s,aspect,quiet,dt){
   const p=s.toy
   if(!p)return
   const {k,values:v,age}=p,won=p.won<0?0:ease(0,1.08,age-p.won)
   const enter=ease(0,.57,age)*(p.leaving<0?1:1-ease(0,.54,age-p.leaving))
   const half=Math.max(2.82,3.71/aspect)
   cam.left=-half*aspect;cam.right=half*aspect;cam.bottom=-half;cam.top=half;cam.updateProjectionMatrix()
   veil.material.uniforms.shade.value=enter*.805
   stage.position.y=(quiet?0:(1-enter)*5.23)-won*4
   stage.rotation.x=quiet?0:.45*(1-enter)
   stage.scale.setScalar(Math.max(.0001,enter*(1-won)))
   cards.forEach(({root},j)=>root.visible=j===k)
   const beat=echo(p)
   cards[k].items.forEach((m,i)=>{
     const hit=p.last===i?Math.exp(-6*(p.age-p.tap)):0
     const pulse=k===0&&beat>=0&&p.order[beat]===i?1-ease(.38,.78,(age-p.play-.88)-beat*.79):0
     const flash=Math.max(pulse,hit)
     const [x,y]=xy[k][i]
     m.position.set(x,y,0)
     let lit=flash
     if(k===0||k===2){
       const swing=quiet?0:(.032*Math.sin(age*2+i)+flash*.25*Math.sin(17*age))
       m.rotation.z=swing;m.position.x=x+.68*Math.sin(swing)
       if(k===2)lit=v[i]?.92:.02
     }else if(k===1){
       const a=-v[i]*pi/2
       m.rotation.z+=(a-m.rotation.z)*(quiet||!dt||age<.13?1:1-Math.exp(-dt*13))
     }else if(k===3){
       m.position.y=v[i]?0:.87*pearl(p,i)
       lit=v[i]?1:i===p.progress&&caught(p,i)?.92:i===p.progress?.29:0
     }else{
       const a=v[i]?-pi/4:pi/4
       m.rotation.z+=(a-m.rotation.z)*(quiet||!dt||age<.13?1:1-Math.exp(-dt*12))
       lit=hit*.6
     }
     m.material.uniforms.shine.value=lit
     m.scale.setScalar((k===0?1.09-i*.085:1)*(1+.083*flash))
   })
   if(k===4){
     const on=pathLights(v)
     ray(0,-2.3,-.65,-1.5,-.65,true)
     ray(1,-1.5,-.65,-1.5,on===0?-1.32:.65,true)
     ray(2,-1.5,.65,on===1?-2.55:1.5,.65,on>=1)
     ray(3,1.5,.65,1.5,on===2?1.34:-.81,on>=2)
   }
   bird.visible=won>0
   if(bird.visible){
     const f=p.age-p.won
     bird.material.uniforms.pigment.value.set(posts[k].ink).convertLinearToSRGB()
     bird.material.uniforms.flap.value=.19+.53*Math.sin(f*5)
     bird.position.set(.13*Math.sin(f),-.29+.075*Math.sin(3*f),1)
     bird.rotation.set(.61,quiet?.57:.612+.22*Math.sin(f*1.2)+2.5*(1-won),.08)
     bird.scale.setScalar(won*enter*1.43)
   }
   const auto=renderer.autoClear
   renderer.autoClear=false
   renderer.clearDepth()
   renderer.render(fog,cam);renderer.render(scene,cam)
   renderer.autoClear=auto
 }
 return {scene,fog,draw}
}
export function toyLayout(k,aspect){
 const h=Math.max(5.64,7.42/aspect)
 return xy[k].map(([x,y])=>[50+x*100/(h*aspect),50-y*100/h,(k===2?1.12:k===4?1.34:1.72)*100/(h*aspect),(k===4?1.22:2.47)*100/h])
}
