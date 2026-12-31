import * as T from 'three'
import {V} from './brush.mjs'

// A tight sun frustum covers the foreground. Use the same materials so
// leaves, moving cloth and skinning cut the right silhouettes in the map.
export function sunlight(uni){
 const res=matchMedia('(pointer:coarse)').matches?1024:1536
 const lens=new T.OrthographicCamera(-23,23,23,-23,1,129)
 const shadow=new T.WebGLRenderTarget(res,res,{depthTexture:new T.DepthTexture(res,res)})
 Object.assign(uni,{casting:{value:0},sunFrame:{value:new T.Matrix4()},occ:{value:null},texel:{value:new T.Vector2(1/res,1/res)}})
 lens.layers.set(1)
 const offset=V(.56,.79,-.41).normalize().multiplyScalar(65)
 const center=V()
 const draw=(renderer,scene,s)=>{
   center.set(Math.sin(s.yaw)*8,s.h,-Math.cos(s.yaw)*8)
   lens.position.copy(center).add(offset);lens.lookAt(center);lens.updateMatrixWorld()
   uni.sunFrame.value.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)
   uni.occ.value=null;uni.casting.value=1
   renderer.setRenderTarget(shadow);renderer.render(scene,lens)
   uni.casting.value=0;uni.occ.value=shadow.depthTexture
 }
 return {draw,shadow}
}

export function finish(uni){
 const target=new T.WebGLRenderTarget(8,8,{samples:2,depthTexture:new T.DepthTexture(8,8)})
 const scene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const cell=new T.Vector2(),focus={value:0}
 const pass=new T.ShaderMaterial({uniforms:{
   shot:{value:target.texture},depth:{value:target.depthTexture},cell:{value:cell},passage:uni.passage,night:uni.night,time:uni.time,focus
 },depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,fragmentShader:`
 varying vec2 st;uniform sampler2D shot,depth;uniform vec2 cell;
 uniform float night,time,focus,passage;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float dist(vec2 p){return .04/max(.00006,1.-texture2D(depth,p).r);}
 void main(){
   float z=dist(st);
   vec3 c=texture2D(shot,st).rgb;
   vec3 soft=vec3(0.),glow=vec3(0.);
   float dark=0.;
   float grain=hash(floor(st/cell)+floor(time*12.));
   float coc=focus*smoothstep(3.8,10.,z);
   for(int i=0;i<10;i++){
     float a=2.39996*float(i)+.43*grain;
     vec2 u=vec2(cos(a),sin(a))*cell*sqrt(.6+float(i));
     vec3 around=texture2D(shot,st+u*4.25).rgb;
     glow+=max(around-.61,vec3(0.))*.087;
     if(coc>.004)soft+=texture2D(shot,st+u*1.35*coc).rgb*.1;
     if(i<5){
       float h=(z-dist(st+u*2.47))/max(.15,z);
       dark+=smoothstep(.008,.057,h)*(1.-smoothstep(.07,.27,h));
     }
   }
   c=mix(c,soft,coc)*max(.76,1.-.052*dark);
   c+=glow*vec3(.52,.39,.206);
   float l=dot(c,vec3(.23,.67,.10));
   c=mix(vec3(l),c,.925);
   c=mix(c,c*vec3(1.035,.995,.93)+vec3(.012,.008,.027),1.-night);
   c=(c-.41)*1.066+.41;
   c+=vec3(.014,.022,.041)*(1.-smoothstep(.05,.45,l));
   c-=max(c-.84,vec3(0.))*.29;
   vec2 edge=st-.5;
   c*=1.-dot(edge,edge)*.395;
   c+=(grain-.5)*.018;
   if(passage>.0001){
     float r=length(edge*vec2(cell.y/cell.x,1.));
     float phi=atan(edge.y,edge.x);
     float swirl=.031*sin(phi*5.+r*7.-time*2.)+.017*cos(phi*12.-time*2.7);
     float k=passage*1.28-(1.-passage)*r*.74+swirl;
     float arc=37.*r-7.*time+swirl*13.;
     float ripples=sin(arc)+.27*sin(arc*2.-phi*3.);
     vec3 tide=vec3(.056,.182,.239)+vec3(.026,.071,.061)*ripples;
     tide+=vec3(.86,.62,.32)*(1.-smoothstep(.0,.038,abs(fract(arc*.159)-.53)))*.23;
     tide+=vec3(.36,.61,.65)*exp(-r*5.)*(.46+.16*cos(time*5.));
     tide+=vec3(.69,.51,.22)*exp(-65.*abs(k-.55));
     c=mix(c,tide,smoothstep(.12,.92,k));
   }
   gl_FragColor=vec4(c,1.);
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),pass);quad.frustumCulled=false
 scene.add(quad)
 return {target,scene,resize(w,h){target.setSize(w,h);cell.set(1/w,1/h)},
   draw(renderer,aperture){focus.value=aperture;renderer.setRenderTarget(null);renderer.render(scene,lens)}}
}
