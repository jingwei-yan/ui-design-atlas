// Each block pairs a decision with real alternatives, observable states and references.
const BLOCKS = {}
function define(id, label, icon, role, choices, guidance, check, refs, fields) {
  BLOCKS[id] = { id, label, icon, role, choices:choices.split('/'), guidance, check, refs:refs.split(' '), fields }
}
define('nav','顶部导航','panel','让人知道自己在哪，能去哪里。','横向/胶囊/索引',
  ['栏目名称短、入口少时把链接摊开。','同级栏目频繁切换时，用底色标出当前项。','空间紧张或栏目较多时，折叠进目录，保留品牌入口。'],
  '窄屏能展开和收起目录。隐藏区块后不留下死链接。','period facet mode',{title:'Forma'})
define('hero','首屏介绍','layout','让访客用一句话判断这里是否适合自己。','图文分栏/居中/图像在左',
  ['一句主张配一张能说明它的主图，按钮指向下一步。','只传递一个结论时居中，删掉竞争视线的插图。','作品本身是证据时，让人先看图，再读解释。'],
  '首屏只有一个主操作。没有鼠标时也能抵达下一屏。','winter magnet compare',
  {title:'Design in\nMotion.',text:'用设计与代码，创造有生命力的数字体验。',action:'浏览作品'})
define('works','作品展示','grid','给访客足够的证据，判断作品是否匹配需求。','双列/清单/单列',
  ['并排比较视觉风格，统一图片比例和标题位置。','项目较多时，突出名称和领域，缩短纵向距离。','需要按顺序读案例时，让每项独占一行。'],
  '点开任一项目能读到细节。关闭后焦点回到原卡片。','deck compare bookmark',
  {title:'精选作品',rows:'Orbit|品牌视觉|用不同曲率的环形结构构建一组动态品牌标识。\nPhase|交互实验|把滚动速度映射到金属表面的反光强度。'})
define('about','关于介绍','user','交代身份、边界和协作方式，减少猜测。','左右对照/居中/引言',
  ['左侧用短标题定位问题，右侧给出事实。','文字少、需要停顿时用居中的窄版心。','提炼能代表立场的一句话，保留必要上下文。'],
  '去掉图像后，读者依然能说出你做什么、为谁做。','mode deck',
  {title:'关于工作室',text:'Forma 是一家独立设计工作室。我们和小团队一起，把产品想法做成可以亲手试用的原型。'})
define('features','核心功能','box','说明产品能替用户完成哪些具体工作。','并排/分行/重点突出',
  ['三项能力地位相近时用同等面积。','说明较长时每行介绍一项，方便扫读。','一项是核心卖点时，给它更多空间。'],
  '每一项都对应一个动作和一个结果，避免只写形容词。','checklist compare',
  {title:'团队如何协作',rows:'01 收集|把零散的反馈归到同一个项目。\n02 排序|按影响范围筛选本周要解决的问题。\n03 交付|用同一份清单核对上线结果。'})
define('plans','方案选择','columns','在做选择之前看清价格、差异和限制。','对比卡/逐行/重点突出',
  ['套餐少时，按相同顺序排列权益。','优先看价格时，让价格靠右对齐。','有明确目标受众时，突出第一个方案的适用条件。'],
  '切换方案只改变选中状态，金额和周期始终可见，不产生订单。','quantity period',
  {title:'选择计划',rows:'个人版|¥0 / 月|1 个工作区，适合独立项目。\n团队版|¥59 / 月|10 位协作者，支持版本管理。'})
define('faq','常见问题','help','解除行动前最后一个具体疑问。','折叠/首项展开/全展开',
  ['问题多而独立时，按需展开。','把最常被问到的问题直接回答。','内容短或需要打印时，全部展开便于查找。'],
  '键盘可以打开答案，窄屏下长文本自然换行。','facet mode',
  {title:'常见问题',rows:'可以先试用吗？|可以，选择个人版体验一个完整项目。\n如何迁移？|先导出工作区数据，再从新工作区导入。'})
