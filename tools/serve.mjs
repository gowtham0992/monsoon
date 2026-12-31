import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const types={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css','.mp4':'video/mp4','.mp3':'audio/mpeg','.jpg':'image/jpeg','.glb':'model/gltf-binary','.ttf':'font/ttf','.svg':'image/svg+xml'}
createServer(async(req,res)=>{
 try{
  const p=new URL(req.url,'http://localhost').pathname
  const f=p==='/'?'index.html':p.slice(1)
  if(!types[extname(f)]||f.includes('..')||!/^(index\.html|review\.html|(?:src|public|node_modules\/three\/(?:build|examples\/jsm))\/[a-z0-9_./-]+)$/i.test(f))throw Error()
  let data=await readFile(f)
  res.writeHead(200,{'Content-Type':types[extname(f)],'Cache-Control':'no-cache'});res.end(data)
 }catch{res.writeHead(404);res.end()}
}).listen(4477,'127.0.0.1',()=>console.log('http://127.0.0.1:4477/'))
