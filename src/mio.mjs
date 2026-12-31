import * as T from 'three'
import {ease,clamp} from './world.mjs'
import {V,pi} from './brush.mjs'

// The two scanned objects use the same ink, sunlight and blue skylight as the sets.
export function glaze(source,uni,actor=false){
 const map=source.material.map
 map.anisotropy=4
 return new T.ShaderMaterial({
   uniforms:{...uni,albedo:{value:map}},defines:actor?{HUMAN:1}:{},
   vertexShader:`
   #include <common>
   #include <skinning_pars_vertex>
   varying vec3 wp,nn;varying vec2 st;uniform float time;
   void main(){
     #include <beginnormal_vertex>
     #include <skinbase_vertex>
     #include <skinnormal_vertex>
     #include <begin_vertex>
     #include <skinning_vertex>
     #ifdef HUMAN
       float thread=smoothstep(.065,.106,abs(position.x))*smoothstep(.844,.919,position.y);
       transformed.z+=thread*(.019*sin(time*4.+position.x*51.)+.018);
       transformed.y+=thread*.013*sin(time*3.6+position.x*76.);
     #endif
     st=uv; nn=normalize(mat3(modelMatrix)*objectNormal);
     vec4 p=modelMatrix*vec4(transformed,1.);wp=p.xyz;
     gl_Position=projectionMatrix*viewMatrix*p;
   }`,
   fragmentShader:`
    varying vec3 wp,nn; varying vec2 st;
    uniform vec4 mothLight;
    uniform sampler2D albedo;uniform float night,time;
    void main(){
      vec3 pigment=pow(max(texture2D(albedo,st).rgb,vec3(0.)),vec3(.455));
      vec3 N=normalize(nn),eye=normalize(cameraPosition-wp);
      float edge=1.-max(dot(N,eye),0.);
      float sun=dot(N,normalize(vec3(.6,.71,-.46)));
      float light=.58*smoothstep(-.19,.05,sun)+.42*max(0.,sun);
      vec3 value=pigment*(vec3(.63,.69,.79)+vec3(.62,.48,.28)*light);
      float rim=pow(edge,3.)*smoothstep(-.25,.67,sun);
      value+=vec3(.68,.45,.17)*rim;
      value*=1.-.29*smoothstep(.78,.96,edge);
      value=mix(value,value*vec3(.37,.47,.66)+pigment*vec3(.29,.146,.044)*max(0.,N.z),night);
      vec3 dist=wp-mothLight.xyz;
      value+=vec3(1.,.56,.18)*mothLight.w/(1.+10.*dot(dist,dist));
      gl_FragColor=vec4(value,1.);
    }`
 })
}

// Joint measurements are proportions of the model's original height. The hat
// rides with the torso even where the brim overlaps a sleeve in the front view.
// Relax the skin across adjacent triangles. Weld only for this calculation,
// retaining distinct UV islands and authored normals in the render mesh.
function soften(geometry,count,ids,weights){
 const index=geometry.index.array,p=geometry.attributes.position
 const points=new Map(),node=new Uint32Array(p.count)
 for(let i=0;i<p.count;i++){
   const k=Math.round(p.getX(i)*1e5)+','+Math.round(p.getY(i)*1e5)+','+Math.round(p.getZ(i)*1e5)
   if(!points.has(k))points.set(k,points.size)
   node[i]=points.get(k)
 }
 const n=points.size,degree=new Float32Array(n)
 let field=new Float32Array(n*count),next=new Float32Array(n*count)
 const adj=new Uint32Array(index.length)
 for(let j=0;j<p.count;j++)for(let k=0;k<4;k++)if(weights[j*4+k]>0)field[node[j]*count+ids[j*4+k]]=weights[4*j+k]
 for(let i=0;i<index.length;i++){adj[i]=node[index[i]];degree[adj[i]]++}
 for(let pass=0;pass<12;pass++){
   next.fill(0)
   for(let j=0;j<adj.length;j+=3){
     const a=adj[j]*count,b=adj[j+1]*count,c=adj[j+2]*count
     for(let k=0;k<count;k++){
       next[a+k]+=field[b+k]+field[c+k]
       next[b+k]+=field[a+k]+field[c+k]
       next[c+k]+=field[a+k]+field[b+k]
     }
   }
   for(let i=0;i<n;i++){
     const factor=.365/Math.max(1,degree[i])
     for(let j=i*count;j<(i+1)*count;j++)next[j]=field[j]*.27+next[j]*factor
   }
   ;[field,next]=[next,field]
 }
 for(let i=0;i<p.count;i++){
   const off=i*4
   weights.fill(0,off,off+4)
   for(let j=0;j<count;j++){
     const w=field[node[i]*count+j]
     if(w<=weights[off+3])continue
     let slot=off+3
     while(slot>off&&weights[slot-1]<w){weights[slot]=weights[slot-1];ids[slot]=ids[slot-1];slot--}
     weights[slot]=w;ids[slot]=j
   }
   const sum=weights[off]+weights[off+1]+weights[off+2]+weights[off+3]
   for(let k=0;k<4;k++)weights[off+k]/=sum
 }
}

