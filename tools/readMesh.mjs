import * as T from 'three'
import {readFile} from 'node:fs/promises'
export async function readMesh(name){
 const data=await readFile(new URL('../public/'+name+'.glb',import.meta.url))
 const n=data.readUInt32LE(12),j=JSON.parse(data.subarray(20,20+n)),obj=j.meshes[0].primitives[0]
 const geometry=new T.BufferGeometry()
 function attribute(id,size){
   const a=j.accessors[id],v=j.bufferViews[a.bufferView],bytes=a.componentType===5126?Float32Array:a.componentType===5125?Uint32Array:Uint16Array
   const offset=data.byteOffset+28+n+(a.byteOffset||0)+(v.byteOffset||0)
   return new T.BufferAttribute(new bytes(data.buffer,offset,size*a.count),size)
 }
 geometry.setAttribute('position',attribute(obj.attributes.POSITION,3))
 geometry.setIndex(attribute(obj.indices,1))
 return {geometry,material:{map:new T.Texture()}}
}
