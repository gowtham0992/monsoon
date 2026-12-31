import {readMesh} from './readMesh.mjs'
import * as T from 'three'
import {fisher} from '../src/mio.mjs'
import {dream} from '../src/world.mjs'
const start=performance.now()
const {mesh,animate}=fisher(await readMesh('mio'),{})
console.log('rig init ms',Math.round(performance.now()-start))
const geo=mesh.geometry,idx=geo.index.array,p=geo.attributes.position
const orig=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i))
const deformed=orig.map(o=>o.clone())
const s=dream()
for(const mode of ['roof','walk','reel']){
 s.t=1.39;s.mode=mode;s.walk=.9;s.speed=3.5;animate(s,mode==='reel'?1:0,false)
 mesh.updateMatrixWorld(true)
 deformed.forEach((o,i)=>mesh.getVertexPosition(i,o))
 let scale=0,worst=0,gap=0
 for(let i=0;i<idx.length;i++){
   const a=idx[i],b=idx[i%3===2?i-2:i+1],d=orig[a].distanceTo(orig[b]),q=deformed[a].distanceTo(deformed[b])
   if(q-d>gap){gap=q-d;worst=a}
   scale=Math.max(scale,q/Math.max(.004,d))
 }
 console.log(mode,'excess stretch',gap.toFixed(4),'ratio',scale.toFixed(2),orig[worst].toArray().map(x=>x.toFixed(3)))
}