define('metrics','关键指标','chart','帮助读者发现变化并确定接下来查什么。','数字卡/对齐列表/突出首项',
  ['并排展示同一统计窗口内的几个数值。','指标较多时，对齐单位和变化值。','只有一个核心指标时，把它放到第一行。'],
  '说明时间范围与单位。升降用文字或符号表达，不只用颜色。','period dimmer',
  {title:'本周概览',rows:'新增项目|128 个|较上周 +12%\n已交付|86 个|较上周 +6%\n等待确认|14 个|较上周 −3%'})
define('list','搜索列表','list','从多条记录中定位目标，并处理找不到的情况。','紧凑/卡片/编号',
  ['高频查找时提高一屏内的有效行数。','需要读摘要时，给每项更多留白。','顺序有意义时保留原始编号。'],
  '输入不存在的词可见空结果。清除搜索后恢复全部数据。','facet undo',
  {title:'近期项目',rows:'Orbit 品牌升级|等待确认\nPhase 动效实验|进行中\nLumen 数据看板|已交付'})
define('settings','偏好设置','sliders','让用户修改可逆的个人偏好。','开关/勾选/分组',
  ['二元偏好立即切换，保留文字标签。','多项可以独立选择时，使用复选框。','说明文字较长时，分区隔开选项。'],
  '可用空格切换，状态有文本回执。刷新后恢复演示初值。','mode dimmer',
  {title:'通知偏好',rows:'项目更新|项目状态发生变化时提醒我。\n每周摘要|每周一汇总上周交付。'})
define('contact','联系入口','mail','让访客看清联系地址，自主决定是否发送。','邮件链接/复制地址/起草邮件',
  ['用户熟悉邮件客户端时，直接唤起写信窗口。','跨设备或邮箱不确定时，给可复制的纯文本地址。','有必要了解需求时，先在本地整理一段留言。'],
  '邮箱始终可读。未发送时不显示发送成功。地址错误时给出修复提示。','commit magnet',
  {title:'一起做点什么？',text:'hello@example.com'})
define('widget','交互组件','box','验证一个真实操作是否符合当前任务。','居中/左文右图/右文左图',
  ['控件本身是主任务时给它独立空间。','首次使用需要说明时，先读提示再操作。','控件的形态已能说明用途时，先操作再读说明。'],
  '检查连续操作、键盘替代、范围边界和复位。演示值与业务数据分开。','quantity winter',
  {title:'交互示例',text:'试试这个控件。'})
const THEMES = [
  ['钴蓝','#3456ed','0deg','12px'],['石墨','#25282e','mono','2px'],['松绿','#097966','-78deg','16px'],
  ['朱红','#c64023','138deg','6px'],['紫罗兰','#7140d9','48deg','22px']
]
const TEMPLATES = {
  portfolio:{name:'个人作品集',who:'寻找设计合作的客户',goal:'看完代表作后联系工作室',blocks:['nav','hero','works','about','contact'],theme:0,focus:'hero'},
  product:{name:'产品落地页',who:'正在比较协作工具的团队',goal:'了解核心功能，选出合适的套餐',blocks:['nav','hero','features','plans','faq','contact'],theme:2,focus:'plans',
    edit:{nav:{title:'Layer'},hero:{title:'少开会，\n多交付。',text:'一个工作区，收集反馈、跟踪任务、核对交付。',action:'了解功能'},contact:{title:'还有疑问？'}}},
  dashboard:{name:'数据工作台',who:'每周复盘的项目负责人',goal:'查看交付概况，定位待确认项目',blocks:['nav','metrics','list','settings'],theme:1,focus:'metrics',edit:{nav:{title:'Studio Ops'}}},
  custom:{name:'自由组合',who:'首次到访的用户',goal:'读懂页面并完成一次操作',blocks:['hero'],theme:4,focus:'hero',edit:{hero:{title:'你的页面',text:'在右侧修改介绍，在左侧添加需要的区块。',action:'继续浏览'}}}
}
function block(kind,overrides={}) {
  return {key:kind,kind,variant:0,motion:true,hidden:false,ref:'',reason:'',...BLOCKS[kind].fields,...overrides}
}
function createProject(key) {
  const p=TEMPLATES[key]
  return {key,who:p.who,goal:p.goal,theme:p.theme,focus:p.focus,blocks:p.blocks.map(k=>block(k,p.edit?.[k]))}
}
