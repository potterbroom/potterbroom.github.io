---
title: Agent 压缩完上下文，还记得哪条要求？
date: 2027-01-01 10:33:07
section: trends
categories: 技术前沿
tags: [Agent, 上下文压缩, CompAct-Bench]
study: true
cover: /images/covers/agent-compaction.svg
summary: 压缩得越晚，搜资料和写代码的成绩竟然朝两个方向走。差别可能藏在对话框外面。
description: 压缩得越晚，搜资料和写代码的成绩竟然朝两个方向走。差别可能藏在对话框外面。
---

我给首页星图留了两条要求。

一条是「点 Git，右边切换到 Git」。另一条是「再点一次，别把选中状态取消了」。

<!-- more -->

要是交接时只剩下「已经做好节点切换」，下一轮接手的人会测第二次点击吗？

[CompAct-Bench](https://arxiv.org/abs/2611.25673) 里我最想看的就是这个问题。它没有给一段摘要打文笔分，而是把摘要交还给干活的模型，让它往下做。

## 先挑一条跑通过的记录

假设一次任务走了 40 步。在第 10、20 或 30 步停下来，把此前的对话和工具输出压短，再让执行模型接着跑。这是理解实验的简化例子，论文按进度分组，也控制了各组原轨迹的长度分布。

这里有两个容易看串的数。**50%** 指走到了原轨迹的一半。**10%** 才是主实验里希望保留下来的字符比例。每份压缩结果拿去独立续跑三次，取平均成绩。

<figure class="study"><div><span>图 01</span><strong class="figtitle">越晚压缩，两类任务走向相反</strong></div><div style="display:grid;grid-template-columns:3.2em 1fr 1fr;gap:12px;font-size:15px;font-variant-numeric:tabular-nums;align-items:center"><b>进度</b><b>搜索</b><b>写代码</b><b>25%</b><div>52.9%<div style="background:#e8e7e3"><i style="display:block;height:9px;width:52.9%;background:#222"></i></div></div><div>64.0%<div style="background:#e8e7e3"><i style="display:block;height:9px;width:64.0%;background:#fa591b"></i></div></div><b>50%</b><div>42.6%<div style="background:#e8e7e3"><i style="display:block;height:9px;width:42.6%;background:#222"></i></div></div><div>72.7%<div style="background:#e8e7e3"><i style="display:block;height:9px;width:72.7%;background:#fa591b"></i></div></div><b>75%</b><div>34.6%<div style="background:#e8e7e3"><i style="display:block;height:9px;width:34.6%;background:#222"></i></div></div><div>86.1%<div style="background:#e8e7e3"><i style="display:block;height:9px;width:86.1%;background:#fa591b"></i></div></div></div><figcaption>按原轨迹进度设置压缩点。两列都是压缩后续做的平均成绩，刻度从 0 到 100%。数据来自 CompAct-Bench 图 2 及对应正文。</figcaption></figure>

搜索从 52.9% 掉到 34.6%，写代码从 64.0% 升到 86.1%。再看办公类任务，最高点出现在中间。想统一规定「等快结束了再压缩」，光这三组结果就很难说通。

## 刚才查到的那句话，存在哪儿了

比如要写一篇版本更新的文章。我看了五页文档，只有第四页说这项功能还得手动打开。摘要要是只保留「已经支持」，文章里最有用的半句话就没了。浏览器历史也许还在，但下一轮得先知道有必要回去翻。

换成改首页，按钮已经写进模板，重复点击时提前返回的判断也在脚本里。就算交接只写了一句话，下一轮还有机会读文件、再点两次。

这是我对差异的一种解释。实验没有逐条标注哪句用户要求最常丢，代码组后半程也可能恰好剩下较少的工作。不能拿图里的两条趋势证明原因。

## 给下一轮留一条能查的记录

我会把「已完成节点切换」改成下面这句。

> 打开首页，连续点两次 Git。第二次点完，Git 仍然选中，面板里还有「两版提交怎么比」。再按 Tab，焦点应该能走到下一个技能。

搜资料时也照这个思路，留原文链接、定位到小节，再记下那条会改变结论的限制。篇幅很短，但接手的人知道从哪一步开始怀疑。

如果任务真的停了，可以顺着看[怎么从断点继续](/posts/agent-handoff/)。

[论文全文 · 实验设置、图 2 与分任务结果](https://arxiv.org/pdf/2611.25673)　2026 年 11 月 19 日首次提交。
