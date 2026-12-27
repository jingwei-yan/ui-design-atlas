// Render the catalog from the same original examples as the interactive editor.
import fs from 'node:fs'
import {runInNewContext} from 'node:vm'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import sharp from 'sharp'
const files=['assets/art.js','app/patterns.js','app/materials.js','app/demos.js','app/page.js','app/studio.js','app/catalog.js']
const source=files.map(f=>fs.readFileSync(f,'utf8')).join('\n')
const catalog=runInNewContext(source+'\ndb.entries.map(e=>({...e,html:example(e),link:itemURL(e),origin:sourceURL(e)}))',{window:{},document:{querySelector(){}}})
const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true})
const p=await browser.newPage({offline:true,reducedMotion:'reduce'})
const errors=[]
p.on('pageerror',err=>errors.push(err.message))
try{
  for(const e of catalog){
    const name='examples/'+e.id+'.html'
    fs.writeFileSync(name,e.html)
    await p.setViewportSize(e.widget?{width:580,height:435}:{width:820,height:615})
    await p.goto(pathToFileURL(name).href)
    await p.evaluate(()=>document.fonts.ready)
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const img=await p.screenshot()
    await sharp(img).resize(580,435).webp({quality:89}).toFile('assets/covers/'+e.id+'.webp')
    delete e.html
  }
}finally{await browser.close()}
if(errors.length)throw Error(errors.join('\n'))
fs.writeFileSync('docs/catalog.json',JSON.stringify(catalog,null,2)+'\n')
let md='# 设计素材清单\n\n每一行都可以打开在线预览，或者下载仓库后双击对应的 HTML。区块的默认示例只含第一种布局，在工作台可换另外两种。\n'
for(const group of ['页面模板','页面区块','交互控件','情境体验']){
  md+='\n## '+group+'\n\n| 预览 | 任务 | 源码 | 灵感线索 |\n|---|---|---|---|\n'
  for(const e of catalog.filter(x=>x.group===group)){
    md+='| ['+e.name+']('+e.link+') | '+e.summary+' | [HTML](../examples/'+e.id+'.html) | '+(e.origin?'['+e.source.label+']('+(e.source.study||e.origin)+')':'UI Atlas')+' |\n'
  }
}
fs.writeFileSync('docs/inventory.md',md)
console.log('Generated',catalog.length,'standalone files, covers and two catalogs.')
