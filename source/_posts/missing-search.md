---
title: 消失的搜索按钮
date: 2026-12-28 13:02:58
updated: 2026-12-29 16:08:01
section: productivity
description: 手机上的搜索按钮去哪儿了？把窗口从 767 像素拉到 768 像素，整排导航又回来了。
categories: 研发效率
tags: [AI 编程, Hexo, Playwright, 回归测试]
---

搭这个博客时，遇到过一个小毛病。电脑上能搜到《你好，世界》，换到手机上，连「搜索」两个字都找不到了。

<!-- more -->

**先说结果**　搜索功能一直能用。小屏下导航被收起来了，能展开它的按钮也让我藏了。下面的故障截图来自本地副本，线上已经修复。

**复现环境**　Hexo 8.1.2、NexT Muse、Chrome 和 Playwright。用本地副本打开首页，先把窗口调到 390 像素。文末的测试用到了 Playwright 的 `page` 对象。

<nav class="toc-inline" aria-label="文章目录"><a href="#差一个像素">定位断点</a><a href="#测试从哪一步开始？">回归测试</a></nav>

要是当时有人跟我说「搜索测过了，没问题」，我大概会请他把浏览器窗口拖窄一点。

后来读到 Simon Willison 写的 [First run the tests](https://simonwillison.net/guides/agentic-engineering-patterns/first-run-the-tests/)。他习惯让编程助手动手前先跑一遍测试。我想起这个消失的按钮，决定拿它试试。毕竟「搜得到文章」和「能点到搜索」听起来几乎是一回事。

## 差一个像素

这次用的是博客的本地副本。我在浏览器加载样式表时，临时拿掉了导航栏上的一条样式，重现之前的症状。下面是 Chrome 窗口宽度设为 390 像素时的页头。

![模拟故障时，博客标题下方的导航栏只剩一行空白](/posts/missing-search/nav-before.png)

标题下面空出了一整行。用 Playwright 找「搜索」链接，能找到一个。让它点一下，等到超时，报错说元素不可见。

有意思的是，在同一个窗口里按下 `Ctrl + K`，搜索框就弹出来了。输入「你好」，点开《你好，世界》，再点站名回到首页，一路都通。

我又试了两个相邻的宽度。767 像素，还是空白。768 像素，整排导航回来了。

这下可以先把搜索脚本放一边了。打开 NexT 的样式表，搜 `767px`，就能看到这几行。这里只摘出跟问题有关的部分。

```css
@media (max-width: 767px) {
  .site-nav {
    visibility: hidden;
  }
}
```

NexT 在小屏幕上默认收起导航，等读者点菜单再展开。这个博客改版时，我想把几个栏目直接排成一行，就把展开菜单的按钮也藏了。少了下面这条样式，原本收起来的导航就没人能打开了。

```css
.header .site-nav {
  visibility: visible;
}
```

把它放回去，还是刚才那个 390 像素的窗口。

![恢复样式后，首页、归档、分类、标签、关于和搜索重新出现在页头](/posts/missing-search/nav-after.png)

## 测试从哪一步开始？

假如测试的第一步是按 `Ctrl + K`，这次改动前后，结果都会是通过。拿着手机的读者可没这个快捷键。

所以我想留在回归测试里的，恰好是最容易被省掉的第一步。

```js
await page.locator('.menu-item-search a').click();
await page.locator('.search-input').fill('你好');
await page.locator('.search-result-list a[href*="hello-world"]')
  .first().click();
await page.waitForURL('**/posts/hello-world/**');
```

这一段从已经打开的首页开始跑。拿掉那条样式时，390 和 767 像素都卡在第一行，768 和 1536 像素顺利通过。恢复样式后，四个宽度下都能从导航点进去，搜到文章，再回到首页。

至于先跑测试能省几分钟，这次没法算。故障是我特意放进去的，答案我事先就知道。

倒是下次再请 AI 修页面，我知道该怎么开口了。

> 先别改代码。把窗口调到 390 像素，从首页点「搜索」，打开《你好，世界》。告诉我，你卡在哪一步？
