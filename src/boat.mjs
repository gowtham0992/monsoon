import * as T from 'three'
import {brush,red,ink,cream,wood,blue,sun,pi,lantern,V} from './brush.mjs'
import {ease,arc} from './world.mjs'
import {fisher,glaze} from './mio.mjs'
export function skiff(mat,uni,mio,boat){
 const rig=new T.Group(),b=brush(mat),{beam,pole,rope,add}=b
 const hull=new T.Group(),cargo=new T.Mesh(boat.geometry,glaze(boat,uni))
 cargo.rotation.y=pi/2;cargo.position.y=-.242;cargo.scale.setScalar(4.37)
 hull.add(cargo);rig.add(hull)
 // The carrying pole, lamp and its retaining cord are separate from the hull.
 beam([-.618,.136,.81],[-.631,1.59,.89],.027,wood)
 beam([-.53,1.561,.89],[-1.04,1.58,.92],.025,0x4a3833)
 beam([-.64,1.33,.91],[-.861,1.57,.91],.019,wood)
 for(let i=0;i<7;i++)pole(-.63,1.5+i*.016,.89,.034,.034,.011,cream)
 rope([-.63,1.45,.89],[-.38,.29,1.82],.011,.209,0xbca97e)
 const lamp=brush(mat);lantern(lamp,0,-.328,0,.829)
 const lanternMesh=lamp.mesh()
 lanternMesh.position.set(-.938,1.55,.926);hull.add(lanternMesh,b.mesh())
 const actor=fisher(mio,uni)
 rig.add(actor.mesh)
 const rod=new T.Group();rig.add(rod)
 const stick=brush(mat);let last=[0,0,0]
 stick.beam([0,-.31,0],[0,.22,0],.022,0x622e22)
 for(let i=0;i<15;i++)stick.pole(0,-.29+i*.014,0,.024,.024,.009,i%3?cream:red)
 for(let i=1;i<=19;i++){
   const p=[.347*i/19,2.39*i/19,-.63*(i/19)**2]
   stick.beam(last,p,.0185-i*.00077,i%4?0xbd8642:0x4a3125)
   if(i%4===0)stick.add(new T.TorusGeometry(.017,.003,4,10),p[0],p[1],p[2]-.013,ink,0,pi/2)
   last=p
 }
 rod.add(stick.mesh())
 const path=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(51*3),3);path.setAttribute('position',pos)
 const line=new T.Line(path,new T.LineBasicMaterial({color:0xffedb1,transparent:true,opacity:.86}))
 line.frustumCulled=false
 const hook=brush(mat);hook.egg(0,0,0,.056,.108,.056,0xe94e23,0,10)
 hook.pole(0,.068,0,.04,.041,.031,cream)
 hook.pole(0,.128,0,.008,.008,.133,ink)
 const bead=hook.mesh()
 const grip=V()
 function update(s,point,quiet){
   const t=s.t,hooked=s.mode==='reel',sailing=s.mode==='sail',foot=s.mode==='walk'||s.mode==='bay',aboard=s.mode==='transfer'
   const launch=s.mode==='launch',hit=s.impact==null?99:t-s.impact
   const boatMotion=quiet?.22:1
   rig.position.y=s.h+(.108+.05*Math.cos(t*1.87)*boatMotion)*(1-s.mix)
   rig.rotation.set(boatMotion*(-.037*Math.sin(t*1.66)+(launch?s.tilt:0)),-s.yaw,boatMotion*(-s.steer*.113+.027*Math.sin(t*1.59)),'YXZ')
   const cinch=hooked?ease(.04,.99,s.age)*(1-ease(5.3,6.65,s.age)):0
   lanternMesh.rotation.z=.124*Math.sin(t*2.58)+.25*s.steer+.57*Math.sin(11*hit)*Math.exp(-3*hit)
   lanternMesh.rotation.x=.104*Math.cos(t*2.19)
   if(foot||aboard){
     rig.rotation.set(0,-s.yaw,0)
     const pier=aboard?s.trip.boat:s.shore?{x:s.shore.x,z:s.shore.z+s.shore.size+5.83}:{x:-3.34,z:-2.15}
     const island=aboard?s.trip.a:s.shore
     const m=aboard?s.trip.inbound?ease(0,s.trip.approach,s.age):1-ease(s.trip.approach,s.trip.approach+1.14,s.age):1
     const dx=aboard&&s.trip.inbound&&s.age<s.trip.approach?0:pier.x-s.x
     const dz=aboard&&s.trip.inbound&&s.age<s.trip.approach?0:pier.z-s.z
     const yaw=!aboard?0:s.trip.inbound?s.trip.start.yaw+arc(s.trip.start.yaw,0)*m:island?pi*ease(0,s.trip.approach+1.14,s.age):0
     hull.position.set(dx,.108+.043*Math.cos(t*1.87)-rig.position.y,dz).applyAxisAngle(V(0,1,0),s.yaw)
     hull.rotation.set(.018*Math.cos(t),s.yaw-yaw,.032*Math.sin(t),'YXZ')
   }else{
     hull.position.set(0,0,0);hull.rotation.set(0,0,0)
   }
   const angle=quiet?pi*s.surface:pi*ease(.12,.88,s.surface)
   rig.rotation.z+=angle
   rig.position.y-=.215*ease(.14,.86,s.surface)
   actor.animate(s,cinch,quiet)
   actor.palm.localToWorld(grip.set(.009,-.042,-.014))
   rod.position.copy(rig.worldToLocal(grip))
   rod.rotation.set((sailing?-.54:.04)+.053*Math.sin(t*1.84)-cinch*(.87+.109*Math.cos(t*7)),0,-.145-.071*s.steer)
   rod.scale.setScalar(1-ease(.02,.76,s.mix));rod.visible=!foot&&rod.scale.x>.001
   rig.updateMatrixWorld(true)
   const p=rod.localToWorld(V(...last))
   const goal=s.mode==='roof'?V(2.69,36,-9):hooked?point.clone():rig.localToWorld(V(1.069,1.33,-1.51))
   const cast=hooked?ease(0,.63,s.age):1
   goal.lerp(p,1-cast)
   for(let i=0;i<=50;i++){
     const k=i/50,b=Math.sin(pi*k)
     pos.setXYZ(i,p.x+(goal.x-p.x)*k+b*(hooked?.29:Math.sin(t*.7)*.33),p.y+(goal.y-p.y)*k+b*(hooked?4.5*(1-cinch):-.18),p.z+(goal.z-p.z)*k)
   }
   pos.needsUpdate=true
   bead.position.copy(goal);bead.visible=s.mode!=='roof'&&rod.visible&&s.mix<.3;line.visible=rod.visible;line.material.opacity=.82*(1-ease(.02,.29,s.mix))
 }
 return {rig,bead,line,update,actor,rod,lanternMesh}
}
