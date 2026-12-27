try{const data=JSON.parse(localStorage.getItem(key));if(data){state=validate(data);p=state.projects[state.active]}}catch{}
function validate(s){
  const valid=ok=>{if(!ok)throw Error('方案文件格式不正确')}
  const str=(v,max=400)=>typeof v==='string'&&v.length<=max
  valid(s&&Object.hasOwn(TEMPLATES,s.active)&&s.projects&&Array.isArray(s.stars)&&s.stars.every(id=>byId.has(id)))
  valid(s.notes&&Object.entries(s.notes).every(([id,v])=>byId.has(id)&&str(v,3600)))
  for(const k in TEMPLATES){
    const model=s.projects[k]
    valid(model?.key===k&&Number.isInteger(model.theme)&&THEMES[model.theme]&&str(model.who)&&str(model.goal))
    const blocks=model.blocks
    valid(Array.isArray(blocks)&&blocks.length>0&&blocks.length<=75&&blocks.some(b=>!b.hidden)&&blocks.some(b=>b.key===model.focus))
    valid(new Set(blocks.map(b=>b.key)).size===blocks.length)
    for(const b of blocks){
      valid(Object.hasOwn(BLOCKS,b.kind)&&typeof b.motion==='boolean'&&typeof b.hidden==='boolean')
      valid(Number.isInteger(b.variant)&&b.variant>=0&&b.variant<3)
      if(b.kind==='widget')valid(byId.get(b.widget)?.widget&&b.key==='w-'+b.widget)
      else valid(b.key===b.kind)
      valid((!b.ref||byId.has(b.ref))&&str(b.reason))
      valid(Object.keys(BLOCKS[b.kind].fields).every(f=>str(b[f],f==='rows'?3600:400)))
    }
  }
  return s
}
function download(filename,data,type='text/plain'){
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}))
  const a=document.createElement('a')
  a.href=url;a.download=filename;document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
}
async function copy(value){
  try{await navigator.clipboard.writeText(value);notify('已复制')}
  catch{modal('手动复制',`<div class="modalBody"><textarea id="manual" rows="10" readonly>${esc(value)}</textarea></div>`);$('#manual').select()}
}
function notesText(){
  const selected=db.entries.filter(e=>state.stars.includes(e.id)||state.notes[e.id]?.trim())
  if(!selected.length){notify('先收藏一个案例，或在案例详情里写笔记');return}
  download('ui-notes.md','# UI Atlas · 我的设计笔记\n\n'+selected.map(e=>`## ${e.name}${state.stars.includes(e.id)?' ★':''}\n\n[${e.group}](${itemURL(e)}) · ${e.role}\n\n${state.notes[e.id]||''}`).join('\n\n'),'text/markdown')
}
function brief(model=p){
  const visible=model.blocks.filter(b=>!b.hidden)
  const [theme,accent,,radius]=THEMES[model.theme]
  const entries=visible.map((b,i)=>{
    const d=BLOCKS[b.kind],refs=[...new Set([b.widget,b.ref].filter(Boolean))]
    const fields=Object.keys(d.fields).map(key=>'- '+({title:'标题',text:b.kind==='contact'?'地址':'说明',rows:'条目',action:'主操作'})[key]+'　'+b[key].replace(/\n/g,'\n  ')).join('\n')
    const sources=refs.map(id=>{
      const e=byId.get(id)
      return `- ${id===b.widget?'嵌入控件':'设计参考'}　[${e.name}](${itemURL(e)}) · ${e.test}${b.ref===id&&b.reason?'。'+b.reason:''}`
    }).join('\n')
    return `## ${i+1}. ${d.label} · ${d.choices[b.variant]}\n\n${d.role}${d.guidance[b.variant]}\n\n${fields}\n${b.kind==='hero'?'- 按钮目标　'+(visible[i+1]&&b.action?visible[i+1].title:'不显示按钮')+'\n':''}${sources?sources+'\n':''}${!b.motion?'- 本区块关闭过渡动画。\n':''}- [ ] ${d.check}`
  })
  return `# ${TEMPLATES[model.key].name}设计说明

为「${model.who}」设计一个响应式页面。主要任务是「${model.goal}」。

${visible.map(b=>BLOCKS[b.kind].label).join(' → ')}

主题采用${theme}，主色 ${accent}，卡片圆角 ${radius}。用留白和字号建立层级。小屏优先单列，保留主操作。只在能解释状态变化的地方加入动效，遵循系统减少动态效果偏好。

${entries.join('\n\n')}

## 交付前验证

- [ ] 用真实内容替换示例。仅用键盘从第一项走到任务完成，焦点可见。
- [ ] 在窄屏、长文案、空数据下检查主路径。涉及请求时补齐等待、失败和重试。
- [ ] 明确哪些操作只是演示。接入真实服务时确认成功后再显示完成，失败保留输入。
- [ ] 在下方记录修改前后差别、观察到的结果，以及下次何时复用。

设计素材来自 [UI Atlas](${home})。设计参考只说明选型意图。嵌入控件在本地工作，接入真实数据后需重新验收。
`
}
function deliver(fragment=false){
  const name=fragment?'区块代码':'导出方案'
  modal(name,`<div class="modalBody exportSet">
    <button data-do="${fragment?'saveBlock':'savePage'}">${icon('code',21)}<span><b>下载${fragment?'区块':'整页'} HTML</b><small>带样式、脚本和图片，单文件可运行</small></span>${icon('download')}</button>
    <button data-do="${fragment?'copyBlock':'copyPage'}">${icon('copy',21)}<span><b>复制${fragment?'区块':'页面'}源码</b><small>完整 HTML 文档，可直接保存或交给开发者</small></span>${icon('copy')}</button>
    <button data-do="brief">${icon('list',21)}<span><b>设计说明与 AI 提示词</b><small>任务、选型依据、内容、参考和验收清单</small></span>${icon('right')}</button>
    <button data-do="backup">${icon('folder',21)}<span><b>备份工作区</b><small>所有方案、收藏和笔记，JSON 格式</small></span>${icon('download')}</button>
    <p class="muted">导出的页面使用本地示例数据。联系、套餐和设置没有连接后台。</p></div>`)
}
function changeTemplate(k){
  state.active=k;p=state.projects[k];toggleRails('');location.hash='studio';studio()
}
function route(){
  const routeName=location.hash.slice(1)
  const item=routeName.startsWith('case/')?byId.get(routeName.slice(5)):null
  const id=item?'library':['method','library'].includes(routeName)?routeName:'studio'
  if(dlg.open)dlg.close()
  for(const el of $$('main > section'))el.hidden=el.id!==id
  for(const el of $$('#nav a'))el.setAttribute('aria-current',el.hash==='#'+id?'page':'false')
  if(id==='library'){library();if(item)details(item.id)}
  if(id==='method')method()
  if(id==='studio')studio(p.focus==='hero'?'':p.focus)
  window.scrollTo(0,0)
}
function filterBy(mode='',role='全部'){
  Object.assign(filters,{mode,role,q:''})
  dlg.close();toggleRails('');location.hash='library';library();window.scrollTo(0,0)
}
function toggleVisible(id){
  const b=p.blocks.find(x=>x.key===id)
  if(!b.hidden&&p.blocks.filter(x=>!x.hidden).length===1){notify('请保留至少一个可见区块');return}
  b.hidden=!b.hidden;studio(b.hidden?'':id)
}
function manage(){
  modal('方案管理',`<div class="modalBody exportSet">
    <button data-do="backup">${icon('download')}<span><b>备份工作区</b><small>保存本机全部方案、收藏和个人笔记</small></span></button>
    <button data-do="load">${icon('folder')}<span><b>从 JSON 恢复</b><small>选择此前导出的工作区备份</small></span></button>
    <button data-do="reset">${icon('trash')}<span><b>还原当前模板</b><small>清除「${TEMPLATES[p.key].name}」的编辑，保留其他方案和笔记</small></span></button></div>`)
}
function confirmAction(message,fn){
  modal('确认更改',`<div class="modalBody"><p>${esc(message)}</p><div class="row"><button class="outline" data-do="close">取消</button><button id="confirm" class="cta">确认</button></div></div>`)
  $('#confirm').onclick=()=>{dlg.close();fn()}
}
$('#openFile').onchange=async ev=>{
  const file=ev.target.files[0];ev.target.value=''
  if(!file)return
  try{
    if(file.size>6000000)throw Error()
    const next=validate(JSON.parse(await file.text()))
    confirmAction('用此文件替换全部本机方案、收藏和笔记？',()=>{state=next;changeTemplate(state.active);notify('工作区已恢复')})
  }catch{notify('无法读取，请使用本工作台导出的 JSON 备份。')}
}
function act(op,id,button){
  const b=current(),i=p.blocks.indexOf(b),e=byId.get(id)
  switch(op){
    case 'close':dlg.close();break
    case 'showLeft':case 'showRight':case 'hideRails':toggleRails(op);break
    case 'desktop':case 'phone':
      phone=op==='phone';$('.frame').classList.toggle('narrow',phone)
      $$('.tools .picker button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)))
      break
    case 'expand':
      modal('页面预览','<iframe title="完整页面" id="full" allow="clipboard-write"></iframe>','full');$('#full').srcdoc=renderPage(p);break
    case 'goal':
      modal('定义页面任务',`<div class="modalBody">${field('who','谁会使用这个页面？',p.who)}${field('goal','离开前，用户应该能完成什么？',p.goal,true)}<button class="cta" data-do="close">完成</button></div>`);break
    case 'select':selectBlock(id);break
    case 'visibility':toggleVisible(id);break
    case 'reveal':toggleVisible(b.key);break
    case 'theme':p.theme=Number(id);structure();draw('',true);save();break
    case 'variant':b.variant=Number(id);inspector();draw(b.key);save();break
    case 'plan':plan();break
    case 'add':options();break
    case 'jump':dlg.close();selectBlock(id);break
    case 'insert':addBlock(block(id));break
    case 'move':p.blocks.splice(i,1);p.blocks.splice(i+Number(id),0,b);studio(b.key);break
    case 'remove':
      confirmAction('从当前页面移除「'+BLOCKS[b.kind].label+'」和它的配置？',()=>{
        p.blocks.splice(i,1);p.focus=p.blocks[Math.min(i,p.blocks.length-1)].key
        if(!p.blocks.some(r=>!r.hidden))current().hidden=false
        studio(p.focus)
      });break
    case 'find':filterBy();break
    case 'widgets':filterBy('embed');break
    case 'unpin':b.ref=b.reason='';inspector();save();break
    case 'export':deliver();break
    case 'fragment':deliver(true);break
    case 'files':manage();break
    case 'saveBlock':case 'savePage':download((op==='saveBlock'?b.key:p.key)+'.html',renderPage(p,op==='saveBlock'?b.key:''),'text/html');break
    case 'copyBlock':case 'copyPage':copy(renderPage(p,op==='copyBlock'?b.key:''));break
    case 'brief':
      modal('设计说明与 AI 提示词',`<div class="modalBody"><pre class="brief">${esc(brief())}</pre><div class="row"><button class="outline" data-do="saveBrief">下载 Markdown</button><button class="cta" data-do="copyBrief">复制说明</button></div></div>`,'wide')
      break
    case 'copyBrief':copy(brief());break
    case 'saveBrief':download(p.key+'-brief.md',brief(),'text/markdown');break
    case 'backup':download('ui-atlas-backup.json',JSON.stringify(state,null,2),'application/json');break
    case 'load':$('#openFile').click();break
    case 'reset':confirmAction('当前模板将恢复初始内容。其他方案、收藏和笔记保持不变。',()=>{state.projects[p.key]=createProject(p.key);changeTemplate(p.key)});break
    case 'template':changeTemplate(id);break
    case 'detail':details(id);break
    case 'role':filters.role=id;library();break
    case 'resetFilters':filterBy();break
    case 'starList':filterBy(filters.mode==='stars'?'':'stars');break

    case 'star':{
      const had=state.stars.includes(id)
      state.stars=had?state.stars.filter(x=>x!==id):[...state.stars,id];save()
      button.setAttribute('aria-pressed',String(!had))
      if(!$('#library').hidden){$('#nstar').textContent=state.stars.length;results()}
      break
    }
    case 'notesFile':notesText();break
    case 'copyCase':copy(example(currentCase,caseVariant));break
    case 'downloadCase':download(currentCase.id+'.html',example(currentCase,caseVariant),'text/html');break
    case 'linkCase':copy(itemURL(currentCase));break
    case 'viewVariant':setVariant(Number(id));break
    case 'useSection':{
      const kind=currentCase.section
      const old=p.blocks.find(x=>x.kind===kind)
      if(!old){addBlock(block(kind,{variant:caseVariant}));break}
      old.hidden=false;old.variant=caseVariant;p.focus=kind;dlg.close();location.hash='studio';studio(kind);break
    }
    case 'useTemplate':changeTemplate(currentCase.template);dlg.close();break
    case 'pin':{
      const target=p.blocks.find(x=>x.key===$('#bindTo').value)
      const pin=()=>{target.ref=id;target.reason=(state.notes[id]||'').slice(0,400);p.focus=target.key;dlg.close();location.hash='studio';studio(target.key);notify('已关联设计参考，页面外观保持不变')}
      if(target.ref&&target.ref!==id)confirmAction('用「'+e.name+'」替换这个区块原有的参考和采用理由？',pin)
      else pin()
      break
    }
    case 'embed':{
      const tag='w-'+id
      if(p.blocks.some(x=>x.key===tag)){dlg.close();p.focus=tag;current().hidden=false;location.hash='studio';studio(tag);break}
      addBlock(block('widget',{key:tag,widget:id,title:e.name,text:e.summary}))
      notify('已嵌入可操作控件');break
    }
  }
}
document.addEventListener('click',ev=>{
  const button=ev.target.closest('[data-do]')
  if(button)act(button.dataset.do,button.dataset.id,button)
})
let paintTimer
document.addEventListener('input',ev=>{
  const el=ev.target,k=el.dataset.field
  if(k){
    if(k==='who'||k==='goal'){p[k]=el.value;structure()}
    else{
      current()[k]=el.value
      if(k==='title'&&current().kind==='widget')structure()
      if(k!=='reason'){
        clearTimeout(paintTimer);paintTimer=setTimeout(()=>draw('',true),140)
      }
    }
    save()
  }
  if(el.id==='q'){filters.q=el.value;results()}
  if(el.id==='personal'){state.notes[currentCase.id]=el.value;save()}
})
document.addEventListener('change',ev=>{
  const el=ev.target
  if(el.id==='template')changeTemplate(el.value)
  if(el.id==='motion'){current().motion=el.checked;draw('',true);save()}
  if(el.id==='mode'){
    filters.mode=el.value;library()
  }
})
dlg.addEventListener('close',()=>{
  if(dlg.open)return
  if(location.hash.startsWith('#case/'))history.replaceState(null,'','#library')
  document.body.append(toastEl);dlg.replaceChildren();currentCase=null
  if(!$('#library').hidden&&filters.mode==='notes')results()
})
dlg.addEventListener('click',ev=>{
  if(ev.target!==dlg)return
  const r=dlg.getBoundingClientRect()
  if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dlg.close()
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open)toggleRails('')})
window.addEventListener('hashchange',route)
$('#materialCount').textContent=db.entries.length
$$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon,18)))
route()
