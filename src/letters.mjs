import {island,distance,CELL} from './world.mjs'
import {posts,carrying,canGive,canPlay,give,openToy,choose,leave,replay,instruction,cueTime} from './post.mjs'
import {toyLayout} from './theatre.mjs'

const $=id=>document.getElementById(id)
function say(id,value){if($(id).textContent!==value)$(id).textContent=value}
export function setupPost(s,voice,save,prepare){
 const view=$('theatre'),items=$('objects'),action=$('postAction'),back=$('exitToy')
 let last=null,layout='',destination=null,tracked=null
 function start(){
   if(s.toy)return
   prepare()
   if(canGive(s)){
     if(give(s)){voice('paperSound',1);save()}
   }else if(openToy(s))voice('ratchet',1)
 }
 const select=i=>choose(s,i,voice)
 action.onclick=start
 back.onclick=()=>leave(s)
 $('readLetter').onclick=()=>leave(s)
 $('replay').onclick=()=>{if(s.toy?.k===0)replay(s.toy)}
 function keys(e){
   const p=s.toy
   if(!p){
     if(e.code==='KeyQ'&&!action.hidden){start();return true}
     return false
   }
   if(e.code==='Escape'){leave(s);return true}
   if(e.code==='KeyR'&&p.k===0&&p.won<0)replay(p)
   if(e.code==='KeyE'||e.code==='Space'){
     if(p.won>=0)leave(s)
     else if(p.k===3)select(p.progress)
     else if(e.target.matches('button'))e.target.click()
   }
   if(/^[1-5]$/.test(e.key))select(Number(e.key)-1)
   return !['Tab','Enter'].includes(e.code)
 }
 function place(p){
   const size=innerWidth+'x'+innerHeight
   if(last===p&&layout===size)return
   last=p;layout=size
   items.replaceChildren()
   const names=['Bell','Sail','Lantern','Pearl','Mirror']
   toyLayout(p.k,innerWidth/innerHeight).forEach(([x,y,w,h],i)=>{
     const b=document.createElement('button')
     b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
     b.setAttribute('aria-label',names[p.k]+' '+(i+1))
     const span=document.createElement('span');span.textContent=i+1;b.append(span)
     b.onclick=()=>select(i);items.append(b)
   })
   say('toyName',posts[p.k].name)
 }
 function guide(){
   const k=s.tracking
   $('course').hidden=k==null||s.mode!=='sail'||!!s.toy
   if($('course').hidden)return
   if(k!==tracked||!destination||distance(s,destination)>590){
     let best=Infinity
     const x=Math.round(s.x/CELL),z=Math.round(s.z/CELL)
     tracked=k;destination=null
     for(let i=x-5;i<=x+5;i++)for(let j=z-5;j<=z+5;j++){
       const a=island(s.seed,i,j)
       if(a.type!==k)continue
       const d=distance(s,a)
       if(d<best){best=d;destination=a}
     }
   }
   if(!destination){$('course').hidden=true;return}
   const a=destination
   const angle=(Math.atan2(a.x-s.x,s.z-a.z)-s.yaw)*(s.sky?-1:1)
   $('needle').style.transform='rotate('+angle+'rad)'
   say('bearing',a.name+' · '+Math.round(distance(s,a))+' m'+(s.sky?' · Dive':''))
 }
 function hud(){
   const p=s.toy
   if(view.hidden===Boolean(p)){view.hidden=!p;document.body.classList.toggle('playingToy',!!p)}
   guide()
   const age=s.t-(s.delivery?.at??-100)
   const listening=!!s.delivery&&age<Math.max(7.2,2.55+2.75*s.delivery.ids.length)&&s.mode==='bay'&&Math.hypot(s.x-13.42,s.z+6.6)<2.64
   $('reply').hidden=!listening
   if(listening){
     const id=s.delivery.ids[Math.min(s.delivery.ids.length-1,Math.max(0,Math.floor((age-2.55)/2.75)))]
     const final=s.returned.size===posts.length
     say('namiLine',age<2.55?'“That fold… I know those hands.”':final?'“All five. Come sit with me, Mio. I’ll read them aloud.”':'“'+posts[id].reply+'”')
   }
   action.hidden=!!p||listening||!(canGive(s)||canPlay(s))
   if(!action.hidden)say('postAction',canGive(s)?'Give Nami the post':(s.mail.has(s.shore.type)?'↻ ':'')+posts[s.shore.type].action)
   if(!p)return
   place(p)
   const won=p.won>=0
   view.style.opacity=p.leaving>=0?Math.max(0,1-(p.age-p.leaving)*3):Math.min(1,p.age*2.7)
   items.hidden=won
   $('readLetter').hidden=!won
   $('replay').hidden=won||p.k!==0
   $('toyHint').hidden=won
   $('letter').hidden=!won
   say('toyOver',won?'To Nami   /   From the keeper':s.shore.name+'   /   The paper post')
   say(won?'letter':'toyHint',won?'“'+instruction(p)+'”':instruction(p))
   say('readLetter',p.again?'Return to the pier':'Carry it home')
   const hint=['Match the order','Turn the sails','Pull a lantern','Catch the pearl','Turn a mirror'][p.k]
   say('progress',won?'':p.k===0?(p.age-p.play<cueTime?'Listen':'Echo')+'   '+('● '.repeat(p.progress)+'○ '.repeat(4-p.progress)):p.k===3?'Pearl   '+(p.progress+1)+' / 3':hint)
   for(let j=0;j<items.children.length;j++){
     const b=items.children[j]
     b.disabled=p.leaving>=0||p.age<.66||p.k===0&&p.age-p.play<cueTime||p.k===3&&j!==p.progress
   }
 }
 function journal(){
   const bag=carrying(s)
   say('lettersTitle','The paper post   ·   '+s.mail.size+' found   ·   '+s.returned.size+' delivered')
   say('lettersIntro',bag.length?'Bring the cranes to Nami in Paper & Light, across Wishing Bridge.':s.returned.size===5?'Five letters lie open in Nami’s workshop.':'Nami’s father folded his letters into cranes. Find them at island bells. Choose a bearing to follow at sea.')
   const list=$('lettersList');list.replaceChildren()
   posts.forEach((post,i)=>{
     const row=document.createElement('div'),name=document.createElement('b')
     name.textContent=post.place;row.append(name)
     if(s.mail.has(i)){
       const line=document.createElement('p')
       name.textContent+='  ·  '+(s.returned.has(i)?'Delivered':'On board')
       line.textContent='“'+post.line+'”'
       if(s.returned.has(i))line.append(document.createElement('br'),'Nami   “'+post.reply+'”')
       row.append(line)
     }else{
       const follow=document.createElement('button');follow.textContent=s.tracking===i?'Clear bearing':'Follow ↗'
       follow.setAttribute('aria-label',follow.textContent+' · '+post.place)
       follow.onclick=()=>{s.tracking=s.tracking===i?null:i;destination=null;save();journal()}
       row.append(follow)
     }
     list.append(row)
   })
 }
 return {hud,keys,journal}
}

