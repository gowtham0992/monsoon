import {clamp,ease,arc,random,bellDistance} from './world.mjs'
import {neighbour} from './neighbours.mjs'

// The chart address owns the story. Islands of the same family never
// borrow each other's repairs, treasures or route geometry.
export const tales=[
 {title:'The last tram',door:'Find the station',object:'Conductor’s cap',signal:'Tram running',
  intro:['The rails flooded years ago. Someone still buys a ticket every morning.','When the sea rose, a conductor stayed to wait for one more passenger.','The island clock stopped the night the last train was due.'],
  verbs:['Punch the ticket','Throw the points','Ring for the tram','Lift the hat'],
  lines:['The ticket is still warm. Its back reads “One way, above the tide.”','The rails hum under your boots. A headlamp flickers beyond the fog.','A light comes on in the front carriage. The conductor kept the seat for you.','Three mice have made a sleeper car out of the conductor’s cap.'],
  guides:['Brass punch','Track lever','Platform bell','Lost property']},
 {title:'The kite sea',door:'Ride the winds',object:'Pocket kite',signal:'Sky carp freed',
  intro:['Two carp were tied here to stop the sky blowing away. They have forgotten how to swim.','A seamstress made fish for her son. Last spring they started to breathe.','The windmills have been turning backwards since the great carp got tangled.'],
  verbs:['Untie the tail','Free the red fin','Catch the updraft','Open the spool'],
  lines:['A silk tail slips out of its knot. Something huge stirs above the wheat.','The second tether falls away. The fish turn into the wind together.','For a few breaths, the sky holds your weight as easily as silk.','A tiny kite shakes itself free. Someone stitched it from a coat pocket.'],
  guides:['Tail knot','Fin knot','Wind cradle','A loose thread']},
 {title:'The orchard of dusk',door:'Enter the orchard',object:'A painted acorn',signal:'Family reunited',
  intro:['Two cubs took a shortcut through the blossom. Their mother is still listening.','The old fox knows every path except the one her cubs took this morning.','Two sets of paw prints stop at the water. The cubs are afraid to cross alone.'],
  verbs:['Offer a plum','Share a rice cake','Lead them home','Peek in the teapot'],
  lines:['A scuffed little nose finds your hand. The first cub follows you.','The second cub takes the cake and falls into step.','Three tails curl together. Blossoms start to fall on the other side of the pond.','The missing acorn rolls out of the spout. It has a sleeping face painted on it.'],
  guides:['Pale cub','Red cub','Mother fox','Tea for one']},
 {title:'The walking shrine',door:'Dive below the gates',object:'A pearl button',signal:'Shrine awake',
  intro:['This shrine moves one step each century. Tonight, it is overdue.','Every low tide the gates face a different way. A trail of shells leads down.','The first map shows twelve gates. This morning, all twelve went for a walk.'],
  verbs:['Wake the shell','Answer the shell','Tap the stone drum','Knock on the anemone'],
  lines:['A low pulse comes back through the sand. The next shell lights up.','A pair of eyes opens beneath the shrine. The stone drum starts to shake.','The keeper of the gates stretches all eight legs. The shrine was a shell.','The anemone sneezes out a pearl button. It was pretending to be a clam.'],
  guides:['First conch','Second conch','Stone drum','Blushing anemone']},
 {title:'The snow atlas',door:'Climb to the stars',object:'Frosted glass',signal:'Orbit restored',
  intro:['An apprentice froze the sky to draw it. No one has seen the stars turn since.','The watchmaker lost a planet inside the lens. Snow has covered the sky ever since.','The keeper left the telescope pointed at a star that never rose.'],
  verbs:['Wind the brass sun','Turn the little moon','Open the observatory','Shake the snow globe'],
  lines:['The sun returns to its mark. The brass teeth start moving again.','The moon fits neatly into its shadow. The north lens opens.','Light spills across the ice. The planets remember which way to turn.','Inside the globe is a tiny copy of this same observatory. It is snowing in there too.'],
  guides:['Sun dial','Moon dial','North lens','A glass globe']}
]
// Node 0 is the entrance, 1 the junction, 2–4 the story and 5 an
// unmarked trail. A branch may be on either side on a different island.
const layouts=[
 [[0,14],[0,5],[-8,4],[8,-3],[0,-11],[-12,-6]],
 [[0,14],[-3,6],[-11,0],[8,3],[2,-12],[14,-7]],
 [[0,14],[1,7],[10,0],[-9,-4],[0,-13],[13,9]],
 [[0,14],[0,6],[-10,1],[8,-5],[-1,-14],[-13,-10]],
 [[0,14],[0,3],[10,4],[-10,3],[0,-12],[12,-9]]
]
const links=[
 [[0,1],[1,2],[1,3],[1,4],[2,5],[3,4],[4,5]],
 [[0,1],[1,2],[1,3],[2,4],[3,4],[3,5]],
 [[0,1],[1,2],[1,3],[2,4],[3,4],[2,5]],
 [[0,1],[1,2],[2,3],[3,4],[4,5],[5,2]],
 [[0,1],[1,2],[1,3],[2,4],[3,4],[2,5],[4,5]]
]
export function chart(a){
 const r=random(a.seed^0x67AC2)
 const k=a.type,flip=a.id==='0,-1'||r()<.5?1:-1
 const points=layouts[k].map(([x,z],i)=>({
   x:i>0?flip*(x+(r()-.5)*2.3):0,z:i>0?z+(r()-.5)*1.83:z,
   r:i===4?4.24:i===5?2.21:i<2?3.51:3.05
 }))
 const variation=a.id==='0,-1'?0:Math.floor(3*r())
 const branch=links[k].map(edge=>[...edge])
 if(variation===1)branch.push([1,5])
 if(variation===2&&k!==0)branch.push([1,4])
 const paths=branch.map(([i,j])=>({i,j,a:points[i],b:points[j],w:j===5?1.61:k===3?3.9:k===2?2.27:2.93}))
 const owner=neighbour(a).name
 const hour=5+Math.floor(16*r()),minutes=String(Math.floor(r()*60)).padStart(2,'0')
 return {k,id:a.id,name:a.name,seed:a.seed,points,paths,variation,owner,flip,clock:hour+':'+minutes}
}
export function floorY(k,x,z){
 if(k===1)return 3.2+(14-z)*.147
 if(k===2)return .39+.045*Math.sin(.39*z)**2
 if(k===3)return .36+.041*Math.sin(.49*x)*Math.sin(.44*z)
 if(k===4)return 1.98-.032*z
 return 1.19
}
export function walkable(p,x,z){
 if(p.points.some(a=>(x-a.x)**2+(z-a.z)**2<(a.r-.24)**2))return true
 for(const {a,b,w} of p.paths){
   const dx=b.x-a.x,dz=b.z-a.z
   const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))
   if(Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<w*.5-.155)return true
 }
 return false
}
export function readPages(save,landed){
 const pages=new Map()
 if(Array.isArray(save?.pages))for(const row of save.pages){
   if(!Array.isArray(row)||!landed.has(row[0])||!Number.isInteger(row[1]))continue
   if([0,1,2,3,7,8,9,10,11,15].includes(row[1]))pages.set(row[0],row[1])
 }
 return {pages,inside:null,gate:null}
}
export const atGate=s=>s.mode==='walk'&&!s.toy&&!s.gate&&bellDistance(s)<2.8&&(!s.ring||s.t-s.ring.t>11.5)
export function passage(s){
 if(s.gate||(!s.inside&&!atGate(s)))return false
 s.gate={at:s.t,back:!!s.inside,changed:false}
 s.ring=null;s.speed=0
 return true
}
export function advanceGate(s,fx){
 const g=s.gate,age=s.t-g.at
 if(!g.changed&&age>=.88){
   g.changed=true
   if(g.back){
     const {origin}=s.inside
     Object.assign(s,origin,{mode:'walk',inside:null,speed:0})
   }else{
     const p=chart(s.shore)
     const origin={cam:s.cam,h:s.h,yaw:s.yaw,walk:s.walk,age:s.age}
     s.mode='beyond';s.cam=s.yaw=0;s.age=s.walk=0;s.h=floorY(p.k,0,14)
     const bits=s.pages.get(p.id)||0
     s.pages.set(p.id,bits)
     s.inside={...p,origin,released:[],bits,x:0,z:14,entered:s.t,flash:-50,finale:-50,last:-1,words:'',
       noteUntil:0,hop:null,trail:[],wheels:[0,0],strikes:0}
     fx('enter',s.shore)
   }
 }
 if(age>1.84)s.gate=null
}
export function nextStop(p){
 if(!(p.bits&1))return 0
 if(!(p.bits&2))return 1
 return p.bits&4?-1:2
}
export const separation=(p,i)=>Math.hypot(p.x-p.points[i+2].x,p.z-p.points[i+2].z)
export function nearFind(p){
 let n=-1,min=2.49
 for(let i=0;i<4;i++){
   const d=separation(p,i)
   if(d<min){min=d;n=i}
 }
 return n
}
export function discovery(s){
 const p=s.inside
 if(!p||s.gate||p.hop)return
 const i=nearFind(p)
 if(i<0||s.t-p.flash<.55)return
 const k=p.k,tale=tales[k]
 if(p.bits&(1<<i)){
   if(i===2)return k===1?'Ride the wind':'Relive the moment'
   return 'Look closer'
 }
 if(i===2&&(p.bits&3)!==3)return 'Inspect'
 if(k===3&&i===1&&!(p.bits&1))return 'Listen'
 if(k===3&&i===2)return 'Beat the drum · '+(p.strikes+1)+' / 3'
 if(k===4&&i<2)return (i?'Turn moon':'Wind sun')+' · '+p.wheels[i]+' / '+(i===0?2:3)
 return tale.verbs[i]
}
function message(s,i,text){
 const p=s.inside
 p.words=text;p.last=i;p.flash=s.t;p.noteUntil=s.t+4.9
}
export function examine(s){
 if(!discovery(s))return
 const p=s.inside,k=p.k,i=nearFind(p),t=tales[k],bit=1<<i
 p.route=null;s.used=s.t;s.lastPlace='find'
 if(i===2&&(p.bits&3)!==3||k===3&&i===1&&!(p.bits&1)){
   message(s,i,'First, find the '+t.guides[nextStop(p)].toLowerCase()+'.')
   return 'hint'
 }
 if(!(p.bits&bit)){
   if(k===4&&i<2&&++p.wheels[i]<(i===0?2:3)){
     message(s,i,(i?'Moon':'Sun')+' dial clicks forward. Keep turning.')
     return 'gear'
   }
   if(k===3&&i===2&&++p.strikes<3){
     message(s,i,p.strikes===1?'One knock. Something answers under your feet.':'Two knocks. The roof starts to rise.')
     return 'drum'
   }
   p.released[i]=s.t;p.bits|=bit;s.pages.set(p.id,p.bits)
 }
 message(s,i,t.lines[i])
 if(i===0&&k===0)p.words='A ticket for the '+p.clock+'. The ink is still wet.'
 if(i===3)p.words=hiddenDetail(p)
 if(i===2){
   p.finale=s.t;p.strikes=0
   if(k===1)p.hop={at:s.t,x:p.x,z:p.z}
 }
 return i===2?'awaken':i===3?'curio':'find'
}
export function explore(s,dx,dz,dt){
 const p=s.inside,x=p.x,z=p.z
 if(p.hop){
   const u=clamp((s.t-p.hop.at)/8.8),r=Math.sin(Math.PI*u),phi=2*Math.PI*ease(0,1,u)
   p.x=p.hop.x+10.2*r*Math.sin(phi)
   p.z=p.hop.z-17*r*(1-.41*Math.cos(phi))
   s.yaw+=arc(s.yaw,Math.atan2(p.x-x,z-p.z))*(1-Math.exp(-dt*7))
   s.h=floorY(1,p.hop.x,p.hop.z)+r*(10.4+2*Math.sin(phi))
   s.speed=0
   if(u===1)p.hop=null
   return
 }
 if(walkable(p,x+dx,z+dz)){p.x+=dx;p.z+=dz}
 else if(walkable(p,x+dx,z))p.x+=dx
 else if(walkable(p,x,z+dz))p.z+=dz
 s.h=floorY(p.k,p.x,p.z)
 const d=Math.hypot(x-p.x,z-p.z)
 s.walk+=d*3.51;s.speed=d/dt
 if(d>.001&&p.k===2&&(!p.trail.length||Math.hypot(p.x-p.trail[0].x,p.z-p.trail[0].z)>.093)){
    p.trail.unshift({x:p.x,z:p.z,yaw:s.yaw})
    if(p.trail.length>36)p.trail.length=36
 }
}

