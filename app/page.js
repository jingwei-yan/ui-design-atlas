// The same renderer powers the preview, whole-page export and single-section export.
function esc(value='') {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
}
const textLines=s=>esc(s).replaceAll('\n','<br>')
function pageEvents(){
  const $=(s,el=document)=>el.querySelector(s)
  const all=(s,el=document)=>Array.from(el.querySelectorAll(s))
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  for (const link of all('a[href^="#"]'))link.onclick=e=>{
    e.preventDefault()
    const to=document.getElementById(link.hash.slice(1))
    if (!to){
      const out=$('#destination')
      out.hidden=false;out.textContent='示例跳转目标 '+link.hash+'，接入时替换为你的页面地址。'
      return
    }
    const menu=link.closest('details')
    if(menu)menu.open=false
    to.focus({preventScroll:true})
    to.scrollIntoView({behavior:reduced.matches||link.closest('.still')?'instant':'smooth'})
  }
  for (const b of all('[data-project]'))b.onclick=()=>{
    const dialog=$('dialog')
    $('h2',dialog).textContent=b.dataset.project
    $('p',dialog).textContent=b.dataset.detail
    dialog.showModal()
  }
  for(const option of all('.plan'))option.onclick=()=>{
    for(const el of all('.plan'))el.setAttribute('aria-pressed',String(option===el))
    $('.chosen').textContent='已选择 '+option.dataset.plan+'，仅预览，未下单。'
  }
  for(const toggle of all('.setting input'))toggle.onchange=()=>{
    $('.changed').textContent=toggle.dataset.name+(toggle.checked?'已开启':'已关闭')+'，仅本次预览有效。'
  }
  const search=$('[type=search]')
  if(search){
    const filter=()=>{
      const items=all('[data-row]')
      items.forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(search.value.toLowerCase().trim()))
      const n=items.filter(r=>!r.hidden).length
      $('.count').textContent=n?'找到 '+n+' 条记录':'没有匹配的项目，试试清除搜索。'
      $('.clear').hidden=!search.value
    }
    $('.clear').onclick=()=>{search.value='';filter();search.focus()}
    search.oninput=filter
    filter()
  }
  const copy=$('[data-copy]')
  if(copy)copy.onclick=async()=>{
    try {await navigator.clipboard.writeText(copy.dataset.copy);$('.receipt').textContent='邮箱已复制'}
    catch{$('.receipt').textContent='请选中上方邮箱地址，手动复制。'}
  }
  const form=$('#message')
  if(form)form.onsubmit=e=>{
    e.preventDefault()
    const message=$('textarea',form).value.trim()
    if (!message){$('.receipt').textContent='请先填写留言。';$('textarea',form).focus();return}
    $('.receipt').textContent='请在邮件应用中确认并发送。'
    location.href='mailto:'+form.dataset.mail+'?body='+encodeURIComponent(message)
  }
  if(matchMedia('(hover:hover)').matches){
    for(const btn of all('.hero:not(.still) .primary')) {
      btn.onpointermove=e=>{
        if(reduced.matches)return
        const r=btn.getBoundingClientRect()
        btn.style.translate=((e.clientX-r.x-r.width/2)*.12)+'px '+((e.clientY-r.y-r.height/2)*.2)+'px'
      }
      btn.onpointerleave=()=>btn.style.translate=''
    }
  }
}
function renderPage(p,only=''){
  const parts=p.blocks.filter(b=>only?b.key===only:!b.hidden)
  const [,color,hue,radius]=THEMES[p.theme]
  const art=i=>`<img alt="" src="${window.ATLAS_ART[i]}">`
  const arrow='<span aria-hidden="true">↗</span>'
  const heading=b=>`<h2>${textLines(b.title)}</h2>`
  const values=b=>(b.rows||'').split('\n').filter(s=>s.trim()).map(s=>s.split('|').map(x=>esc(x.trim())))
  const sections=parts.map((b,index)=>{
    const {kind,variant:v}=b
    const rows=values(b)
    const title=heading(b)
    const desc=`<p>${textLines(b.text)}</p>`
    let inner=''
    switch(kind) {
      case 'nav': {
        const links=p.blocks.filter(other=>!other.hidden).filter(other=>!['hero','nav'].includes(other.kind)).map(other=>`<a href="#${other.key}">${esc(other.kind==='widget'?other.title:({works:'作品',about:'关于',contact:'联系',plans:'方案',features:'功能',metrics:'概览',settings:'设置',faq:'问答',list:'项目'})[other.kind])}${other.kind==='contact'?arrow:''}</a>`).join('')
        inner=`<a href="#top" class="brand"><i aria-hidden="true"></i>${esc(b.title)}</a>${links?`<nav class="${v===2||p.blocks.filter(b=>!b.hidden).length>6?'collapse':''}"><div>${links}</div><details><summary>目录</summary>${links}</details></nav>`:''}`
        break
      }
      case 'hero': {
        const next=only?p.blocks.slice(p.blocks.indexOf(b)+1).find(o=>!o.hidden)||{key:'next'}:parts[index+1]
        const action=next&&b.action?`<a href="#${next.key}" class="primary">${esc(b.action)} <span aria-hidden="true">↓</span></a>`:''
        inner=`<div class="intro"><h1>${b.title.split('\n').map((line,i)=>i?`<br><em>${esc(line)}</em>`:esc(line)).join('')}</h1>${desc}${action}</div>${v===1?'':`<div class="sculpt">${art(0)}</div>`}`
        break
      }
      case 'works':
        inner=`<div class="subhead">${title}<small> ( ${String(rows.length).padStart(2,'0')} ) </small></div><div class="cards">${rows.map(([name,type='',detail=''],i)=>`<button type="button" class="work" data-project="${name}" data-detail="${detail||type}"><span class="poster p${i%3}">${art((i+1)%3)}</span><span class="meta"><b>${name}</b><small>${type}</small></span>${arrow}</button>`).join('')}</div>`
        break
      case 'about':inner=title+desc;break
      case 'features':inner=title+`<div class="cards">${rows.map(([name,body=''])=>`<article><h3>${name}</h3><p>${body}</p></article>`).join('')}</div>`;break
      case 'metrics':inner=title+`<div class="cards">${rows.map(([name,n='',delta=''])=>`<article><small>${name}</small><strong>${n}</strong><small>${delta}</small></article>`).join('')}</div>`;break
      case 'plans':inner=title+`<div class="cards">${rows.map(([name,cost='',included=''])=>`<button type="button" class="plan" aria-pressed="false" data-plan="${name}"><b>${name}</b><strong>${cost}</strong><small>${included}</small></button>`).join('')}</div><p class="chosen" role="status">选择方案以预览，不会产生订单。</p>`;break
      case 'faq':inner=title+rows.map(([q,a=''],i)=>`<details ${v===2||(v===1&&i===0)?'open':''}><summary>${q}</summary><p>${a}</p></details>`).join('');break
      case 'list':inner=title+`<div class="query"><input type="search" aria-label="搜索记录" placeholder="搜索名称或状态"><button class="clear" hidden>清除</button></div><p class="count" role="status"></p>${rows.map(([name,status=''],i)=>`<div data-row><b>${v===2?String(i+1).padStart(2,'0')+' · ':''}${name}</b><small>${status}</small></div>`).join('')}`;break
      case 'settings':inner=title+rows.map(([name,tip=''],i)=>`<label class="setting"><span>${name}<small>${tip}</small></span><input aria-label="${name}" data-name="${name}" type="checkbox" ${v===1?'':'role="switch"'} ${!i?'checked':''}></label>`).join('')+`<p class="changed" role="status">更改仅本次预览有效。</p>`;break
      case 'contact':{
        const email=esc(b.text.trim())
        const valid=/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(b.text.trim())
        inner=title+`<p>${email}</p>`
        if(!valid){inner+='<small>请设置有效的邮箱地址。</small>';break}
        inner+=[`<a href="mailto:${email}" target="_blank" rel="noopener" class="primary">写邮件 ${arrow}</a>`,`<button class="primary" data-copy="${email}">复制邮箱</button>`,`<form id="message" data-mail="${email}"><textarea required maxlength="1000" aria-label="留言" placeholder="描述你的需求"></textarea><button class="primary">起草邮件 ${arrow}</button></form>`][v]+'<p class="receipt" role="status"></p>'
        break
      }
      case 'widget':{
        const snippet=componentHTML(b.widget)
        inner=`<div>${title}${desc}</div><iframe title="${esc(b.title)}" sandbox="allow-scripts" srcdoc="${esc(snippet)}"></iframe>`
        break
      }
    }
    return `<section id="${b.key}" class="${kind} v${v} ${b.motion?'':'still'}" tabindex="-1">${inner}</section>`
  }).join('\n')
  return `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(only?parts[0].title:p.blocks.find(b=>b.kind==='nav')?.title||p.goal)}</title>
<style>
*{box-sizing:border-box}body{--ink:#15171c;--accent:${color};--line:#e5e6ea;--radius:${radius};margin:0;font:clamp(13px,1.85vw,16px)/1.6 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,"PingFang SC",sans-serif;color:var(--ink);background:white;overflow-wrap:anywhere}main{max-width:1320px;margin:auto;padding:0 6.4%}
a{color:inherit;text-decoration:none}button,input,textarea{font:inherit;color:inherit}button{background:none;border:none;cursor:pointer;padding:0;text-align:left}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}section:focus{outline:none}
section{padding:clamp(24px,5vw,68px) 0;border-top:1px solid var(--line)}section:first-child,.nav+.hero,.nav{border:none}
h1,h2,h3,p{margin:0;line-height:1.28}h1{font:700 clamp(44px,9.3vw,124px)/.99 "Helvetica Neue",Arial,"PingFang SC",sans-serif;letter-spacing:-.045em}h1 em{font-style:normal;color:var(--accent)}
h2{font-size:clamp(21px,3.4vw,46px);letter-spacing:-.035em;margin-bottom:1em}h3{font-size:1.17em}p{color:#5e636e;line-height:1.75;margin:1.3em 0}small{color:#656978;font-size:.9em;font-weight:400}strong{font-size:1.8em;letter-spacing:-.04em;line-height:1.2}
.brand,.nav,nav>div,.primary,.subhead,.setting,[data-row],.query{display:flex;justify-content:space-between;align-items:center;gap:1em}
.nav{padding:3.8vw 0 1.2vw;position:relative;z-index:3}
.brand{font-size:clamp(17px,2.8vw,30px);letter-spacing:-.05em;gap:.44em;font-weight:720;line-height:1.2}
.brand i{width:1.1em;height:1.1em;background:repeating-conic-gradient(currentColor 0deg 14deg,transparent 14deg 30deg);border-radius:50%;flex:none}
nav a,nav summary{font-weight:550;font-size:.96em;display:inline-flex;align-items:center;gap:.4em;min-height:40px}nav>div{gap:3.5vw}nav details{display:none;position:relative}nav summary{cursor:pointer}nav details[open]{position:absolute;top:12px;right:0;background:white;border:1px solid var(--line);padding:.5em 1.5em;box-shadow:0 10px 22px #12182612;max-width:65vw}nav details a{display:block}nav a:hover{color:var(--accent)}
.nav.v1 nav>div{background:#f2f3f7;border-radius:50px;padding:0 1.35em;gap:2em}
nav.collapse>div{display:none}nav.collapse details{display:block}
.hero,.about,.widget{display:flex;align-items:center;justify-content:space-between;gap:3%}
.hero{padding:4vw 0 6vw;min-height:min(56vw,700px)}
.hero .intro{width:53%;z-index:1}.hero p{margin:1.4em 0 1.7em;max-width:36em}
.primary{display:inline-flex;gap:1.4em;background:var(--ink);color:white;border-radius:40px;padding:.82em 1.55em;font-size:.97em;min-height:40px;font-weight:540;transition:background .2s,translate .28s ease-out}
.primary span{font-size:1.3em;line-height:1}.primary:hover{background:var(--accent)}
.sculpt{position:relative;width:47%;margin-right:-1%;transform:rotate(15deg)}
.sculpt img{width:100%;display:block;filter:${hue==='mono'?'grayscale(1)':'hue-rotate('+hue+')'};transition:transform .75s cubic-bezier(.22,.61,.36,1)}
.sculpt:after{content:"";position:absolute;inset:auto 16% -5% 17%;height:7%;background:radial-gradient(ellipse,#16255729 5%,transparent 70%);transform:rotate(-15deg) translate(-12%,-8%);filter:blur(5px)}
.sculpt:hover img{transform:rotate(-12deg) scale(1.035)}
.hero.v1,.about.v1{display:block;text-align:center;padding:8vw 0}.hero.v1 .intro{width:100%}.hero.v1 p,.about.v1 p{margin:1.6em auto;max-width:32em}
.hero.v2,.widget.v2{flex-direction:row-reverse}.hero.v2 .sculpt{margin:0 auto 0 -1.25%}
.subhead{justify-content:flex-start;gap:.8em;margin-bottom:1.4em}.subhead h2,.about h2,.widget h2{margin:0}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:1.4em}
.works .cards{grid-template-columns:repeat(2,minmax(0,1fr))}.work{display:grid;align-items:center;grid-template-columns:1fr auto;gap:.8em;min-width:0}.poster{display:grid;grid-column:1/-1;place-items:center;overflow:hidden;aspect-ratio:1.6;border-radius:var(--radius);width:100%}
.poster img{width:88%;transform:rotate(-28deg) translateY(-12%);transition:transform .45s}.work:hover img{transform:rotate(-18deg) translateY(-10%) scale(1.1)}
.p0{background:#ffb179}.p1{background:#202126}.p2{background:#ccd9ff}.p1 img{transform:rotate(26deg) translateY(-13%);width:100%}.meta{display:grid;gap:.1em}.meta b{font-size:1.2em}
.works.v1 .work{grid-template-columns:70px 1fr auto}.works.v1 .poster{grid-column:auto}.works.v2 .cards,.v1 .cards{grid-template-columns:1fr}
.about p{width:60%;margin:0}.about.v2{display:block;border-left:4px solid var(--accent);padding-left:6%;margin:2em 0}.about.v2 p,.about.v1 p{width:100%;margin-top:1em}
article,.plan,.settings.v2 label,.list.v1 [data-row]{border:1px solid var(--line);border-radius:var(--radius);padding:1.4em;display:flex;flex-direction:column;gap:.9em}
article p{margin:0}.v1 article,.v1 .plan{flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap}.features.v2 article:first-child,.metrics.v2 article:first-child,.plans.v2 .plan:first-child{grid-column:1/-1;background:color-mix(in srgb,var(--accent) 6%,white)}
strong{color:var(--accent)}.plan[aria-pressed=true]{outline:2px solid var(--accent)}.plan:hover{border-color:var(--accent)}
.faq details,.setting,[data-row]{border-top:1px solid var(--line);padding:1.15em 0}.faq summary{cursor:pointer;font-weight:600}.faq details p{margin:.8em 0 0}
.query input,textarea{border:1px solid #999faf;padding:.85em;border-radius:var(--radius);width:100%;min-width:0}.clear{flex:none;color:var(--accent);padding:.7em}
.list.v1 [data-row],.settings.v2 label{align-items:start;margin-top:.9em}.settings.v2 label{flex-direction:row;align-items:center}
.setting{cursor:pointer}.setting small{display:block}.setting input{accent-color:var(--accent);width:21px;height:21px;flex:none;cursor:pointer}
[role=switch]{appearance:none!important;width:44px!important;height:26px!important;border-radius:25px;background:#747b87;padding:3px}
[role=switch]:checked{background:var(--accent)}[role=switch]:before{content:"";display:block;background:white;width:20px;height:20px;border-radius:100%;transition:transform .22s}
[role=switch]:checked:before{transform:translateX(18px)}textarea{min-height:8em;resize:vertical;display:block;margin-bottom:1em}
.widget iframe{width:58%;height:min(44vw,560px);border:none;min-height:395px;border-radius:var(--radius)}.widget>div{flex:1}
.widget.v0{display:block;text-align:center}.widget.v0 iframe{width:100%;height:min(76vw,620px)}
dialog{padding:2em;max-width:min(85%,440px);border:none;border-radius:var(--radius);color:var(--ink)}
dialog::backdrop{background:#10162572}.contact h2{margin:0}.contact p{margin:1em 0}
[hidden]{display:none!important}
@media(max-width:540px){main{padding:0 6%}.hero,.hero.v2,.about,.widget,.widget.v2{display:block}.hero{padding:9vw 0}.hero .intro,.about p{width:100%}.about p{margin-top:1em}.sculpt,.hero.v2 .sculpt{width:69%;margin:7vw auto 0}h1{font-size:14vw}.nav{padding-top:18px}nav>div,.nav.v1 nav>div{display:none}nav details{display:block}.works .cards{grid-template-columns:1fr}.widget iframe{width:100%;height:78vw}.widget .sculpt{max-width:270px}}
.still *,.still *::before{transition:none!important;translate:none!important}.still .work:hover img,.still .sculpt:hover img{transform:none}.still .work img{transform:none}
@media(prefers-reduced-motion:reduce){*,*:before{transition:none!important;translate:none!important}.work img,.work:hover img,.sculpt:hover img{transform:none}}
</style>
<main id="top" tabindex="-1">${sections}</main>
<output hidden id="destination" role="status"></output>
<dialog aria-label="项目详情"><h2></h2><p></p><form method="dialog"><button class="primary">关闭</button></form></dialog>
<script>(${pageEvents.toString()})()</script>
</html>`
}