// Individual physical cues. Bronze decays in several inharmonic partials.
// Ratchets and folds use a short filtered noise burst.
export function foley(ctx,master,event,id){
 const at=ctx.currentTime
 if(event==='ratchet'||event==='paper'||event==='miss'){
   const n=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.31),ctx.sampleRate)
   const b=n.getChannelData(0)
   for(let i=0;i<b.length;i++)b[i]=(Math.random()-.5)*(.63+.37*Math.cos(i*.0017))
   const source=ctx.createBufferSource(),eq=ctx.createBiquadFilter(),g=ctx.createGain()
   source.buffer=n;eq.type='bandpass';eq.frequency.value=event==='paper'?3940:event==='miss'?475:1300
   source.connect(eq).connect(g).connect(master)
   g.gain.setValueAtTime(.145,at);g.gain.exponentialRampToValueAtTime(.0001,at+(event==='paper'?.31:.127))
   source.start(at);return
 }
 const base=event==='bronze'?[318,497,704][id]:event==='unfold'?569:event==='water'?806:1230
 for(const [j,r] of [1,2.67,4.12].entries()){
   const o=ctx.createOscillator(),vol=ctx.createGain()
   o.frequency.value=base*r
   if(event==='water')o.frequency.exponentialRampToValueAtTime(base*r*1.4,at+.088)
   vol.gain.setValueAtTime(.0001,at);vol.gain.linearRampToValueAtTime(.079/(j+1),at+.009)
   vol.gain.exponentialRampToValueAtTime(.0001,at+(event==='unfold'?2.3:event==='bronze'?1.07:.35))
   o.connect(vol).connect(master);o.start(at);o.stop(at+2.35)
 }
}
