// Only the recovered and returned post persists. A player can leave any
// instrument mid-phrase, and retry on another island of the same family.
export const posts=[
 {name:'The bronze choir',place:'Bell tower',action:'Echo the bells',hint:'Watch the bells, then tap them in the same order.',ink:0xe4472e,
  line:'Nami, I tied a spoon to the little bell. Now even your smallest tug will wake me.',
  reply:'I had to stand on the rice jar to reach it.'},
 {name:'Three winds',place:'Wind garden',action:'Turn the sails',hint:'Point the red sails up. Each wheel turns the next one too.',ink:0x1e9b9d,
  line:'I cut three sails from your torn blue coat. Every afternoon they wave to me.',
  reply:'He stitched my initials into every hem.'},
 {name:'The last festival',place:'Lantern tree',action:'Light the bough',hint:'Light all five. Each pull switches its neighbours too.',ink:0xea7395,
  line:'I counted your lanterns from the headland. You left a dark space for mine.',
  reply:'I saved his place for sixty summers.'},
 {name:'Under the gates',place:'Lost shrine',action:'Guide the tide',hint:'Stop each pearl inside its gold ring as the tide rises or falls.',ink:0x6763b0,
  line:'We found your missing sandal under the gate. A crab has taken up residence.',
  reply:'He gave the crab my other sandal, too.'},
 {name:'The keeper’s light',place:'Lighthouse',action:'Bend the beam',hint:'Turn the mirrors to carry light from the flame to the star.',ink:0xe48d26,
  line:'The night the sea climbed into the sky, I kept the light on until I saw your window.',
  reply:'I thought I was the one guiding him home.'}
]
const inside=i=>Number.isInteger(i)&&i>=0&&i<posts.length
export function restorePost(save){
 const read=key=>new Set((Array.isArray(save?.[key])?save[key]:[]).filter(inside))
 const mail=read('mail'),returned=read('returned')
 for(const id of returned)mail.add(id)
 return {mail,returned,toy:null,delivery:null,flightAt:-100,tracking:inside(save?.tracking)&&!mail.has(save.tracking)?save.tracking:null}
}
export const carrying=s=>[...s.mail].filter(i=>!s.returned.has(i))
export const canGive=s=>s.mode==='bay'&&Math.hypot(s.x-13.42,s.z+6.6)<=2.08&&carrying(s).length>0
export const canPlay=s=>s.mode==='walk'&&s.shore&&Math.hypot(s.x-s.shore.x,s.z-s.shore.z-.52*s.shore.size)<2.8&&(!s.ring||s.t-s.ring.t>=11.5)
export function give(s){
 if(!canGive(s)||s.toy||s.delivery&&s.t-s.delivery.at<6.6)return false
 const ids=carrying(s)
 s.delivery={at:s.t,ids,from:s.returned.size}
 ids.forEach(i=>s.returned.add(i))
 s.lastPlace='give';s.used=s.t;s.speed=0
 return true
}
export function openToy(s){
 if(!canPlay(s)||s.toy||s.gate)return false
 const k=s.shore.type
 const order=[0,2,1,0],offset=s.shore.seed%3
 s.toy={k,at:s.t,age:0,won:-1,leaving:-1,again:s.mail.has(k),beat:-1,play:0,wrong:-10,last:-1,tap:-3,
  order:order.map(i=>(i+offset)%3),progress:0,
  values:[[0,0,0],[3,2,1],[0,1,0,1,0],[0,0,0],[0,0,1]][k]}
 s.speed=0;s.ring=null;s.cruise=false
 return true
}
export const cueTime=4.23
export const pearl=(p,i)=>Math.sin((p.age-.59)*(1.91+i*.62)+i*1.8)
export const caught=(p,i)=>Math.abs(pearl(p,i))<.32
export const echo=p=>p.age-p.play>=.88&&p.age-p.play<4.03?Math.floor((p.age-p.play-.88)/.79):-1
export const replay=p=>{p.beat=-1;p.play=p.age;p.progress=0}
export function leave(s){
 if(!s.toy||s.toy.leaving>=0)return
 s.toy.leaving=s.toy.age
}
// From the left the ray must turn north, then east, then south.
// 0 is a backslash. Each physical mirror has two possible inclinations.
export const pathLights=v=>v[0]===0?0:v[1]===0?1:v[2]===1?2:3
export function choose(s,i,fx=()=>{}){
 const p=s.toy
 if(!p||p.leaving>=0||p.won>=0||p.age<.66||!Number.isInteger(i)||i<0||i>=p.values.length)return
 const v=p.values
 if(p.k===0&&p.age-p.play<cueTime)return
 if(p.k===3&&i!==p.progress)return
 p.tap=p.age;p.last=i
 const done=()=>{
   p.won=p.age
   s.mail.add(p.k)
   if(s.tracking===p.k)s.tracking=null
   fx('unfold',p.k)
 }
 switch(p.k){
  case 0:
   fx('bronze',i)
   if(i!==p.order[p.progress]){p.wrong=p.age;replay(p)}
   else if(++p.progress===p.order.length)done()
   break
  case 1:
   v[i]++;v[(i+1)%3]++
   fx('ratchet',i)
   if(v.every(x=>x%4===0))done()
   break
  case 2:
   for(let j=Math.max(0,i-1);j<=Math.min(4,i+1);j++)v[j]=1-v[j]
   fx('paperSound',i)
   if(v.every(Boolean))done()
   break
  case 3:
   if(caught(p,i)){v[i]=1;p.progress++;fx('water',i);if(p.progress===3)done()}
   else {p.wrong=p.age;fx('miss',i)}
   break
  case 4:
   v[i]=1-v[i];fx('glass',i)
   if(pathLights(v)===3)done()
 }
}
export function tickToy(s,dt,fx){
 const p=s.toy
 p.age+=dt
 if(p.leaving>=0){
   if(p.age-p.leaving>.55){if(p.won>=0)s.flightAt=s.t;s.toy=null}
   return
 }
 if(p.won>=0)return
 if(p.k===0){
   const beat=echo(p)
   if(beat>=0&&p.beat!==beat){p.beat=beat;fx('bronze',p.order[beat])}
 }
}
export function instruction(p){
 if(p.won>=0)return posts[p.k].line
 if(p.age-p.wrong<.79)return p.k===3?'Almost. Try the next pass.':'Listen once more…'
 if(p.k===0)return p.age-p.play<cueTime?'Watch the four strikes.':'Your turn. Repeat the four strikes.'
 return posts[p.k].hint
}