export function fisher(source,uni){
 const geometry=source.geometry
 geometry.rotateY(pi)
 // Sculpt the lowest part of the chin while the mesh is in its rest pose.
 // The collars, bangs, mouth and cheek contour retain their original UVs.
 const vertices=geometry.attributes.position
 for(let i=0;i<vertices.count;i++){
   const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i)
   const face=ease(.036,.059,-z)*(1-ease(.03,.047,Math.abs(x)))
   const jaw=face*ease(.844,.86,y)*(1-ease(.867,.884,y))
   const tip=jaw*(1-ease(.006,.023,Math.abs(x)))
   vertices.setXYZ(i,x*(1+.075*jaw),y+.0038*tip,z+.003*tip)
 }
 vertices.needsUpdate=true
 const joints=[]
 function joint(parent,x,y,z){
   const bone=new T.Bone()
   bone.userData={rest:V(x,y,z),index:joints.length}
   bone.position.copy(bone.userData.rest)
   if(parent){bone.position.sub(parent.userData.rest);parent.add(bone)}
   joints.push(bone);return bone
 }
 const hips=joint(null,0,.514,-.019),back=joint(hips,0,.607,-.009),neck=joint(back,0,.848,.005)
 const sides=[-1,1].map(sign=>{
   const arm=joint(back,sign*.081,.787,.003)
   const fore=joint(arm,sign*.128,.64,-.005)
   const hand=joint(fore,sign*.165,.519,-.048)
   const thigh=joint(hips,sign*.05,.491,-.024)
   const shin=joint(thigh,sign*.071,.263,-.028)
   const foot=joint(shin,sign*.075,.079,0)
   return {sign,arm,fore,hand,thigh,shin,foot}
 })
 const p=geometry.attributes.position,w=new Float32Array(4*p.count),ids=new Uint16Array(w.length)
 for(let i=0;i<p.count;i++){
   const k=i*4,x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
   const {arm,fore,hand,thigh,shin,foot}=sides[Number(p.getX(i)>0)]
   function pair(a,b,t){
     w[k]=1-t;w[k+1]=t;ids[k]=a.userData.index;ids[k+1]=b.userData.index
   }
   const rim=z>.054&&y>.591
   const seam=clamp(.082+.108*(.685-y)+.026*(1-ease(.48,.606,y)),.067,.121)
   if(y>.824&&(!rim||y>.863))pair(back,neck,ease(.833,.89,y))
   else if(rim)pair(hips,back,ease(.58,.68,y))
   else if(y>.406&&x>seam-.008&&(x>.147||z>-.069)&&y<.83){
     const a=ease(seam-.008,seam+.031,x)*(1-ease(.782,.83,y))
     const elbow=ease(.566,.684,y)
     const palm=1-ease(.488,.55,y)
     ids[k]=back.userData.index;w[k]=1-a
     ids[k+1]=arm.userData.index;w[k+1]=a*elbow
     ids[k+2]=fore.userData.index;w[k+2]=a*(1-elbow)*(1-palm)
     ids[k+3]=hand.userData.index;w[k+3]=a*palm
   }else if(y>.539)pair(hips,back,ease(.54,.691,y))
   else if(y>.36)pair(thigh,hips,Math.max(ease(.391,.521,y),ease(.35,.44,y)*(1-ease(.01,.046,x))))
   else if(y>.156)pair(shin,thigh,ease(.206,.32,y))
   else pair(foot,shin,ease(.041,.11,y))
 }
 soften(geometry,joints.length,ids,w)
 // Lock the face to one bone after smoothing. Blend only under the neck.
 for(let i=0;i<p.count;i++){
   const y=p.getY(i),z=p.getZ(i),x=Math.abs(p.getX(i)),k=i*4
   if(y>.88||(y>.839&&z<-.028&&x<.048)){
     const f=Math.max(ease(.839,.854,y),ease(.866,.88,y))
     ids[k]=neck.userData.index;ids[k+1]=back.userData.index
     w[k]=f;w[k+1]=1-f;w[k+2]=w[k+3]=0
   }
 }
 // Close the fingertips around the bamboo grip in the rest pose.
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(x>.151&&y<.478&&y>.394){
     const a=clamp((.478-y)*18)
     p.setXYZ(i,x-.009*a,y+(.475-y)*.78*a,z+.028*a)
   }
 }
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4))
 const mesh=new T.SkinnedMesh(geometry,glaze(source,uni,true))
 mesh.add(hips);mesh.bind(new T.Skeleton(joints));mesh.scale.setScalar(1.75)
 mesh.frustumCulled=false
 function animate(s,cinch,quiet){
   const t=s.t,foot=['walk','bay'].includes(s.mode),moving=foot?Math.min(1,Math.abs(s.speed)/2.6):0
   const reach=s.used==null?0:ease(0,.24,t-s.used)*(1-ease(.58,1.19,t-s.used))
   const held=s.t-(s.glowAt??-100)
   const hold=foot&&s.mode==='walk'?ease(.1,1.62,held)*(1-ease(6.54,8.21,held))*(1-moving):0
   const riding=s.inside?.hop?Math.sin(pi*clamp((t-s.inside.hop.at)/8.8)):0
   const strike=s.ring?ease(0,.17,t-s.ring.t)*(1-ease(.26,1.1,t-s.ring.t)):s.lastPlace==='give'?0:reach*.69
   const glance=(s.mode==='roof'?1:s.mode==='launch'?1-ease(0,.85,s.age):0)*(.46+.41*(.5+.5*Math.sin(.47*t)))
   const motion=quiet?.23:1,sway=motion*Math.sin(t*1.72)
   const impact=s.impact==null?9:s.t-s.impact
   const weight=s.mode==='launch'?.46*ease(.08,1.2,s.age)*(1-ease(1.6,2.18,s.age))+.75*Math.exp(-6*impact)*Math.sin(11*impact):0
   const crouch=s.lastPlace==='cat'?reach:0
   const a=s.walk*.76
   const greeting=s.mode==='walk'&&s.story?t-s.story.at:99
   const hello=ease(0,.38,greeting)*(1-ease(1.64,2.63,greeting))
   const at=t-(s.delivery?.at??-100)
   const offer=ease(.03,.54,at)*(1-ease(1.85,3.14,at))
   const bow=ease(2.69,3.54,at)*(1-ease(4.04,5.19,at))
   const watch=ease(.25,1.9,t-s.festival)*(1-ease(10.,13.,t-s.festival))
   const attend=foot&&s.mode==='bay'&&s.x>11?ease(11.25,12.81,s.x)*(1-moving):0
   const cat=s.lastPlace==='cat'?ease(0,.45,t-s.used)*(1-ease(1.37,2.35,t-s.used)):0
   const listen=s.toy?.k===0?Math.sin(7.9*s.toy.age)*.093:0
   mesh.position.set(0,foot?.018+.031*moving*Math.abs(Math.sin(a))-.162*crouch:-.027-.088*weight,-.21)
   mesh.position.y-=riding*.086
   mesh.rotation.y=foot?0:-.24-glance*.84+s.steer*.16
   hips.rotation.set(-.054*weight,foot?.097*Math.sin(a):-.06*cinch,sway*.018)
   back.rotation.set(-.06-.29*weight-.34*crouch+.19*cinch+sway*.024-.17*strike-.24*bow-.18*riding-.115*hello-.13*offer-.13*cat,
     foot?-.142*Math.sin(a)*moving:-.21*glance+.11*Math.sin(t*.66)*motion,
     .023*sway-s.steer*.085)
   neck.rotation.set(.026+.088*glance-.28*crouch+.21*cinch+.033*sway-.193*bow+.31*watch-.139*cat+.052*attend,foot?Math.sin(t*.93)*.15+.218*attend+listen:-glance*.39-.36*s.steer,.094*glance+.132*cat+.091*attend*Math.sin(t*1.19))
   for(const {sign:k,arm,fore,hand,thigh,shin,foot:shoe} of sides){
     const lead=k>0,b=k*Math.sin(a)*moving,raised=lead?1:.16
     const pull=raised*cinch
     arm.rotation.set(foot?-.47*b+strike*raised*1.35+.71*offer*raised+.31*hello*raised+.99*hold*raised+.3*cat*raised:.16+raised*.22+pull*.51+weight*.26,
       k*.09,k*(-.185+.068*sway+.13*weight-1.086*riding),'YXZ')
     fore.rotation.set(foot?.29+.17*b+strike*.36+.59*offer*raised+.41*hello*raised+.73*hold*raised:lead?1.04+.15*sway+.28*pull:.29+.64*cinch,-k*.12,-k*.084)
     hand.rotation.x=.13+pull*.12-.32*hold*raised
     thigh.rotation.set(foot?.09+.52*b+.68*crouch+.44*riding:.107+.38*weight+.065*k,0,k*(foot?-.064:0))
     shin.rotation.x=foot?-.095-.72*Math.max(0,Math.cos(a)*k)*moving-1.33*crouch-.86*riding:-.174-.76*weight
     shoe.rotation.x=foot?-.055+.11*b+.65*crouch:.08+.39*weight-.065*k
   }
   mesh.updateWorldMatrix(true,true)
 }
 return {mesh,animate,palm:sides[1].hand,neck}
}
