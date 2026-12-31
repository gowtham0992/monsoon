import * as T from 'three'
import {tau} from './brush.mjs'
import {random} from './world.mjs'

// Moon jellies pulse across the upper sea. Each bell contracts before its
// trailing streamers, and the whole shoal advances along a broad arc.
export function medusae(scene,uni){
 const positions=[],st=[]
 function surface(nx,ny,fn){
   function emit(i,j){
     const u=i/nx,v=j/ny,[x,y,z,part]=fn(u,v)
     positions.push(x,y,z);st.push(u,part+v*.98)
   }
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
     emit(i,j);emit(i+1,j);emit(i+1,j+1)
     emit(i+1,j+1);emit(i,j+1);emit(i,j)
   }
 }
 surface(32,8,(u,v)=>{
   const a=u*tau,b=v*1.83,r=Math.sin(b)*(.988+.023*Math.sin(12*a))
   return [r*Math.cos(a),-.81*Math.cos(b)+.058*v*v*Math.sin(10*a),r*Math.sin(a),0]
 })
 for(let i=0;i<11;i++){
   const a=i*tau/11,r=i%3?.65:.24
   surface(1,16,(u,v)=>{
     const w=(u-.5)*(.028+.053*(1.-v))*(i%3?1:2.6)
     return [Math.cos(a)*r+w*Math.sin(a),v*(2.34+.91*Math.sin(i*1.47))+.075,Math.sin(a)*r+w*Math.cos(a),1]
   })
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
 const n=27,rand=random(8254)
 g.setAttribute('school',new T.InstancedBufferAttribute(Float32Array.from({length:n*4},()=>rand()),4))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:uni,side:T.DoubleSide,
  vertexShader:`
  uniform float time,turnover; uniform vec2 dir;
  attribute vec4 school;
  varying float power,alpha;varying vec3 color;
  void main(){
    float t=time*(.89+school.x*.24)+school.w*20.;
    float tail=step(1.,uv.y),f=fract(uv.y);
    float pump=sin(t*2.45-f*1.45);
    vec3 p=position;
    p.xz*=1.+.16*pump;
    p.y*=1.-.12*pump;
    p.xz+=tail*f*vec2(sin(t*1.86-f*5.+position.z),cos(t*1.51-f*5.+position.x))*.57;
    float age=fract(time*.033+school.x);
    float side=sign(school.z-.5);
    float across=side*(5.3+abs(school.z-.5)*38.+2.8*sin(t*.51));
    vec2 center=dir*(46.-age*55.)+vec2(dir.y,-dir.x)*across;
    float y=56.4-school.w*8.+1.2*sin(t*.89)-.36*pump;
    float size=.47+1.28*school.y;
    vec3 world=vec3(center.x,y,center.y)+p*size;
    power=.44+.33*pow(abs(cos(uv.x*37.699)),22.)+.53*smoothstep(.86,.98,f);
    alpha=mix(.51,.84*(1.-f*.73),tail)*smoothstep(0.,.15,age)*(1.-smoothstep(.86,1.,age));
    alpha*=smoothstep(.68,.95,turnover);
    color=mix(vec3(.43,.97,1.),vec3(1.,.56,.48),step(.61,school.w));
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,
  fragmentShader:`varying float power,alpha;varying vec3 color;void main(){gl_FragColor=vec4(color*power+.13,alpha);}`
 })
 const shoal=new T.InstancedMesh(g,m,n);shoal.frustumCulled=false;scene.add(shoal)
 return s=>{shoal.visible=s.surface>.68}
}
