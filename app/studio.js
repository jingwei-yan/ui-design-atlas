const paths={
  panel:'M3 4H21V20H3Z M3 10H21 M6 7h2',
  grid:'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',
  layout:'M3 4H21V20H3Z M12 4V20 M6 9h3 M6 12h2',
  user:'M5 21v-2a7 5 0 0 1 14 0v2 M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  mail:'M3 5H21V19H3Z M3 6l9 7 9-7',
  list:'M8 5h13M8 12h13M8 19h13 M3 5h.1M3 12h.1M3 19h.1',
  columns:'M3 4H21V20H3Z M9 4V20M15 4V20',
  layers:'M2 8l10-5 10 5-10 5z M2 12l10 5 10-5M2 16l10 5 10-5',
  box:'M3 6l9-4 9 4v11l-9 5-9-5z M3 6l9 5 9-5M12 11v11',
  sliders:'M4 7h5m5 0h6 M4 17h9m5 0h2 M9 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M13 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  chart:'M4 4v16h17 M8 15l4-5 3 2 5-7',
  help:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M9 9c0-4 6-4 6 0 0 2-3 2-3 5m0 3h.1',
  plus:'M5 12h14 M12 5v14', close:'M6 6l12 12M18 6 6 18', check:'m5 12 4 4L19 6',
  up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
  eye:'M2 12Q12 -3 22 12Q12 27 2 12 M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  blind:'M3 3l18 18 M9 5Q16 2 22 12l-3 4M5 7l-3 5Q8 21 15 18 M10 10l4 4',
  edit:'M4 16 16 4l4 4-12 12H4zM14 6l4 4',
  monitor:'M3 4h18v13H3z M12 17v4 M8 21h8',
  phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2M11 19h2',
  expand:'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
  export:'M12 15V3M7 8l5-5 5 5 M4 13v7h16v-7',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  copy:'M9 9h11v12H9z M15 6V3H4v12h2',
  folder:'M3 5h7l2 3h9v12H3z',
  code:'M7 7l-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16',
  arrow:'M4 12h16 M14 6l6 6-6 6',
  external:'M6 18 18 6 M7 6h11v11',
  star:'M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  search:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6',
  idea:'M9 17h6c0-4 4-4 4-9a7 7 0 0 0-14 0c0 5 4 5 4 9M10 21h4',
  more:'M4 12h1m6 0h1m6 0h1',trash:'M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7M14 10v7'
}
const icon=(id,n=17)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${paths[id]}"/></svg>`
const $=s=>document.querySelector(s)
const $$=s=>Array.from(document.querySelectorAll(s))
const btn=(op,ic,title,id='',extra='')=>`<button class="tool" data-do="${op}" data-id="${id}" title="${esc(title)}" aria-label="${esc(title)}" ${extra}>${icon(ic)}</button>`
const dlg=$('#dialog'),preview=$('#preview')
const key='ui-atlas/original-v1', initial=()=>({active:'portfolio',projects:Object.fromEntries(Object.keys(TEMPLATES).map(k=>[k,createProject(k)])),notes:{},stars:[]})
let state=initial()

