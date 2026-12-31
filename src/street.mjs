import * as T from 'three'
import {V,pi,red,cream,ink,sun,lantern,wood,bough} from './brush.mjs'

export function plaques(){
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const g=c.getContext('2d')
 const names=['食堂','釣具','青果','旅館','茶屋','湯','鮮魚','酒場']
 names.forEach((name,i)=>{
   g.save();g.translate(i*128,0)
   g.fillStyle=['#792d27','#204252','#e0b679','#efe0bb'][i%4];g.fillRect(0,0,128,512)
   g.strokeStyle=g.fillStyle=i%4>1?'#51312a':'#ffebbd';g.lineWidth=2
   g.strokeRect(8,8,112,496)
   g.beginPath();g.arc(64,67,27,0,2*Math.PI);g.stroke()
   for(const dy of [-6,3,12]){
     g.beginPath();g.moveTo(42,67+dy);g.bezierCurveTo(57,48+dy,72,85+dy,86,67+dy);g.stroke()
   }
   g.textAlign='center';g.textBaseline='middle';g.font='bold 88px "Hiragino Mincho ProN","Yu Mincho",serif'
   ;[...name].forEach((ch,k)=>g.fillText(ch,64,266+(k-(name.length-1)/2)*124))
   g.fillStyle=i%4>1?'#a53f2c':'#f1ab6e';g.fillRect(53,438,22,22)
   g.restore()
 })
 const tex=new T.CanvasTexture(c);tex.anisotropy=4;return tex
}
export function details(b,index,w){
 const {box,beam,egg,pole,add,rope}=b
 const k=index%2?1:-1,x=k*w*.45
 // A recessed painted interior, timber window reveal and swinging enamel plaque.
 add(new T.PlaneGeometry(w*.82,2.36),0,1.263,2.536,0xffffff,20+index%4)
 box(0,.076,2.762,w*.92,.14,.85,0xc28e62,2)
 for(const i of [-1,1])box(i*w*.422,1.29,2.67,.14,2.58,.283,0x9f714a,2)
 beam([x,3.86,2.38],[x,3.86,3.76],.042,ink)
 beam([x,3.68,2.41],[x,3.86,3.33],.035,ink)
 box(x,2.97,3.42,.114,1.56,.453,0x4a2c20)
 for(const dir of [-1,1])add(new T.PlaneGeometry(.421,1.526),x+dir*.061,2.971,3.42,cream,30+index%8,0,dir*pi/2)
 box(x,2.97,3.65,.11,1.49,.022,sun)
 if(index%3===0){
   box(0,.998,3.25,w*.712,.129,.69,0xe5ad65,2)
   for(let j=-1;j<=1;j++){
     pole(j*.74,.53,3.28,.074,.066,.96,wood)
     pole(j*.84,.41,3.851,.065,.066,.65,ink)
     pole(j*.84,.721,3.851,.214,.206,.069,0xd8976b,2,12)
     pole(j*.61,1.131,3.22,.08,.136,.131,0xebe4d7,0,12)
   }
 }else{
   for(let j=-2;j<=2;j++){
     const u=j*.58
     box(u,.217,3.24,.53,.337,.473,0xc59461,2)
     for(let n=0;n<6;n++)egg(u-.154+n%3*.15,.424+.034*Math.sin(n),3.15+.18*(n>2),.09,.095,.079,[red,sun,0x80a050][(index+n)%3],0,6)
   }
 }
 // Pots, little floats and a projecting balustrade.
 for(let n=0;n<3;n++){
   const u=-x+.22*k*n,v=3.78-.109*n
   pole(u,.27,v,.129,.211,.445,ink,0,9)
   pole(u,.483,v,.232,.232,.061,0x944d32,0,9)
   bough(b,u,.623,v,.35,n===0?3:1,n)
 }
 for(let j=0;j<8;j++){
   const v=2.92+.076*(j%2),t=2.32-j*.149
   egg(-x,t,v,.053,.077,.057,[0x368b88,0xe27333,cream][j%3])
 }
 box(0,2.92,2.61,w+.2,.13,.688,0xd49c6c,2)
 for(let i=-6;i<=6;i++)box(i*w/13,3.28,2.928,.052,.694,.057,wood)
 box(0,3.61,2.92,w,.094,.09,0xb07b4f,2)
 if(index%2){
   rope([-1.82,4.03,2.92],[1.43,4.15,3.28],.017,.21,ink)
   for(let i=0;i<4;i++)box(-1.42+i*.667,3.52+(i-1.3)**2*.046,3+i*.055,.57,.62,.026,[0xd4cca9,0x797e92,0xc29867,0xf5dfbb][i],7)
 }
}
export function mooring(b,x,z,k){
 const {group,beam,pole,egg,box,add,rope}=b
 group(x,.796,z,-k*pi*.5,()=>{
   for(let j=0;j<2;j++){
     const v=j*.56
     pole(.66,.298,v,.227,.255,.566,0xb59172,2,12)
     for(let h of [.052,.425,.538])pole(.66,h,v,.255,.249,.031,ink,0,12)
     for(let n=0;n<3;n++)add(new T.TorusGeometry(.181,.022,6,17),.66,.589+n*.035,v,0xc5a278,0,pi/2)
   }
   for(const i of [-1,1])beam([i*.38,.02,.19],[i*.411,1.22,.19],.037,wood)
   for(let j=0;j<10;j++){
     const x=j*.08-.36
     rope([x,1.18,.19],[x+.027,.13,.56],.009,.14,0x69503c,0,5)
     if(!(j%2))egg(x,1.21,.19,.05,.083,.049,red)
   }
   for(let j=0;j<7;j++)beam([-.36,1.16-j*.14,.19+j*.037],[.36,1.16-j*.14,.19+j*.037],.01,0x564734,0,4)
 },.95)
}
export function stoneLamp(b,x,y,z){
 const {box,pole,egg}=b
 box(x,y+.09,z,.68,.18,.68,0xa79f82,4)
 pole(x,y+.59,z,.17,.133,.89,0x998f78,4,8)
 pole(x,y+1.02,z,.18,.411,.18,0xad9e76,4,8)
 box(x,y+1.328,z,.481,.449,.48,0xff9d48,5)
 for(const u of [-1,1])for(const v of [-1,1])box(x+u*.23,y+1.32,z+v*.23,.073,.51,.073,0x606550,4)
 pole(x,y+1.65,z,.693,.16,.271,0x95927a,4,4,0,pi/4)
 egg(x,y+1.84,z,.122,.181,.122,0x899364,4)
 bough(b,x+.095,y+1.65,z+.142,.37,3,x)
}

// One draw for a meadow. The blades use their own UV coordinates to
// bend at the tips while the roots stay on the hill.
export function meadow(b,R,seed){
 let n=seed|0
 const r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const verts=[],tex=[]
 for(let i=0;i<1570;i++){
   const a=r()*pi*2,q=R*(.31+.51*Math.sqrt(r()))
   const x=Math.cos(a)*q,z=Math.sin(a)*q
   if(z>0&&Math.abs(x)<1.34)continue
   const y=1.19+1.79*Math.sqrt(Math.max(0,1-(x/(R*.88))**2-(z/(R*.85))**2))
   for(let j=0;j<4;j++){
     const u=pi*r(),w=.023+r()*.035,dx=Math.sin(u),dz=Math.cos(u)
     const length=.12+r()*.317
     verts.push(x-w*dx,y,z-w*dz,x+w*dx,y,z+w*dz,x+dz*.164,y+length,z+dx*.146)
     tex.push(0,0,1,0,.5,1)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 g.computeVertexNormals()
 b.add(g,0,0,0,0x97a456,43)
}
