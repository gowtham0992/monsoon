import test from 'node:test'
import assert from 'node:assert/strict'
import {act,dream,record,update,island,STEP,distance,visit} from './world.mjs'
import {posts,canGive,openToy,choose,leave,carrying,give,caught,pathLights} from './post.mjs'
import {paperPost} from './tour.mjs'
import {theatre,toyLayout} from './theatre.mjs'
import {folded} from './cranes.mjs'

function ready(k,seed=7401){
 const s=dream(seed)
 let a
 for(let j=1;j<=100;j++){
   a=island(seed,3,j)
   if(a.type===k)break
 }
 assert.equal(a.type,k)
 s.landed.add(a.id)
 Object.assign(s,{mode:'walk',shore:a,x:a.x,z:a.z+.52*a.size+1.54,mix:1,t:1})
 assert.ok(openToy(s))
 return s
}
function wait(s,seconds,fx){
 for(let n=0;n<Math.ceil(seconds/STEP);n++)update(s,{},STEP,fx)
}
function solve(s){
 const q=s.toy,k=q.k
 wait(s,5)
 if(k===3){
   for(let i=0;i<3;i++){
     for(let t=0;!caught(q,i)&&t<200;t++)update(s,{})
     choose(s,i)
   }
 }else for(const key of [q.order,[1,1,2],[1,2,3],[],[0,1,2]][k])choose(s,key)
 assert.ok(q.won>=0)
 assert.deepEqual([...s.mail],[k])
}
for(let k=0;k<5;k++)test(posts[k].name+' can be solved, carried home and handed over exactly once',()=>{
 for(const seed of [7401,100,71,3281]){
   const s=ready(k,seed)
   s.tracking=k
   solve(s);assert.equal(s.tracking,null)
   leave(s);wait(s,.77);assert.equal(s.toy,null)
   assert.ok(openToy(s));assert.ok(s.toy.again)
   solve(s);leave(s);wait(s,.77)
   assert.equal(give(s),false)
   visit(s,island(seed,0,0));assert.deepEqual(carrying(s),[k])
   Object.assign(s,{mode:'bay',x:12.72,z:-6.53})
   assert.ok(canGive(s));assert.ok(give(s));assert.ok(!give(s))
   const after=dream(seed,JSON.parse(JSON.stringify(record(s))))
   assert.deepEqual([...after.returned],[k]);assert.deepEqual(carrying(after),[])
   assert.deepEqual([...after.mail],[k])
 }
})
test('the cue locks input, replays on error, and never moves the player',()=>{
 const s=ready(0),q=s.toy,notes=[],prev={x:s.x,z:s.z}
 choose(s,q.order[0]);assert.equal(q.progress,0)
 wait(s,4.5,(event,i)=>{if(event==='bronze')notes.push(i)})
 assert.deepEqual(notes,q.order)
 choose(s,q.order[0]);assert.equal(q.progress,1)
 choose(s,q.order[0]);assert.equal(q.progress,0)
 assert.equal(act(s),undefined)
 update(s,{drive:1,side:1})
 leave(s);wait(s,1);assert.equal(s.mail.size,0);assert.equal(distance(s,prev),0)
})
test('a mistimed pearl can be retried, and a broken beam never lights the star',()=>{
 const s=ready(3);wait(s,1.31);choose(s,0);choose(s,1)
 assert.equal(s.toy.progress,0)
 assert.equal(s.mail.size,0)
 for(let j=0;j<8;j++){
   const v=[j&1,(j>>1)&1,(j>>2)&1]
   assert.equal(pathLights(v)===3,j===3)
 }
})
test('old saves, invalid post and five letters in one trip',()=>{
 const a=dream(7,{mail:[-1,7,3,3,null],returned:[5,'3',1],tracking:3})
 assert.deepEqual(carrying(a),[3]);assert.equal(a.tracking,null)
 const s=dream(7,{landed:['0,-1']})
 assert.ok(!s.mail.size&&s.landed.has('0,-1'))
 s.mail=new Set([4,2,1,0,3]);Object.assign(s,{mode:'bay',x:13.5,z:-6.6})
 assert.ok(give(s));assert.equal(s.delivery.ids.length,5)
 assert.equal(dream(7,record(s)).returned.size,5)
})
test('all five instruments fit both aspect ratios and keep finite bounds',()=>{
 const stage=theatre()
 stage.scene.traverse(o=>{
   if(!o.geometry)return
   o.geometry.computeBoundingSphere()
   assert.ok(o.geometry.boundingSphere.radius<5)
   o.material.dispose();o.geometry.dispose()
 })
 const g=folded()
 assert.equal(g.attributes.hinge.count,g.attributes.position.count)
 g.dispose()
 for(const aspect of [390/844,16/9,844/390])for(let k=0;k<5;k++){
   for(const [x,y,w,h] of toyLayout(k,aspect))assert.ok(x>w/2&&y>h/2&&x<100-w/2&&y<100-h/2)
 }
})
test('uninterrupted first letter uses the boat in both directions',()=>{
 const s=dream(),guide=paperPost()
 let done=false
 for(let j=0;j<8500&&!done;j++){
   if(s.mode==='roof'&&s.t>=1.45)act(s)
   const before={x:s.x,z:s.z},p=guide(s)
   update(s,p.input);done=p.done
   assert.ok(distance(s,before)<.2)
 }
 assert.ok(done);assert.equal(s.mode,'bay');assert.ok(s.returned.has(0));assert.ok(s.x>12)
})
