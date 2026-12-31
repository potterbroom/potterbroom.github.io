# kyle 的博客

[阅读博客](https://potterbroom.github.io/) · [文章归档](https://potterbroom.github.io/archives/) · [订阅](https://potterbroom.github.io/atom.xml)

使用 Hexo 和 NexT Muse 搭建。源码保存在 main，静态网站发布到 gh-pages 根目录。

## 在 Windows 上写文章

1. 双击 **1-新建文章.cmd**，输入标题。记事本打开后，在第二个 `---` 下方写正文，保存为原来的 Markdown 文件。
2. 双击 **2-本地预览.cmd**，浏览器会打开 http://127.0.0.1:4000/ 。保持窗口开启，改完文章保存并刷新页面即可。看完按 Ctrl+C 关闭预览。
3. 双击 **3-发布并备份.cmd**，脚本会重新生成网站，并将源码与网页一同推送至 GitHub。等待 Pages 更新后再刷新线上页面。

main 是公开分支。放进 source/_posts 的文章和附图会随下一次发布公开。私密草稿请放在 source/_drafts，本项目会忽略此目录，草稿需自行留存备份。

## 写作示例

```markdown
---
title: 第一次写技术笔记
date: 2026-12-27 20:00:00
categories: 技术
tags: [Hexo, 笔记]
---

把希望显示在首页的引言写在这里。

<!-- more -->

后面是正文。把配图放进与文章同名的文件夹，再这样引用图片。

{% asset_img lake.jpg 湖面 %}
```

[编辑开篇](source/_posts/hello-world.md) · [编辑关于我](source/about/index.md) · [自定义样式](source/journal.css)

## 在新电脑恢复项目

安装 Node.js 24 LTS 和 Git，登录有仓库写入权限的 GitHub 账号。克隆本仓库的 main 分支，在项目根目录运行 `npm ci`，再运行 `npm run server`。

- 新建文章可运行 `npm run new -- "文章标题"`。
- 新建草稿可运行 `npm run draft -- "草稿标题"`。用 `npm run server -- --draft` 预览草稿，正式发布前用 `npx hexo publish "草稿文件名（不含扩展名）"` 转为文章。
- `npm run build` 只生成本地网页。请勿直接编辑 public。
- `npm run deploy` 会提交站点源码并同步两个分支。若推送失败，先检查本地提交及远端更新，解决冲突后重试，避免强制推送。


## 栏目与封面

首页按日期倒序排列，每篇使用 16:9 封面、日期、栏目、完整标题和最多两行摘要。标签放在文章页和标签页。文章里有两个或更多二级标题时，会从标题生成目录，无需手写目录链接。在文章开头的两个分隔线之间加入 `section: tech` 即可指定栏目，原始分类和标签保留。未指定时根据 categories 匹配，未命中归入 AI 开发。

| 栏目 | section | 适合的内容 |
| --- | --- | --- |
| 技术前沿 | trends | 新技术和趋势观察 |
| AI 开发 | tech | 编程助手、开发与测试实践 |
| 技能库 | skills | 技能使用与实测 |
| 工作流 | workflows | 可复现的操作流程 |
| 开源精选 | opensource | 开源项目介绍 |
| 研发效率 | productivity | 自动化工具与个人效率 |
| 生活随笔 | life | 生活、阅读与旅行 |

[技能库](https://potterbroom.github.io/skills/)和[工作流](https://potterbroom.github.io/workflows/)会列出相应栏目的文章。想增加可复制的推荐条目时，在 `tools/catalog.json` 中参照现有条目的字段添加，使用唯一的英文 id。重启预览，检查条目、搜索跳转和指令复制。目录里的推荐资料独立于博客文章，不影响文章数量。

首页摘要优先使用 `summary`，建议写 35 到 42 个字。未填写时依次取 `description`、摘要分隔线前的内容或正文。缺少封面时显示黑白服务器机柜。需要替换某篇文章的封面时，把图片放到 `source/images/`，再在文章开头加入 `cover: /images/文件名.jpg` 和 `cover_alt: 图片说明`。首页和分类页模板在 `tools/templates/`，交互动效由本地托管的 Motion 提供。

## 发布前检查

- 新文章的 `section` 决定首页和栏目归属。建议 `categories` 使用上表里的同名中文栏目，跨主题的内容用 `tags` 补充。标签页自动统计篇数。保留原文章路径，避免旧链接失效。
- 文章开头到 `<!-- more -->` 的内容用于首页摘要。`description` 可单独写成搜索摘要。正文有实质更新时填写 `updated`，跨日修改会在文章页显示日期。
- 维护技能或工作流时，写好 `requires`（适用工具和前置条件）、`replace`（读者要替换的示例值）和 `prompt`（复制内容）。需要附实测文章时，同时填写 `case` 与 `caseTitle`。改完 `tools/catalog.json` 后重启预览。
- 搜索索引由 `scripts/journal.js` 生成，排序和键盘操作在 `source/journal-search.js`。升级 NexT 时检查其 `_third-party/index.njk` 中的搜索模板路径。用「你好」核对标题优先，用「先复现」核对技能卡片跳转，再试方向键、回车、Esc 和无结果提示。
- 在 390、767、768 像素宽度下从首页点开搜索，检查目录、代码块横向滚动和图片显示。确保「第一次来」及关于页推荐的案例仍能打开。
