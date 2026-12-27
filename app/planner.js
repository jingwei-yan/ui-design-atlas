// Suggestions are editable and derived only from the tasks selected by the reader.
const jobs=[
  ['hero','理解一句主张','先说明价值'],
  ['features','了解核心能力','列出使用结果'],
  ['works','浏览具体项目','对比视觉证据'],
  ['metrics','判断当前变化','给出统计口径'],
  ['list','定位一条记录','提供查找和清除'],
  ['about','了解提供者','补足可信信息'],
  ['plans','比较不同方案','对齐价格和权益'],
  ['settings','修改偏好','显示生效状态'],
  ['faq','消除行动顾虑','回答具体疑问'],
  ['contact','发起联系','保留可复制的邮箱']
]
function recommendations(){
  const chosen=$$('#planner input[type=checkbox]:checked').map(c=>c.value)
  const nav=chosen.filter(k=>k!=='hero').length>=3
  if(nav)chosen.unshift('nav')
  return chosen
}
function reviewPlan(){
  const choices=recommendations()
  const narrative=choices.map(k=>BLOCKS[k].label).join(' → ')
  $('#planSummary').textContent=narrative||'请至少选择一个任务。'
  $('#planNote').textContent=choices.includes('nav')?'有三个或更多内容区，建议加入导航。稍后可调整或隐藏。':'先保持路径简短，预览后再决定是否添加导航。'
  $('#applyPlan').disabled=!choices.length
}
function plan(){
  const active=p.blocks.filter(b=>!b.hidden).map(b=>b.kind)
  modal('按任务选区块',`<form id="planner" class="modalBody">
    <label class="field">谁会来？<input id="audience" required maxlength="140" value="${esc(p.who)}"></label>
    <label class="field">离开前，用户应该能做什么？<input id="outcome" required maxlength="200" value="${esc(p.goal)}"></label>
    <b>勾选完成任务需要的步骤</b>
    <div class="jobGrid">${jobs.map(([kind,job,hint])=>`<label><input type="checkbox" value="${kind}" ${active.includes(kind)?'checked':''}><span>${job}<small>${hint}</small></span></label>`).join('')}</div>
    <b id="planSummary" aria-live="polite"></b><p id="planNote" class="muted"></p>
    <button class="cta" id="applyPlan">在「自由组合」中搭建 ${icon('arrow',15)}</button></form>`,'wide')
  $('#planner').onchange=reviewPlan
  reviewPlan()
  $('#planner').onsubmit=event=>{
    event.preventDefault()
    const keys=recommendations(), model=createProject('custom')
    model.who=$('#audience').value.trim()
    model.goal=$('#outcome').value.trim()
    if(!model.who||!model.goal||!keys.length){notify('请填写受众和目标，并选择要完成的任务');return}
    model.theme=p.theme
    model.blocks=keys.map(k=>{
      const old=p.blocks.find(b=>b.kind===k)
      return old?{...old,hidden:false}:block(k)
    })
    const hero=model.blocks.find(b=>b.kind==='hero')
    if(hero)hero.action=keys.at(-1)==='hero'?'':'继续浏览'
    model.focus=keys.find(k=>k!=='nav')
    const finish=()=>{state.projects.custom=model;dlg.close();changeTemplate('custom');notify('已生成页面结构，可逐块修改内容')}
    const previous=state.projects.custom
    if(JSON.stringify({...previous,focus:'hero'})!==JSON.stringify(createProject('custom'))){
      confirmAction('这会替换「自由组合」中的已有方案。其他三个模板、收藏和笔记会保留。',finish)
    }else finish()
  }
}
