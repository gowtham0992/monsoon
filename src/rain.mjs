import * as T from 'three'
import {random,ease} from './world.mjs'

// A single weather envelope drives sound, sky, puddles and the two oceans.
// The first shower follows the mill. Thereafter there is a passing squall.
export function rainfall(s){
 const cycle=(s.t+64)%167
 const front=ease(0,9,cycle)*(1-ease(30,44,cycle))
 const dt=s.t-s.wheel
 const mill=s.wheel<0?0:ease(.35,4.8,dt)*(1-ease(12,21,dt))
 const festival=s.festival<0?0:ease(0,3,s.t-s.festival)*(1-ease(14,18,s.t-s.festival))
 const call=s.t-(s.showerAt??-99)
 const invited=ease(.14,3.94,call)*(1-ease(16,23,call))
 const intensity=s.weather===1?0:s.weather===2?1:Math.max(front,mill,invited)
 return intensity*(1-festival)*(1-ease(.01,.5,s.surface))
}
export function shower(scene,uni){
 const n=3280,r=random(3351),geo=new T.BufferGeometry()
 const points=new Float32Array(n*6),speeds=new Float32Array(n*2)
 for(let i=0;i<n;i++){
   const q=[r(),r(),r()]
   points.set(q,i*6);points.set(q,i*6+3);speeds[i*2+1]=1
 }
 geo.setAttribute('position',new T.BufferAttribute(points,3))
 geo.setAttribute('drop',new T.BufferAttribute(speeds,1))
 const mat=new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,
 vertexShader:`
 uniform float time,rain,night;uniform vec2 origin,awning;attribute float drop;varying float alpha;
 void main(){
   float t=time*(.7+.4*position.x);
   vec2 xz=mod(position.xz*39.-origin+vec2(t*2.2,-t*.59),39.)-19.5;
   float course=fract(position.y-t*.92);
   vec3 p=vec3(xz.x,course*17.,xz.y)+drop*vec3(-.063,.45,.016);
   vec2 w=xz+origin;
   float roof=step(9.68,abs(w.x))*step(abs(w.x),17.58)*step(abs(w.y+6.6),4.43);
   roof=max(roof,step(length(awning-xz),1.91)*step(p.y,4.51));
   float nearEye=smoothstep(1.3,3.,length(cameraPosition-p));
   alpha=rain*nearEye*(1.-drop*.91)*(.09+.22*position.y)*(1.-roof*step(p.y,5.71));
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.83,.94,1.,alpha);}`})
 const lines=new T.LineSegments(geo,mat);lines.frustumCulled=false;lines.renderOrder=12;scene.add(lines)
 return (s,quiet)=>{uni.rain.value=rainfall(s);lines.visible=uni.rain.value>.005&&!quiet}
}

export function ambience(ctx,master){
 const water=ctx.createBuffer(2,ctx.sampleRate*3,ctx.sampleRate)
 for(let ch=0;ch<2;ch++){
   const f=water.getChannelData(ch)
   for(let i=0;i<f.length;i++)f[i]=Math.random()*2-1
 }
 const bed=ctx.createBufferSource(),wind=ctx.createBiquadFilter(),gain=ctx.createGain()
 bed.buffer=water;bed.loop=true;wind.type='lowpass';wind.frequency.value=3400
 gain.gain.value=0;bed.connect(wind).connect(gain).connect(master);bed.start()
 let last=-1,stride=0,previous=-10
 function burst(time,hz,length,volume){
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),v=ctx.createGain()
   source.buffer=water;filter.type='bandpass';filter.frequency.value=hz
   v.gain.setValueAtTime(.0001,time);v.gain.linearRampToValueAtTime(volume,time+.013)
   v.gain.exponentialRampToValueAtTime(.0001,time+length)
   source.connect(filter).connect(v).connect(master)
   source.start(time,.31,length)
 }
 return s=>{
  if(ctx.currentTime-last>.08){
    const indoors=s.mode==='bay'&&Math.abs(s.x)>10.1
    wind.frequency.setTargetAtTime(indoors?760:3100,ctx.currentTime,.18)
    gain.gain.setTargetAtTime(.041*rainfall(s)+(s.mode==='sail'?.012*Math.min(1,Math.abs(s.speed)*.13):0),ctx.currentTime,.24)
    const p=s.inside
    if(p){
      const k=p.k,t=ctx.currentTime,age=s.t-p.finale
      const wheels=k===0&&age<15?(1-ease(3,5,age))+ease(8,11,age):0
      const windmill=k===1?Math.sin(s.t*1.71)*.22+.81:1
      wind.frequency.setTargetAtTime([2250,1170,2510,366,847][k]*windmill,t,.25)
      gain.gain.setTargetAtTime([.034,.048,.013,.115,.032][k]+(p.hop?.059:0),t,.31)
      if(wheels>0&&s.t-previous>.23){
        burst(t,248,.301,.24*wheels);burst(t+.076,470,.17,.125*wheels);previous=s.t
      }else if(k===3&&s.t-previous>.7){
        burst(t,313,.21,.11);burst(t+.085,722,.16,.043);previous=s.t
      }
    }else previous=-10
    last=ctx.currentTime
  }
  const foot=Math.floor(s.walk/Math.PI)
  if(stride===foot)return
  stride=foot
  if(!['bay','walk','beyond'].includes(s.mode)||s.speed<.6)return
  const n=ctx.currentTime,source=ctx.createBufferSource(),body=ctx.createBiquadFilter(),tap=ctx.createGain()
  source.buffer=water;body.type='lowpass';body.frequency.value=(stride%2?630:515)*(s.inside?[1.2,.82,.64,.36,2.31][s.inside.k]:1)
  tap.gain.setValueAtTime(.001,n);tap.gain.linearRampToValueAtTime(.077,n+.009);tap.gain.exponentialRampToValueAtTime(.0001,n+.139)
  source.connect(body).connect(tap).connect(master);source.start(n,Math.random()*2,.14)
 }
}
