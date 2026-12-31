import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {zipSync,unzipSync} from 'three/addons/libs/fflate.module.js'
const list='landing.mp3 nami.glb mio.glb skiff.glb stalls.jpg canopy.jpg horizon.jpg village.jpg leviathan.glb cinzel.ttf OFL.txt bay.mp3'.split(' ')
const src=p=>readFile(p,'utf8')
const {outputFiles:[land]}=await build({entryPoints:['src/landworker.mjs'],bundle:true,target:'es2022',minify:true,write:false})
const {outputFiles:[bundle]}=await build({entryPoints:['src/main.mjs'],define:{MONSOON_MAKER:JSON.stringify(land.text)},bundle:true,format:'esm',target:'es2022',minify:true,write:false})
const css=await src('src/game.css'),ofl=await src('public/OFL.txt'),license=await src('node_modules/three/LICENSE')
const js='/*! Cinzel\n'+ofl+'*/\n/*! Three.js\n'+license+'*/\n'+bundle.text
const index=(await src('index.html')).replace(/<script type="importmap">.*?<\/script>/,'')
const assets={},files={'preview.jpg':await readFile('preview.jpg'),'LICENSE.txt':await readFile('LICENSE')}
for(const f of list){
 const b=await readFile('public/'+f)
 files['public/'+f]=b

 const type={png:'image/png',mp3:'audio/mpeg',glb:'model/gltf-binary',jpg:'image/jpeg',ttf:'font/ttf'}[f.split('.').pop()]
 assets[f]='data:'+type+';base64,'+b.toString('base64')
}
const page=(style,script)=>index.replace('<link rel="stylesheet" href="./src/game.css">',()=>style).replace('<script type="module" src="./src/main.mjs"></script>',()=>script)
files['index.html']=Buffer.from(page('<link rel="stylesheet" href="./world.css">','<script type="module" src="./world.js"></script>'))
files['world.css']=Buffer.from(css.replaceAll('../public/','./public/'))
files['world.js']=Buffer.from(js)
files['THREE.txt']=Buffer.from(license)
await mkdir('dist/site/public',{recursive:true});await mkdir('releases',{recursive:true})
for(const [f,b] of Object.entries(files))await writeFile('dist/site/'+f,b)
const data=zipSync(files,{level:1})
const checked=unzipSync(data)
for(const [f,b] of Object.entries(files))if(!b.equals(checked[f]))throw Error('zip mismatch '+f)
await writeFile('releases/MONSOON-web.zip',data)
const style=css.replace(/\.\.\/public\/([\w.-]+)/g,(_,f)=>assets[f])

const offline=page('<style>'+style+'</style>','<script>globalThis.__monsoon='+JSON.stringify(assets)+'</script><script type="module">'+js.replaceAll('</script','<\\/script')+'</script>')
await writeFile('releases/MONSOON.html',offline)
console.log('Verified',Object.keys(files).length,'files. Web ZIP',data.length,'bytes. Offline HTML',Buffer.byteLength(offline),'bytes.')
