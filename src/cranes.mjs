import * as T from 'three'
import {ease,deckY} from './world.mjs'
import {posts,carrying} from './post.mjs'
import {V,pi,brush,wood,cream,sun} from './brush.mjs'

// One folded sheet, with separate creases for the two moving wings.
// The neck points along +X and the two wing hinges run parallel to it.
export function folded(){
 const points=[],dye=[],hinges=[]
 function fold(a,b,c,d,wing=0){
   for(const v of [a,b,c]){points.push(...v);dye.push(d);hinges.push(wing)}
 }
 const chin=[.72,.68,0],brow=[.81,.79,0],beak=[1.07,.58,0],peak=[-.065,.43,0]
 for(const side of [-1,1]){
   const h=[.28,-.03,.077*side],r=[-.38,-.062,.08*side],root=[0,-.23,0]
   const shoulder=[.061,.065,.21*side],n=[.71,.735,.043*side],base=[.32,.081,0]
   fold(root,h,shoulder,.19);fold(root,shoulder,r,.4)
   fold(shoulder,h,peak,.63);fold(r,shoulder,peak,.18)
   fold(r,[-1.06,.59,0],[-.12,.074,0],.22)
   fold(r,[-.12,.074,0],peak,.43)
   fold(h,base,peak,.12);fold(h,n,base,.25);fold(h,chin,n,.54)
   fold(n,brow,base,.03);fold(n,chin,beak,.38);fold(n,beak,brow,.1)
   const leading=[.525,.12,.65*side],tip=[-.57,.46,1.23*side],fan=[-.51,.06,.56*side]
   fold(shoulder,leading,tip,.02,side)
   fold(shoulder,tip,fan,.68,side);fold(shoulder,fan,r,.23,side)
   fold(h,leading,shoulder,.47,side)
   const lip=[-.24,.235,.83*side]
   fold(lip,tip,[-.43,.162,.68*side],.93,side)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('dye',new T.Float32BufferAttribute(dye,1))
 g.setAttribute('hinge',new T.Float32BufferAttribute(hinges,1))
 return g
}
export function birdMaterial(colour){
 return new T.ShaderMaterial({side:T.DoubleSide,
  uniforms:{flap:{value:0},pigment:{value:new T.Color(colour).convertLinearToSRGB()}},
  vertexShader:`
    attribute float hinge,dye;uniform float flap;
    varying float lacquer;varying vec3 local;
    void main(){
     vec3 p=position;local=p;lacquer=dye;
     float a=hinge*flap*smoothstep(.21,.55,abs(p.z));
     vec2 crease=vec2(.055,hinge*.159);
     p.yz=crease+mat2(cos(a),-sin(a),sin(a),cos(a))*(p.yz-crease);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
  fragmentShader:`
    varying float lacquer;varying vec3 local;uniform vec3 pigment;
    void main(){
      float paper=fract(sin(dot(floor(local.xy*260.+local.z*31.),vec2(17.19,83.43)))*2453.2);
      vec2 q=vec2(local.x+local.z*.42,local.y+abs(local.z)*.51);
      float band=abs(fract(q.y*5.)-.5);
      float foil=1.-smoothstep(.02,.047,abs(length(fract(q*5.)-.5)-.41));
      vec3 c=mix(pigment,vec3(1.,.95,.8),lacquer);
      c=mix(c,vec3(1.,.82,.4),.44*foil*step(.04,band));
      gl_FragColor=vec4(c*(.94+paper*.09)+.035,1.);
    }`})
}
export function couriers(scene,boat,mat){
 const cord=brush(mat)
 cord.rope([14.42,3.19,-8.79],[14.42,3.19,-4.47],.009,.564,0xedb45c,0,32)
 for(let j=0;j<5;j++){
   const z=-8.07+j*.72,h=2.626+.564*((j-2)/3)**2
   cord.beam([14.42,h+.03,z],[14.42,h-.16,z],.009,wood)
   cord.box(14.42,h-.052,z,.056,.122,.036,sun,0,.113)
 }
 const line=cord.mesh();scene.add(line)
 const post=brush(mat)
 post.beam([.756,3.19,0],[.756,2.04,0],.014,cream)
 for(let j=0;j<4;j++)post.egg(.756,2.25+j*.069,0,.042,.05,.042,j%2?0xbb3520:sun)
 post.box(.756,1.872,0,.34,.37,.03,0xf5daa6)
 post.box(.756,1.855,.019,.344,.031,.009,0xb93c2c)
 post.box(.756,1.855,.026,.029,.37,.012,0xb93c2c)
 post.egg(.756,1.855,.035,.041,.046,.023,sun)
 const envelope=post.mesh();scene.add(envelope)
 // A restored world leaves its own little mobile on the opposite bell post.
 const memories=[0,1,2,3,4].map(k=>{
   const b=brush(mat)
   const colour=posts[k].ink
   b.beam([0,.03,0],[0,1.2,0],.011,sun)
   b.add(new T.TorusGeometry(.284,.029,6,24),0,0,0,sun,14)
   if(k===0){
     b.box(0,0,0,.311,.332,.09,0x9d3821)
     b.box(0,.035,.051,.245,.151,.017,cream,14)
     for(const sign of [-1,1])b.egg(sign*.096,-.091,.056,.027,.026,.026,sun,14)
   }else if(k===1){
     b.egg(-.04,0,0,.153,.082,.058,colour,14)
     b.pole(.126,0,0,.09,.012,.124,colour,0,4,0,0,pi*.5)
     b.egg(-.111,.025,.051,.014,.015,.015,0x241a16)
   }else if(k===2){
     b.egg(0,0,0,.156,.111,.08,0xef6726,17)
     for(const sign of [-1,1]){
       b.pole(sign*.088,.104,0,.058,.01,.136,colour,0,4)
       b.egg(sign*.06,.015,.081,.022,.019,.015,0x261933)
     }
   }else if(k===3){
     b.box(0,.11,0,.39,.04,.045,colour,14)
     for(const sign of [-1,1])b.box(sign*.109,-.02,0,.037,.3,.049,colour,14)
   }else{
     b.egg(0,0,0,.076,.076,.076,sun,14)
     b.add(new T.TorusGeometry(.16,.011,4,18),0,0,0,cream,14,1.17,.1,.84)
   }
   b.egg(0,-.344,0,.041,.069,.04,colour)
   const charm=b.mesh();scene.add(charm);return charm
 })
 const geo=folded(),mats=posts.map(p=>birdMaterial(p.ink))
 const flock=Array.from({length:25},(_,i)=>{
   const m=new T.Mesh(geo,mats[i%5]);scene.add(m);m.visible=false;return m
 })
 const hook=V(),wrist=V(),flat=new T.Quaternion()
 return (s,quiet)=>{
   for(const bird of flock)bird.visible=false
   const near=s.mode==='bay'&&Math.hypot(s.x-13.4,s.z+6.6)<12
   const aboard=['roof','launch','sail','cross','reel'].includes(s.mode)
   const onboard=aboard||s.mode==='transfer'
   const t=s.t,elapsed=t-(s.delivery?.at??-50),gift=near&&elapsed<6.6
   line.visible=near&&s.returned.size>0;line.position.set(-s.x,.482,-s.z)
   const shore=s.shore
   memories.forEach((m,k)=>{
     m.visible=!!(shore&&s.mode==='walk'&&shore.type===k&&(s.pages.get(shore.id)&4))
     if(m.visible){
       const z=shore.size*.52
       m.position.set(shore.x-s.x-.747,deckY(shore,z)+2.044,shore.z+z-s.z+.08)
       m.rotation.z=.126*Math.cos(s.t*2)
     }
   })
   envelope.visible=Boolean(shore&&s.mode==='walk'&&!s.mail.has(shore.type))
   if(envelope.visible){
     const z=shore.size*.52
     envelope.position.set(shore.x-s.x,deckY(shore,z),shore.z+z-s.z)
   }
   if(!near&&!s.mail.size&&!envelope.visible)return
   for(let i=0;i<5;i++)mats[i].uniforms.flap.value=.13+Math.sin(t*(quiet?2:7)+i)*.54
   if(envelope.visible){
     const id=shore.type,m=flock[id];m.visible=true
     m.position.copy(envelope.position).add(V(.75,1.58+.034*Math.sin(t*3),.19))
     m.rotation.set(.34,-.27+.19*Math.cos(t*1.4),.05)
     m.scale.setScalar(.218)
     mats[id].uniforms.flap.value*=.56
   }
   const live=carrying(s)
   boat.actor.palm.localToWorld(wrist.set(.015,.01,0))
   live.forEach((id,j)=>{
     const bird=flock[id]
     bird.visible=!s.toy||s.toy.leaving>=0
     const phase=t*1.36+j*2.4
     const flight=s.toy?0:ease(0,1.96,t-s.flightAt)
     hook.set(-.86-j*.28+.21*Math.sin(phase),1.73+.13*j+.11*Math.cos(phase*2),.25+.52*Math.cos(phase))
     hook.y+=s.h
     if(onboard){
       const air=boat.rig.localToWorld(V(-1.44-.51*j,1.45+.27*j+.16*Math.cos(phase*2),-.71+.63*Math.sin(phase)))
       hook.lerp(air,1-s.mix)
     }
     bird.position.copy(hook)
     if(j===live.length-1&&!aboard)bird.position.lerp(wrist,1-flight)
     bird.rotation.set(0,.58+.36*Math.sin(phase),.18*Math.cos(phase))
     if(onboard)bird.quaternion.premultiply(boat.rig.quaternion.clone().slerp(flat,s.mix))
     bird.scale.setScalar(.23)
   })
   if(!near)return
   let j=0
   for(const id of s.returned){
     const m=flock[id],at=s.delivery?.ids.indexOf(id)??-1
     const f=gift&&at>=0?ease(.39+at*.39,2.87+at*.39,elapsed):1
     const arc=Math.sin(pi*f)
     m.visible=true;const slot=[2,1,3,0,4][j]
     m.position.set(14.42-s.x,2.88+.564*((slot-2)/3)**2,-8.07+slot*.72-s.z)
     if(f<1){
       m.position.lerp(wrist,1-f)
       m.position.y+=arc*(.51+.085*j)
       m.position.z+=.46*arc
     }
     m.rotation.set(.24+.12*Math.sin(t*1.7+id),pi+.44+.24*Math.sin(id+t*.55),-.12+arc*.43)
     m.scale.setScalar(.235)
     mats[id].uniforms.flap.value*=1-.88*f
     j++
   }
   if(gift&&s.returned.size===5){
     for(let i=5;i<flock.length;i++){
       const u=ease(2.14+(i-5)*.073,5.56+(i-5)*.052,elapsed),m=flock[i]
       if(u<=0||u>=1)continue
       m.visible=true
       m.position.set(14.32-s.x-6.67*u,2.32+Math.sin(pi*u)*(.5+i%4*.28),-6.58-s.z+Math.sin(i*7.1+u*4)*(.41+u*1.64))
       m.rotation.set(.21,pi+.28*Math.sin(i*2+u*6),.3*Math.cos(u*5))
       m.scale.setScalar(.136*Math.sin(pi*u))
     }
   }
 }
}
