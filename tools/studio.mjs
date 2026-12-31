// Studio recording only. A separate local page uses the real guide replay,
// with a stream from the game canvas and the Web Audio master bus.
import {createServer} from 'node:http'
import {readFile,writeFile} from 'node:fs/promises'
const origin='http://127.0.0.1:4478'
const getPage=()=>readFile('releases/MONSOON.html','utf8')
const path='evidence/festival-'+process.pid+'.webm'
const studio=`<script>
 window.monsoonStudio=true
 const demo=document.createElement('button')
 demo.style='position:fixed;z-index:20;left:40%;top:40%;padding:18px;background:#133741;'
 document.body.append(demo)
 demo.textContent='Record studio run'
 let capture,track,recording=false
 window.addEventListener('gameAudio',e=>{track=e.detail})
 demo.addEventListener('click',()=>{
  if(recording)return
  recording=true
  window.dispatchEvent(new Event('beginTake'))
  demo.hidden=true
  document.getElementById('sound').click()
  setTimeout(()=>{
    const world=document.getElementById('world')
    let film=world
    if(['?post','?garden','?worlds'].includes(location.search)){
      film=document.createElement('canvas');film.width=1280;film.height=720
      const c=film.getContext('2d',{alpha:false})
      let previous=-1
      window.monPrint=t=>{
        if(t-previous<.019)return
        previous=t
        c.drawImage(world,0,0,1280,720)
        function caption(over,line,y){
          const bg=c.createLinearGradient(0,y-94,0,y+88)
          bg.addColorStop(0,'#0a1b3000');bg.addColorStop(.6,'#071224c5');bg.addColorStop(1,'#071224ef')
          c.fillStyle=bg;c.fillRect(0,y-94,1280,190)
          c.fillStyle='#ffdd9c';c.textAlign='center';c.font='600 14px system-ui';c.fillText(over,640,y-6)
          c.fillStyle='#fff4d6';c.font='italic 26px Georgia';c.fillText(line,640,y+32,1140)
        }
        const el=id=>document.getElementById(id)
        if(!el('theatre').hidden){
          if(!el('letter').hidden)caption('TO NAMI     /     FROM THE KEEPER',el('letter').textContent,635)
          else caption('THE BRONZE CHOIR',el('toyHint').textContent,635)
        }else if(!el('keeper').hidden)caption(el('localName').textContent.toUpperCase(),el('localLine').textContent,635)
        else if(!el('reply').hidden)caption('NAMI',el('namiLine').textContent,635)
      }
    }
    const screen=film.captureStream(30)
    if(track)screen.addTrack(track)
    const data=[]
    capture=new MediaRecorder(screen,{mimeType:'video/webm;codecs=vp9,opus',videoBitsPerSecond:location.search==='?worlds'?8200000:12000000})
    capture.ondataavailable=e=>{if(e.data.size)data.push(e.data)}
    capture.onstop=async()=>{
     const b=new Blob(data,{type:'video/webm'})
     const reply=await fetch('/film',{method:'POST',body:b})
     demo.hidden=false;demo.textContent=reply.ok?'Saved film':'Export failed'
    }
    capture.start(1200)
    setTimeout(()=>{window.roll=true;if(location.search!=='?worlds')document.getElementById('primary').click()},1450)
   },0)
 })
 window.addEventListener('endFilm',()=>capture.stop())
</script>`
const page=async()=> (await getPage()).replace('<script type="module">',()=>studio+'<script type="module">')
const server=createServer(async(req,res)=>{
 try{
  if(req.headers.host!=='127.0.0.1:4478')throw Error()
  if(req.method==='GET'&&['/','/?ocean','/?post','/?garden','/?worlds'].includes(req.url)){
   res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(await page());return
  }
  if(req.url!=='/film'||req.method!=='POST'||req.headers.origin!==origin)throw Error()
  let size=0;const bytes=[]
  for await(const chunk of req){size+=chunk.length;if(size>140000000)throw Error();bytes.push(chunk)}
  const data=Buffer.concat(bytes)
  if(data.readUInt32BE(0)!==0x1a45dfa3)throw Error()
  await writeFile(path,data,{flag:'wx'})
  console.log('Saved',path,size);res.end('OK');server.close()
 }catch{res.writeHead(400);res.end()}
})
server.listen(4478,'127.0.0.1',()=>console.log(origin,path))
setTimeout(()=>server.close(),300000).unref()
