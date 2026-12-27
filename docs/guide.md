# UI Atlas 使用与维护

[返回素材目录](../README.md) · [在线工作台](https://jingwei-yan.github.io/ui-design-atlas/) · [源码与出处](inventory.md)

[![UI Atlas 工作台，左侧安排页面顺序，中间实时预览，右侧比较布局和编辑内容](workbench.webp)](https://jingwei-yan.github.io/ui-design-atlas/)

## 第一次怎么用

1. 打开[设计方法](https://jingwei-yan.github.io/ui-design-atlas/#method)，点 **按任务选区块**。例如要让客户「看完项目并找到邮箱」，勾选「浏览具体项目」和「发起联系」，取消无关项。
2. 在「自由组合」调整顺序、修改文案。选中「作品展示」，用同一批内容比较双列、清单和单列。切到手机预览，检查长标题。
3. 找到合适的素材。点 **放进页面** 试用真实控件，或展开 **只作为设计参考** 把选择理由关联到某个区块。
4. 打开 **导出方案**，下载可离线打开的整页 HTML，或导出含任务、选型依据与验收项的 Markdown 设计说明。右侧 **获取区块代码** 可单独取用一个区块。

更多示例见[如何拆解一张页面](method.md)和[如何记录一个新案例](collect.md)。

## 素材从哪里来

页面、区块、演示代码与图形由本项目独立制作。部分控件的选题来自[夏夏的 AI 灵感](https://www.douyin.com/user/MS4wLjABAAAAd29J0Bva1df_-gI9b3PH5TrzluBkwX6e0olsYcZ1fSkEvjhRSdxnF-09W9apMRYx)的[公开笔记](https://github.com/xiaxia-motion/xiaxia-motion-library)。[清单](inventory.md)逐项链接对应主题，仓库未收录原项目的代码、截图、提示词或视频。

[QQ 音乐圣诞播放页观察](winter.md)提炼了节日氛围与常用操作的分工。演示使用原创星轨和抽象卡片，无音频、原图或品牌素材。

## 数据与运行

- 网站是静态应用，无需注册。方案、收藏与笔记保存在当前浏览器。清除网站数据或更换设备前，用 **方案管理 → 备份工作区** 下载 JSON。个人笔记不会自动进入公共仓库。
- 示例使用模拟数据。提交、套餐和设置只演示前端状态，页面中的邮箱及文案应在实际使用前替换。
- 下载仓库后可直接打开 `index.html`。如果已安装 Node.js、npm 和 Python 3，可在根目录运行 `npm start`，访问 [localhost:4180](http://127.0.0.1:4180/)。
- 维护目录和回归测试使用 Node.js 22、npm 与本机 Chrome。安装开发依赖后，从仓库根目录运行以下命令。

```sh
npm ci
npm run covers
npm test
```

`npm run covers` 从同一份示例代码生成 [独立页面](../examples/)、缩略图、Markdown 清单和 JSON 目录。GitHub Pages 直接发布 `main` 分支根目录。
