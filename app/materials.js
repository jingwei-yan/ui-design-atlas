// Catalog records describe decisions. Examples are implemented separately in demos.js.
const upstream='https://github.com/xiaxia-motion/xiaxia-motion-library'
const home='https://jingwei-yan.github.io/ui-design-atlas/'
const records=[]
// A numerical ID selects one public topic. Other sources supply their own metadata.
function record(id,name,role,summary,use,avoid,test,ref={}){
  const {context=false,keywords='',...source}=typeof ref==='number'?{
    label:'夏夏的AI灵感 · 第 '+ref+' 期',
    url:upstream+'/blob/a590b582de05919e67b2dfc776f3226585b7d307/notes/note-'+String(ref).padStart(2,'0')+'.md'
  }:ref
  const group=context?'情境体验':'交互控件'
  records.push({id,name,role,summary,use,avoid,test,source,keywords,group,widget:true})
}
record('winter','冬夜星轨','节日彩蛋','保留原有控件，只给内容封面增加一层可以关闭的节日氛围。','播放、阅读或回顾页有稳定的视觉区域时，把内容缩略图挂在轨道上。色温响应内容，操作位置保持不变。','支付、登录、紧急提醒和信息密集的工具页优先交给主任务。不要用闪光覆盖文字，也不要根据配色推断专属活动。','在日常、冰蓝与暖金之间切换。进度和控制位置应当保持不变。暂停和系统减少动态效果时，粒子停止移动。',{
  context:true,keywords:'圣诞 QQ音乐 播放页 彩蛋 飘雪 节日 封面 动效',
  label:'QQ 音乐圣诞播放页',study:'winter.md',
  url:'https://github.com/jingwei-yan/ui-design-atlas/blob/main/docs/winter.md',
  observation:'截图中，QQ 音乐把冰蓝树形、盘绕光带、小卡片和顶端音符集中在封面区域，播放进度与操作按钮仍在下方。这里借鉴视觉区与操作区的分工，用原创轨道和抽象图卡演示。截图不能说明歌曲触发规则或实际渲染技术。'
})
record('compare','前后对照','内容比较','沿同一条分界线观察视觉处理前后的差别。','两个版本的内容与视角一致，只有材质、色调或标注发生变化时，允许用户逐步揭开。','构图不同或两侧都需要阅读长文时，改为并排。','拖到两端应能分别看清两版，方向键也能调整。',7)
record('period','周期切换','导航切换','在同一张图里对比不同时间范围。','看的是同一个指标，变化的只有日期范围。选中状态、单位和图表同时更新。','跨页面跳转或需要回退历史时，用链接。','切换周、月，检查数字、时间口径和柱形一起变化。',18)
record('quantity','有界步进器','精确输入','把允许的范围放在加减操作附近。','购物数量、协作席位等小范围整数，明确告知上下限。','范围很大时增加直接输入，避免用户不停点按。','连续减到下限再加到上限。越界方向禁用，合计同步变化。',38)
record('commit','提交与重试','状态反馈','在同一位置呈现待提交、等待、失败与完成。','提交涉及等待时立即禁用重复操作。失败说明能否重试，保留已经写好的内容。','任务耗时很长时应后台执行，并允许离开页面后回来查看。','模拟一次失败，检查内容是否保留，再重试并确认完成。',30)
record('dimmer','光线调节','连续输入','拖动滑块时同时看到数值和它带来的视觉变化。','亮度、强度等连续参数，拖动先预览，松手后再提交到外部服务。','只有三四个合法档位时，展示具体选项。','切到两个端点，数值仍要可见。键盘 Home 和 End 到达边界。',33)
record('mode','阅读模式','偏好设置','用一次操作改变阅读环境，文字同步报告当前状态。','偏好立即生效，用户能以同样的操作撤销它。','需要审批或另按保存才生效时，用表单并明确提交。','用空格切换两次，核对开关、说明与底色都回到原状。',26)
record('undo','归档与撤销','状态反馈','让低风险整理操作立即完成，同时保留反悔入口。','归档、移出列表等可逆操作。撤销时恢复原来的位置。','删除账户、转账等高后果操作需要单独确认。','归档后用键盘撤销，条目原位恢复，焦点可继续移动。',8)
record('deck','焦点画廊','内容浏览','一次突出一个对象，保留顺序和前后入口。','多个项目之间存在叙事顺序，允许手动翻看。','用户需要同时比价或寻找特定记录时，用并排卡片或清单。','从最后一张回到第一张，标题、图片、序号必须一致。',23)
record('bookmark','收藏回执','状态反馈','用图标填充与短文字一起告诉用户是否收藏。','用户稍后还要找回内容，开关有明确的两种状态。','一次性提交不要使用可反复切换的心形或星标。','连续点击两次，计数和状态回到初始值。只改变演示数据。',35)
record('checklist','步骤进度','进度反馈','让完成比例来自实际勾选的条目。','材料收集、入门清单等步骤数已知且允许回退的任务。','不知道任务总量时，用阶段说明，避免伪造百分比。','全部勾选，再反选一项，进度和完成提示同步回退。',27)
record('magnet','指针吸附','主操作','指针靠近时轻微移动按钮表面，保持点击热区稳定。','作品集或活动页只有一个重点入口时，引导视线靠近。','高频工具栏、相邻按钮和危险操作使用稳定位置。','移开指针恢复原位，触摸或键盘仍能触发。减少动态效果时关闭位移。',1)
record('facet','分组筛选','内容检索','用少数互斥的标签缩小列表，随时回到全部结果。','类别有限，读者需要确认每个条件会留下哪些结果。','多条件可以同时成立时，使用复选框并允许清除。','选中没有项目的分类，再点全部。列表应完整恢复。',6)
const pages=Object.entries(TEMPLATES).filter(([k])=>k!=='custom').map(([id,t])=>({
  id:'page-'+id,template:id,name:t.name,role:'完整流程',group:'页面模板',summary:t.goal,
  use:t.who+'。页面顺序为 '+t.blocks.map(k=>BLOCKS[k].label).join(' → ')+'。',
  avoid:'先替换样例内容，删掉与任务无关的区块。模板里没有真实后台。',test:'检查用户能否完成「'+t.goal+'」，并说明最后一步如何判断成功。'
}))
const sections=Object.values(BLOCKS).filter(b=>b.id!=='widget').map(b=>({
  id:'part-'+b.id,section:b.id,name:b.label,role:'三种布局',group:'页面区块',summary:b.role,
  use:b.choices.map((c,i)=>c+' · '+b.guidance[i]).join('\n'),
  avoid:'区块没有直接服务于页面任务时，先试着移除它。',test:b.check
}))
const db={entries:[...records,...sections,...pages]}
const roleOf=e=>e.group
const byId=new Map(db.entries.map(e=>[e.id,e]))
const itemURL=e=>home+'#case/'+e.id
const sourceURL=e=>e.source?.url||''