const toastEl=$('#toast')
let p=state.projects[state.active], phone=false, noticeTimer
const current=()=>p.blocks.find(b=>b.key===p.focus)||p.blocks[0]
function notify(message){
  const host=dlg.open?dlg:document.body
  host.append(toastEl);toastEl.textContent=message;toastEl.classList.add('show');clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>toastEl.classList.remove('show'),2400)
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state));$('#saved').innerHTML=icon('check',15)+' 已存本机'}
  catch{$('#saved').textContent='请导出备份'}
}
function modal(title,html,style=''){
  dlg.className=style
  dlg.innerHTML=`<div class="dialogHead"><h2 id="dlgTitle">${esc(title)}</h2>${btn('close','close','关闭')}</div>${html}`
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
}
function scrollPreview(target){
  const el=preview.contentDocument?.getElementById(target)
  if(el)preview.contentWindow.scrollTo(0,Math.max(0,el.offsetTop-(target==='hero'?110:12)))
}
function draw(target='',preserve=false){
  let pos=preserve?preview.contentWindow.scrollY:0
  preview.onload=()=>{if(target)scrollPreview(target);else if(preserve)preview.contentWindow.scrollTo(0,pos)}
  preview.srcdoc=renderPage(p)
}
function projectList(){
  return Object.entries(TEMPLATES).map(([k,t])=>`<option value="${k}" ${k===p.key?'selected':''}>${t.name}</option>`).join('')
}
function structure(){
  $('#structure').innerHTML=`<div class="mobileTitle">页面结构 ${btn('hideRails','close','关闭')}</div>
    <div class="group">
    <label class="label" for="template">页面类型</label>
    <div class="selectbox">${icon('layout')}<select id="template">${projectList()}</select>${icon('down',14)}</div>
    <button class="goal" data-do="goal"><span>${esc(p.goal)}</span>${icon('edit',15)}</button><button class="link planStart" data-do="plan">${icon('layers',15)} 按任务选区块 ${icon('arrow',14)}</button></div>
    <div class="group grow">
    <div class="label">页面结构 ${btn('add','plus','添加区块')}</div>
    <div class="blocks">${p.blocks.map((b,i)=>`<div class="block ${b.key===p.focus?'selected':''} ${b.hidden?'dim':''}">
      <button data-do="select" data-id="${b.key}">${icon(BLOCKS[b.kind].icon,18)}<span>${esc(b.kind==='widget'?b.title:BLOCKS[b.kind].label)}</span></button>
      ${btn('visibility',b.hidden?'blind':'eye',b.hidden?'显示区块':'隐藏区块',b.key)}</div>`).join('')}</div>
    <button class="add" data-do="add">${icon('plus',15)} 添加区块</button></div>
    <div class="group theme"><div class="label">主题色 <small>${THEMES[p.theme][0]}</small></div>
    <div class="swatches">${THEMES.map(([name,c],i)=>`<button title="${name}" aria-label="${name}" data-do="theme" data-id="${i}" aria-pressed="${p.theme===i}" style="--swatch:${c}">${p.theme===i?icon('check',16):''}</button>`).join('')}</div></div>`
}
function layoutGlyph(kind,v){
  let rects
  if(kind==='hero'||kind==='widget'){
    const order=kind==='hero'?[0,1,2]:[1,0,2]
    const left=order[v]===0?5:30
    rects=order[v]===1?[[12,6,32,4],[17,13,22,2],[22,20,12,5]]:[[left,6,20,4],[left,13,16,2],[left,19,10,5],[left===5?30:5,5,21,20]]
  }else if(kind==='nav')rects=[[[4,12,11,5],[25,13,7,3],[35,13,7,3],[45,13,7,3]],[[4,12,8,5],[22,10,30,9]],[[5,12,9,5],[43,10,8,2],[43,15,8,2],[43,20,8,2]]][v]
  else rects=[[[5,5,21,20],[30,5,21,20]],[[6,5,44,4],[6,13,44,4],[6,21,44,4]],[[6,4,44,12],[6,20,20,6],[30,20,20,6]]][v]
  return `<svg viewBox="0 0 56 30" width="56" height="30" fill="currentColor">${rects.map(([x,y,w,h],i)=>`<rect opacity="${i===0?.92:.5}" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.6"/>`).join('')}</svg>`
}
function field(k,name,value,multi=false,attr=''){
  const props=`data-field="${k}" ${attr} maxlength="${k==='rows'?3600:400}"`
  return `<label class="field">${name}${multi?`<textarea rows="${k==='rows'?4:2}" ${props}>${esc(value)}</textarea>`:`<input ${props} value="${esc(value)}">`}</label>`
}
function inspector(){
  const b=current(),d=BLOCKS[b.kind],at=p.blocks.indexOf(b)
  const refs=b.ref?[b.ref]:b.widget?[b.widget]:d.refs.slice(0,2)
  const labels={title:b.kind==='nav'?'名称':'标题',text:b.kind==='contact'?'邮箱地址':'说明',action:'按钮文字',rows:'条目 · 每行一项，用 | 分隔字段'}
  $('#inspector').innerHTML=`<div class="mobileTitle">区块编辑 ${btn('hideRails','close','关闭')}</div>
    <div class="insHead"><h2>${d.label}</h2><div class="row">${btn('move','up','上移','-1',at?'':'disabled')}${btn('move','down','下移','1',at<p.blocks.length-1?'':'disabled')}${btn('remove','trash','移除区块','',p.blocks.length>1?'':'disabled')}</div></div>
    <div class="insBody">
    ${b.hidden?'<button data-do="reveal" class="soft">当前已隐藏，点击显示</button>':''}
    <div class="group"><div class="label">布局方式</div><div class="layouts">${d.choices.map((name,i)=>`<button data-do="variant" data-id="${i}" aria-pressed="${i===b.variant}">${layoutGlyph(b.kind,i)}<span>${name}</span></button>`).join('')}</div>
    <p class="tip">${icon('idea',16)}<span>${d.guidance[b.variant]}</span></p></div>
    <div class="group fields">${Object.keys(d.fields).map(k=>field(k,labels[k],b[k],k==='rows'||k==='text'&&b.kind!=='contact'||k==='title'&&b.kind==='hero')).join('')}
    ${['hero','works','nav','settings'].includes(b.kind)?`<label class="toggle">交互动效<input id="motion" type="checkbox" role="switch" ${b.motion?'checked':''}></label>`:''}</div>
    <div class="group ref"><div class="label">${b.ref?'已关联案例':b.widget?'组件说明':'可搭配素材'}<button class="link" data-do="find">素材库 ${icon('arrow',14)}</button></div>
    ${refs.map(id=>`<button class="refItem" data-do="detail" data-id="${id}">${thumbnail(byId.get(id))}<span>${esc(byId.get(id).name)}</span>${icon('right',14)}</button>`).join('')}
    ${b.ref?field('reason','采用理由',b.reason,true,'placeholder="记下你要借用的交互或视觉细节"')+'<button class="link" data-do="unpin">解除关联</button>':''}
    <details class="accept"><summary>验收要点</summary><p>${d.check}</p></details></div></div>
    <div class="foot"><button data-do="fragment" class="outline">${icon('code')} 获取区块代码</button></div>`
}
function studio(target=''){
  structure();inspector();draw(target);save()
  $$('.tools .picker button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(phone))))
}
function selectBlock(id){
  p.focus=id;structure();inspector();scrollPreview(id);save()
  if(matchMedia('(max-width: 940px)').matches)toggleRails('showRight')
}
function toggleRails(op){
  $('#studio').dataset.sheet=op
}
function addBlock(b){
  const end=p.blocks.findIndex(x=>x.kind==='contact')
  p.blocks.splice(b.kind==='nav'?0:end<0?p.blocks.length:end,0,b)
  p.focus=b.key;dlg.close();toggleRails('');location.hash='studio';studio(b.key)
}
function options(){
  modal('添加区块',`<div class="modalBody"><div class="options">${Object.values(BLOCKS).filter(d=>d.id!=='widget').map(d=>{
    const exists=p.blocks.some(b=>b.kind===d.id)
    return `<button data-do="${exists?'jump':'insert'}" data-id="${d.id}">${icon(d.icon,20)}<span><b>${d.label}</b><small>${d.role}</small></span>${icon(exists?'check':'plus')}</button>`
  }).join('')}</div><button class="soft" data-do="widgets">添加交互控件或情境体验 ${icon('arrow',15)}</button></div>`,'wide')
}
