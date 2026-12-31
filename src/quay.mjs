import {motif} from './pattern.mjs'
// The layout and walkable surfaces share one coordinate system. The bridge
// spans the canal behind the landing. Both shops have a physical doorway.
export const WEST=-6.6,EAST=-6.6,SPAN=7.15,DECK=.92
export const jetty={x:-3.34,z:-2.15},stepOff={x:-5.66,z:-2.15}
export const tea={x:-13.4,z:WEST},lanterns={x:13.4,z:EAST}
export function nearBay(s){return s.mode==='sail'&&!s.sky&&Math.abs(s.x)<5.37&&s.z>-17&&s.z<4.6}
export const bridgeY=x=>DECK+.62*Math.max(0,1-x*x/32.49)**2
const stops=[
 {id:'cat',name:'Greet Sumi',x:-6.61,z:-4.4,r:2.32},
 {id:'tea',name:'Pour tea',x:-13.48,z:WEST,r:2.06},
 {id:'ink',name:'Paint a lantern',x:13.42,z:EAST,r:2.08},
 {id:'wheel',name:'Open the sluice',x:-7.56,z:-16.75,r:2.12},
 {id:'wish',name:'Launch a lantern',x:6.22,z:4.68,r:2.08},
 {id:'boat',name:'Board skiff',...stepOff,r:1.87}
]
export function spot(s){
 if(s.mode!=='bay')return
 let best=Infinity,item
 for(const p of stops){
  const d=Math.hypot(s.x-p.x,s.z-p.z)
  if(d>p.r||d>=best)continue
  if(p.id==='cat'&&s.finds.has('cat'))continue
  best=d;item=p
 }
 return item
}
export function site(s){
 if(s.x< -10)return 'The Copper Kettle'
 if(s.x>10)return 'Paper & Light'
 if(Math.abs(s.x)<5.75&&Math.abs(s.z-SPAN)<1.7)return 'Wishing Bridge'
 if(s.z< -13)return s.x<0?'The Old Mill':'Plum Terrace'
 return s.x<0?'Market Quay':'Lantern Walk'
}
export const notes={
 cat:['Sumi','The harbour cat knows the way to the kettle.'],
 tea:['The Copper Kettle','Nami makes lanterns across the bridge.'],
 ink:['Paper & Light','Carry your lantern to the east end of Wishing Bridge.'],
 wheel:['The Old Mill','Water turns the cedar wheel again.'],
 wish:['Wishing Bridge','Watch the sky.']
}
export function usePlace(s){
 const p=spot(s)
 if(!p)return
 if(p.id==='boat')return p.id
 if(p.id==='wish'&&!s.finds.has('ink'))return 'paper'
 if(p.id==='wish'){
   if(s.t-s.festival<16.8&&s.print<=s.festival)return
   s.festival=s.t
 }
 if(p.id==='wheel')s.wheel=s.t
 if(p.id==='cat')s.catStart=s.t
 if(p.id==='tea')s.pour=s.t
 if(p.id==='ink'){s.print=s.t;if(!s.drawing.length)s.drawing=motif()}
 s.finds.add(p.id);s.lastPlace=p.id;s.used=s.t
 return p.id
}
export function allowed(x,z){
 if(Math.abs(x)<5.45&&Math.abs(z-SPAN)<1.38)return true
 const w=Math.abs(x)
 if(w>=5.33&&w<=9.52&&z>=-21.6&&z<12.6){
   if(z< -15.4&&x< -8.8)return false
   if(w>8.73&&Math.abs(z-WEST)>3.84&&z<4.15)return false
   return true
 }
 if(w>9.51&&w<11.12&&Math.abs(z-WEST)<1.02)return true
 if(w>=10.84&&w<15.12&&Math.abs(z-WEST)<2.81){
   if(w>13.73&&Math.abs(z-WEST)<2.58)return false
   if(w>11.14&&Math.abs(z-WEST)>2.06)return false
   return true
 }
 return false
}
export function stepBay(s,dx,dz){
 const x=s.x,z=s.z
 if(allowed(x+dx,z))s.x+=dx
 if(allowed(s.x,z+dz))s.z+=dz
 s.h=bridgeY(s.x)
 return Math.hypot(s.x-x,s.z-z)
}
