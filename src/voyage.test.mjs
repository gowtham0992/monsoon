import {test} from 'node:test'
import assert from 'node:assert/strict'
import {motif,clean,trace} from './pattern.mjs'
import {openWater,guide} from './tour.mjs'
import {dream,act,update,STEP,record,visit,island,distance,embark,moor,berth} from './world.mjs'
import {spot} from './quay.mjs'

test('ink preserves independent strokes, including individual dots and endpoints',()=>{
 const p=[{ink:0,path:[[0,0],[.25,.25]]},{ink:3,path:[[.75,.75],[1,1]]}]
 assert.equal(trace(p).length,450)
 for(const {x} of trace(p))assert.ok(x<=.25||x>=.75)
 assert.equal(trace([{ink:1,path:[[.25,.5]]}])[42].x,.25)
 assert.deepEqual(clean([null,{},123,{ink:999,path:[]}]),[])
 for(const i of [0,1,2])assert.deepEqual(clean(motif(i)),motif(i))
})
test('a custom pattern survives a reload, stays seed-local and can be repainted',()=>{
 const s=dream(558)
 s.mode='bay';s.x=13;s.z=-6.7;s.drawing=motif(2)
 assert.equal(act(s),'ink')
 const state=dream(s.seed,JSON.parse(JSON.stringify(record(s))))
 assert.deepEqual(state.drawing,s.drawing)
 assert.deepEqual(dream(559).drawing,[])
 s.x=6.4;s.z=4.74
 assert.equal(spot(s).id,'wish');assert.equal(act(s),'wish')
 assert.equal(s.festival,s.t)
 s.x=12.65;s.z=-6.3;s.drawing=motif(1);update(s,{})
 assert.equal(act(s),'ink');assert.ok(s.print>s.festival)
})
test('both recording guides use continuous simulated input at every tick',()=>{
 for(const path of [guide,openWater]){
   const fn=path(),s=dream(7401)
   let done=false,peak=0
   for(let j=0;j<8000&&!done;j++){
     if(s.t>1.45&&s.mode==='roof')act(s)
     const prev={x:s.x,z:s.z}
     const state=fn(s,(evt,a)=>{if(evt==='bell')assert.equal(a?.id,s.shore.id)})
     update(s,state.input);done=state.done
     peak=Math.max(peak,distance(prev,s))
     assert.ok([s.x,s.z,s.h,s.yaw,s.surface].every(Number.isFinite))
   }
   assert.ok(done)
   assert.ok(peak<.2)
   if(path===openWater){
     assert.ok(s.bells.has('0,-1'));assert.equal(s.surface,0)
   }else assert.ok(s.finds.has('wish')&&s.drawing.length)
 }
})
test('walking sideways never pulls the player off a pier',()=>{
 const s=dream()
 const a=island(7401,0,-1)
 s.landed.add(a.id);visit(s,a);s.z=a.z+a.size+6
 assert.ok(moor(s))
 while(s.mode==='transfer')update(s,{})
 for(let j=0;j<150;j++){
   const last={x:s.x,z:s.z}
   update(s,{side:1},STEP)
   assert.ok(distance(s,last)<.045)
 }
 assert.ok(Math.abs(s.x-a.x)<=1.04);assert.ok(embark(s))
})

import {rainfall} from './rain.mjs'
test('the mill calls a shower and the wish clears the sky',()=>{
 const s=dream()
 assert.equal(rainfall(s),0)
 s.wheel=s.t;s.t+=5
 assert.equal(rainfall(s),1)
 s.weather=1;assert.equal(rainfall(s),0)
 s.weather=2;s.surface=1;assert.equal(rainfall(s),0)
 s.surface=0;s.festival=s.t;s.t+=4;assert.equal(rainfall(s),0)
 s.t+=20;assert.equal(rainfall(s),1)
 assert.equal(dream(s.seed,record(s)).weather,2)
 assert.equal(dream(s.seed,{weather:88}).weather,0)
})

test('stepping away releases the camera without restarting the wish',()=>{
 const s=dream()
 Object.assign(s,{mode:'bay',x:6.3,z:4.8,t:11,mix:1})
 s.finds.add('ink')
 assert.equal(act(s),'wish')
 for(let i=0;i<30;i++)update(s,{})
 assert.ok(s.leaveWish<s.festival)
 assert.equal(act(s),undefined)
 update(s,{drive:1})
 assert.ok(s.leaveWish>s.festival)
 assert.equal(s.festival,11)
})
