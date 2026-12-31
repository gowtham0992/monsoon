import {distance,berth,bellDistance,cross,embark,pierEnd} from './world.mjs'
// Reproducible controls for recording and review. Every waypoint uses the same
// movement limits, collision checks, interactions and camera as manual play.
import {arc,act,moor} from './world.mjs'
export function guide(){
 const path=[
  [-5.94,-3.56,'cat',1.55,.27],
  [-7.35,-6.6,'',1.1,-.98],[-12.79,-6.61,'tea',3.51,-1.29],
  [-7.23,-6.58,'',.08,.35],[-7.31,-16.34,'wheel',1.59,-.89],
  [-7.01,7.16,'',.15,1.18],[7.21,7.14,'',.01,1.33],
  [7.22,-6.58,'',.13,.24],[12.88,-6.59,'ink',3.42,1.42],
  [7.35,-6.62,'',.01,-.32],[6.37,4.94,'wish',16.68,-.9]
 ]
 let node=0,hit=-1,done=false
 return (s,voice=()=>{})=>{
   const input={}
   if(s.mode==='sail'&&s.age>.79&&!node)moor(s)
   if(s.mode!=='bay'||done)return {input,done,node}
   const [x,z,id,pause,cam]=path[node]
   const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz)
   s.cam+=arc(s.cam,cam)*.012
   if(d>.054){
    const f=Math.max(.27,Math.min(1,d*1.97))/d
    input.side=(dx*Math.cos(s.cam)+dz*Math.sin(s.cam))*f
    input.drive=(dx*Math.sin(s.cam)-dz*Math.cos(s.cam))*f
    input.run=d>5.1
   }else{
    if(hit<0){
     hit=s.t
     if(id){
       const item=act(s)
       if(item!==id)throw Error('Unable to reach '+id+' at '+s.x+', '+s.z)
       voice(item)
     }
    }
    if(s.t-hit>pause){hit=-1;node++;done=node===path.length}
   }
   return {input,done,node}
 }
}

// Second validation path: tick the real controls including docking, walking,
// holding position for the bell, boarding again and both gravity transitions.
export function openWater(){
 let stage=0,stamp=0
 return (s,voice=()=>{})=>{
   const input={},since=s.t-stamp
   function advance(){stage++;stamp=s.t}
   switch(stage){
    case 0: if(s.mode==='sail'&&s.age>.61){act(s,voice);advance()}break
    case 1: if(s.target&&distance(s,s.target)<54){voice(act(s));advance()}break
    case 2: if(s.mode==='sail'&&s.age>1.38){act(s,voice);advance()}break
    case 3: if(berth(s)&&s.mode==='sail'&&distance(s,berth(s))<19.44){act(s,voice);advance()}break
    case 4: if(s.mode==='walk'&&s.age>.41)advance();break
    case 5: if(bellDistance(s)>1.83)input.drive=1;else if(s.mode==='walk'){voice(act(s),s.shore);advance()}break
    case 6: if(since>11.7)advance();break
    case 7: if(s.z<s.shore.z+pierEnd(s.shore)-.68)input.drive=-1;else if(embark(s))advance();break
    case 8: if(s.mode==='sail'&&s.age>2.41&&cross(s)){voice('launch');advance()}break
    case 9: if(s.mode==='sail'&&s.age>7.23&&cross(s)){voice('launch');advance()}break
    case 10: if(s.mode==='sail'&&s.age>3.3)advance();break
   }
   return {input,done:stage===11,node:stage}
 }
}

import {openToy,choose,leave,give} from './post.mjs'
import {nearBay} from './quay.mjs'

