import test from 'node:test'
import assert from 'node:assert/strict'
import {act,dream,record,update,deckY,visit,island} from './world.mjs'
import {chart,readPages,passage,walkable,stroll,pathTo,nearFind,discovery,nextStop} from './beyond.mjs'
function wait(s,n){for(let i=0;i<n*90;i++)update(s,{})}
function start(a){
 const s=dream(7401)
 s.landed.add(a.id)
 Object.assign(s,{mode:'walk',shore:a,nearest:a,x:a.x,z:a.z+.52*a.size+1.7,h:deckY(a,.52*a.size+1.7),mix:1,cruise:false})
 assert.ok(passage(s));wait(s,2)
 return s
}
function walk(s,i){
 const p=s.inside
 stroll(s,i)
 for(let j=0;j<3400&&p.route;j++){
   const x=p.x,z=p.z
   update(s,{})
   assert.ok(walkable(p,p.x,p.z))
   assert.ok(Math.hypot(x-p.x,z-p.z)<.039)
 }
 assert.equal(nearFind(p),i,p.id+' goal '+i+' at '+p.x+','+p.z)
}
test('island routes solve and preserve the entire story including the optional path',()=>{
 const kinds=new Set()
 for(let j=-1;j>=-40;j--){
   const a=island(7401,0,j),s=start(a),p=s.inside
   kinds.add(a.type)
   assert.equal(p.id,a.id);assert.equal(s.mode,'beyond')
   assert.deepEqual(chart(a),chart(island(7401,0,j)))
   for(const i of [0,1,3,2]){
     walk(s,i)
     assert.ok(discovery(s))
     for(let n=0;n<3&&!(p.bits&(1<<i));n++){
       act(s);wait(s,.77)
     }
     assert.ok(p.bits&(1<<i))
     if(p.hop)wait(s,9)
   }
   assert.equal(p.bits,15)
   assert.equal(nextStop(p),-1)
   assert.ok(passage(s));wait(s,2)
   assert.equal(s.mode,'walk')
   assert.equal(s.x,a.x);assert.equal(s.z,a.z+a.size*.52+1.7)
   assert.ok(Math.abs(s.h-deckY(a,.52*a.size+1.7))<1e-7)
   const again=dream(7401,JSON.parse(JSON.stringify(record(s))))
   assert.equal(again.pages.get(a.id),15)
   assert.equal(again.pages.size,1)
   assert.equal(again.inside,null)
 }
 assert.equal(kinds.size,5)
})
test('manual input overrides guidance and turning back never deletes the saved page',()=>{
 const a=island(7401,0,-1),s=start(a)
 stroll(s);update(s,{drive:1})
 assert.equal(s.inside.route,null)
 walk(s,0);act(s)
 visit(s,a)
 assert.equal(s.inside,null)
 assert.equal(s.pages.get(a.id),1)
 assert.ok(!passage(s))
})
test('a locked finale gives a clue and cannot be skipped',()=>{
 const a=island(7401,0,-1),s=start(a)
 walk(s,2);assert.equal(act(s),'hint')
 assert.equal(s.pages.get(a.id),0)
 const f=readPages({pages:[['0,-1',4],['0,-1',99],null,['4,8',15]]},s.landed)
 assert.equal(f.pages.size,0)
})
test('map creation is repeatable with a route to every find even at distant addresses',()=>{
 for(let j=-600;j<600;j++){
   const a=island(8919,j,j+1),p=chart(a)
   Object.assign(p,{x:0,z:14})
   for(let i=0;i<=3;i++)assert.ok(pathTo(p,i).length)
 }
})

import * as T from 'three'
import {place} from './places.mjs'
import {performance as cast} from './tales.mjs'
import {curios,drift} from './oddities.mjs'
test('the five scenes build, animate and contain only finite positions',()=>{
 const mat=new T.MeshBasicMaterial(),all=new Set()
 for(let j=-1;all.size<5&&j>-100;j--){
   const a=island(7401,0,j)
   if(all.has(a.type))continue
   all.add(a.type)
   const s=start(a),p=s.inside,set=new T.Group()
   set.add(place(mat,p))
   const move=[cast(mat,set,p),curios(mat,set,p),drift(set,p)]
   for(const bits of [0,1,3,7,15]){
     p.bits=bits
     for(const fn of move)fn(s,p,5)
     set.updateMatrixWorld(true)
     set.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
   }
   set.traverse(m=>{
     if(!m.geometry)return
     m.geometry.computeBoundingSphere()
     assert.ok(m.geometry.boundingSphere.radius<200)
     m.geometry.dispose()
   })
 }
 assert.equal(all.size,5)
})

import {stories} from './tour.mjs'
test('the checkpoint reel reaches every finale and exits its last scene',()=>{
 const s=dream(),go=stories(),seen=new Set()
 s.t=1.45;act(s)
 let done=false
 for(let j=0;j<9500&&!done;j++){
   const state=go(s)
   update(s,state.input)
   if(s.inside?.bits===7)seen.add(s.inside.k)
   done=state.done
 }
 assert.equal(seen.size,5)
 assert.ok(done)
})
test('an unmarked discovery stays with the island, even if the main route is unfinished',()=>{
 const a=island(7401,0,-1),s=start(a)
 walk(s,3);assert.equal(act(s),'curio')
 assert.equal(s.pages.get(a.id),8)
 const other=island(s.seed,4,5)
 s.landed.add(other.id)
 const later=dream(s.seed,record(s))
 assert.equal(later.pages.get(a.id),8)
 assert.equal(later.pages.has(other.id),false)
 assert.ok(!passage(later))
})
