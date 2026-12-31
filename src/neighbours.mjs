// All coordinates here are relative to the fork in the island pier.
import {rainfall} from './rain.mjs'
import {clamp,ease,deckY,arc} from './world.mjs'
export const trades=[
 ['bell mender','Toma','My grandfather mended this bell with a spoon. I keep the dent polished.',0xb34626,0xffaa55],
 ['sail maker','Yuzu','When you hear the cloth snap twice, the wind is about to turn.',0x1e7384,0x63e6fb],
 ['dyer','Kiri','A bowl of pink petals will dye a whole bolt of silk the colour of morning.',0xcb5250,0xff8ba5],
 ['tide reader','Sora','A crab in a red sandal comes here at high tide. I save him a seat.',0x50649e,0xb8a2ff],
 ['wick trimmer','Anzu','I leave the smallest light burning for anyone still out on the water.',0xb88932,0xfdeab1]
]
export const fork=a=>a.size+1.14
export const landingHeight=a=>deckY(a,fork(a))
export const basin={x:-6.58,z:.15}
export const year=2*Math.PI/.025
export const hour=s=>((s.t%year)/year*24+12)%24
export function daylightName(s){
 const h=hour(s)
 return h<5||h>=20?'Night':h<9?'Dawn':h<16?'Day':h<18?'Afternoon':'Dusk'
}
export function neighbour(a){
 const [trade,name,line,coat,colour]=trades[a.type]
 const names=['Mugi','Kumo','Hina','Rin','Momo','Rei','Kaya','Aki','Ume','Ito','Maru','Nori','Suzu','Kai','Raku','Kiko','Fumi','Nagi','Taki','Bun']
 return {name:a.id==='0,-1'||a.seed%5===0?name:names[(a.seed>>>5)%names.length],trade,line,coat,colour}
}
export function restoreGardens(data,landed){
 const homes=new Map()
 if(Array.isArray(data))for(const row of data){
   if(!Array.isArray(row)||!landed.has(row[0]))continue
   const [id,n,met,bloom]=row
   if(!Number.isInteger(n)||n<1)continue
   homes.set(id,{visits:Math.min(n,99999),met:met===true||bloom===true,bloom:bloom===true})
 }
 return {homes,guest:null,story:null,showerAt:-99,flowerAt:-99,glowAt:-99,scare:null}
}
export const gardens=s=>[...s.homes].map(([key,h])=>[key,h.visits,h.met,h.bloom])
export function arrived(s,a){
 const home=s.homes.get(a.id)??{visits:0,met:false,bloom:false}
 home.visits=Math.min(99999,home.visits+1)
 s.homes.set(a.id,home)
 s.scare=null;s.story=null;s.flowerAt=s.glowAt=-99
}
export const inGarden=s=>s.mode==='walk'&&s.shore&&s.x-s.shore.x< -1.08&&Math.abs(s.z-s.shore.z-fork(s.shore))<2.1
export function sidePath(s,x,z){
 const a=s.shore,oldX=s.x-a.x,oldZ=s.z-a.z-fork(a),v=z-fork(a)
 const on=oldX< -1.03&&Math.abs(oldZ)<2.1
 if(!on&&!(Math.abs(v)<1.03&&oldX>=-1.04&&x< -1.03))return
 x=clamp(x,-7.36,1.03)
 let u=clamp(v,-1.01,1.01)
 if(x< -2.84&&oldX>=-2.84-.00001&&v<-.26)x=-2.84
 if(x< -2.84)u=clamp(v,-.26,1.39)
 else if(oldX< -2.84&&oldZ>1.01){x=-2.85;u=Math.min(1.39,v)}
 // Keep the visitor on the front side of the workbench.
 if(Math.hypot(x-basin.x,u-basin.z)<.82){
   const dx=x-basin.x,dz=u-basin.z,d=Math.hypot(dx,dz)||1
   x=clamp(basin.x+.82*dx/d,-7.36,-2.86)
   u=clamp(basin.z+.82*dz/d,-.26,1.39)
 }
 const end=u+fork(a)
 const blend=ease(1.18,2.68,-x)
 s.x=a.x+x;s.z=a.z+end
 s.h=deckY(a,end)*(1-blend)+landingHeight(a)*blend
 return true
}
// Keys describe a closed day. A keeper unwinds the line at dawn, takes
// it to the bench, eats, tends a lamp, and settles under the parasol.
const keys=[[0,-4.74,'sleep'],[4.6,-4.74,'sleep'],[5.35,-6.58,'fish'],[9.72,-6.58,'fish'],
 [10.38,-5.21,'work'],[12.43,-5.21,'work'],[13.08,-4.24,'tea'],[14.15,-4.24,'tea'],
 [14.86,-5.34,'work'],[17.6,-5.34,'work'],[18.45,-6.48,'lamp'],[20.17,-6.48,'lamp'],
 [21.07,-4.74,'sleep'],[24,-4.74,'sleep']]
