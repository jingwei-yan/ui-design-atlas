// Original components. The builder, cards and exported documents share these sources.
const demos={}
function demo(id,html,css,run){demos[id]={html,css,run}}
function componentHTML(id){
  const d=demos[id],name=byId.get(id).name
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} · UI Atlas</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;font:clamp(14px,3.1vw,18px)/1.5 system-ui,"PingFang SC",sans-serif;background:#f2f4fa;color:#172033;padding:12px}
button,input{font:inherit;accent-color:#3854f5}button{background:#172033;border:0;color:white;padding:.7em 1.18em;cursor:pointer;border-radius:12px;font-weight:560}
button:disabled{opacity:.5;cursor:default}button:focus-visible,input:focus-visible{outline:3px solid #ef8e2c;outline-offset:4px}
button:active:not(:disabled){scale:.97}button:hover:not(:disabled){filter:brightness(1.1)}h2,p{margin:0}h2{font-size:1.25em;letter-spacing:-.025em}
main{width:min(94%,390px);background:white;padding:1.45em;border-radius:22px;box-shadow:0 22px 65px #17203412,0 2px 6px #17203406}
small{color:#626b7e}.row{display:flex;align-items:center;justify-content:space-between;gap:.6em}output{font-variant-numeric:tabular-nums}
[hidden]{display:none!important}${d.css}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style><main>${typeof d.html==='function'?d.html():d.html}</main>
<script>const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));(${d.run.toString()})()</script></html>`
}
demo('winter',
 `<div class="row moods"><button>日常</button><button aria-pressed="true">冰蓝</button><button>暖金</button></div>
 <div class="art"><canvas aria-hidden="true"></canvas></div>
 <div class="base"><div class="row"><div><small>SEASONAL STUDY　/　01</small><h2>冬夜札记</h2></div><button id="play" aria-label="暂停动画">Ⅱ</button></div>
 <input type="range" value="27" min="0" max="100" aria-label="视觉进度">
 <div class="row"><small>封面动效 · 无音频</small><output>27%</output></div></div>`,
 `body{background:#090e20;color:#f5f7ff;padding:0}main{background:none;box-shadow:none;padding:0;width:min(98%,470px);display:grid;grid-template-rows:42px minmax(130px,1fr) auto;height:min(98svh,580px)}
 .moods{width:max-content;justify-self:center;align-self:end;gap:3px;padding:3px;border-radius:30px;background:#ffffff0c}
 .moods button{border-radius:28px;padding:.45em 1.4em;font-size:12px;background:none;color:#c4cce0}
 .moods [aria-pressed=true]{color:#12182a;background:#f1f6ff}
 .art{min-height:0;position:relative}canvas{position:absolute;width:100%;height:100%}.base{padding:0 7% 12px}h2{letter-spacing:.05em;font-weight:550}
 small,output{font:11px/1.6 system-ui;color:#b6c2dc}#play{border-radius:50%;width:44px;height:44px;background:white;color:#101527;padding:0}input{width:100%;margin:10px 0 2px;accent-color:white;cursor:pointer}`,
 function(){
   const cv=$('canvas'),c=cv.getContext('2d'),bar=$('input'),play=$('#play')
   const motion=matchMedia('(prefers-reduced-motion:reduce)')
   let palette=1,running=!motion.matches,progress=27,prev=0,request=0
   const flakes=Array.from({length:240},(_,i)=>[(i*.6180339)%1,(i*.413541)%1,(i*.71)%1])
   const {sin,cos,PI}=Math
   function draw(){
     const w=cv.width,h=cv.height,a=progress*PI/50,col=['#98baff','#79baff','#ffb65e'][palette]
     c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)
     const scale=Math.min(w/430,h/300)
     c.translate(w/2,h/2);c.scale(scale,scale)
     const grad=c.createRadialGradient(0,0,10,0,0,186)
     grad.addColorStop(0,col+'45');grad.addColorStop(1,col+'00')
     c.fillStyle=grad;c.fillRect(-200,-200,400,400)
     if(palette)for(const [x,y,z] of flakes){
       c.fillStyle=z>.9?'#ffffffbb':col+'80'
       c.beginPath();c.arc(x*430-215,((y+progress/100*(1+Math.floor(z*2)))%1)*320-160,z*z*1.65+.35,0,PI*2);c.fill()
     }
     c.rotate(-.24)
     const bits=[]
     for(let i=0;i<3;i++){
       for(let j=0;j<400;j++){
         const t=j/400*2*PI+a+i*.93,rad=124+i*18
         bits.push([cos(t)*rad,sin(t)*(38+i*14)+i*20-22,sin(t),0,j,i])
       }
       const t=i*2*PI/3+a
       bits.push([cos(t)*(124+i*18),sin(t)*(38+i*14)+i*20-22,sin(t),1,i,i])
     }
     function center(){
       const orb=c.createRadialGradient(-16,-25,1,0,0,68)
       orb.addColorStop(0,'#ffffff');orb.addColorStop(.34,col);orb.addColorStop(1,'#182341')
       c.save();c.fillStyle=orb;c.shadowColor=col;c.shadowBlur=18*scale
       c.beginPath();c.arc(0,0,65,0,2*PI);c.fill();c.restore()
       c.save();c.translate(0,-1);c.rotate(.24);c.fillStyle='#ffffffed'
       for(let i=0;i<6;i++){c.fillRect(-2,-23,4,46);c.rotate(PI/6)}c.restore()
     }
     if(!palette){center();return}
     bits.sort((a,b)=>a[2]-b[2])
     let behind=true
     for(const [x,y,z,card,j,i] of bits){
       if(behind&&z>=0){center();behind=false}
       c.save();c.translate(x,y);c.globalAlpha=.7+z*.29
       if(card){
         c.rotate(.15+i*.15);c.scale(1+z*.23,1+z*.23)
         c.fillStyle='white';c.fillRect(-17,-20,34,40)
         c.fillStyle=['#f67950','#3049cf','#18b49f'][i];c.fillRect(-15,-18,30,30)
         c.fillStyle='#fff4d0';c.beginPath();c.arc(1,-3,9-i,0,2*PI);c.fill()
         c.fillStyle='#132454';c.fillRect(-11,15,15,1)
       }else{
         c.fillStyle=i===1?'#fff':col
         if(j%25===0){c.shadowColor=col;c.shadowBlur=10*scale;c.fillRect(-1,-4,2,8);c.fillRect(-4,-1,8,2)}
         c.beginPath();c.arc(0,0,j%9===0?1.85:.94,0,PI*2);c.fill()
       }
       c.restore()
     }
   }
   function update(){
     bar.value=Math.floor(progress);$('output').textContent=bar.value+'%'
     play.textContent=running?'Ⅱ':'▶';play.setAttribute('aria-label',running?'暂停动画':'开始动画')
     draw()
   }
   function tick(t){
     if(!running)return
     if(prev)progress=(progress+Math.min(t-prev,100)/360)%100
     prev=t;update();request=requestAnimationFrame(tick)
   }
   function toggle(value){
     cancelAnimationFrame(request);prev=0;running=value;update()
     if(running)request=requestAnimationFrame(tick)
   }
   play.onclick=()=>toggle(!running)
   motion.onchange=()=>toggle(!motion.matches)
   all('.moods button').forEach((b,i)=>b.onclick=()=>{
     palette=i;all('.moods button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));draw()
   })
   bar.oninput=()=>{progress=Number(bar.value);update()}
   new ResizeObserver(()=>{cv.width=cv.clientWidth*2;cv.height=cv.clientHeight*2;draw()}).observe(cv)
   toggle(running)
 })
demo('quantity',
 `<small>STUDIO　/　协作空间</small><h2>团队席位</h2><div class="row"><button aria-label="减少席位">−</button><output>03</output><button aria-label="增加席位">+</button></div><p>每席 ¥12　·　1 至 12 人</p><b>合计 ¥36</b>`,
 `body{background:#ede9de}main{text-align:center}.row{margin:1em 0;padding:.55em;background:#f4f5f1;border-radius:20px}output{font-size:3em;line-height:1.4;font-weight:650;letter-spacing:-.04em}button{font-size:1.55em;height:2em;width:2em;border-radius:50%;padding:0;background:#245446}p{font-size:.83em;color:#567468}b{display:block;margin-top:.3em}`,
 function(){
   let n=3
   const [less,more]=all('button')
   function set(v){
     n=Math.min(12,Math.max(1,v));less.disabled=n===1;more.disabled=n===12
     $('output').textContent=String(n).padStart(2,'0');$('b').textContent='合计 ¥'+12*n
     if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('output').animate([{transform:'translateY(4px)'},{transform:'translateY(0)'}],140)
   }
   less.onclick=()=>set(n-1);more.onclick=()=>set(n+1)
 })
demo('period',
 `<div class="row"><h2>访问量</h2><nav><button aria-pressed="true">周</button><button>月</button></nav></div><output></output><section aria-hidden="true"></section><small></small>`,
 `body{background:#dfe6fc}section{height:100px;display:flex;align-items:end;gap:6px;margin:.8em 0}i{background:#485def;flex:1;border-radius:5px 5px 0 0;transition:height .32s}i:last-child{background:#f78b4c}
 output{font-size:2em;font-weight:650}nav{background:#f1f3ff;padding:3px;border-radius:13px}button{padding:.45em 1em;font-size:.83em;background:none;color:#444a55}button[aria-pressed=true]{background:#2942db;color:white}`,
 function(){
   const sets=[[62,39,48,68,82,53,75],[98,67,86,50,32,84,45,33,62,55,47,75]]
   function change(i){
     all('button').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
     const values=sets[i]
     $('output').textContent=values.reduce((a,b)=>a+b,0)*(i?10:1)+' 次'
     $('small').textContent=i?'近十二个月 · 每月访问量':'近七天 · 每日访问量'
     $('section').replaceChildren(...values.map(n=>{const el=document.createElement('i');el.style.height=n+'%';return el}))
   }
   all('button').forEach((b,i)=>b.onclick=()=>change(i));change(0)
 })
demo('compare',
 ()=>`<section><img alt="对比用螺旋雕塑" src="${window.ATLAS_ART[0]}"><div aria-hidden="true"><img alt="" src="${window.ATLAS_ART[0]}"></div><i></i></section><label class="row">灰度<input type="range" value="46" aria-label="对照分界线">原色</label>`,
 `body{background:#e8eef1}section{height:clamp(130px,58vh,265px);position:relative;overflow:hidden;border-radius:14px;background:#c2cffa;--v:46%}img{object-fit:contain;width:100%;height:100%;padding:1em}div{position:absolute;inset:0;background:#eee;filter:grayscale(1);clip-path:inset(0 calc(100% - var(--v)) 0 0)}i{position:absolute;left:var(--v);top:0;height:100%;border-left:2px solid white}input{width:60%;cursor:ew-resize}label{margin-top:1em;font-size:.85em}`,
 function(){$('input').oninput=e=>$('section').style.setProperty('--v',e.target.value+'%')})
demo('commit',
 `<h2>项目备注</h2><input aria-label="项目备注" value="周五前确认定稿" maxlength="120"><div class="row"><label><input type="checkbox" checked> 模拟失败</label><button>保存</button></div><p role="status">演示数据，仅当前页面有效。</p>`,
 `body{background:#e0f2ed}main>input{padding:.8em;width:100%;border:1px solid #ccc;border-radius:8px;margin:1em 0}label,p{font-size:.8em}p{margin-top:1em;color:#4e645a}button{background:#146852;min-width:6em}`,
 function(){
   const submit=$('button'),name=$('main>input'),fail=$('label input')
   submit.onclick=()=>{
     if(!name.value.trim()){$('p').textContent='请填写备注。';name.focus();return}
     name.disabled=fail.disabled=submit.disabled=true;submit.textContent='保存中…';$('p').textContent='正在模拟提交。'
     setTimeout(()=>{
       name.disabled=fail.disabled=submit.disabled=false
       $('p').textContent=fail.checked?'提交失败，内容已保留。可以重试。':'已保存到当前演示。'
       submit.textContent=fail.checked?'重试':'保存';fail.checked=false;submit.focus()
     },750)
   }
 })
demo('dimmer',
 `<div class="row"><b>工作灯</b><output>68%</output></div><div class="lamp" aria-hidden="true"></div><input type="range" value="68" aria-label="亮度">`,
 `body{background:#201921;color:#fff}main{background:#372d39;--light:.68}output{color:#ffc571}.lamp{width:114px;height:114px;border-radius:50%;margin:40px auto;background:radial-gradient(circle at 30% 20%,#fffbd2,#ffc159 60%,#fc840f);opacity:calc(.12 + .88 * var(--light));box-shadow:0 0 65px 13px #ff961599,inset -4px -6px 12px #b45218}input{width:100%;accent-color:#ffb85b}`,
 function(){$('input').oninput=e=>{$('output').textContent=e.target.value+'%';$('main').style.setProperty('--light',e.target.value/100)}})
demo('mode',
 `<div class="row"><h2>夜间阅读</h2><button role="switch" aria-checked="false" aria-label="夜间阅读"><i></i></button></div><article>晚风经过书页，月亮在窗沿停了一会儿。</article><output>日间模式</output>`,
 `body{background:#efe6d5;color:#463e37}main{background:#fffbf3;transition:all .24s}body.dark{background:#151928;color:#edf1ff}.dark main{background:#262e42}
 article{margin:2em 0;border-left:3px solid #be8756;padding-left:1em;font:1.1em/1.9 Georgia,"Songti SC",serif}button{width:66px;height:36px;background:#d5ccbb;border-radius:30px;padding:4px}i{display:block;border-radius:50%;background:white;width:28px;height:28px;box-shadow:0 2px 8px #12172a33;transition:transform .24s}.dark i{transform:translateX(30px)}.dark button{background:#5372ff}output{font-size:.82em}`,
 function(){$('button').onclick=()=>{const on=document.body.classList.toggle('dark');$('button').setAttribute('aria-checked',String(on));$('output').textContent=on?'夜间模式':'日间模式'}})
demo('undo',
 `<h2>收件箱</h2><div class="row"><span>◎　设计评审记录</span><button>归档</button></div><p role="status">1 项待整理</p>`,
 `body{background:#e3ecf7}.row{background:#f2f6ff;padding:1.1em .9em;border-radius:12px;margin:1.3em 0}button{font-size:.85em}p{font-size:.86em;color:#445472}.done .row{background:#212a3b;color:white}.done button{background:white;color:#232936}`,
 function(){$('button').onclick=()=>{const on=$('main').classList.toggle('done');$('span').textContent=on?'记录已归档':'◎　设计评审记录';$('button').textContent=on?'撤销':'归档';$('p').textContent=on?'收件箱为空':'1 项待整理'}})
demo('deck',
 ()=>`<div class="art">${window.ATLAS_ART.map((src,i)=>`<img alt="" src="${src}" ${i!==1?'hidden':''}>`).join('')}</div><div class="row"><button aria-label="上一项">←</button><output>Orbit　02 / 03</output><button aria-label="下一项">→</button></div>`,
 `body{background:#302a2a}main{background:#111;color:white}.art{display:grid;place-items:center;background:#ffb786;border-radius:14px;margin-bottom:1em;height:clamp(122px,55vh,270px);overflow:hidden}img{width:78%;height:100%;min-height:0;object-fit:contain}.row button{border-radius:32px;background:#3e3e3e;font-size:1.1em;padding:.5em .9em}output{font-size:.9em}`,
 function(){
  let idx=1
  all('button').forEach((b,i)=>b.onclick=()=>{
    idx=(idx+(i===1?1:2))%3;all('img').forEach((img,j)=>img.hidden=j!==idx)
    $('.art').style.background=['#c1caff','#ffb786','#525558'][idx]
    $('output').textContent=['Form','Orbit','Phase'][idx]+'　0'+(idx+1)+' / 03'
  })
 })
demo('bookmark',
 `<div class="poster">Field<br>Notes <i>✳</i></div><div class="row"><h2>山野手记</h2><button aria-pressed="false">☆ 收藏 28</button></div>`,
 `body{background:#f8e4e1}.poster{background:#ff9185;line-height:.96;letter-spacing:-.065em;font-size:clamp(40px,12vw,72px);font-weight:680;padding:.4em;border-radius:12px;margin-bottom:18px;color:#501c32}i{font-style:normal;float:right;color:#fff4c4}button{font-size:.84em;background:#faebee;color:#982140;border-radius:30px}button[aria-pressed=true]{background:#982140;color:white}`,
 function(){const btn=$('button');btn.onclick=()=>{const on=btn.getAttribute('aria-pressed')==='false';btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'★ 已收藏 29':'☆ 收藏 28'}})
demo('checklist',
 `<div class="row"><h2>发布前检查</h2><output>1 / 3</output></div><progress max="3" value="1" aria-label="完成进度"></progress><label><input type="checkbox" checked> 核对长标题</label><label><input type="checkbox"> 走一次键盘路径</label><label><input type="checkbox"> 测试移动端</label>`,
 `body{background:#dcf2e4}output{color:#207146;font-weight:bold}progress{height:13px;width:100%;margin:15px 0;accent-color:#168454}label{display:block;line-height:2.5}input{accent-color:#168454;width:18px;height:18px;vertical-align:middle}label:has(:checked){text-decoration:line-through;color:#62746b}`,
 function(){$('main').onchange=()=>{const done=all('input:checked').length;$('progress').value=done;$('output').textContent=done===3?'全部完成':done+' / 3'}})
demo('magnet',
 `<div><button><span>查看灵感　↗</span></button></div><output>靠近按钮，试试轻微吸附</output>`,
 `body{background-color:#23243b;background-image:radial-gradient(#ffffff22 1px,transparent 1px);background-size:18px 18px}main{background:none;box-shadow:none;text-align:center;color:white}button{padding:1em;color:#111;background:none;display:inline-block}span{display:block;padding:1em 1.75em;border-radius:45px;transition:translate .18s;background:#ccfa6b;box-shadow:0 0 45px #aeff472e;font-size:1.2em}output{display:block;font-size:.82em;color:#cdcfeb;margin-top:1.6em}`,
 function(){
   const btn=$('button')
   btn.onpointermove=e=>{
     if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion:reduce)').matches)return
     const r=btn.getBoundingClientRect()
     $('span').style.translate=(e.clientX-r.x-r.width/2)*.15+'px '+(e.clientY-r.y-r.height/2)*.2+'px'
   }
   btn.onpointerleave=()=>$('span').style.translate=''
   const ideas=['给主操作保留稳定的点击区域。','给触屏用户提供点按反馈。','允许用户减少动态效果。']
   let i=0;btn.onclick=()=>{$('output').textContent=ideas[i++%3]}
 })
demo('facet',
 `<h2>灵感归档</h2><nav><button aria-pressed="true">全部</button><button>平面</button><button>数字</button><button>影像</button></nav><div aria-live="polite"><p>01　字体排印</p><p>02　响应式网格</p><p>03　交互原型</p><small hidden>这个分类还没有项目，试试「全部」。</small></div>`,
 `body{background:#f3e9f8}nav{display:flex;flex-wrap:wrap;gap:.25em;margin:1em auto}button{font-size:.85em;padding:.5em .8em;border-radius:30px;color:#55376d;background:#f3effe}button[aria-pressed=true]{background:#643b98;color:white}p{border-top:1px solid #e9e4ee;padding:.75em 0}div{min-height:9em}`,
 function(){all('button').forEach((b,i)=>b.onclick=()=>{
   all('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
   all('p').forEach((row,k)=>row.hidden=i!==0&&[1,2,2][k]!==i)
   $('small').hidden=i!==3
 })})
