---
title: Agent 昨晚没跑完，今天从哪一步接？
date: 2027-01-01 10:33:03
section: workflows
categories: 工作流
tags: [Agent, 长周期任务, Harness 工程, Playwright]
study: true
cover: /images/covers/agent-handoff.svg
summary: 拿这次首页星图做个交接。下次打开工程，先检查哪条能亲手验证的结果？
description: 拿这次首页星图做个交接。下次打开工程，先检查哪条能亲手验证的结果？
---

「首页星图已完成，剩下的明天继续。」

要是拿到这么一句交接，我得先把首页从头点一遍。谁知道「完成」指的是图画出来了，还是连手机上的按钮都试过了。

<!-- more -->

这次改博客，正好有一份可以拿来交接的东西。

## 把上一次说过的话当线索

[LongHorizon-Harness](https://arxiv.org/abs/2608.01964) 把长任务拆成三份活。有人维护进度和下一步，有人拿着这一轮需要的材料去执行，还有人只读检查现场。执行者可以告诉检查者去哪看，最后记进进度的内容要经过核实。

放在个人项目里，用一份短文件也能借到这个思路。

<figure class="study"><div><span>图 01</span><strong class="figtitle">一轮只交接一个能复核的结果</strong></div><div class="three"><div class="shot"><b>安排</b><div><i>改 Git 节点</i>连续点两次仍选中</div></div><div class="shot"><b>执行</b><div><i>改完脚本</i>报出文件和入口</div></div><div class="shot"><b>复核</b><div><i>重开首页</i>查按钮状态和面板链接</div></div></div><figcaption>检查不过就留在待办里。示意图只借用了论文的分工。</figcaption></figure>

## 这回有哪几条能打勾

星图的数据放在 `source/_data/star-map.json`。本地预览时，用 Chrome 和 Playwright，在 320、390、767、768、1024、1280、1536 像素七个窗口宽度下，逐个选中五个按钮，再按回车。

这组检查里，只有一个按钮保持选中，面板的熟练度和数据文件一致，第一篇文章的纵坐标也没变。九个入口都能在本地打开。这是桌面浏览器调整视口得到的结果，手机真机还没测。

下面是把检查缩到最小的一条。已有 Playwright 测试工程的话，把 `baseURL` 指向带星图的本地站点，再放进测试文件。

```js
import { test, expect } from '@playwright/test';

test('第二次选择 Git，详情仍然保留', async ({ page }) => {
  await page.goto('/');
  const git = page.getByRole('button', { name: /^Git/ });
  await git.click();
  await git.press('Enter');
  await expect(git).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#skill-git')).toBeVisible();
  await expect(page.locator('#skill-git a').first())
    .toHaveAttribute('href', '/posts/git-range-diff/');
});
```

## 下一轮只发这一段

```text
先别改代码。打开本地首页，按上面的用例复查 Git。
如果首页没有星图，先核对当前分支、构建时间和预览目录。
如果检查失败，记下实际值和预期值，停在第一处差异。
如果通过，核对移动端标签是否遮住其他按钮。
最后只记录亲眼验证的结果，标出没有测过的环境。
```

还有个小细节。每次交接附上工作区状态和启动方式。只留一个提交号，接手的人未必能拿到尚未提交的模板。只留一个端口，也可能连到昨天的预览。

这次实测的是首页交互，没有跑完整的论文框架，也没做通宵续跑的对照。真正交给 Agent 连跑几晚之前，我更愿意先把「看到什么才算完成」这句话写明白。

[项目页 · Manage、Execute、Audit](https://lh-harness.pages.dev/)