// A continuous out-and-back trip. Use the same collision, post and docking
// actions as the player, including sailing south through the canal.
export function paperPost(){
 const out=openWater()
 let n=0,then=0,stroke=0
 const path=[[-6.98,7.18],[7.22,7.17],[7.22,-6.61],[12.88,-6.58]]
 return (s,voice=()=>{})=>{
   const input={},age=s.t-then
   const advance=()=>{then=s.t;n++}
   if(n===0){
     if(s.mode!=='walk'||bellDistance(s)>1.83)return out(s,voice)
     advance()
   }else if(n===1){
     if(age>1.4&&openToy(s))advance()
   }else if(n===2){
     if(stroke<4&&age>=4.54+stroke*.559)choose(s,s.toy.order[stroke++],voice)
     if(s.toy.won>=0&&age-s.toy.won>4){leave(s);advance()}
   }else if(n===3){
     if(!s.toy&&age>1.32)advance()
   }else if(n===4){
     if(s.z<s.shore.z+pierEnd(s.shore)-.68)input.drive=-1
     else if(embark(s))advance()
   }else if(n===5){
     if(nearBay(s)&&s.z>-11.34&&moor(s))advance()
   }else if(n===6){
     if(s.mode==='bay'&&s.age>.41)advance()
   }else if(n<11){
     const [x,z]=path[n-7],dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz)
     s.cam+=arc(s.cam,[1.71,1.32,.09,1.42][n-7])*.017
     if(d<.074)advance()
     else{
       const f=Math.min(1,Math.max(.29,d*2.51))/d
       input.side=(dx*Math.cos(s.cam)+dz*Math.sin(s.cam))*f
       input.drive=(dx*Math.sin(s.cam)-dz*Math.cos(s.cam))*f
       input.run=d>2.24
     }
   }else if(n===11){
     if(age>.59&&give(s)){voice('paperSound',1);advance()}
   }else if(n===12&&age>8.4)advance()
   return {input,done:n===13,node:20+n}
 }
}

import {fork} from './neighbours.mjs'
export function gardenTour(){
 const out=openWater()
 let node=0,stamp=0
 return (s,voice=()=>{})=>{
   if(s.mode!=='walk'&&!node)return out(s,voice)
   const age=s.t-stamp,input={}
   const advance=()=>{stamp=s.t;node++}
   const go=(x,z,cam)=>{
     const dx=s.shore.x+x-s.x,dz=s.shore.z+fork(s.shore)+z-s.z,d=Math.hypot(dx,dz)
     s.cam+=arc(s.cam,cam)*.018
     if(d<.066){advance();return}
     const f=Math.min(.78,Math.max(.26,d*2.24))/d
     input.side=(dx*Math.cos(s.cam)+dz*Math.sin(s.cam))*f
     input.drive=(dx*Math.sin(s.cam)-dz*Math.cos(s.cam))*f
   }
   function meet(){const evt=act(s);if(evt)voice(evt,s.shore);advance()}
   if(node===0){if(s.age>.65)advance()}
   else if(node===1)go(0,.22,-.78)
   else if(node===2)go(-4.03,.62,-.65)
   else if(node===3){if(age>1.32)meet()}
   else if(node===4){if(age>5.93)meet()}
   else if(node===5){if(age>5.43)advance()}
   else if(node===6)go(-5.57,.62,-.68)
   else if(node===7){if(age>.77)meet()}
   else if(node===8){if(age>6.21)meet()}
   else if(node===9){s.cam+=arc(s.cam,.19)*.004;if(age>10.5)advance()}
   return {input,done:node===10,node:40+node}
 }
}

import {island,deckY,refresh} from './world.mjs'
import {stroll,passage as beyond,discovery} from './beyond.mjs'

// Private recorder reel. Each excerpt starts on a staged island with the
// two early tasks done. Movement and the ending use the real game logic.
export function stories(){
 let index=-1,step=0,stamp=0
 return (s,voice=()=>{})=>{
   const now=s.t
   function next(){step++;stamp=now}
   if(step===0){
     let j=-1,a
     index++
     do {a=island(s.seed,0,j--)}while(a.type!==index&&j> -200)
     s.landed.add(a.id);s.pages.set(a.id,3)
     Object.assign(s,{inside:null,gate:null,mode:'walk',shore:a,nearest:a,x:a.x,z:a.z+a.size*.52+1.72,
       h:deckY(a,a.size*.52+1.72),mix:1,cam:0,yaw:0,age:0,cruise:false,cast:null,target:null,ring:null})
     refresh(s);beyond(s)
     if(index>0)s.gate.at-=.878
     next()
   }else if(step===1&&s.inside){
     const p=s.inside
     const start=p.points[index===0?1:3]
     p.x=start.x;p.z=start.z
     s.cam=s.yaw=Math.atan2(p.points[4].x-p.x,p.z-p.points[4].z)
     s.h=floorY(p.k,p.x,p.z)
     next()
   }else if(step===2&&now-stamp>3.12){stroll(s,2);next()}
   else if(step===3&&!s.inside.route&&now-stamp>1){
     if(discovery(s)){
       voice(act(s),s.shore)
       if(s.inside.bits&4)next()
     }
   }else if(step===4&&now-stamp>[10.41,9.52,6.9,7.45,8.3][index]){
     if(index===4)next()
     else{beyond(s);next()}
   }else if(step===5&&index<4&&now-stamp>.85)step=0
   return {input:{},done:index===4&&step===5,node:index*10+step}
 }
}
import {floorY} from './beyond.mjs'
