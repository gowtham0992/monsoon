import {tales,atGate,passage,nextStop,stroll,discovery,caption,separation} from './beyond.mjs'
import {gardenAction,neighbour,inGarden,daylightName} from './neighbours.mjs'
import {setupPost,foley} from './letters.mjs'
import {ambience} from './rain.mjs'
import {workshop} from './workshop.mjs'
import {paper,motif} from './pattern.mjs'
import {drawBay} from './chart.mjs'
import {guide,openWater,paperPost,gardenTour,stories} from './tour.mjs'
import {nearBay,site,notes,spot,jetty} from './quay.mjs'
import {onFoot,moor,atGangway} from './world.mjs'
import {stage,asset} from './render.mjs'
import {cross,berth,bellDistance,embark,record,update,STEP,act,dream,island,clamp,visit,distance} from './world.mjs'
const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search),seed=Number(params.get('seed'))>>>0||7401,key='monsoon:1:'+seed
let journal={},disk=true
try{if(!globalThis.monsoonStudio)journal=JSON.parse(localStorage.getItem(key)||'{}')}catch{disk=false}
const s=dream(seed,journal),canvas=$('world'),book=$('book'),keys=new Set()
const listen=new AbortController(),on=(el,k,f)=>el.addEventListener(k,f,{signal:listen.signal})
let engine,last=0,lag=0,quiet=matchMedia('(prefers-reduced-motion:reduce)').matches,drag=null,peek=0,pitch=0,deadline=0,muted=false,zoom=0,magnify=0
const soundtrack=new Audio(asset('bay.mp3'));soundtrack.loop=true;soundtrack.volume=.72
let ctx,master,landing,atmos
const stick={x:0,y:0}
let infoUntil=0
function notice(text,delay=3){set('hintline',text);infoUntil=s.t+delay}
function sound(){
 if(muted)return
 if(!ctx){
  ctx=new AudioContext()
  master=ctx.createGain();master.gain.value=.83;master.connect(ctx.destination)
  fetch(asset('landing.mp3')).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(v=>landing=v).catch(()=>{})
  ctx.createMediaElementSource(soundtrack).connect(master)
  atmos=ambience(ctx,master)
  if(location.origin==='http://127.0.0.1:4478'){
    const stream=ctx.createMediaStreamDestination();master.connect(stream)
    window.dispatchEvent(new CustomEvent('gameAudio',{detail:stream.stream.getAudioTracks()[0]}))
  }
 }
 ctx.resume();soundtrack.play().catch(()=>{})
}
function savePost(){
 try{if(!globalThis.monsoonStudio)localStorage.setItem(key,JSON.stringify(record(s)))}catch{disk=false}
}
function voice(name,a){
 if(['gate','enter','gear','curio','hint','find','drum','awaken'].includes(name)){
   if(name!=='gate')savePost()
   if(!muted&&ctx)foley(ctx,master,({drum:'bronze',gear:'ratchet',gate:'water',awaken:'unfold',curio:'glass',enter:'paper'})[name]||'water',s.shore?.type%3||0)
   return
 }
 if(['unfold','paperSound','bronze','ratchet','glass','water','miss'].includes(name)){
   if(name==='unfold')savePost()
   if(ctx&&!muted)foley(ctx,master,name==='paperSound'?'paper':name,a)
   return
 }
 if(name==='bay')notice('Moor beside the market, or sail out to the floating islands.',4.5)
 if(name==='arrive'&&a&&(s.pages.get(a.id)&4)){
   savePost();notice(neighbour(a).name+' remembers. '+tales[a.type].signal+'.',4.2)
 }else if(name==='arrive'&&a){
   savePost()
   const home=s.homes.get(a.id),who=neighbour(a)
   notice(home?.met?'Welcome back. '+who.name+(home.bloom?' kept your lily blooming.':' is on the west deck.'):'Turn left for '+who.name+'’s garden. Walk ahead to the bell.',4.85)
 }
 if(['hello','chat','invite','bloom','moths','clear','wings'].includes(name)){
   if(name!=='wings'){savePost();infoUntil=0}
   if(ctx&&!muted){
     if(name==='wings')for(let i=0;i<3;i++)setTimeout(()=>{if(!muted)foley(ctx,master,'paper',1)},i*157)
     else foley(ctx,master,name==='bloom'?'unfold':name==='invite'||name==='moths'?'water':'paper',0)
   }
   return
 }
 if(name==='arrive'&&!a)notice('Move freely · Drag to look · Follow the cat or cross the bridge',4.1)
 if(name==='paper')notice('You need paper from the lantern workshop.')
 if(notes[name]){
   notice(notes[name][1],3.5)
   try{if(!globalThis.monsoonStudio)localStorage.setItem(key,JSON.stringify(record(s)))}catch{disk=false}
 }
 if(name==='land'||name==='bell'){
   try{if(!globalThis.monsoonStudio)localStorage.setItem(key,JSON.stringify(record(s)))}catch{disk=false}
   $('place').textContent=a.name;$('subtitle').textContent=name==='bell'?'The ocean answers':'Added to your logbook';deadline=s.t+3.6
 }
 if(!ctx||muted)return
 const now=ctx.currentTime
 if(name==='impact'&&landing){
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=landing;gain.gain.value=.91
   source.connect(gain).connect(master);source.start(now);return
 }
 if(name==='bell'){
   const base=193+17*a.type
   for(const [i,f] of [1,2.01,2.67,4.06,5.35].entries()){
     const tone=ctx.createOscillator(),vol=ctx.createGain()
     tone.frequency.value=f*base;vol.gain.setValueAtTime(.112/(i+1),now);vol.gain.exponentialRampToValueAtTime(.0001,now+5.8-i*.7)
     tone.connect(vol).connect(master);tone.start();tone.stop(now+6)
   }
 }
 if(name==='splash'||name==='impact'||name==='touch'){
  const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),buf=noise.getChannelData(0)
  for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
  filter.frequency.setValueAtTime(4800,now);filter.frequency.exponentialRampToValueAtTime(230,now+1.86)
  g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(name==='splash'?.103:.051,now+.22);g.gain.exponentialRampToValueAtTime(.001,now+1.95)
  src.buffer=noise;src.connect(filter).connect(g).connect(master);src.start()
 }
 if(['cast','land','ink','tea','wish','wheel','cat','arrive'].includes(name)){
  for(const [i,f] of [724,1446,2117,2990].entries()){
    const o=ctx.createOscillator(),g=ctx.createGain()
    o.frequency.value=f*(name==='cast'?1:name==='cat'?1.24:name==='tea'?.58:.75)
    g.gain.setValueAtTime(.027/(i+1),now);g.gain.exponentialRampToValueAtTime(.00001,now+2.6-i*.32)
    o.connect(g).connect(master);o.start(now);o.stop(now+2.7)
  }
 }
}
const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
const desk=$('workbench')
const paintLantern=workshop(desk,listen.signal,strokes=>{
 s.drawing=strokes
 const event=act(s)
 if(event==='ink')voice(event)
})
function trigger(){
 if(!engine||book.open||desk.open||s.toy||s.gate)return
 sound()
 if(s.mode==='bay'&&spot(s)?.id==='ink'){
   keys.clear();drag=null;release();infoUntil=0
   paintLantern(s.drawing);return
 }
 const result=nearBay(s)?(moor(s)?'moor':null):act(s)
 if(result){voice(result,s.shore);if(result==='moor'||result==='boat')resetView()}
}
function fly(){
 if(s.gate||s.inside||s.toy)return
 if(onFoot(s)){if(!embark(s))notice('Walk back to your boat at the pier.');else resetView();return}
 if(nearBay(s)){infoUntil=0;s.cruise=!s.cruise;s.yaw=0;return}
 if(s.mode!=='sail')return
 if(!cross(s)){
   set('subtitle','Find open water');set('place','Clear the island');deadline=s.t+1.8
 }else{voice('launch');resetView()}
}
function drawChart(){
 const c=$('chart').getContext('2d'),W=940,H=380
 if(s.mode==='bay'||nearBay(s))return drawBay(c,s)
 c.fillStyle='#d5e4ce';c.fillRect(0,0,W,H)
 c.strokeStyle='#35686c18'
 for(let i=0;i<950;i+=44){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.moveTo(0,i);c.lineTo(W,i);c.stroke()}
 for(const a of s.area){
   const x=W/2+(a.x-s.x)*1.88,y=H/2+(a.z-s.z)*1.88
   const landed=a.type<0||s.landed.has(a.id)
   c.save();c.translate(x,y);c.strokeStyle='#346e6a';c.lineWidth=2
   c.beginPath();for(let j=0;j<45;j++){
     const ang=j/45*Math.PI*2,r=a.size*1.88*(.84+.12*Math.cos(ang*5+a.i)+.118*Math.sin(3*ang))
     c.lineTo(r*Math.cos(ang),r*Math.sin(ang))
   }c.closePath();c.fillStyle=landed?'#458478':'#e9e9d2';c.fill()
   if(!landed)c.setLineDash([5,4]);c.stroke();c.fillStyle='#204f50';c.font='600 20px Georgia';c.textAlign='center';if(x>88&&x<W-88&&y<H-55)c.fillText(a.name,0,a.size*1.75+25);c.restore()
 }
 c.save();c.translate(W/2,H/2);c.rotate(s.yaw)
 c.fillStyle='#d14423';c.beginPath();c.moveTo(0,-19);c.lineTo(12,14);c.lineTo(0,9);c.lineTo(-12,14);c.fill();c.restore()
}
function openBook(){
 if(s.toy||s.gate)return
 post.journal()
 if(!engine||book.open)return
 keys.clear();drag=null;release()
 drawChart()
 set('seed',s.mode==='bay'||nearBay(s)?'Lantern Bay   /   Quays':'Sea chart   /   '+seed)
 set('count',s.landed.size+' '+(s.landed.size===1?'island':'islands')+' caught  ·  '+s.bells.size+' bells rung'+(disk?'':' · Saving unavailable'))
 set('memories',[...s.finds].filter(id=>id!=='ink').map(k=>notes[k]?.[0]).join('  ·  '))
 $('printRecord').hidden=!s.finds.has('ink')
 if(s.finds.has('ink')){
    paper($('keepsake').getContext('2d'),s.drawing.length?s.drawing:motif())
    set('wishStatus',s.finds.has('wish')?'Written across the sky.':'Take this to the lantern steps.')
 }
 $('entries').replaceChildren()
 for(const id of [...s.landed].reverse()){
   const a=island(s.seed,...id.split(',').map(Number))
   const item=document.createElement('button'),small=document.createElement('small')
   const home=s.homes.get(id),where=document.createElement('span')
   where.textContent=(s.bells.has(id)?'✦  ':'')+a.name
   if(home||s.pages.has(id)){
     const sub=document.createElement('em')
     const bits=s.pages.get(id)
     sub.textContent=home?(home.met?neighbour(a).name+'   ·   ':'')+home.visits+(home.visits===1?' visit':' visits')+(home.bloom?'   ·   Lily in bloom':''):''
     if(bits!=null)sub.append(document.createElement('br'),tales[a.type].title+'   ·   '+(bits&4?tales[a.type].signal:'Exploring')+(bits&8?'   ·   '+tales[a.type].object:''))
     where.append(sub)
   }
   small.textContent='Visit ↗';item.append(where,small);item.onclick=()=>{visit(s,a);resetView();book.close()};$('entries').append(item)
 }
 book.showModal()
}
function resetView(){infoUntil=0;stick.x=stick.y=0;zoom=magnify=0;deadline=0;peek=pitch=0;keys.clear()}
function through(){
 if(!engine||desk.open||book.open||!passage(s))return
 resetView();release();drag=null;sound();voice('gate')
}
$('beyond').onclick=through
$('trail').onclick=()=>{if(s.inside)stroll(s)}
$('primary').onclick=trigger;$('rise').onclick=fly
$('journal').onclick=openBook;$('close').onclick=()=>book.close()
$('home').onclick=()=>{visit(s,island(seed,0,0));resetView();book.close()}
$('sound').onclick=()=>{
 if(!ctx&&capture){sound();return}
 if(!ctx&&muted){muted=false;sound();$('sound').setAttribute('aria-pressed','true');return}
 if(!ctx){muted=true;$('sound').setAttribute('aria-pressed','false');return}
 muted=!muted;master.gain.setTargetAtTime(muted?0:.83,ctx.currentTime,.04)
 $('sound').setAttribute('aria-pressed',String(!muted));if(!muted)sound()
}
function weatherLabel(){set('weather','Weather · '+['Auto','Clear','Rain'][s.weather])}
$('weather').onclick=()=>{
  s.weather=(s.weather+1)%3;weatherLabel()
  try{if(!capture)localStorage.setItem(key,JSON.stringify(record(s)))}catch{disk=false}
}
weatherLabel()
function comfort(){set('motion','Motion · '+(quiet?'Low':'Full'))}
$('motion').onclick=()=>{quiet=!quiet;comfort()};comfort()
for(const [id,k] of [['left','ArrowLeft'],['right','ArrowRight']]){
 on($(id),'pointerdown',e=>{e.preventDefault();$(id).setPointerCapture(e.pointerId);keys.add(k)})
 on($(id),'lostpointercapture',()=>keys.delete(k))
}
const pad=$('stick')
function steer(e){
 const b=pad.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2
 const d=Math.max(31,Math.hypot(x,y))
 stick.x=x/d;stick.y=-y/d;pad.firstElementChild.style.transform='translate('+stick.x*31+'px,'+(-stick.y*31)+'px)'
}
const post=setupPost(s,voice,savePost,()=>{sound();resetView();release();drag=null})
function release(){stick.x=stick.y=0;pad.firstElementChild.style.transform=''}
on(pad,'pointerdown',e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);steer(e)})
on(pad,'pointermove',e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)})
on(pad,'lostpointercapture',release)
on(document,'keydown',e=>{
 if(book.open||desk.open||e.repeat||!engine)return
 if(s.gate)return
 if(e.code==='KeyR'&&!s.toy){through();return}
 if(e.code==='KeyG'&&s.inside){stroll(s);return}
 if(post.keys(e)){e.preventDefault();return}
 if(s.toy)return
 if(e.code==='Space'&&e.target!==document.body&&e.target.matches('button:focus-visible'))return
 if(e.code==='Space'||e.code==='KeyE'){e.preventDefault();trigger()}
 if(e.code==='KeyF')fly()
 if(e.code==='KeyJ'||e.code==='Escape')openBook()
 keys.add(e.code)
})
on(document,'keyup',e=>keys.delete(e.code))
on(window,'blur',()=>{keys.clear();drag=null;release()})
on(document,'visibilitychange',()=>{
 last=0;keys.clear();release();drag=null
 if(document.hidden){soundtrack.pause();ctx?.suspend()}else if(ctx&&!muted)sound()
})
on(canvas,'wheel',e=>{e.preventDefault();magnify=clamp(magnify-e.deltaY*.0018)})
function toggleZoom(){magnify=magnify>.5?0:1}
on(canvas,'dblclick',e=>{if(performance.now()-touchedAt>500)toggleZoom()})
let lastTap=-1000,touchedAt=-1000
on(canvas,'pointerup',e=>{
 if(e.pointerType!=='touch'||!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9)return
 touchedAt=performance.now()
 if(e.timeStamp-lastTap<350){toggleZoom();lastTap=-1000}else lastTap=e.timeStamp
})
on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:onFoot(s)?s.cam:peek,p:pitch}})
on(canvas,'pointermove',e=>{
 if(!drag)return
 const angle=drag.a+(drag.x-e.clientX)*4/innerWidth
 if(onFoot(s))s.cam=angle
 else peek=angle
 pitch=clamp(drag.p+(e.clientY-drag.y)*1.66/innerHeight,-.52,.97)
})
on(canvas,'lostpointercapture',()=>drag=null)
on(window,'pagehide',e=>{if(!e.persisted){listen.abort();engine?.destroy();soundtrack.pause();ctx?.close()}})
function hud(marker){
 post.hud()
 const page=s.inside
 if(document.body.dataset.mode!==s.mode)document.body.dataset.mode=s.mode
 const target=s.target
 const roof=s.mode==='roof',launch=s.mode==='launch',reel=s.mode==='reel'
 let text=roof?'Set sail':launch?'Casting off…':reel?'Reeling…':target?'Cast line':s.cruise?'Drop anchor':'Sail on'
 let hint=roof?'Drag to look · Double tap to zoom':launch?'Follow the whale':reel?s.cast.name:target?'Catch an island':innerWidth<721?'Steer with the arrows':'A / D  Steer   ·   W  Boost   ·   F  Fly'
 const bay=s.mode==='bay',town=nearBay(s),crossing=s.mode==='cross',walking=s.mode==='walk',docked=s.mode==='sail'&&berth(s)
 if(crossing){text=s.sky?'Rising…':'Diving…';hint='Between two seas'}
 if(s.sky&&!crossing)hint=innerWidth<721?'Dive to the lower sea':'F  /  Dive to the lower sea'
 if(town){text='Explore bay';hint='Step onto the quay'}
 if(docked){text='Go ashore';hint=docked.name}
 if(walking){
   text=bellDistance(s)<2.8?'Ring bell':s.cruise?'Stop':'Walk'
   hint=bellDistance(s)<2.8?'Listen to the tide':'Follow the pier'
   if(s.ring&&s.t-s.ring.t<11.5){text='Look back';hint='Return to the pier'}
 }
 const crosswalk=s.mode==='transfer'
 let ready=true
 if(bay){
   const p=spot(s)
   text=p?.name||''
   if(p?.id==='ink'&&s.finds.has('ink'))text='Repaint lantern'
   if(p?.id==='wish'&&s.finds.has('ink'))text='Release lantern'
   ready=!!p&&!(p.id==='wish'&&s.t-s.festival<16.8&&s.print<=s.festival)
   hint=p?(innerWidth<721?'Tap to interact':'E   ·   Interact'):(innerWidth<721?'Drag to look around':'WASD  Walk   ·   Drag to look')
 }
 if(walking){
   const atBell=bellDistance(s)<2.8,atPier=atGangway(s)
   ready=atBell||atPier
   if(atPier)text='Board skiff'
   if(inGarden(s)){
     const action=gardenAction(s)
     ready=!!action
     if(action)text=action[1]
   }
   hint=ready?(innerWidth<721?'Tap to interact':'E  ·  Interact'):'Walk freely  ·  Return to the pier to sail'
 }
 const talking=walking&&inGarden(s)&&s.story&&s.t-s.story.at<5.34
 $('keeper').hidden=!talking
 if(talking){
    set('localName',s.story.name+'   ·   '+s.story.trade)
    set('localLine','“'+s.story.phrase+'”')
 }
 if(inGarden(s)&&!ready)hint=talking||s.t-s.glowAt<7.5?'':innerWidth<721?'Approach the blue bowl':'Walk up to the blue bowl or the keeper'
 const door=atGate(s)
 $('beyond').hidden=!!s.gate||!(door||page)
 if(door||page)set('beyond',page?'Back to pier':tales[s.shore.type].door+'  ↗')
 $('trail').hidden=true
 if(page){
   const tale=tales[page.k],to=nextStop(page),words=caption(s)
   const action=discovery(s)
   ready=!!action;text=action||''
   if(page.route)hint='Move to steer yourself'
   else if(ready)hint=innerWidth<721?'Tap to interact':'E  ·  Interact'
   else if(to>=0)hint='Follow the gold light'
   else hint=page.bits&8?'Story complete':'There’s a side path…'
   $('trail').hidden=!!s.gate||!!page.hop||to<0
   if(to>=0)set('trail',page.route?'Stop walking':tale.guides[to]+'  ·  '+Math.ceil(separation(page,to))+' m   ↗')
   $('keeper').hidden=!words||!!s.gate
   if(words){set('localName',tale.title+'   /   '+page.name);set('localLine',words)}
 }
 $('primary').hidden=!ready||crosswalk||!!s.gate
 $('hintline').hidden=s.t>=infoUntil||crosswalk
 set('label',text);set('tip',hint);set('rise',town?(s.cruise?'Stop':'Sail out'):s.sky?'Dive':'Fly')
 $('primary').disabled=launch||reel||crossing
 $('rise').setAttribute('aria-label',town?(s.cruise?'Stop':'Sail out'):'Toggle flight')
 const a=s.nearest
 set('area',bay?site(s):s.sky?'The Upper Sea':!a||a.type<0?'Lantern Bay':s.landed.has(a.id)?a.name:'Open Sea')
 set('region',inGarden(s)?(s.t-s.glowAt<9.5?'Mothlight':daylightName(s))+'   /   West garden':s.sky?'Cloud tide':!a||a.type<0?'Home waters':s.landed.has(a.id)?'Island waters':'Uncharted')
 $('compass').style.transform='rotate('+(-s.yaw)+'rad)'
 $('target').hidden=!target||!marker?.front||marker.y<0||marker.y>1||marker.x<0||marker.x>1||!!drag
 if(!$('target').hidden){
   $('target').style.left=(marker.x*100)+'%';$('target').style.top=clamp(marker.y*100,21,68)+'%'
   const name=target.name+'  ·  '+Math.round(distance(s,target))+' m'
   if($('target').lastElementChild.textContent!==name)$('target').lastElementChild.textContent=name
 }
 $('arrival').hidden=s.t>=deadline||!!s.ring||!!page
 if(page){
   set('area',tales[page.k].title)
   set('region',page.name+'  ·  '+(page.bits&4?'Remembered':'Beyond the bell'))
 }
 if(s.gate)$('postAction').hidden=true
 document.body.classList.toggle('crossingGate',!!s.gate)
}
let fps=0,n=0
const pilot=globalThis.monsoonStudio&&params.has('worlds')?stories():globalThis.monsoonStudio&&params.has('garden')?gardenTour():globalThis.monsoonStudio&&params.has('post')?paperPost():globalThis.monsoonStudio&&params.has('ocean')?openWater():guide()
const capture=location.origin==='http://127.0.0.1:4478'&&!!globalThis.monsoonStudio
if(capture)on(window,'beginTake',()=>{
 s.t=0;s.age=0;last=0;lag=0
 if(params.has('worlds')){
   const a=island(s.seed,0,-1)
   s.landed.add(a.id)
   Object.assign(s,{mode:'walk',mix:1,x:a.x,z:a.z+a.size*.52+1.72,h:2.4,cruise:false,shore:a,nearest:a})
 }
})
function frame(time){
 if(document.hidden||book.open||desk.open){last=0;return}
 const dt=last?Math.min(.09,(time-last)*.001):0;last=time
 if(!drag){peek*=Math.exp(-dt*2.6);if(!onFoot(s))pitch*=Math.exp(-dt*2.6)}
 lag+=dt
 const key=(a,b)=>Number(keys.has(a)||keys.has(b))
 const input={run:keys.has('ShiftLeft')||keys.has('ShiftRight'),turn:key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),drive:key('KeyW','ArrowUp')-key('KeyS','ArrowDown')}
 if(onFoot(s)){input.side=stick.x||input.turn;input.drive=stick.y||input.drive}
 while(lag>=STEP){
   if(capture&&globalThis.roll){
     const {input:controls,done}=pilot(s,voice)
     input.side=controls.side||0;input.drive=controls.drive||0;input.run=controls.run
     if(done){globalThis.roll=false;window.dispatchEvent(new Event('endFilm'))}
   }
   update(s,input,STEP,voice);lag-=STEP
 }
 if(s.mode==='launch'||s.mode==='reel'||s.mode==='cross'||s.ring)magnify=0
 zoom+=(magnify-zoom)*(1-Math.exp(-dt*5))
 const marker=engine.draw(s,{quiet,peek,pitch,dt,zoom})
 hud(marker)
 if(capture&&globalThis.monPrint)globalThis.monPrint(s.t)
 if(atmos&&!muted)atmos(s)
 if(params.has('stats')&&++n>30){
  const {render,memory}=engine.renderer.info
  set('stats',Math.round(1000*n/(time-fps))+' fps · '+render.calls+' draws · '+Math.round(render.triangles/1000)+'k · '+memory.geometries+' geo')
  n=0;fps=time
 }
}
try{
 engine=await stage(canvas)
 document.body.dataset.mode=s.mode
 engine.renderer.setAnimationLoop(frame)
}catch(err){console.error(err);$('loader').querySelector('p').textContent='Cannot open this sea. Please use a browser with WebGL 2.'}
