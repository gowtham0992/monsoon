import {farSide} from './farside.mjs'
import {gardens} from './garden.mjs'
import {fork,landingHeight,inGarden,routine} from './neighbours.mjs'
import {couriers} from './cranes.mjs'
import {theatre} from './theatre.mjs'
import {shower} from './rain.mjs'
import {medusae} from './jellies.mjs'
import {lamp} from './beacon.mjs'
import {nightFlight} from './flight.mjs'
import {keeper} from './nami.mjs'
import {terrain} from './terrain.mjs'
import {spray} from './spray.mjs'
import {villageLife} from './sumi.mjs'
import {arc,onFoot} from './world.mjs'
import {festival} from './festival.mjs'
import {plaques} from './street.mjs'
import {sunlight,finish} from './film.mjs'
import {choir} from './choir.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {paints} from './paint.mjs'
import {harbour} from './bay.mjs'
import {migrations} from './life.mjs'
import {skiff} from './boat.mjs'
import {brush,V,pi,bough} from './brush.mjs'
import {ease,clamp,height,distance,random,STRAIT} from './world.mjs'
export const asset=name=>globalThis.__monsoon?.[name]??'./public/'+name
export async function stage(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
 renderer.info.autoReset=false
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.04,660)
 const secondary=camera.clone(),reflection=new T.WebGLRenderTarget(16,16)
 const tex=new T.TextureLoader()
 const [sky,tiles,animal,grove,shops,mio,skiffModel,namiAsset]=await Promise.all([tex.loadAsync(asset('horizon.jpg')),tex.loadAsync(asset('village.jpg')),new GLTFLoader().loadAsync(asset('leviathan.glb')),
   tex.loadAsync(asset('canopy.jpg')),tex.loadAsync(asset('stalls.jpg')),
   new GLTFLoader().loadAsync(asset('mio.glb')),new GLTFLoader().loadAsync(asset('skiff.glb')),new GLTFLoader().loadAsync(asset('nami.glb'))])
 tiles.anisotropy=4;grove.anisotropy=4;shops.anisotropy=4
 const signs=plaques()
 const uni={passage:{value:0},realm:{value:0},magic:{value:0},mothLight:{value:new T.Vector4()},awning:{value:new T.Vector2(1000,1000)},rain:{value:0},kettlePos:{value:V()},actorY:{value:0},clearance:{value:0},traces:{value:Array.from({length:16},()=>V())},since:{value:100},strike:{value:new T.Vector2()},signs:{value:signs},grove:{value:grove},shops:{value:shops},turnover:{value:0},response:{value:99},heart:{value:new T.Vector2()},time:{value:0},night:{value:0},origin:{value:new T.Vector2()},dir:{value:new T.Vector2()},whale:{value:V()},reflection:{value:0},
   horizon:{value:sky},atlas:{value:tiles},mirror:{value:null},repro:{value:new T.Matrix4()},speed:{value:0},altitude:{value:0},anchor:{value:new T.Vector2()},age:{value:0},radius:{value:0}}
 const sun=sunlight(uni),film=finish(uni)
 const {sky:cloud,paint,sea}=paints(uni)
 const dome=new T.Mesh(new T.SphereGeometry(495,64,32),cloud);dome.renderOrder=-999;scene.add(dome)
 const surface=new T.Mesh(new T.PlaneGeometry(680,680).rotateX(-pi/2),sea)
 scene.add(surface)
 const model=animal.scene.children[0],life=migrations(scene,uni,model)
 const drizzle=shower(scene,uni),song=choir(scene,uni),beams=lamp(scene,uni),drift=medusae(scene,uni)
 const actor=mio.scene.children[0],hull=skiffModel.scene.children[0]
 // Only static scenery can obstruct the follow camera. The rig, its
 // accessories and the carried lamp must never be cut away by that mask.
 const rigPaint=new T.ShaderMaterial({uniforms:{...uni,clearance:{value:0}},vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader,side:paint.side})
 const boat=skiff(rigPaint,uni,actor,hull);boat.rig.traverse(o=>o.layers.enable(1));scene.add(boat.rig,boat.line,boat.bead)
 const far=farSide(renderer,camera,sun,film,reflection,uni,dome,surface,paint,boat)
 const neighbours=gardens(scene,rigPaint,uni,boat)
 const village=harbour(paint),birds=couriers(scene,boat,rigPaint),cabinet=theatre()
 const nami=namiAsset.scene.children[0],attend=keeper(village,nami,uni),flight=nightFlight(scene,rigPaint,uni,boat)
 const activity=festival(village,scene,uni),town=villageLife(village,paint,uni),splash=spray(scene,uni)
 village.traverse(o=>{if(o.material===paint)o.layers.enable(1)})
 const distant=Array.from({length:5},(_,i)=>{
   const b=brush(paint)
   b.egg(0,0,0,12,3.45,12,0x5c8472,6,9)
   b.pole(0,-3,0,2,11,6,0x9dabae,4,7)
   const r=random(1134+i)
   for(let j=0;j<11;j++){
     const x=Math.sin(j*2.4),z=Math.cos(j*2.4)
     b.pole(9*x,-1.8-r(),9*z,.43,2.3,4+r()*5,0x637669,4,5)
     b.beam([x*8,1,z*8],[x*7,3.92,z*7],.226,0x51402f)
     b.add(new T.PlaneGeometry(5.38,4.6),x*7,4.2+r(),z*7,0xffffff,i===2?12:10+j%2,-.37,j*2.4)
     b.add(new T.PlaneGeometry(5.18,4.6),x*7,4+r(),z*7,0xffffff,i===2?12:10+j%2,-.45,1.54+j*2.4)
   }
   if(i===0){for(let j=0;j<3;j++){b.box(0,4+j*3,0,6-j,3,5-j,0xe49a65);b.pole(0,5.6+j*3,0,5-j,2,1.42,0x243c5f,0,4)}}
   if(i===4){b.pole(0,8,0,2.62,1.15,13,0xffead1,3,11);b.pole(0,9,0,1.91,1.77,1.65,0xc74729,0,12);b.pole(0,15.4,0,1.28,1.28,2,0xffd783,5);b.pole(0,17,0,2.08,.19,1.5,0x244950)}
   if(i===1){b.pole(0,6,0,2,1,11,0xedc598);b.box(0,10,1,.45,7,.26,0xefe5ce,0,0,0,.61);b.box(0,10,1,7,.45,.26,0xefe5ce,0,0,0,.61)}
   if(i===2){b.pole(0,6,0,1.25,.43,9,0x654739);bough(b,0,11,0,6.7,2,1)}
   if(i===3){b.box(0,10,0,13,1,1,0xdb4225);for(const k of [-1,1])b.box(4*k,6,0,1,9,1,0xd85332)}
   return b.mesh().geometry
 })
 const active=new Map(),cache=new Map(),worker=terrain(paint,cache)
 function stream(s){
   worker.begin()
   const keep=new Set(s.area.map(a=>a.id))
   for(const [id,m] of active)if(!keep.has(id)){
     scene.remove(m);active.delete(id)
     if(cache.has(id)){cache.get(id).dispose();cache.delete(id)}
   }
   for(const a of s.area){
     const d=distance(s,a)
     let m=active.get(a.id)
     if(!m){
       m=a.type===-1?village:new T.Mesh(distant[a.type],paint)
       m.layers.enable(1);scene.add(m);active.set(a.id,m)
     }
     if(a.type!==-1){
       if(d<111||a.id==='0,-1'&&d<121)worker.request(a,a.id==='0,-1'||d<38)
       if(cache.has(a.id)&&d>125){cache.get(a.id).dispose();cache.delete(a.id)}
       m.geometry=cache.get(a.id)??distant[a.type]
       m.scale.setScalar(cache.has(a.id)?1:a.size/12)
     }
     m.position.set(a.x-s.x,height(s,a),a.z-s.z)
     m.visible=d<217
   }
 }
 const look=V(),eye=V(),axis=V(),aim=V(),top=V()
 const dolly=V(),gaze=V()
 let prev=null,tide=0,clear=0
 let scale=1,mean=0,count=0
 function resize(){
   const w=Math.max(2,canvas.clientWidth),h=Math.max(2,canvas.clientHeight)
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(1560000/(w*h)))*scale)
   renderer.setSize(w,h,false);reflection.setSize(Math.floor(canvas.width*.45),Math.floor(canvas.height*.45))
   film.resize(canvas.width,canvas.height);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize()
 function draw(s,{quiet=false,peek=0,pitch=0,dt=0,zoom=0}={}){
   renderer.info.reset()
   const route=s.gate?s.t-s.gate.at:3
   uni.passage.value=ease(0,.79,route)*(1-ease(.99,1.84,route))
   if(s.inside){
     prev=null
     far.draw(s,dt,quiet,pitch,zoom)
     return
   }
   far.clear()
   const walking=onFoot(s),roof=s.mode==='roof',launch=s.mode==='launch',reel=s.mode==='reel',t=s.t
   const f=s.surface,roll=quiet?pi*f:pi*ease(.12,.88,f)
   const flip=Math.cos(roll),crossing=s.mode==='cross',high=0
   uni.turnover.value=f
   const enter=roof?0:launch?ease(.02,2.86,s.age):1
   const answer=song(s)
   const short=camera.aspect<.91
   const pulling=reel?ease(0,.62,s.age)*(1-ease(4.97,6.61,s.age)):0
   const sight=s.cast??s.target
   const raise=sight?ease(80,52,distance(s,sight)):0
   const near=zoom
   const dock=s.mode==='transfer',footing=walking?1:dock?s.mix:0
   const room=s.mode==='bay'?ease(8.75,11.68,Math.abs(s.x))*(1-ease(2.65,4.35,Math.abs(s.z+6.6))):0
   const startTurn=roof?1:launch?1-ease(0,1.45,s.age):0
   const hit=s.impact==null?50:t-s.impact
   const shake=quiet?0:.15*Math.exp(-hit*4.7)*Math.sin(hit*24)
   let heading=walking?s.cam:s.yaw
   if(dock){
     const p=s.trip
     // Return along the open water side of the canal. The shorter orbit
     // can pass through the trees and the teahouse on the west quay.
     let swing=arc(p.start.yaw,0)
     if(!p.a&&swing< -2.59)swing+=2*pi
     heading=p.inbound?p.start.yaw+swing*ease(0,p.approach+.9,s.age):s.cam+arc(s.cam,p.a?pi:0)*ease(0,p.approach+1.14,s.age)
   }
   const celebrate=s.mode==='bay'&&s.festival>=0&&s.festival>=s.print
   const wishAge=t-s.festival
   const release=s.leaveWish>=s.festival?ease(0,1.13,t-s.leaveWish):0
   const festival=celebrate?(1-release)*ease(0,2.8,wishAge)*(1-ease(13.2,16.8,wishAge)):0
   const rising=celebrate?ease(1.64,7.24,wishAge)*(1-ease(12.74,16.8,wishAge)):0
   const angle=heading+.53*room*Math.sign(s.x)*Math.cos(heading)+peek*(1-pulling)+answer*(quiet?0:.61)-.29*startTurn-.23*pulling*(quiet||short?0:1)
   axis.set(Math.sin(angle),0,-Math.cos(angle))
   const follow=(short?7.01:6.09)+enter*1.9+pulling*3.1+footing*(-3.89-room*1.17)+(short?30:25)*answer
   const up=s.h+flip*(2.33+enter*.57+pulling*.81+footing*(.42-1.04*room)+answer*6.74)
   eye.copy(axis).multiplyScalar(-follow)
   const aerial=launch?ease(.21,1.24,s.age)*(1-ease(1.88,3.55,s.age)):0
   eye.y=up+2.24*aerial+2*shake
   eye.addScaledVector(axis,aerial*1.76)
   if(crossing&&!quiet){eye.x-=Math.cos(angle)*Math.sin(roll)*2.7;eye.z-=Math.sin(angle)*Math.sin(roll)*2.7}
   const lift=sight?Math.max(0,(height(s,sight)-s.h)/(distance(s,sight)+follow)):0
   const aimTower=s.nearest?.type===4&&s.mode==='sail'&&!s.sky&&s.landed.has(s.nearest.id)?ease(58,24,distance(s,s.nearest))*.117:0
   const slope=aimTower+(short?.009:-.019)*(1-enter)+enter*(-.151)+Math.min(.368,lift*.57)*(reel?pulling:raise*.66)+pitch-footing*(.264+.035*room)
   look.copy(eye).addScaledVector(axis,10);look.y+=10*slope*flip-5.6*aerial
   if(pulling>0&&!quiet&&!short){look.x+=axis.z*pulling*1.49;look.z-=axis.x*pulling*1.49}
   if(answer>0){
     const view=V(s.shore.x-s.x,9+answer*6.22,s.shore.z-s.z)
     look.lerp(view,answer)
   }
   if(festival>0){
     // Rise with the light while keeping the bridge and the same canal in view.
     const cam=V(3.24-s.x-3.24*rising,5.93-1.47*rising,8.22-s.z-4.45*rising)
     eye.lerp(cam,festival)
     look.lerp(V(-1.2+15.88*rising-s.x,1.25+21.4*rising,-5-s.z-28*rising),festival)
   }
   const letterAge=t-(s.delivery?.at??-20)
   if(s.mode==='bay'&&letterAge<7.3){
     const f=ease(0,1.18,letterAge)*(1-ease(5.7,7.3,letterAge))*(1-ease(1.36,2.72,Math.hypot(s.x-13.4,s.z+6.6)))
     const close=quiet||short?0:ease(1.28,3.71,letterAge)
     eye.lerp(V((short?9.73:10.97)+1.59*close-s.x,2.74-.24*close,-5.49-.39*close-s.z),f)
     look.lerp(V(14.39+.24*close-s.x,2.37-.136*close,-6.42-.18*close-s.z),f)
   }
   if(near>0&&answer===0&&!crossing&&festival===0){
     const target=V(0,s.h+flip*(walking?1.26:1.18),-.19)
     const pos=target.clone().addScaledVector(axis,short?-2.81:-2.37)
     pos.y+=flip*(.25+pitch*-.9)
     eye.lerp(pos,near)
     look.lerp(target.clone().addScaledVector(axis,7),near)
   }
   const story=s.story
   if(story&&inGarden(s)&&s.shore.id===story.id&&near<.1){
     const age=t-story.at
     const g=s.guest??routine(s,s.shore)
     const close=story.key==='moths'?1:0
     const f=ease(0,.87,age)*(1-ease(4.83+2.3*close,6.07+2.3*close,age))*(story.release>=0?1-ease(0,.65,t-story.release):1)
     const flower=['bloom','moths','clear'].includes(story.key)
     const ox=s.shore.x-s.x,oz=s.shore.z-s.z+fork(s.shore),y=landingHeight(s.shore)
     const aimX=flower?-6.11:g.x
     const focus=flower?.18:-.74
     const side=ox+aimX<0?-1:1
     const hand=ease(1.37,3.5,age)*(1-ease(5.6,7.42,age))*close*(short||quiet?0:1)
     const dx=(short?-.61:-.77)+.57*hand
     if(!flower){
       // Frame the pair across their shared eyeline, even if the player
       // walked in from the side and stopped directly in front of the keeper.
       const x=ox+g.x,z=oz+g.z
       const spread=Math.hypot(x,z)
       const turn=Math.atan2(-x,-z)+side*(short?.72:1.05)
       const radius=short?Math.max(3.82,spread*1.77):Math.max(2.46,spread*1.14)
       const cx=.595*x,cz=.595*z
       eye.lerp(V(cx+Math.sin(turn)*radius,y+1.59,cz+Math.cos(turn)*radius),f)
       look.lerp(V(cx,y+1.022,cz),f)
     }else{
       eye.lerp(V(ox+aimX+side*dx,y+1.87-.39*hand,oz+focus+(short?3.73:2.59)-.59*hand),f)
       look.lerp(V(ox+aimX,y+.883+.284*hand,oz+focus),f)
     }
   }
   // Filter position in world space and aim independently. Changing locomotion
   // never swaps cameras or snaps to a new distance.
   const fov=(short?73:57)+4*enter+7*pulling-near*13
   const cut=!prev||!dt||s.t<prev.t||dt>.2||Math.hypot(s.x-prev.x,s.z-prev.z)>10
   const smooth=cut?1:1-Math.exp(-dt*(walking?9.1:launch?8.2:6.95))
   if(!cut){
     dolly.x+=prev.x-s.x;dolly.z+=prev.z-s.z;gaze.x+=prev.x-s.x;gaze.z+=prev.z-s.z
   }
   dolly.lerp(eye,smooth);gaze.lerp(look,cut?1:1-Math.exp(-dt*10.5))
   eye.copy(dolly);look.copy(gaze)
   camera.position.copy(eye);camera.fov+=(fov-camera.fov)*smooth;camera.updateProjectionMatrix()
   camera.lookAt(look)
   prev={x:s.x,z:s.z,t:s.t}
   uni.actorY.value=s.h
   clear+=(Math.max(footing,launch?.82:dock&&s.trip.a?.87:0)-clear)*smooth
   uni.clearance.value=clear

   camera.rotateZ(roll)
   if(!quiet)camera.rotateZ(-.028*s.steer+.004*Math.sin(t*.7))
   camera.updateMatrixWorld()
   dome.position.copy(camera.position)
   uni.time.value=t
   const festivalTime=t-s.festival
   const blueHour=s.finds.has('wish')&&s.festival>=0?ease(0,4,festivalTime)*(1-ease(31,46,festivalTime)):0
   const mothnight=ease(0,2.41,t-s.glowAt)*(1-ease(7.53,10.8,t-s.glowAt))
   tide+=(Math.max(mothnight,answer,blueHour,ease(.12,.68,-Math.cos(t*.025)))-tide)*smooth
   uni.night.value=tide
   uni.origin.value.set(s.x%4096,s.z%4096)
   uni.dir.value.set(Math.sin(s.yaw),-Math.cos(s.yaw))
   uni.speed.value=walking?0:clamp(Math.abs(s.speed)/9)
   uni.altitude.value=walking?5:Math.min(s.h,STRAIT-s.h)
   uni.age.value=s.burst?t-s.burst.t:0
   if(s.ring&&s.shore){
     uni.age.value=t-s.ring.t
     uni.anchor.value.set(s.shore.x-s.x,s.shore.z-s.z)
     uni.radius.value=s.shore.size
   }
   if(s.burst){uni.anchor.value.set(s.burst.x-s.x,s.burst.z-s.z);uni.radius.value=s.burst.size}
   stream(s);drizzle(s,quiet);drift(s);beams(s,height);life(s,camera.aspect);activity(s);town(s);splash(s)
   // Once the skiff clears the eave, omit the roof from the chase camera.
   village.userData.ramp.visible=!(launch&&s.z<9.55||s.mode==='sail'&&!s.sky&&s.z<9.55&&s.z>-.95&&Math.abs(s.x)<5.9&&Math.cos(s.yaw)>.1)
   if(sight)aim.set(sight.x-s.x,height(s,sight)+1.25,sight.z-s.z)
   boat.update(s,aim,quiet);attend(s);flight(s,camera.aspect,quiet);birds(s,quiet);neighbours(s,quiet)
   const water=f<.5?0:STRAIT
   surface.position.y=water
   secondary.copy(camera);secondary.position.y=2*water-camera.position.y
   top.copy(look);top.y=2*water-look.y;secondary.up.set(0,water?1:-1,0);secondary.lookAt(top);secondary.updateMatrixWorld()
   uni.repro.value.multiplyMatrices(secondary.projectionMatrix,secondary.matrixWorldInverse)
   sun.draw(renderer,scene,s)
   surface.visible=false;uni.reflection.value=1;uni.mirror.value=null;dome.position.copy(secondary.position)
   renderer.setRenderTarget(reflection);renderer.render(scene,secondary)
   uni.reflection.value=0;uni.mirror.value=reflection.texture;surface.visible=true;dome.position.copy(camera.position)
   renderer.setRenderTarget(film.target);renderer.render(scene,camera);film.draw(renderer,near)
   cabinet.draw(renderer,s,camera.aspect,quiet,dt)
   if(dt>0){
    mean+=dt;count++
    if(count>=90){
      if(mean/count>.027&&scale>.7){scale*=.86;resize()}
      if(mean/count<.016&&scale<.98){scale=Math.min(1,scale*1.06);resize()}
      mean=count=0
    }
   }
   if(sight){
     const q=top.copy(aim).project(camera)
     return {x:q.x*.5+.5,y:.5-q.y*.5,front:q.z<1}
   }
 }
 function destroy(){
   renderer.setAnimationLoop(null);observer.disconnect()
   far.clear();worker.close()
   const all=new Set([nami.material,nami.material.map,sky,tiles,grove,shops,signs,actor.material,hull.material,actor.material.map,hull.material.map,sun.shadow,film.target,reflection,cloud,paint,sea,model.material,model.material.map,...distant])
   for(const group of [scene,village,film.scene,cabinet.scene,cabinet.fog])group.traverse(o=>{
     if(o.isSkinnedMesh)all.add(o.skeleton)
     if(o.isInstancedMesh)all.add(o)
     if(o.material){all.add(o.material);if(o.material.map)all.add(o.material.map)}
     if(o.geometry)all.add(o.geometry)
   })
   for(const o of all)o.dispose()
   renderer.dispose()
 }
 // Exercise programs and buffers for the spray, night school and lanterns
 // against a tiny hidden target before exposing the first playable frame.
 // The festival instancing program lives under the streamed village, so it
 // must be present now, before the first call to stream(). Exercise both
 // the single-sample mirror path and the multisampled main pass.
 scene.add(village)
 const warm=new T.WebGLRenderTarget(12,12)
 const mainWarm=new T.WebGLRenderTarget(12,12,{samples:film.target.samples})
 const invisible=[]
 scene.traverse(o=>{if(!o.visible){invisible.push(o);o.visible=true}})
 camera.position.set(0,3,8);camera.lookAt(0,1,0)
 renderer.setRenderTarget(warm)
 await renderer.compileAsync(scene,camera)
 renderer.render(scene,camera)
 renderer.setRenderTarget(mainWarm);renderer.render(scene,camera)
 renderer.setRenderTarget(null)
 scene.remove(village);mainWarm.dispose();warm.dispose();for(const o of invisible)o.visible=false
 return {renderer,draw,destroy,active,cache}
}
