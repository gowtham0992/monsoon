import {readPages,advanceGate,explore,examine,steering} from './beyond.mjs'
import {restoreGardens,gardens,arrived,approach,sidePath,gardenAct,inGarden,fork} from './neighbours.mjs'
import {restorePost,tickToy} from './post.mjs'
import {clean} from './pattern.mjs'
import {allowed,stepBay,spot,usePlace,DECK,jetty,nearBay,stepOff} from './quay.mjs'
import {trajectory,CONTACT,LAUNCH_END} from './landing.mjs'
// Coordinates stay in double precision. The renderer receives boat-relative metres only.
export const CELL=104, STEP=1/90
export const clamp=(a,l=0,h=1)=>Math.max(l,Math.min(h,a))
export function ease(l,h,x){const q=clamp((x-l)/(h-l));return q*q*(3-2*q)}
export function random(seed){
 let n=seed|0
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
export const address=(x,z)=>x+','+z
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const names=['Plover','Amber','Sleepy','Lily','Hollow','Pearl','Rain','Willow','Cinder','Pine','Paper','Quiet','Heron','Mist','Copper','Echo','Plum','Drift','Glass','Honey','Reed','Crescent','Golden','Summer','Moss','Winter','Coral','Bamboo','Cloud','Saffron','Narwhal']
const ends=['Reach','Cove','Spire','Brook','Gate','Haven','Landing','Watch','Bluff','Hollow','Falls','Key','Shrine','Garden','Crag','Steps','Spring','Bells','Nook','Blossom','Hill','March','Rock','Crossing','Nest']
export const types=['The bell keepers','The wind gardens','The lantern trees','The lost shrines','The lighthouse']
export function island(seed,i,j){
 const id=address(i,j)
 if(!i&&!j)return {i,j,id,x:0,z:0,y:0,seed:87,name:'Lantern Bay',size:29,type:-1}
 let n=(seed^Math.imul(i,1597334677)^Math.imul(j,3812015801))>>>0
 n=Math.imul(n^(n>>>16),2246822507);n=Math.imul(n^(n>>>13),3266489909);n=(n^(n>>>16))>>>0
 const r=random(n),first=i===0&&j===-1
 return {i,j,id,seed:n,x:first?0:i*CELL+34*r()-17,z:first?-92:j*CELL+34*r()-17,size:first?12:8+r()*9,
   y:first?26:20+17*r(),type:first?0:Math.floor(r()*types.length),
   name:first?'Bellflower Isle':names[Math.floor(r()*names.length)]+' '+ends[Math.floor(r()*ends.length)]}
}
export function around(s){
 const i=Math.round(s.x/CELL),j=Math.round(s.z/CELL)
 const area=[]
 for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)area.push(island(s.seed,i+u,j+v))
 return area
}
export function refresh(s){
 const id=address(Math.round(s.x/CELL),Math.round(s.z/CELL))
 if(s.cell!==id){s.cell=id;s.area=around(s)}
}
export function dream(seed=7401,save={}){
 const list=Array.isArray(save?.landed)?save.landed.filter(k=>typeof k==='string'&&/^-?\d{1,10},-?\d{1,10}$/.test(k)&&k!=='0,0'):[]
 const landed=new Set(list),bells=new Set((Array.isArray(save?.bells)?save.bells:[]).filter(id=>landed.has(id)))
 const s={...readPages(save,landed),...restorePost(save),...restoreGardens(save?.gardens,landed),weather:[1,2].includes(save?.weather)?save.weather:0,drawing:clean(save?.drawing),finds:new Set(Array.isArray(save?.finds)?save.finds.filter(x=>['tea','cat','ink','wish','wheel'].includes(x)):[]),cam:0,mix:0,tilt:0,impact:null,trip:null,used:-50,catStart:-50,pour:-50,print:-50,leaveWish:-50,festival:-50,wheel:-50,seed,landed,bells,shore:null,ring:null,walk:0,mooring:null,surface:0,guided:false,orbit:0,x:0,z:13,h:5.2,yaw:0,speed:0,mode:'roof',t:0,age:0,cast:null,burst:null,target:null,cruise:true,sky:false,steer:0,nearest:null,cell:null}
 refresh(s);return s
}
export function height(s,a){
 if(a.type<0||s.landed.has(a.id))return 0
 const y=a.y+.57*Math.sin(s.t*.7+a.seed%16)
 return s.cast?.id===a.id?y*(1-ease(.8,5.34,s.age))-.62*Math.sin(Math.PI*ease(5.34,6.55,s.age)):y
}
export function hook(s){
 let best=null,rank=Infinity
 for(const a of s.area){
   if(a.type<0||s.landed.has(a.id))continue
   const d=distance(s,a),forward=((a.x-s.x)*Math.sin(s.yaw)-(a.z-s.z)*Math.cos(s.yaw))/(d||1)
   if(d<a.size+9||d>78||forward<.53)continue
   const q=d+74*(1-forward)
   if(q<rank){best=a;rank=q}
 }
 return best
}
export const record=s=>({pages:[...s.pages],gardens:gardens(s),mail:[...s.mail],returned:[...s.returned],tracking:s.tracking,weather:s.weather,drawing:s.drawing,landed:[...s.landed],bells:[...s.bells],finds:[...s.finds]})
export const pierEnd=a=>a.size+3.65
export const deckY=(a,z)=>.85+2.15*clamp((pierEnd(a)-z)/(pierEnd(a)-a.size*.42))
export const bellDistance=(s)=>s.shore?Math.hypot(s.x-s.shore.x,s.z-s.shore.z-s.shore.size*.52):Infinity
export function berth(s){
 return s.area.find(a=>a.type>=0&&s.landed.has(a.id)&&distance(s,a)<a.size+10&&s.h<2.2&&!s.sky)
}
export function atGangway(s){
 if(s.mode!=='walk'||!s.shore||inGarden(s))return false
 const a=s.shore
 return Math.hypot(s.x-a.x,s.z-a.z-pierEnd(a))<=2.85
}
export function embark(s){
 if(s.mode==='bay'){
  if(Math.hypot(s.x-stepOff.x,s.z-stepOff.z)>2.15)return false
  return transfer(s,null,false)
 }
 if(!atGangway(s))return false
 return transfer(s,s.shore,false)
}
export const onFoot=s=>s.mode==='beyond'||s.mode==='bay'||s.mode==='walk'
export function moor(s){
 if(nearBay(s))return transfer(s,null,true)
 const a=berth(s)
 if(s.mode==='sail'&&a)return transfer(s,a,true)
 return false
}
function transfer(s,a,inbound){
 const dock=a?{x:a.x,z:a.z+thePier(a)}:jetty
 const bank=a?{x:a.x,z:a.z+pierEnd(a)-.54}:stepOff
 const to=inbound?dock:bank
 const d=distance(s,to),radius=a?a.size+6:0
 let delta=a&&inbound?Math.atan2(s.x-a.x,s.z-a.z):0
 const length=d+Math.abs(delta)*radius*.64
 const approach=Math.max(.22,length/(inbound?8.2:3.5))
 s.trip={start:{x:s.x,z:s.z,h:s.h,yaw:s.yaw},boat:dock,bank,approach,delta,inbound,a,radius}
 s.mode='transfer';s.cruise=false;s.age=0;s.cast=s.target=s.ring=null;s.speed=s.steer=0
 return true
}
export const smoothMix=(a,b,f)=>a+(b-a)*f
function passage(s,fx){
 const {start,boat,bank,approach,delta,inbound,a,radius}=s.trip
 const u=ease(0,approach,s.age),q=ease(approach,approach+1.14,s.age)
 const landing=inbound?q:1-q
 const mooring=inbound?boat:bank
 let x=smoothMix(start.x,mooring.x,u),z=smoothMix(start.z,mooring.z,u)
 if(inbound&&a){
  const r=smoothMix(distance(start,a),thePier(a),u)
  x=a.x+r*Math.sin(delta*(1-u));z=a.z+r*Math.cos(delta*(1-u))
 }
 const end=inbound?bank:boat
 const goal=(!inbound&&a)?Math.PI:0
 const oldX=s.x,oldZ=s.z
 s.x=smoothMix(x,end.x,q);s.z=smoothMix(z,end.z,q)
 const deck=a?deckY(a,bank.z-a.z):DECK
 s.h=smoothMix(start.h,inbound?0:deck,u)*(1-q)+(inbound?deck:0)*q+.288*Math.sin(q*Math.PI)
 s.mix=landing
 if(!inbound||q>0)s.walk+=Math.hypot(s.x-oldX,s.z-oldZ)*3.1
 const jump=a?(inbound?0:Math.PI):(inbound?-Math.PI/2:Math.PI/2)
 s.yaw=start.yaw+arc(start.yaw,jump)*ease(0,.48,s.age)+arc(jump,goal)*ease(.36,1,q)
 if(q===1){
   s.mode=inbound?(a?'walk':'bay'):'sail'
   s.yaw=goal;s.age=0;s.shore=inbound?a:null;s.trip=null;s.cruise=!inbound;s.cam=goal
   s.nearest=a??island(s.seed,0,0);s.speed=inbound?0:2
   if(inbound&&a)arrived(s,a)
   refresh(s);fx(inbound?'arrive':'depart',a)
 }
}
const thePier=a=>pierEnd(a)+2.18
export const STRAIT=62
export function cross(s){
 if(s.mode!=='sail')return false
 // Avoid driving through a floating island during a crossing.
 const block=s.area.find(a=>a.type!==-1&&distance(s,a)<a.size+4.5)
 if(block||Math.abs(s.x)<33&&Math.abs(s.z)<29)return false
 s.mode='cross';s.age=0;s.steer=0;s.sky=!s.sky;s.target=null;s.speed=0
 return true
}
export function act(s){
 if(s.toy||s.gate)return
 if(s.inside)return examine(s)
 if(s.mode==='bay'){
   const name=usePlace(s)
   if(name==='boat')embark(s)
   return name
 }
 if(s.mode==='walk'){
  if(inGarden(s))return gardenAct(s)
  if(bellDistance(s)<2.8&&(!s.ring||s.t-s.ring.t>=11.5)){
    s.ring={id:s.shore.id,t:s.t};s.bells.add(s.shore.id);s.cruise=false
    return 'bell'
  }
  if(s.ring&&s.t-s.ring.t<11.5){s.ring=null;return 'quiet'}
  if(embark(s))return 'boat'
  return
 }
 if(s.mode==='sail'&&berth(s)){moor(s);return 'dock'}
 if(s.mode==='roof'){s.mode='launch';s.age=0;return 'launch'}
 if(s.mode!=='sail')return
 const a=s.sky?null:hook(s)
 if(!a){s.cruise=!s.cruise;return 'cruise'}
 s.cast=a;s.mode='reel';s.age=0;s.speed=0;s.steer=0;s.target=null;s.sky=false
 return 'cast'
}
export function visit(s,a){
 if(a.type<0){Object.assign(s,dream(s.seed,record(s)));return}
 if(!s.landed.has(a.id))return
 Object.assign(s,{gate:null,inside:null,guest:null,scare:null,story:null,glowAt:-99,flowerAt:-99,toy:null,delivery:null,mode:'sail',shore:null,trip:null,cam:0,mix:0,ring:null,cruise:false,x:a.x,z:a.z+a.size+16,yaw:0,speed:0,h:0,cast:null,age:0,sky:false,burst:null,target:null,surface:0,steer:0})
 refresh(s)
}
const pi=Math.PI
export const arc=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
function stride(s,input,dt){
 const h=clamp(input.side??input.turn??0,-1,1),f=clamp(input.drive||0,-1,1)
 let dx=h*Math.cos(s.cam)+f*Math.sin(s.cam),dz=h*Math.sin(s.cam)-f*Math.cos(s.cam)
 const n=Math.hypot(dx,dz)
 if(n>.01)s.yaw+=arc(s.yaw,Math.atan2(dx,-dz))*(1-Math.exp(-16*dt))
 const gain=(input.run?5.33:3.17)*dt/Math.max(1,n)
 return {dx:dx*gain,dz:dz*gain}
}
export function update(s,input,dt=STEP,fx=()=>{}){
 s.t+=dt;s.age+=dt
 if(s.gate){advanceGate(s,fx);return}
 if(s.inside){
   const {dx,dz}=stride(s,steering(s,input,dt),dt)
   explore(s,dx,dz,dt)
   return
 }
 if(s.toy){tickToy(s,dt,fx);return}
 if(s.ring&&s.t-s.ring.t>12.5)s.ring=null
 if(s.mode==='transfer'){passage(s,fx);approach(s,dt,fx);return}
 if(s.mode==='bay'){
   s.orbit+=dt*.039
   const {dx,dz}=stride(s,input,dt)
   const d=stepBay(s,dx,dz)
   if(d>.001&&s.festival>=0&&s.leaveWish<s.festival)s.leaveWish=s.t
   s.walk+=d*3.5;s.speed=d/dt
   return
 }
 if(s.burst&&s.t-s.burst.t>5)s.burst=null
 if(s.mode==='roof'){s.orbit=-.135+.227*Math.sin(s.t*.21);return}
 s.orbit+=dt*.066
 if(s.mode==='cross'){
   const progress=ease(0,5.1,s.age)
   s.surface=s.sky?progress:1-progress;s.h=STRAIT*s.surface
   if(s.age>=5.1){s.mode='sail';s.age=0;s.cruise=true;fx('touch')}
   return
 }
 if(s.mode==='walk'){
   const a=s.shore
   const manual=input.drive||input.side||input.turn
   if(manual){s.ring=null;s.cruise=false}
   const {dx,dz}=stride(s,manual?input:{drive:s.cruise?1:0},dt)
   s.speed=Math.hypot(dx,dz)/dt
   let x=s.x-a.x+dx,z=s.z-a.z+dz
   const prevX=s.x,prevZ=s.z
   if(sidePath(s,x,z)){
     s.speed=Math.hypot(s.x-prevX,s.z-prevZ)/dt
     s.walk+=s.speed*dt*3.8
     approach(s,dt,fx);return
   }
   const d=Math.hypot(x,z),r=.71*a.size
   if(d>r){
     if(s.z-a.z>r-.32&&Math.abs(s.x-a.x)<1.32||z>r-.3&&Math.abs(x)<1.28){
       x=clamp(x,-1.03,1.03);z=Math.min(z,pierEnd(a))
     }else{x*=r/d;z*=r/d}
   }
   if(d<3.23){x*=3.23/(d||1);z*=3.23/(d||1)}
   const old=bellDistance(s)
   s.speed=Math.hypot(x+a.x-s.x,z+a.z-s.z)/dt
   s.walk+=s.speed*dt*3.8
   s.x=a.x+x;s.z=a.z+z
   const ground=1.28+1.79*Math.sqrt(Math.max(0,1-(x/(a.size*.88))**2-(z/(a.size*.85))**2))
   const planks=ease(1.57,1.05,Math.abs(x))*ease(a.size*.38,a.size*.48,z)
   s.h=smoothMix(ground,deckY(a,z),planks)
   approach(s,dt,fx)
   if(old>1.69&&bellDistance(s)<=1.69){s.cruise=false;s.speed=0}
   return
 }
 if(s.mode==='launch'){
   const t=Math.min(LAUNCH_END,s.age)
   Object.assign(s,trajectory(t))
   s.x=jetty.x*ease(CONTACT+.065,LAUNCH_END,t)
   const drift=ease(CONTACT,LAUNCH_END,t)
   s.yaw=-.462*Math.sin(drift*Math.PI)
   if(s.impact==null&&s.age>=CONTACT){
     s.impact=s.t-(s.age-CONTACT);fx('impact')
   }
   if(s.age>=LAUNCH_END){
     s.mode='sail';s.age=0;s.speed=0;s.h=s.tilt=0;s.cruise=false
     s.cam=s.yaw;fx('bay')
   }
 }else if(s.mode==='reel'){
   const a=s.cast
   s.yaw+=arc(s.yaw,Math.atan2(a.x-s.x,s.z-a.z))*(1-Math.exp(-4*dt))
   s.h*=Math.exp(-3*dt)
   if(!s.burst&&s.age>=5.32){s.burst={...a,t:s.t};fx('splash')}
   if(s.age>=6.65){
    s.landed.add(a.id);s.cast=null;s.mode='sail';s.age=0;s.cruise=false;fx('land',a)
   }
 }else{
   const turn=clamp(input.turn||0,-1,1),drive=clamp(input.drive||0,-1,1)
   s.steer+=(turn-s.steer)*(1-Math.exp(-8*dt))
   s.yaw+=(s.sky?-1:1)*s.steer*1.64*dt
   const want=drive?(drive>0?(s.sky?24:16):7)*drive:s.cruise?(s.sky?14:7):0
   s.speed+=(want-s.speed)*(1-Math.exp(-3.55*dt))
   s.x+=Math.sin(s.yaw)*s.speed*dt;s.z-=Math.cos(s.yaw)*s.speed*dt
   refresh(s)
   let floor=0
   for(const a of s.sky?[]:s.area){
     if(a.type===-1){
       const ax=Math.abs(s.x),az=Math.abs(s.z)
       if(ax<41&&az<38){
         if(s.sky||s.h>4)floor=Math.max(floor,19*ease(2,8,Math.max(ax,s.z))*ease(41,29,ax)*ease(38,25,az))
         else if(ax<31&&az<26&&(ax>3.82||s.z>3.6)){
           const north=26+s.z,south=26-s.z,east=31-ax,channel=Math.hypot(Math.max(0,ax-3.82),Math.max(0,s.z-3.6))
           const closest=Math.min(north,south,east,channel)
           if(closest===north)s.z=-26
           else if(closest===south)s.z=26
           else if(closest===east)s.x=Math.sign(s.x)*31
           else{s.x=clamp(s.x,-3.82,3.82);s.z=Math.min(3.6,s.z)}
         }
       }
       continue
     }
     const d=distance(a,s)
     if(s.landed.has(a.id)){
      if(s.h<2.2&&!s.sky&&s.x<a.x-.9&&s.x>a.x-9.24&&s.z>a.z+a.size-1.38&&s.z<a.z+fork(a)+3.25){
        const gap=[a.x-.9-s.x,s.x-a.x+9.24,a.z+fork(a)+3.25-s.z]
        const min=Math.min(...gap)
        if(min===gap[0])s.x=a.x-.9
        else if(min===gap[1])s.x=a.x-9.24
        else s.z+=min
        s.cruise=false
      }
      if(d<a.size+1.5&&s.h<5&&!s.sky){
        const q=(a.size+1.5)/(d||1);s.x=a.x+(s.x-a.x)*q;s.z=a.z+(s.z-a.z)*q
        s.speed*=Math.exp(-4*dt)
        if(want>0)s.cruise=false
      }else if(d<a.size+12&&s.h>4)floor=Math.max(floor,21*ease(a.size+12,a.size,d))
     }
   }
   if(!s.sky&&s.h<2.1){
     const a=berth(s)
     if(a&&s.z>a.z&&Math.abs(a.x-s.x)<1.84&&s.z<a.z+thePier(a)){
       s.z=a.z+thePier(a);s.cruise=false;s.speed=0
     }
   }
   const alt=s.sky?STRAIT:0
   s.h+=(Math.max(floor,alt)-s.h)*(1-Math.exp(-2.9*dt))
 }
 s.target=s.mode==='sail'&&!nearBay(s)&&!s.sky&&!berth(s)?hook(s):null
 if(s.target&&!s.guided&&!s.landed.size&&distance(s,s.target)<53){s.guided=true;s.speed=0;s.cruise=false}
 s.nearest=s.area.reduce((a,b)=>distance(s,a)<distance(s,b)?a:b)
}
