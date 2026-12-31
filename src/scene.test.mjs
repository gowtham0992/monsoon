import {readMesh} from '../tools/readMesh.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {island,dream,act,update} from './world.mjs'
import {harbour,landform} from './bay.mjs'
import {skiff} from './boat.mjs'
import {choir} from './choir.mjs'
function inspect(g){
 const pos=g.getAttribute('position')
 assert.equal(pos.count,g.getAttribute('ink').count)
 assert.equal(pos.count,g.getAttribute('uv').count)
 g.computeBoundingSphere()
 assert.ok(Number.isFinite(g.boundingSphere.radius)&&g.boundingSphere.radius>0)
}
test('harbour, separate roof and each island theme have finite geometry',()=>{
 const m=new T.MeshBasicMaterial(),town=harbour(m),seen=new Set()
 inspect(town.geometry);inspect(town.userData.ramp.geometry)
 for(let i=1;i<80&&seen.size<5;i++){
   const a=island(7401,i,13)
   if(seen.has(a.type))continue
   const mesh=landform(m,a);inspect(mesh.geometry);mesh.geometry.dispose();seen.add(a.type)
 }
 assert.equal(seen.size,5)
})
test('line follows the moving rod and reaches the island during the catch',async()=>{
 const s=dream(),boat=skiff(new T.MeshBasicMaterial(),{},await readMesh('mio'),await readMesh('skiff'))
 act(s)
 for(let i=0;i<360;i++)update(s,{})
 act(s);for(let i=0;i<630;i++)update(s,{})
 assert.ok(s.target)
 const p=new T.Vector3(2,17,-55)
 act(s)
 for(let i=0;i<180;i++)update(s,{})
 boat.update(s,p,false)
 const a=boat.line.geometry.getAttribute('position')
 assert.ok(new T.Vector3().fromBufferAttribute(a,a.count-1).distanceTo(p)<.001)
 assert.ok(new T.Vector3().fromBufferAttribute(a,0).y>1)
})
test('the bell response ends and can be interrupted',()=>{
 const s=dream(),scene=new T.Scene()
 const tick=choir(scene,{response:{value:0},heart:{value:new T.Vector2()}})
 s.shore=island(s.seed,0,-1);s.ring={t:0}
 s.t=5;assert.equal(tick(s),1)
 s.t=14;assert.equal(tick(s),0);assert.ok(!scene.children[0].visible)
 s.ring=null;assert.equal(tick(s),0)
})

test('the fisher skin stays connected and the grip follows her palm through all three poses',async()=>{
 const boat=skiff(new T.MeshBasicMaterial(),{},await readMesh('mio'),await readMesh('skiff'))
 const {mesh}=boat.actor,g=mesh.geometry
 const q=g.attributes.skinWeight,p=g.attributes.position
 for(let i=0;i<p.count;i++)assert.ok(Math.abs(q.getX(i)+q.getY(i)+q.getZ(i)+q.getW(i)-1)<.0002)
 const rest=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i))
 const posed=rest.map(a=>a.clone()),idx=g.index.array
 const s=dream()
 for(const mode of ['roof','reel','walk']){
   s.t=1.39;s.mode=mode;s.age=1.5;s.speed=3.5;s.walk=.9
   s.shore=island(s.seed,0,-1)
   boat.update(s,new T.Vector3(0,20,-44),false)
   posed.forEach((a,i)=>mesh.getVertexPosition(i,a))
   let stretch=0
   for(let j=0;j<idx.length;j++){
     const a=idx[j],b=idx[j%3===2?j-2:j+1]
     stretch=Math.max(stretch,posed[a].distanceTo(posed[b])-rest[a].distanceTo(rest[b]))
   }
   assert.ok(stretch<.05,mode+' needs a skinning review')
   const palm=boat.actor.palm.localToWorld(new T.Vector3(.009,-.042,-.014))
   assert.ok(boat.rod.getWorldPosition(new T.Vector3()).distanceTo(palm)<.001)
 }
})

test('jaw moves with the cranium and keeps its shape on a head turn',async()=>{
 const {actor}=skiff(new T.MeshBasicMaterial(),{},await readMesh('mio'),await readMesh('skiff'))
 const s=dream(),g=actor.mesh.geometry,p=g.attributes.position
 const jaw=[]
 for(let i=0;i<p.count;i++)if(p.getY(i)>.855&&p.getY(i)<.878&&p.getZ(i)<-.053&&Math.abs(p.getX(i))<.026)jaw.push(i)
 assert.ok(jaw.length>20)
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),d=a.clone()
 for(const t of [0,1.25,4,10]){
    s.t=t;actor.animate(s,0,false);actor.mesh.updateMatrixWorld(true)
    for(const i of jaw){
      const j=jaw[0]
      actor.mesh.getVertexPosition(i,a);actor.mesh.getVertexPosition(j,b)
      c.fromBufferAttribute(p,i);d.fromBufferAttribute(p,j)
      assert.ok(Math.abs(a.distanceTo(b)-c.distanceTo(d))<.00001)
    }
 }
})
