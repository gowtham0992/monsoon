// Absolute launch trajectory in metres, sampled by both physics and spray.
const edge=.68,run=3.4,g=9.81,vy=1.26,drop=4.36,contact=.318
export const CONTACT=edge+(Math.sqrt(vy*vy+2*g*(drop-contact))-vy)/g
const entry=9.6-10*(CONTACT-edge)
export const LAUNCH_END=CONTACT+2.06
export function trajectory(t){
 const air=t-edge,u=t-CONTACT
 if(air<0){
   const f=t/edge
   return {z:13-run*f*f,h:5.2-(5.2-drop)*f*f,speed:10*f,tilt:-.171*f}
 }
 if(u<0)return {z:9.6-10*air,h:drop-vy*air-.5*g*air*air,speed:10,tilt:-.171-.08*air}
 // Initial downward momentum compresses the bow. Buoyancy damps the rebound.
 const v=Math.max(0,1-u/2.06),fade=Math.exp(-2.9*u)*Math.min(1,v*4)
 const travel=entry+2.15
 const exponent=10*2.06/travel
 return {z:entry-travel*(1-v**exponent),
   h:fade*(contact*Math.cos(10.8*u)-.18*Math.sin(10.8*u)),
   speed:10*v**(exponent-1),tilt:-.235*fade*Math.cos(10.7*u)}
}