// Trace the bridges the player can actually walk. In particular, pointing
// at a destination across water must not steer straight through a gap.
function sight(p,a,b){
 const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*10)
 for(let j=1;j<=n;j++){
   if(!walkable(p,a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false
 }
 return true
}
export function pathTo(p,i){
 const nodes=[...p.points,p],end=i+2
 const via=[],cost=nodes.map(()=>Infinity),used=new Set()
 cost[6]=0
 while(used.size<nodes.length){
   let n=-1
   for(let j=0;j<nodes.length;j++)if(!used.has(j)&&(n===-1||cost[j]<cost[n]))n=j
   if(n===end||cost[n]===Infinity)break
   used.add(n)
   for(let j=0;j<6;j++){
     if(used.has(j))continue
     const a=nodes[n],b=nodes[j]
     const d=cost[n]+Math.hypot(b.x-a.x,b.z-a.z)
     if(d>=cost[j])continue
     if(n===6?!sight(p,a,b):!p.paths.some(e=>e.i===n&&e.j===j||e.j===n&&e.i===j))continue
     cost[j]=d;via[j]=n
   }
 }
 const path=[]
 for(let u=end;u!==6&&u!=null;u=via[u])path.unshift(nodes[u])
 return via[end]==null?[]:path
}
export function stroll(s,i=s.inside?nextStop(s.inside):-1){
 const p=s.inside
 if(!p||p.hop||s.gate)return
 if(p.route||i<0){p.route=null;return}
 const route=pathTo(p,i)
 if(route.length)p.route=route
}
export function steering(s,input,dt){
 const p=s.inside
 if(!p.route)return input
 if(input.side||input.drive||input.turn||p.hop){p.route=null;return input}
 const target=p.route[0]
 const x=target.x-p.x,z=target.z-p.z,d=Math.hypot(x,z)
 const last=p.route.length===1
 if(d<(last?.92:.077)){
   p.route.shift()
   if(!p.route.length)p.route=null
   return {}
 }
 const yaw=Math.atan2(x,-z)
 const factor=Math.min(.995,d*2.3)
 s.cam+=arc(s.cam,yaw)*(1-Math.exp(-dt*2.83))
 return {drive:factor*Math.cos(yaw-s.cam),side:factor*Math.sin(yaw-s.cam)}
}
export function caption(s){
 const p=s.inside,t=tales[p.k]
 if(s.t<p.noteUntil)return p.words
 if(s.t-p.entered<6.8)return p.bits&4?t.lines[2]:t.intro[p.variation]
 return ''
}

export function hiddenDetail(p){
 const name=p.owner
 return [
   [tales[0].lines[3],name+' sewed three tiny bunks inside the cap. Even the mice have tickets.', 'A mouse has punched a perfect circle in '+name+'’s old timetable.'],
   [tales[1].lines[3],name+'’s pocket kite still pulls toward the first windmill.', 'A single red thread runs from the kite to '+name+'’s sleeve.'],
   [tales[2].lines[3],name+' painted the eyes. The cubs added the whiskers.','The little face on the acorn looks just like '+name+' asleep.'],
   [tales[3].lines[3],name+'’s pearl has grown a second layer of moonlight.','The button bears the same mark as the bell on '+p.name+'.'],
   [tales[4].lines[3],'Snow falls upwards in the globe. '+name+' says the telescope was upside down.',name+' marked a star inside the globe that vanished from the real sky.']
 ][p.k][p.variation]
}
