// One vector pattern is used for the paper, the carrying light and the stars.
export const pigments=['#213e54','#ba3821','#95701c','#31736b']
export const colours=['Indigo','Vermilion','Ochre','Jade']
const point=x=>Math.min(1,Math.max(0,Math.round(x*2048)/2048))
export function clean(value){
 if(!Array.isArray(value))return []
 const a=[]
 for(const s of value.slice(0,36)){
   if(!s||!Number.isInteger(s.ink)||!pigments[s.ink]||!Array.isArray(s.path))continue
   const path=s.path.slice(0,224).filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])).map(p=>[point(p[0]),point(p[1])])
   if(path.length)a.push({ink:s.ink,path})
 }
 return a
}
function path(ink,fn,n=55){
 return {ink,path:Array.from({length:n+1},(_,i)=>fn(i/n))}
}
const turn=2*Math.PI
function oval(ink,x,y,w,h){return path(ink,t=>[x+w*Math.cos(t*turn),y+h*Math.sin(t*turn)])}
export function motif(i=0){
 if(i===1)return clean([
   path(1,t=>[.5+(.34+.071*Math.cos(t*turn*5))*Math.sin(t*turn),.5-(.34+.071*Math.cos(t*turn*5))*Math.cos(t*turn)],145),
   oval(2,.5,.5,.118,.118),
   ...Array.from({length:5},(_,j)=>path(2,t=>[.5+(.138+t*.135)*Math.sin(j*turn/5),.5-(.138+t*.135)*Math.cos(j*turn/5)],9))])
 if(i===2)return clean([oval(1,.68,.328,.15,.15),{ink:0,path:[[.08,.69],[.396,.31],[.558,.52],[.664,.394],[.922,.69]]},
   {ink:3,path:[[.261,.482],[.32,.478],[.362,.517],[.404,.459],[.472,.537],[.518,.484]]},
   ...[0,1].map(k=>path(3,t=>[.12+.76*t,.752+k*.084+.022*Math.sin(19*t+2*k)]))])
 // The lantern maker's carp seal
 return clean([
  path(0,t=>[.114+.596*t,.497-Math.sin(Math.PI*t)*.239-.038*t]),
  path(0,t=>[.114+.596*t,.497+Math.sin(Math.PI*t)*.232+.041*t]),
  {ink:1,path:[[.704,.456],[.886,.287],[.824,.496],[.901,.71],[.703,.538]]},
  path(1,t=>[.306+.072*Math.sin(t*Math.PI),.303+.39*t]),
  oval(0,.23,.466,.029,.031),
  {ink:1,path:[[.39,.258],[.51,.14],[.616,.344]]},
  {ink:1,path:[[.376,.725],[.538,.84],[.591,.628]]},
  ...[0,1,2].map(j=>path(2,t=>[.416+.072*j+.037*Math.sin(t*Math.PI),.419+.162*t],13))
 ])
}
export function paper(c,strokes,light=false){
 const W=c.canvas.width,H=c.canvas.height
 c.save();c.setTransform(W/512,0,0,H/512,0,0)
 const g=c.createRadialGradient(243,224,19,258,255,355)
 g.addColorStop(0,light?'#fffbd2':'#fff9e7');g.addColorStop(1,light?'#ef9146':'#e8cf9d')
 c.fillStyle=g;c.fillRect(0,0,512,512)
 for(let i=0;i<127;i++){
   c.fillStyle=i%8?'#7e461608':'#7e461619';c.fillRect(0,i*4,512,1)
 }
 c.strokeStyle='#90501b56';c.lineWidth=1.6;c.strokeRect(14,14,484,484)
 c.lineCap=c.lineJoin='round'
 for(const {ink,path:p} of strokes){
   c.strokeStyle=c.fillStyle=pigments[ink]
   if(p.length===1){c.beginPath();c.arc(p[0][0]*512,p[0][1]*512,6,0,turn);c.fill()}
   for(let i=1;i<p.length;i++){
     const a=p[i-1],b=p[i]
     c.lineWidth=(ink===2?7.4:11.6)*(.47+.53*Math.sin(Math.PI*(i-.45)/p.length))
     c.beginPath();c.moveTo(a[0]*512,a[1]*512);c.lineTo(b[0]*512,b[1]*512);c.stroke()
   }
 }
 c.restore()
}
export function trace(pattern,budget=450){
 const list=clean(pattern)
 let total=0
 const edges=[]
 for(const s of list){
   const p=s.path
   for(let i=0;i<Math.max(1,p.length-1);i++){
     const a=p[i],b=p[i+1]||a,d=Math.max(.0001,Math.hypot(b[0]-a[0],b[1]-a[1]))
     edges.push({a,b,d,ink:s.ink,at:total});total+=d
   }
 }
 if(!edges.length)return []
 let j=0
 return Array.from({length:budget},(_,i)=>{
   const length=(i+.5)/budget*total
   while(j+1<edges.length&&edges[j+1].at<=length)j++
   const {a,b,d,ink,at}=edges[j],f=(length-at)/d
   return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,ink}
 })
}
