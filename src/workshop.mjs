import {clean,motif,paper} from './pattern.mjs'
export function workshop(dialog,signal,finish){
 const pad=dialog.querySelector('canvas'),pen=pad.getContext('2d')
 const swatches=[...dialog.querySelectorAll('[data-ink]')]
 const accept=dialog.querySelector('#seal'),undo=dialog.querySelector('#undo')
 let strokes=[],colour=0,active=null
 function draw(){
   paper(pen,strokes)
   undo.disabled=!strokes.length
   accept.disabled=!strokes.length
   swatches.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===colour)))
 }
 function mark(e){
   const r=pad.getBoundingClientRect()
   const p=[Math.min(1,Math.max(0,(e.clientX-r.x)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.y)/r.height))]
   const a=strokes.at(-1).path,l=a.at(-1)
   if(l&&Math.hypot(p[0]-l[0],p[1]-l[1])<.005)return
   if(a.length===224)strokes.at(-1).path=a.filter((_,i)=>i%2===0)
   strokes.at(-1).path.push(p);draw()
 }
 const on=(k,f)=>pad.addEventListener(k,f,{signal})
 on('pointerdown',e=>{
  if(active!==null||strokes.length>=36)return
  active=e.pointerId;pad.setPointerCapture(active);strokes.push({ink:colour,path:[]});mark(e)
 })
 on('pointermove',e=>{if(e.pointerId===active)mark(e)})
 on('lostpointercapture',()=>{active=null})
 swatches.forEach((b,j)=>b.onclick=()=>{colour=j;draw()})
 undo.onclick=()=>{strokes.pop();draw()}
 dialog.querySelector('#clearInk').onclick=()=>{strokes=[];draw()}
 dialog.querySelector('#closeInk').onclick=()=>dialog.close()
 dialog.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>{strokes=motif(+b.dataset.shape);draw()})
 accept.onclick=()=>{if(strokes.length){finish(clean(strokes));dialog.close()}}
 return value=>{
   colour=0;strokes=clean(value);active=null
   draw();dialog.showModal()
 }
}
