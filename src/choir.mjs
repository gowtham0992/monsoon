import * as T from 'three'
import {random,ease} from './world.mjs'
import {V,tau} from './brush.mjs'
// The bells return a school of small bright fish to the ocean above.
// Sample the same curve twice to orient each swimmer along its trajectory.
export function choir(scene,uniforms){
 const n=418,r=random(908),g=new T.BufferGeometry(),v=[]
 const rings=[[-.62,.035],[-.46,.12],[-.27,.15],[.02,.11],[.34,.033]]
 const at=(index,k)=>{
  const [x,w]=rings[index],u=k/7*tau
  return [x,w*Math.cos(u),w*.75*Math.sin(u)]
 }
 for(let j=0;j<4;j++)for(let k=0;k<7;k++){
  v.push(...at(j,k),...at(j,k+1),...at(j+1,k),...at(j+1,k),...at(j,k+1),...at(j+1,k+1))
 }
 v.push(.24,0,0,.69,.21,0,.53,0,0,.24,0,0,.69,-.21,0,.53,0,0)
 for(const z of [-1,1])v.push(-.33,0,0,.16,-.08,.29*z,-.05,0,0)
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.computeVertexNormals()
 g.setAttribute('rnd',new T.InstancedBufferAttribute(Float32Array.from({length:n*4},()=>r()),4))
 uniforms.bloom={value:0}
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
  uniform float response,time,bloom;uniform vec2 heart;attribute vec4 rnd;varying vec3 c;
  vec3 river(float t){
    float z=rnd.x*6.28;
    float a=z+t*1.25;
    float radius=2.+(3.+7.*rnd.y)*smoothstep(0.,3.6,t);
    float altitude=1.92+t*(2.87+rnd.z*1.63)+.63*sin(2.*a);
    if(bloom==1.){radius+=t*.73;altitude=7.5+1.7*t+3.*sin(2.*a);}
    if(bloom==2.){radius+=sin(t*.73)*3.;altitude=22.-1.84*t+4.*sin(z);}
    if(bloom==3.){altitude=1.7+1.55*t+5.*rnd.x;radius+=1.5*cos(t);}
    if(bloom==4.){radius+=3.;altitude=15.+4.7*sin(a*.75)+4.*rnd.y;}
    return vec3(heart.x+radius*cos(a),altitude,heart.y+radius*sin(a));
  }
  void main(){
    float t=response-rnd.w*3.;
    vec3 p=river(t),f=normalize(river(t+.02)-p),z=normalize(cross(f,vec3(0.,1.,0.)));
    mat3 frame=mat3(-f,cross(-f,z),z);
    vec3 q=position;
    q.z+=sin(time*12.+17.*rnd.y+q.x*5.)*smoothstep(-.25,.66,q.x)*.12;
    if(bloom==1.){q.z*=2.7;q.y+=abs(q.z)*sin(time*7.+rnd.y*9.);}
    if(bloom==2.){q.y*=1.53;q.x*=.48;q.z*=.48;}
    if(bloom==3.)q*=vec3(.19,.57,.53);
    if(bloom==4.)q*=vec3(1.22,1.07,1.08);
    float scale=smoothstep(.02,.39,t)*(1.-smoothstep(7.,10.,t))*(.46+rnd.z*.84);
    float light=abs(dot(frame*normal,vec3(.23,.6,.73)));
    c=mix(vec3(1.,.51,.09),vec3(1.,1.,.81),light*.65+rnd.x*.42);
    if(rnd.y<.27)c=vec3(.29,.93,1.);
    if(bloom==1.)c=mix(vec3(1.,.7,.32),vec3(1.,1.,.94),rnd.y);
    if(bloom==2.)c=mix(vec3(.98,.18,.32),vec3(1.,.92,.82),rnd.z);
    if(bloom==3.)c=vec3(1.,.95,.32)*(.55+.45*sin(time*5.+z.x*66.));
    if(bloom==4.)c=mix(vec3(.35,.47,1.),vec3(.54,1.,.88),rnd.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(p+frame*q*scale,1.);
  }`,fragmentShader:`varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}`})
 const school=new T.InstancedMesh(g,mat,n)
 school.frustumCulled=false;scene.add(school)
 return s=>{
   const age=s.ring?s.t-s.ring.t:99
   uniforms.response.value=age
   school.visible=age<13&&!!s.shore
   if(!school.visible)return 0
   uniforms.bloom.value=s.shore.type
   uniforms.heart.value.set(s.shore.x-s.x,s.shore.z-s.z)
   return ease(0,2.8,age)*(1-ease(7.65,11.5,age))
 }
}
