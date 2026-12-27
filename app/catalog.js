const filters={q:'',role:'全部',mode:''}
const groups=['页面模板','页面区块','交互控件','情境体验']
const sizeOf=g=>db.entries.filter(e=>e.group===g).length
function thumbnail(e){
  return `<img src="assets/covers/${e.id}.webp" loading="lazy" alt="">`
}
function library(){
  $('#library').innerHTML=`<div class="introBar"><div><h1>设计素材库</h1><p>${groups.map((g,i)=>sizeOf(g)+[' 套',' 个',' 个',' 个'][i]+g).join(' · ')}。每项都可预览并下载 HTML。</p></div>
  <div class="row"><button class="outline" data-do="starList" aria-pressed="${filters.mode==='stars'}">${icon('star')} 收藏 <span id="nstar">${state.stars.length}</span></button><button class="outline" data-do="notesFile">${icon('download')} 导出笔记</button></div></div>
  <div class="filters"><div class="search">${icon('search')}<input id="q" type="search" aria-label="查找素材" value="${esc(filters.q)}" placeholder="搜索任务或控件，例如「比较」「撤销」「圣诞」"></div>
  <select id="mode" aria-label="按用途筛选">${Object.entries({'':'全部素材',embed:'可单独嵌入',stars:'我的收藏',notes:'写过笔记'}).map(([k,v])=>`<option value="${k}" ${filters.mode===k?'selected':''}>${v}</option>`).join('')}</select></div>
  <div class="roleTabs">${['全部',...groups].map(r=>`<button data-do="role" data-id="${r}" aria-pressed="${r===filters.role}">${r}　${r==='全部'?db.entries.length:sizeOf(r)}</button>`).join('')}</div>
  <div class="results"></div>`
  results()
}
function results(){
  const terms=filters.q.toLowerCase().trim().split(/\s+/)
  const hits=db.entries.filter(e=>{
    const mode={embed:e.widget,stars:state.stars.includes(e.id),notes:state.notes[e.id]?.trim(),'':true}
    if(!mode[filters.mode]||filters.role!=='全部'&&filters.role!==e.group)return false
    const content=[e.name,e.id,e.summary,e.use,e.test,e.role,e.group,e.keywords,e.source?.label,e.source?.observation,state.notes[e.id]].join(' ').toLowerCase()
    return terms.every(t=>content.includes(t))
  })
  $('.results').innerHTML=`<div class="resultCount"><span>共 ${hits.length} 项</span>${filters.role==='页面区块'?'每个区块可切换三种布局，先选信息结构，再调整主题。':''}</div>
  <div class="gallery">${hits.map(e=>`<article class="tile">
    <button class="item" data-do="detail" data-id="${e.id}">${thumbnail(e)}<span><b>${e.name}</b><small>${e.group} · ${e.role}</small></span></button>
    ${btn('star','star',state.stars.includes(e.id)?'取消收藏':'收藏',e.id,'aria-pressed="'+state.stars.includes(e.id)+'"')}</article>`).join('')}</div>
    ${!hits.length?'<div class="empty">没有符合条件的素材。<button class="link" data-do="resetFilters">查看全部</button></div>':''}`
}
let currentCase=null,caseVariant=0
function example(e,v=0){
  if(e.widget)return componentHTML(e.id)
  if(e.template)return renderPage(createProject(e.template))
  const fresh=createProject('portfolio')
  const chosen=block(e.section,{variant:v})
  fresh.blocks=[chosen,...fresh.blocks.filter(b=>b.kind!==e.section&&b.kind!=='nav'&&b.kind!=='hero')]
  return renderPage(fresh,e.section)
}
function setVariant(v){
  caseVariant=v
  $$('#variants button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===v)))
  $('#demo').srcdoc=example(currentCase,v)
}
function details(id){
  const e=currentCase=byId.get(id)
  const op=e.section?'useSection':e.template?'useTemplate':'embed'
  const study=e.source?.observation
  const cited=sourceURL(e)&&`<a href="${esc(sourceURL(e))}" target="_blank" rel="noopener">${study?'阅读完整案例':esc(e.source.label)} ↗</a>`
  const origin=study?`<p>${esc(study)} ${cited}</p>`:cited?`<p>选题参考 ${cited}。本库独立设计和编写示例。</p>`:''
  modal(e.name,`<div class="caseGrid">
  <div>
  ${e.section?`<div class="roleTabs" id="variants">${BLOCKS[e.section].choices.map((c,i)=>`<button data-do="viewVariant" data-id="${i}">${c}</button>`).join('')}</div>`:''}
  <div class="stage"><iframe id="demo" title="${e.name}" sandbox="allow-scripts allow-popups allow-forms" allow="clipboard-write"></iframe></div>
  <div class="row stageControls"><button class="outline" data-do="downloadCase">${icon('download')} 下载 HTML</button><button class="link" data-do="copyCase">复制源码</button><button class="link" data-do="linkCase">复制链接</button></div>
  <p class="muted">${e.group} · ${e.role} · 独立示例</p></div>
  <div class="caseAside"><h3>${e.summary}</h3>
  <div class="row"><button class="cta" data-do="${op}" data-id="${id}">${icon(e.template?'layout':'plus')} ${e.template?'打开模板':e.section&&p.blocks.some(b=>b.kind===e.section)?'应用这套布局':'放进页面'}</button><button class="outline" data-do="star" data-id="${id}" aria-pressed="${state.stars.includes(id)}">${icon('star')} 收藏</button></div>
  <div><b>${e.section?'怎样选布局':'何时使用'}</b><p class="prompt">${e.use}</p></div>
  <div><b>${study?'从 '+esc(e.source.label)+'学到什么':'使用边界'}</b>${study?origin:''}<p>${e.avoid}</p></div>
  <div><b>试一下</b><p>${e.test}</p></div>
  ${study?'':origin}
  <label class="field">我的笔记<textarea id="personal" rows="2" maxlength="3600" placeholder="在哪用？要调整哪些细节？">${esc(state.notes[id])}</textarea></label>
  <details><summary>只作为设计参考</summary><label class="field">关联到「${TEMPLATES[p.key].name}」的区块<select id="bindTo">${p.blocks.map(b=>`<option value="${b.key}" ${b===current()?'selected':''}>${esc(b.kind==='widget'?b.title:BLOCKS[b.kind].label)}</option>`).join('')}</select></label><button class="soft" data-do="pin" data-id="${id}">记录到设计说明 ${icon('arrow',15)}</button></details>
  </div></div>`,'large')
  setVariant(0)
}

const steps=[
  ['写出任务','谁来这里，离开前应该能做什么？','用可观察的结果写目标。把“做得高级”改成“客户能比较两个项目并找到邮箱”。'],
  ['拆成区块','用户做下一步之前，必须先知道什么？','把理解、比较、行动和确认排成一条路径。删除某块不影响任务时，优先删掉它。'],
  ['决定布局','需要扫读、对比，还是精读？','比较用同一基线和单位，检索用紧凑的行，叙事用单列。先拿最长的真实内容试排。'],
  ['选择反馈','用户刚才做了什么，系统接受了吗？','变化要对应状态。点击立即回应，长任务说明进度，失败保留输入并允许重试。'],
  ['验证与记录','没有动画、鼠标或真实数据还能走完吗？','用手机和键盘各走一次主路径。记录何时适用、何时不用、改了什么、结果如何。']
]
function method(){
  $('#method').innerHTML=`<div class="introBar"><div><h1>从一个任务开始</h1><p>每做一次页面，留下一组可复用的设计决策。</p></div><div class="row"><button class="outline" data-do="brief">当前设计说明</button><button class="cta" data-do="plan">按任务选区块 ${icon('arrow')}</button></div></div>
  <div class="steps">${steps.map(([t,q,a],i)=>`<article><span>0${i+1}</span><h3>${t}</h3><b>${q}</b><p>${a}</p></article>`).join('')}</div>
  <h2>同一个方法，三种任务</h2><div class="options">${Object.entries(TEMPLATES).filter(([k])=>k!=='custom').map(([k,t])=>`<button data-do="template" data-id="${k}"><span><b>${t.name} · ${t.goal}</b><small>${t.blocks.map(v=>BLOCKS[v].label).join(' → ')}</small></span>${icon('arrow')}</button>`).join('')}</div>
  <h2>区块选择手册</h2>${Object.values(BLOCKS).map(d=>`<details class="guide"><summary>${icon(d.icon)}<b>${d.label}</b>${d.role}</summary><div>${d.choices.map((c,i)=>`<p><b>${c}</b>　${d.guidance[i]}</p>`).join('')}<p>验收　${d.check}</p>${d.refs.map(id=>`<button class="link" data-do="detail" data-id="${id}">${esc(byId.get(id).name)} ↗</button>`).join('')}</div></details>`).join('')}
  <footer>UI Atlas · 原创区块与交互练习　<a href="https://github.com/jingwei-yan/ui-design-atlas" target="_blank" rel="noopener">GitHub ↗</a>　<a href="https://github.com/jingwei-yan/ui-design-atlas/blob/main/docs/collect.md" target="_blank" rel="noopener">收录新案例 ↗</a>　<button class="link" data-do="detail" data-id="winter">情境案例 · 冬夜星轨</button></footer>`
}
