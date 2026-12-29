---
title: Agent 说搜到了，我按了下回车
date: 2026-12-29 21:08:32
section: trends
study: true
description: Agent 做长周期任务时，怎么发现上次改好的功能又坏了？用博客搜索复现一次，再看 LoopsBench 怎么验收。
categories: 技术前沿
tags: [AI 编程, Agent, Playwright, 回归测试, LoopsBench]
---

在这个博客里搜「你好」，能找到《你好，世界》。我把搜索里的一行代码拿掉，再搜一遍，还是能找到。

<!-- more -->

然后我按了下回车，打开的是《消失的搜索按钮》。

要是我给编程 Agent 留的验收条件只有「能搜到《你好，世界》」，这两次它都可以交差。

<nav class="toc-inline" aria-label="文章目录"><a href="#看起来差不多的两次搜索">搜索对照</a><a href="#换个对话，谁还记得上次改了什么">接续执行</a><a href="#下次我会把这几行留在仓库里">交接与验收</a></nav>

## 看起来差不多的两次搜索

这次拿的是博客已经发布过的[静态版本 7891eca](https://github.com/potterbroom/potterbroom.github.io/commit/7891ecaef2b6653587e81cc59cb8309c1bc40e40)。用 Playwright 在本地打开首页，点搜索，输入「你好」，等结果出现后直接回车。第二遍只在浏览器收到的脚本里去掉这一行。

```js
matches.sort((a,b) => b.rank - a.rank || b.relevance - a.relevance);
```

<figure class="study"><div><span>图 01</span><strong class="figtitle">都搜到了，回车打开的却是两篇文章</strong></div><div class="two"><div class="shot"><b>A　保留排序</b><button class="zoom" aria-label="放大保留排序截图"><img src="/posts/agent-search/ranked.png" alt="保留排序时有两条结果，第一条是《你好，世界》" width="780" height="944"></button><div><i>回车 ↵</i>你好，世界</div></div><div class="shot"><b>B　去掉排序</b><button class="zoom" aria-label="放大去掉排序截图"><img src="/posts/agent-search/unsorted.png" alt="去掉排序时有两条结果，第一条是《消失的搜索按钮》" width="780" height="944"></button><div><i>回车 ↵</i>消失的搜索按钮</div></div></div><figcaption>同一份索引、同一个关键词。截图取自 390 像素宽的本地副本，点图可放大。</figcaption></figure>

Chrome 窗口宽度分别设成 390 和 1366 像素，两边结果一样。线上保留了排序。本文也提到了「你好」，现在去搜，结果会比截图里多。

《消失的搜索按钮》开头就提到了《你好，世界》，所以搜「你好」能找到两篇。恰好在这一版索引里，写搜索按钮的那篇排在前面。拿掉排序，页面照着索引顺序列结果。回车打开第一条，倒是很忠实。

这个问题还有点麻烦。哪天索引顺序换了，哪怕有人删了排序，这个测试也可能照样通过。所以要把它留在项目里，我会专门准备两条测试数据，把只在正文里命中的那条放在前面。

## 换个对话，谁还记得上次改了什么

假设我分三天让 Agent 改搜索。第一天让标题命中的文章排前面，第二天加回车跳转，第三天给每条结果加摘要。

到了第三天，我大概只会说一句「摘要太长了，再短点」。难道每回都得把前两天的需求重新说一遍？

读 [LoopsBench 这篇预印本](https://arxiv.org/abs/2608.00267v2)时，我觉得最值得借用的是它处理旧测试的办法。作者把一件大活拆成有先后依赖的小任务。前面的功能做完，后面的测试才逐步放出来。**已经过了的测试还得接着跑。** 后面改坏了前面的功能，最后交卷时照样扣分。[论文第 2.4 节和附录 G](https://arxiv.org/html/2608.00267v2)

<figure class="study"><div><span>图 02</span><strong class="figtitle">第三天改摘要，还要跑哪几项？</strong></div><table class="matrix"><thead><tr><th>验收项</th><th>第一天</th><th>第二天</th><th>第三天</th></tr></thead><tbody><tr><th scope="row">标题优先</th><td class="new">新增</td><td class="again">重测</td><td class="again">重测</td></tr><tr><th scope="row">回车跳转</th><td class="na">—</td><td class="new">新增</td><td class="again">重测</td></tr><tr><th scope="row">摘要长度</th><td class="na">—</td><td class="na">—</td><td class="new">新增</td></tr></tbody></table><figcaption>用本站搜索举例。第三天加了一项新测试，之前的两项也要通过。</figcaption></figure>

那让 Agent 多接着干几轮，有用吗？

在论文的 112 个任务里，用 Opus 4.7 搭配 Claude Code，把没做完的部分整理出来、再交给 Agent 接着做，整项任务通过率从 16.96% 提到了 25%。换算一下，从 19 项到了 28 项。多做完了 9 项，另有 84 项没全部通过。[论文表 2](https://arxiv.org/html/2608.00267v2#S3.T2)

<figure class="study"><div><span>图 03</span><strong class="figtitle">允许接着做，多完成了 9 项</strong></div><div class="two numbers"><div><label>不接续 · 16.96%</label><b>19 <small>/ 112 项</small></b><div class="grid" aria-hidden="true"><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i style="background:var(--ink)"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div><div><label>接续执行 · 25%</label><b>28 <small>/ 112 项</small></b><div class="grid" aria-hidden="true"><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i style="background:var(--orange)"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></div><figcaption>每格代表一项任务。深色或橙色表示整项通过，灰色表示未全部通过。数量由 <a href="https://arxiv.org/html/2608.00267v2">LoopsBench 表 2</a> 的通过率换算，方格顺序不对应具体任务。</figcaption></figure>

这里得分开看。论文测的是一套继续执行的办法，没证明那 84 项都栽在旧功能上。前面博客的小实验也只测了验收条件，故障是人为加的，没让两个 Agent 比赛写代码。

## 下次我会把这几行留在仓库里

假设今天改的是搜索摘要，下面这段可以直接放进交给 Agent 的任务说明。

> 先跑一遍现有搜索测试，记下哪些已经失败。<br>
> 准备两条都含「你好」的数据。第一条只在正文里出现，第二条标题叫《你好，世界》。<br>
> 从首页打开搜索，输入「你好」。确认两条都在，标题命中的排第一。不要点结果，直接按回车，检查地址是不是 `/posts/hello-world/`。<br>
> 改完摘要再跑一次。交接时写清楚测试命令、实际打开的地址，没跑的项目单列。

要是项目已经用上了 Playwright，最后几步可以写成这样。这里沿用本站的选择器，前提是已经打开首页并载入那两条测试数据。

```js
await page.locator('.menu-item-search a').click();
const input = page.locator('.search-input');
await input.fill('你好');

const hits = page.locator('.search-result-list a');
await expect(hits).toHaveCount(2);
await expect(hits.first()).toHaveAttribute('href', '/posts/hello-world/');
await input.press('Enter');
await expect(page).toHaveURL(/\/posts\/hello-world\/$/);
```

如果下一次我又改了主意，想让回车打开完整的搜索页，那就连这条测试一起改。总不能需求早换了，还让 Agent 照着上礼拜的意思把新功能修回去。

实验环境为 Windows、Chrome 159、Playwright 1.62.1。上面的代码是方便移植的断言示例。想看论文如何安排任务和测试，可以从 [微软开源的 LoopsBench](https://github.com/microsoft/Loopsbench) 里的 `tasks` 目录看起。
