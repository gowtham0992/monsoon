import {spawn,execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {basename} from 'node:path'
mkdirSync('evidence',{recursive:true})
for(const f of process.argv.slice(2)){
 const label=basename(f,'.mp4')
 const timestamps=execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','frame=best_effort_timestamp_time','-of','csv=p=0',f],{encoding:'utf8'}).trim().split(/\s+/).map(parseFloat).filter(Number.isFinite)
 const child=spawn('ffmpeg',['-v','error','-i',f,'-map','0:v:0','-vf','scale=192:108:flags=area,format=gray','-fps_mode','passthrough','-f','rawvideo','-'],{stdio:['ignore','pipe','inherit']})
 const exited=new Promise(resolve=>child.once('close',resolve))
 const len=192*108,rows=[]
 let b=Buffer.alloc(0),prev
 for await(const chunk of child.stdout){
  b=Buffer.concat([b,chunk])
  while(b.length>=len){
   const img=b.subarray(0,len)
   let total=0,delta=0,squares=0
   for(let i=0;i<len;i++){const x=img[i];total+=x;squares+=x*x;if(prev)delta+=Math.abs(x-prev[i])}
   const mean=total/len,sd=Math.sqrt(Math.max(0,squares/len-mean*mean))
   rows.push({frame:rows.length,at:timestamps[rows.length],mean,sd,delta:delta/len})
   prev=img;b=b.subarray(len)
  }
 }
 if(await exited!==0||rows.length===0||rows.length!==timestamps.length)throw Error('decode mismatch '+rows.length+' '+timestamps.length)
 const peaks=[],stalls=[]
 for(let i=1;i<rows.length;i++){
   const v=rows[i]
   if(v.delta<.15){
     const start=i
     while(i+1<rows.length&&rows[i+1].delta<.15)i++
     stalls.push([v.at,i+1-start])
   }
 }
 for(const row of [...rows].sort((a,b)=>b.delta-a.delta)){
   if(peaks.every(x=>Math.abs(x.at-row.at)>.48))peaks.push(row)
   if(peaks.length===10)break
 }
 const report={file:f,frames:rows.length,nearStill:stalls.reduce((n,[_,length])=>n+length,0),flat:rows.filter(x=>x.sd<4).length,stalls:stalls.sort((a,b)=>b[1]-a[1]).slice(0,6),peaks:peaks.map(({frame,at,delta})=>[frame,at,delta.toFixed(1)])}
 console.log(JSON.stringify(report))
 writeFileSync('evidence/'+label+'-scan.json',JSON.stringify({report,rows}))
 const times=peaks.slice(0,6).flatMap(v=>[-3,-1,0,2].map(d=>Math.min(rows.length-1,Math.max(0,v.frame+d)))).sort((a,b)=>a-b)
 execFileSync('ffmpeg',['-v','error','-y','-i',f,'-vf','select='+times.map(t=>'eq(n\\,'+t+')').join('+')+',scale=276:156,tile=4x6','-frames:v','1','-q:v','2','evidence/'+label+'-peaks.jpg'])
}
