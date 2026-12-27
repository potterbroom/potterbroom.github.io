# Potterbroom 的博客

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

首页展示最新一篇文章，其余文章按日期排列。点击首页的「技术笔记」或「生活随笔」可直接筛选。分类中包含生活、随笔、旅行、读书的文章自动归入生活随笔，其他归入技术笔记。也可以在文章开头的两个分隔线之间加上 `section: life` 或 `section: tech` 手动指定，原始分类和标签保留。

首页默认图片是黑白服务器机柜。需要替换某篇文章的封面时，把图片放到 `source/images/`，再在文章开头加入 `cover: /images/文件名.jpg` 和 `cover_alt: 图片说明`。首页和分类页模板在 `tools/templates/`，交互动效由本地托管的 Motion 提供。
