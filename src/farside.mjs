import * as T from 'three'
import {place} from './places.mjs'
import {performance as inhabitants} from './tales.mjs'
import {curios,drift} from './oddities.mjs'
import {ease,clamp} from './world.mjs'
import {V,pi,tau} from './brush.mjs'

export function farSide(renderer,camera,sun,film,reflection,uni,dome,surface,paint,boat){
 const scene=new T.Scene(),sky=dome.clone(),sea=surface.clone()
 const mirror=camera.clone(),puppet=new T.Group()
 scene.add(sky,sea,puppet)
 const rig=boat.rig,actor=boat.actor
 let state=null,group=null,motion=[],lastT=-1
 const eye=V(),look=V(),aim=V(),pos=V()
 function clear(){
   if(!group)return
   scene.remove(group)
   const garbage=new Set()
   group.traverse(m=>{
     if(m.isInstancedMesh)garbage.add(m)
     if(m.geometry)garbage.add(m.geometry)
     if(m.material&&m.material!==paint)garbage.add(m.material)
   })
   for(const res of garbage)res.dispose()
   motion=[];group=null;state=null
   actor.mesh.rotation.z=0;rig.add(actor.mesh)
   uni.realm.value=uni.magic.value=0
 }
 function draw(s,dt,quiet,pitch,zoom){
   const p=s.inside,k=p.k,t=s.t
   const fresh=p!==state||dt===0||t<lastT
   lastT=t
   if(p!==state){
     clear();state=p
     group=new T.Group();scene.add(group)
     group.add(place(paint,p))
     motion=[inhabitants(paint,group,p),curios(paint,group,p),drift(group,p)]
     group.traverse(m=>{if(m.material===paint)m.layers.enable(1)})
     puppet.add(actor.mesh)
   }
   const since=t-p.finale
   const awake=!!(p.bits&4)
   const high=awake?ease(0,3.35,since):0
   uni.magic.value=high
   uni.realm.value=k+1
   uni.time.value=t
   uni.origin.value.set(p.x,p.z)
   uni.actorY.value=s.h
   uni.night.value=Math.max(0,[.52,.01,.47,.08,.58][k]-.11*high)
   uni.mothLight.value.w=uni.response.value=uni.rain.value=uni.speed.value=uni.turnover.value=0
   uni.whale.value.set(999,0,999)
   uni.since.value=uni.altitude.value=50
   uni.clearance.value=0
   group.position.set(-p.x,0,-p.z)
   puppet.rotation.y=-s.yaw;puppet.position.set(0,s.h,0)
   actor.animate({...s,mode:'walk',story:null,glowAt:-100,delivery:null},0,quiet)
   if(p.hop)actor.mesh.rotation.z=.096*Math.sin(3*t)
   else actor.mesh.rotation.z=0
   for(const fn of motion)fn(s,p,t-p.entered+p.variation*1.74)
   const narrow=camera.aspect<.91
   const intro=(1-ease(.2,3.83,t-p.entered))*(quiet?0:1)
   const finale=awake?ease(.04,1.94,since)*(1-ease(k===0?8.3:5.91,k===0?10.3:7.82,since))*(quiet?.42:1):0
   const lookAtHero=finale*(1-ease(.2,2.1,s.speed))
   const follow=(narrow?6.74:5.46)+intro*4.8-2.47*zoom+lookAtHero*1.03
   const h=s.cam+intro*.21
   const yawX=Math.sin(h),yawZ=-Math.cos(h)
   pos.set(-yawX*follow,s.h+2.86+intro*3.6-.76*zoom,-yawZ*follow)
   aim.set(yawX*2.27,s.h+1.35+pitch*6.1+intro*.82,yawZ*2.27)
   if(p.hop){
     const u=(t-p.hop.at)/8.8,air=Math.sin(pi*u)
     pos.lerp(V(5.12*Math.cos(u*tau),s.h+2.92,6.72),air)
     aim.lerp(V(0,s.h-.68,-2.67),air)
     actor.mesh.rotation.y+=.09*air
   }else if(lookAtHero>.001){
     const shift=k===0?1.91:k===2?3.13:k===3?-2.24:1.1
     pos.lerp(V(shift,s.h+(k===2?1.99:k===3?3.63:3.09),narrow?7.31:k>=3?9.72:5.3),lookAtHero)
     aim.lerp(V(k===2?p.points[4].x-p.x:-p.x,[2.88,6,1.16,5.02,6.37][k],k===2?p.points[4].z-p.z-1.63:-20-p.z),lookAtHero)
   }
   if(p.last===3&&t-p.flash<4.7&&!quiet){
     const age=t-p.flash,side=p.points[5],x=side.x-p.x,z=side.z-p.z-1.12
     const f=ease(0,1.24,age)*(1-ease(3.4,4.7,age))*(1-ease(.05,.7,s.speed))
     pos.lerp(V(x-1.61,s.h+(k===1?2.29:1.81),z+1.81),f)
     aim.lerp(V(x,s.h+(k===1?1.67:1.33),z),f)
   }
   const f=fresh?1:1-Math.exp(-dt*10)
   eye.lerp(pos,f);look.lerp(aim,f)
   camera.position.copy(eye);camera.fov=(narrow?75:59)-zoom*9;camera.updateProjectionMatrix()
   camera.lookAt(look);camera.updateMatrixWorld()
   sky.position.copy(eye);sea.position.y=0
   sun.draw(renderer,scene,s)
   mirror.copy(camera);mirror.position.y=-eye.y
   mirror.up.set(0,-1,0);mirror.lookAt(look.x,-look.y,look.z);mirror.updateMatrixWorld()
   uni.repro.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   sea.visible=false;uni.reflection.value=1;uni.mirror.value=null;sky.position.copy(mirror.position)
   renderer.setRenderTarget(reflection);renderer.render(scene,mirror)
   sea.visible=true;uni.reflection.value=0;uni.mirror.value=reflection.texture;sky.position.copy(eye)
   renderer.setRenderTarget(film.target);renderer.render(scene,camera);film.draw(renderer,zoom)
 }
 return {draw,clear}
}
