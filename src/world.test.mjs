import {guide} from './tour.mjs'
import {trajectory,CONTACT,LAUNCH_END} from './landing.mjs'
import {allowed,jetty,spot} from './quay.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {moor,cross,dream,act,update,STEP,visit,embark,hook,around,island,refresh,record,distance,berth,height,bellDistance} from './world.mjs'
function tick(s,seconds,input={},fn=()=>{}){
 for(let i=0;i<Math.round(seconds/STEP);i++)update(s,input,STEP,fn)
}
function launch(s){
 act(s);tick(s,4);assert.equal(s.mode,'sail');assert.equal(s.speed,0)
 act(s);tick(s,7)
}
test('the opening trip, island walk and homecoming stay connected',()=>{
 const s=dream()
 launch(s)
 assert.equal(s.target.name,'Bellflower Isle');assert.equal(s.cruise,false)
 const a=s.target
 assert.equal(act(s),'cast')
 const events=[]
 tick(s,2,{},e=>events.push(e));assert.ok(height(s,a)>0&&height(s,a)<a.y)
 assert.equal(act(s),undefined);tick(s,5,{},e=>events.push(e))
 assert.deepEqual(events,['splash','land']);assert.equal(height(s,a),0)
 assert.equal(act(s),'cruise');tick(s,7)
 assert.equal(berth(s).id,a.id);assert.equal(act(s),'dock');tick(s,2);assert.equal(s.mode,'walk')
 tick(s,2.4,{drive:1});assert.ok(bellDistance(s)<2)
 assert.equal(act(s),'bell');assert.equal(s.bells.size,1)
 tick(s,12);assert.equal(embark(s),false);tick(s,2.4,{drive:-1});assert.ok(embark(s));tick(s,3)
 assert.equal(s.mode,'sail');assert.ok(distance(s,a)>a.size+10)
 const restored=dream(7401,JSON.parse(JSON.stringify(record(s))))
 assert.ok(restored.bells.has(a.id));visit(restored,a);assert.equal(height(restored,a),0)
 visit(restored,island(s.seed,0,0));assert.equal(restored.mode,'roof');assert.equal(restored.landed.size,1)
})
test('fixed neighbourhood across ten thousand signed grid addresses and exact return',()=>{
 const s=dream(),home=around(s)
 for(let i=-5000;i<=5000;i++){s.x=i*104;s.z=104*i*-1;refresh(s);assert.equal(s.area.length,25)}
 s.x=0;s.z=0;refresh(s);assert.deepEqual(s.area,home)
 assert.notDeepEqual(island(88,17,-42),island(89,17,-42))
})
test('revisiting does not duplicate catches or merge unrelated seeds',()=>{
 const a=island(1,0,-1),s=dream(1,{landed:[a.id,a.id,'bad','0,0'],bells:['bad']})
 assert.equal(s.landed.size,1);assert.equal(s.bells.size,0)
 visit(s,a);assert.notEqual(hook(s)?.id,a.id)
 assert.ok(height(dream(2),island(2,0,-1))>0)
})
test('a continuous journey keeps the region bounded and coordinates finite',()=>{
 const s=dream(14263);launch(s);assert.equal(cross(s),true);tick(s,5.2)
 tick(s,120,{drive:1})
 assert.ok(s.z< -2550);assert.equal(s.area.length,25)
 for(let j=0;j<4500;j++){update(s,{drive:1,turn:Math.sin(j*.0013)});assert.ok(Number.isFinite(s.x+s.z+s.h))}
})

test('gravity reverses between the two oceans and steering remains screen-relative',()=>{
 const s=dream()
 launch(s)
 assert.ok(cross(s))
 tick(s,2.55)
 assert.ok(Math.abs(s.h-31)<.38)
 assert.equal(act(s),undefined)
 tick(s,2.65)
 assert.equal(s.h,62);assert.equal(s.sky,true);assert.equal(s.target,null)
 tick(s,.19,{turn:1});assert.ok(s.yaw<0)
 assert.ok(cross(s));tick(s,5.2)
 assert.equal(s.h,0);assert.equal(s.surface,0)
 assert.equal(s.landed.size,0)
})
test('crossing cannot place the boat in a floating island or through the home roof',()=>{
 const s=dream();act(s);tick(s,3.8)
 assert.equal(cross(s),false)
 s.z=-92
 assert.equal(cross(s),false)
})

test('anchoring in the upper sea cannot accidentally start a cast below',()=>{
 const s=dream()
 launch(s);assert.ok(cross(s));tick(s,5.2)
 assert.equal(act(s),'cruise')
 assert.equal(s.cruise,false);assert.equal(s.mode,'sail')
 assert.equal(s.cast,null);assert.equal(s.surface,1)
})

test('one impact event at first contact, no pre-impact spray, no jump at the eave',()=>{
 const s=dream(),events=[]
 act(s);tick(s,CONTACT-.04)
 assert.equal(s.impact,null)
 tick(s,3,{},e=>events.push(e))
 assert.deepEqual(events,['impact','bay'])
 assert.ok(Math.abs(s.impact-CONTACT)<.00001)
 const a=trajectory(CONTACT-.0001),b=trajectory(CONTACT+.0001)
 assert.ok(a.h>b.h&&a.h-b.h<.002)
 assert.ok(b.tilt<0&&trajectory(CONTACT+.265).tilt>0)
 assert.ok(Math.abs(s.x-jetty.x)<.001&&Math.abs(s.z-jetty.z)<.001)
 assert.ok(Math.abs(trajectory(LAUNCH_END).h)<.0001)
})
test('the market is walkable without shortcuts through water or walls',()=>{
 assert.ok(!allowed(0,0));assert.ok(allowed(0,7.15));assert.ok(!allowed(10.24,0))
 const s=dream(),pilot=guide(),items=[]
 act(s)
 let done=false,previous={...s}
 for(let i=0;i<6000&&!done;i++){
   const g=pilot(s,name=>items.push(name))
   update(s,g.input)
   assert.ok(distance(s,previous)<.14)
   assert.ok(Math.abs(s.h-previous.h)<.13)
   if(s.mode==='bay')assert.ok(allowed(s.x,s.z))
   previous={x:s.x,z:s.z,h:s.h};done=g.done
 }
 assert.ok(done)
 assert.deepEqual(items,['cat','tea','wheel','ink','wish'])
 const next=dream(s.seed,record(s))
 assert.deepEqual([...next.finds],items)
})
test('Mio can step back into the harbour boat and continue sailing',()=>{
 const s=dream();act(s);tick(s,4);assert.ok(moor(s));tick(s,2)
 assert.equal(spot(s).id,'boat')
 assert.equal(act(s),'boat');tick(s,3)
 assert.equal(s.mode,'sail');assert.ok(s.z < -9)
})