export function routine(s,a){
 const h=hour(s)
 const i=keys.findIndex(row=>row[0]>h)
 const [a0,x0,job0]=keys[i-1],[a1,x1,job1]=keys[i]
 const u=ease(a0,a1,h),rain=rainfall(s)
 const wet=ease(.04,.86,rain),walk=Math.sin(u*Math.PI)*Math.min(1,Math.abs(x0-x1))
 const x=(x0+(x1-x0)*u)*(1-wet)-4.9*wet
 const z=-1.09+.082*Math.cos(x*3)
 const job=wet>.52?'shelter':walk>.11?'walk':u>.5?job1:job0
 return {x,z,job,walk:walk*(1-wet),heading:Math.sign(x1-x0)*walk*1.29,wet}
}
export function resident(s,a,dt){
 const target=routine(s,a)
 let g=s.guest
 if(!g||g.id!==a.id||!dt)g=s.guest={...target,id:a.id,yaw:0,step:0,pace:0,attention:0,sleep:0}
 const contact=s.mode==='walk'&&s.shore.id===a.id
 const dx=s.x-a.x-g.x,dz=s.z-a.z-fork(a)-g.z
 const range=contact?Math.hypot(dx,dz):99
 const saying=contact&&s.story?.id===a.id&&s.story.release<0&&s.t-s.story.at<5.4&&range<4
 const attention=saying?1:1-ease(1.65,3.58,range)
 const step=dt?Math.min(1,dt*4.5):1
 g.attention+=(attention-g.attention)*step
 const before=g.x
 if(!saying){
   g.x+=clamp(target.x-g.x,-dt*.91,dt*.91)
   g.z=target.z;g.job=target.job
 }
 const vel=dt?(g.x-before)/dt:0
 g.pace+=(Math.abs(vel)-g.pace)*step
 g.step+=Math.abs(g.x-before)*9
 const face=clamp(Math.atan2(dx,Math.max(.4,dz)),-1.29,1.29)
 const base=g.pace>.08?Math.sign(vel)*1.29:g.job==='fish'?-1.43:g.job==='lamp'?-.66:.23
 g.yaw+=arc(g.yaw,base*(1-g.attention)+face*g.attention)*step
 g.sleep+=((g.job==='sleep'?1-g.attention:0)-g.sleep)*step
 return g
}
export function gardenAction(s){
 if(!inGarden(s)||s.toy)return null
 const a=s.shore,m=s.homes.get(a.id)
 if(!m||s.story&&s.t-s.story.at<(s.story.key==='moths'?7.5:2.6))return null
 const x=s.x-a.x,z=s.z-a.z-fork(a)
 const atBowl=Math.hypot(x-basin.x,z-basin.z)<1.83
 const g=s.guest?.id===a.id?s.guest:routine(s,a)
 const canTalk=Math.hypot(x-g.x,z-g.z)<3.16
 const wet=rainfall(s)>.46
 const {name}=neighbour(a)
 if(atBowl&&wet&&!m.bloom)return ['bloom','Open the rain lily']
 if(atBowl&&m.bloom&&s.t-s.flowerAt>3&&s.t-s.glowAt>9)return ['moths','Call the moths']
 if(!canTalk&&!atBowl)return null
 if(!m.met)return ['hello','Meet '+name]
 if(!m.bloom&&!wet&&s.weather===0&&s.t-s.showerAt>8)return ['invite','Ask for rain']
 if(!m.bloom&&!wet&&s.weather===1&&atBowl)return ['clear','Inspect the bud']
 return ['chat','Talk to '+name]
}
export function gardenAct(s){
 const cmd=gardenAction(s)
 if(!cmd)return null
 const [key]=cmd,a=s.shore,m=s.homes.get(a.id)
 const {name,line,trade}=neighbour(a)
 const job=s.guest?.id===a.id?s.guest.job:routine(s,a).job
 let phrase=line
 if(key==='hello')phrase=line
 if(key==='invite'){s.showerAt=s.t;phrase='Listen. When the rain fills that blue bowl, touch the bud.'}
 if(key==='clear')phrase='The bud sleeps in clear weather. Choose Rain or Auto in your logbook.'
 if(key==='bloom'){
   s.flowerAt=s.t;m.bloom=true
   phrase='There it is. I’ll keep it watered until you come back.'
 }
 if(key==='moths'){
   s.glowAt=s.t;phrase='Hold still. They think your hands are flowers.'
 }
 if(key==='chat'){
   if(m.bloom)phrase=m.visits>1?'Welcome back, Mio. Your lily has been waiting for you.':'Touch the open lily. The moths know its scent.'
   else if(rainfall(s)>.22)phrase='The blue bowl is full. Stand beside it and wake the lily.'
   else if(s.weather===1)phrase='We need rain for that bud. Set the weather in your logbook.'
   else phrase={tea:'Care for a cup? I made enough for two.',fish:'The egrets always get the first fish.',sleep:'I was just resting my eyes.',lamp:'One lamp for the boats. One for the moths.'}[job]||line
 }
 if((key==='hello'||key==='chat')&&(s.pages?.get(a.id)&4)){
   phrase=[
     'I heard the tram last night. First time since I was a kit.',
     'You can see the carp from here at sunset. Look for the little one.',
     'The orchard is quiet again. Three tails asleep under a single branch.',
     'My porch faces east again. Tell that crab to watch where it steps.',
     'Thank you, Mio. I can set my watch by the stars again.'
   ][a.type]
 }
 m.met=true
 const target=['moths','bloom','clear'].includes(key)?basin:(s.guest??routine(s,a))
 s.story={key,id:a.id,name,trade,phrase,at:s.t,x:target.x,z:target.z,release:-1}
 s.used=s.t;s.lastPlace=key
 return key
}
export function approach(s,dt,fx){
 const here=s.mode==='walk'?s.shore:s.mode==='transfer'?s.trip?.a:null
 if(!here)return
 const x=s.x-here.x,z=s.z-here.z-fork(here)
 resident(s,here,dt)
 if(s.mode!=='walk')return
 const story=s.story
 if(story&&story.id===here.id&&story.release<0){
   if(s.speed>.2)story.release=s.t
   else if(s.t-story.at<6){
     const facing=Math.atan2(story.x-x,z-story.z)
     s.yaw+=arc(s.yaw,facing)*(1-Math.exp(-dt*6.6))
   }
 }
 if(!s.scare||s.scare.id!==here.id)s.scare={id:here.id,at:-99,back:-99,away:false}
 const h=s.scare
 if(!h.away&&(h.back<0||s.speed>.41)&&Math.hypot(x+2.87,z-.76)<2.58&&s.t-h.back>4.9){
   h.away=true;h.at=s.t;fx('wings',here)
 }
 if(h.away&&s.t-h.at>6.4&&(s.speed<.25||x>-.62)){
   h.away=false;h.back=s.t
 }
}
