import {SPAN} from './quay.mjs'
export function drawBay(c,s){
 const x=u=>470+u*21,z=v=>195+v*11
 const area=(a,b,w,h,color,r=4)=>{
   c.beginPath();c.roundRect(x(a),z(b),w*21,h*11,r)
   c.fillStyle=color;c.fill()
 }
 c.fillStyle='#86b3ad';c.fillRect(0,0,940,380)
 c.strokeStyle='#f9f7dd70';c.lineWidth=1.6
 for(let i=0;i<35;i++){
  c.beginPath()
  for(let j=0;j<45;j++)c.lineTo(353+j*5.6,10+i*10.6+1.9*Math.sin(.73*j+i))
  c.stroke()
 }
 for(const k of [-1,1]){
   area(k===1?5:-23,-19,18,36,'#e5d9b2',12)
   area(k===1?5:-9.77,-19,4.77,36,'#c4ad84',6)
   for(let u=0;u<24;u++)area(k===1?5:-9.77,-18+u*1.5,4.77,.048,'#786944',0)
   for(const j of [-14.35,-6.6,1.15,9.3]){
     area(14.2*k-4.29,j-3.2,8.58,6.4,'#907650',9)
     area(14.2*k-4.29,j-3.52,8.58,6.4,j===-6.6?'#495a55':'#8a936c',9)
     area(9.92*k-.71,j-.74,1.42,1.48,'#fff1bf',2)
   }
 }
 area(-5.85,SPAN-1.68,11.7,3.36,'#bf553b',7)
 c.font='bold 20px Georgia';c.textAlign='center'
 c.fillStyle='#fff2cb';c.fillText('Wishing Bridge',470,z(SPAN)+6)
 for(const [id,title,a,b] of [['wheel','Old mill',-14.2,-14.44],['tea','Copper Kettle',-14.2,-6.64],['ink','Paper & Light',14.2,-6.64],['wish','Lantern steps',14.2,1.15],['cat','Sumi',-14.2,1.15]]){
   c.fillStyle='#fff4d4';c.fillText((s.finds.has(id)?'✦ ':'')+title,x(a),z(b)+4)
 }
 c.fillStyle='#1b4448';c.fillText('Skiff',x(-1.45),z(-2.15)+5)
 c.beginPath();c.ellipse(x(-3.48),z(-2.15),9,23,.06,0,Math.PI*2);c.fill()
 c.fillText('Open sea ↑',470,29)
 c.save();c.translate(x(s.x),z(s.z));c.rotate(s.yaw)
 c.strokeStyle='#fff6da';c.lineWidth=4;c.fillStyle='#bc4326';c.beginPath();c.moveTo(0,-19);c.lineTo(12,14);c.lineTo(0,9);c.lineTo(-12,14);c.closePath();c.stroke();c.fill();c.restore()
}
