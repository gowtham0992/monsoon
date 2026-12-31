import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dream,record,island,visit,moor,act,update,atGangway,embark,STEP,distance} from './world.mjs'
import {routine,year,fork,gardenAction,inGarden,neighbour} from './neighbours.mjs'
import {gardenTour} from './tour.mjs'
import {rainfall} from './rain.mjs'

function wait(s,sec,input={},fx){
 for(let n=0;n<Math.round(sec/STEP);n++)update(s,input,STEP,fx)
}
function land(s,a){
 s.landed.add(a.id)
 visit(s,a)
 for(let n=0;n<300&&!moor(s);n++)update(s,{drive:1})
 for(let n=0;n<480&&s.mode==='transfer';n++)update(s,{})
 assert.equal(s.mode,'walk')
 assert.equal(s.shore.id,a.id)
}
function walk(s,x,z,events=[]){
 const target={x:s.shore.x+x,z:s.shore.z+fork(s.shore)+z}
 for(let i=0;i<510;i++){
   const before={x:s.x,z:s.z}
   if(distance(before,target)<.035)return
   const dx=target.x-s.x,dz=target.z-s.z
   update(s,{side:Math.abs(dx)>.023?Math.sign(dx):0,drive:Math.abs(dz)>.023?-Math.sign(dz):0},STEP,e=>events.push(e))
   assert.ok(distance(before,s)<.04)
 }
 assert.fail('unreachable point '+JSON.stringify(target)+' from '+s.x+','+s.z)
}
test('a new visit counts only when the skiff actually docks',()=>{
 const s=dream(),a=island(7401,0,-1)
 s.landed.add(a.id);visit(s,a)
 assert.equal(s.homes.size,0)
 land(s,a);assert.equal(s.homes.get(a.id).visits,1)
 const back=dream(7401,record(s))
 assert.equal(back.homes.get(a.id).visits,1)
 land(back,a)
 assert.equal(back.homes.get(a.id).visits,2)
})
test('all five west decks are accessible both ways and the boat remains usable',()=>{
 const s=dream(),seen=new Set()
 for(let j=1;j<104&&seen.size<5;j++){
   const a=island(7401,-1,j)
   if(seen.has(a.type))continue
   seen.add(a.type)
   land(s,a);walk(s,0,.35);walk(s,-4.01,.35)
   assert.ok(inGarden(s));assert.ok(gardenAction(s))
   assert.ok(neighbour(a).name)
   walk(s,-5.63,.35);walk(s,0,.35);walk(s,0,1.97)
   assert.ok(embark(s));wait(s,3)
   assert.equal(s.mode,'sail')
 }
 assert.equal(seen.size,5)
})
test('rain opens a bud, later return preserves the bloom on this island alone',()=>{
 const s=dream(),a=island(s.seed,0,-1)
 land(s,a);walk(s,0,.32);walk(s,-4.2,.32)
 assert.equal(act(s),'hello')
 wait(s,3);assert.equal(act(s),'invite')
 wait(s,4.2)
 assert.ok(rainfall(s)>.8)
 walk(s,-5.61,.32);assert.equal(act(s),'bloom')
 wait(s,4);assert.equal(act(s),'moths')
 const back=dream(7401,JSON.parse(JSON.stringify(record(s))))
 back.weather=1
 land(back,a);walk(back,0,.4);walk(back,-4.33,.4)
 assert.equal(rainfall(back),0)
 assert.equal(act(back),'chat')
 assert.match(back.story.phrase,/Welcome back/)
 wait(back,3);walk(back,-5.57,.4)
 assert.equal(act(back),'moths')
 const b=island(7401,1,-1)
 land(back,b);assert.equal(back.homes.get(b.id).bloom,false)
})
test('clear weather is respected and invalid visits cannot plant a garden',()=>{
 const s=dream(7401,{weather:1,landed:['0,-1'],gardens:[['0,-1',-1,true,true],['1,1',1,true,true],null]})
 assert.equal(s.homes.size,0)
 land(s,island(s.seed,0,-1));walk(s,0,.48);walk(s,-5.48,.48)
 assert.equal(act(s),'hello');wait(s,3)
 assert.equal(act(s),'clear');wait(s,3)
 assert.equal(s.homes.get('0,-1').bloom,false)
 s.weather=2;assert.equal(act(s),'bloom')
})
test('approach flushes the egrets, waiting allows them to return and settle',()=>{
 const s=dream(),ev=[]
 land(s,island(7401,0,-1));walk(s,0,.5);walk(s,-3.92,.5,ev)
 assert.deepEqual(ev,['wings']);assert.equal(s.scare.away,true)
 wait(s,14,{},k=>ev.push(k))
 assert.equal(s.scare.away,false);assert.equal(ev.length,1)
 walk(s,-4.58,.5,ev);assert.deepEqual(ev,['wings','wings'])
})
test('a day has distinct occupations, the rain brings the keeper to shelter',()=>{
 const s=dream(7401,{weather:1}),a=island(s.seed,0,-1)
 for(const [hour,job] of [[6,'fish'],[11,'work'],[14,'tea'],[19,'lamp'],[23,'sleep']]){
   s.t=year*(hour+12)/24
   assert.equal(routine(s,a).job,job)
   s.t+=year;assert.equal(routine(s,a).job,job)
 }
 s.weather=2;assert.equal(routine(s,a).job,'shelter')
})
test('the guided encounter uses continuous, player-accessible movement',()=>{
 const s=dream(),go=gardenTour(),heard=[]
 for(let n=0;n<6300;n++){
   if(s.mode==='roof'&&s.t>1.45)act(s)
   const prev={x:s.x,z:s.z}
   const {input,done}=go(s,k=>heard.push(k))
   update(s,input)
   assert.ok(distance(s,prev)<.2)
   if(done)break
 }
 assert.deepEqual(heard.slice(-4),['hello','invite','bloom','moths'])
 assert.equal(s.homes.get('0,-1').bloom,true)
})

test('the keeper and Mio face each other, then movement releases the dialogue camera',()=>{
 const s=dream(7401,{weather:1})
 const a=island(7401,0,-1)
 land(s,a);walk(s,0,.41);walk(s,-4.24,.41)
 assert.equal(act(s),'hello')
 wait(s,1.2)
 const dx=a.x+s.story.x-s.x,dz=a.z+fork(a)+s.story.z-s.z
 assert.ok((Math.sin(s.yaw)*dx-Math.cos(s.yaw)*dz)/Math.hypot(dx,dz)>.995)
 assert.equal(s.story.release,-1)
 wait(s,.1,{side:1})
 assert.ok(s.story.release>0)
})
test('the narrow neck of the side deck never snaps a visitor over the bench',()=>{
 const s=dream(),a=island(7401,0,-1)
 land(s,a);walk(s,0,-.84)
 for(let j=0;j<195;j++){
   const old={x:s.x,z:s.z}
   update(s,{side:-1})
   assert.ok(distance(old,s)<.04)
 }
 assert.ok(s.x>a.x-3)
})

test('the boarding prompt and keyboard cannot bypass the garden path',()=>{
 const s=dream(),a=island(7401,0,-1)
 land(s,a)
 assert.ok(atGangway(s))
 walk(s,0,.83);walk(s,-1.36,.83)
 assert.ok(inGarden(s))
 assert.equal(atGangway(s),false)
 assert.equal(embark(s),false)
 walk(s,0,.83)
 assert.ok(atGangway(s));assert.ok(embark(s))
})
