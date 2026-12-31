import * as T from 'three'
import {landform} from './bay.mjs'
export function terrain(paint,cache){
 let worker,uri,closed=false
 const pending=new Set(),wanted=new Set()
 function stop(){
   worker?.terminate();worker=null
   if(uri)URL.revokeObjectURL(uri)
   uri=null;pending.clear()
 }
 if(typeof MONSOON_MAKER!=='undefined'&&typeof Worker!=='undefined'){
   try{
     uri=URL.createObjectURL(new Blob([MONSOON_MAKER],{type:'text/javascript'}))
     worker=new Worker(uri)
     worker.onerror=stop
     worker.onmessage=({data:{id,raw}})=>{
       pending.delete(id)
       if(closed||!wanted.has(id)||cache.has(id))return
       const g=new T.BufferGeometry()
       for(const [k,n,arr] of raw)g.setAttribute(k,new T.BufferAttribute(arr,n))
       g.computeBoundingSphere()
       cache.set(id,g)
     }
   }catch{stop()}
 }
 return {
  begin(){wanted.clear()},
  request(a,force=false){
   wanted.add(a.id)
   if(cache.has(a.id)||pending.has(a.id)||closed)return
   if(!worker||force){cache.set(a.id,landform(paint,a).geometry);return}
   if(pending.size>=3)return
   pending.add(a.id);worker.postMessage(a)
  },
  close(){closed=true;stop();for(const g of cache.values())g.dispose();cache.clear()}
 }
}
