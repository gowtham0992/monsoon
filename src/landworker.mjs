// Built separately so terrain generation cannot interrupt a frame or touch a save.
import {landform} from './bay.mjs'
self.onmessage=({data:a})=>{
 const g=landform(null,a).geometry
 const raw=Object.entries(g.attributes).map(([name,v])=>[name,v.itemSize,v.array])
 self.postMessage({id:a.id,raw},raw.map(([, ,v])=>v.buffer))
 g.dispose()
}
