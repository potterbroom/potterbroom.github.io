---
title: 木勺掉了，机器人知道自己手里是空的吗？
date: 2026-12-29 21:08:31
section: trends
study: true
description: 木勺掉回台面后，机器人怎么改计划？读 Physical Intelligence 的 π₁ 报告，看看 6 分 53 秒量的是什么。
categories: 技术前沿
tags: [具身智能, 机器人, π₁, VLA]
---

Physical Intelligence 的 π₁ 报告里，有张图讲的是一把掉了的木勺。

<!-- more -->

机器人要把木勺放进黑色的厨具筒。勺子从右边的夹爪里滑了，掉回台面。两只手都是空的。

接下来要是照原计划走，机械臂完全可以伸到筒口，松开夹爪，再收回来。动作做得挺完整，勺子还在桌上。

[论文图 9](https://www.pi.website/download/pi1.pdf#page=11) 给出的这次实机记录里，π₁ 发现勺子掉了，判断上一步没完成，决定先把它捡回来。

<figure class="study"><div><span>图 01</span><strong class="figtitle">勺子掉了，原来的计划得改</strong></div><div class="three"><div class="panel"><img width="250" height="250" alt="夹爪握着橙色木勺" src="/posts/pi1-robot/spoon-1.svg"><div><b><em>01</em>抓住勺柄</b><p>目标是把木勺放进厨具筒。</p></div></div><div class="panel"><img width="250" height="250" alt="木勺已在台面，夹爪是空的" src="/posts/pi1-robot/spoon-2.svg"><div><b><em>02</em>勺子滑落</b><p>夹爪空了，勺子还在台面上。</p></div></div><div class="panel"><img width="250" height="250" alt="夹爪对准桌上的勺柄准备重新抓取" src="/posts/pi1-robot/spoon-3.svg"><div><b><em>03</em>重新对准</b><p>暂缓放入，先把勺子捡回来。</p></div></div></div><figcaption>据 <a href="https://www.pi.website/download/pi1.pdf#page=11">π₁ 报告图 9</a> 绘制的动作示意。橙色代表木勺，最后一格画的是下一步打算。</figcaption></figure>

同一张图里还有个更有意思的例子。机器人正准备关柜门，却发现装草莓果酱的罐子还横躺在台面上。现在关门，等会儿还得再开。它把收罐子这件事提到了前面。

前一个例子是手滑了，后一个例子里，柜门本来可以关得好好的。

<nav class="toc-inline" aria-label="文章目录"><a href="#关柜门之前，先看一眼桌上">动作与计划</a><a href="#6-分-53-秒，计的是谁的时？">6 分 53 秒</a><a href="#再给它十把勺子呢？">再试十次</a></nav>

## 关柜门之前，先看一眼桌上

看机器人收东西，很容易盯着夹爪，看它能不能夹稳，会不会打翻瓶瓶罐罐。果酱罐这个例子倒是让我多了个问题。

**就算这一步能做成，现在该做吗？**

π₁ 是个视觉、语言和动作模型。团队把机器人动作和图像、视频、文字放在一起做预训练。落到执行上，有两件事得同时顾着。[团队介绍](https://www.pi.website/blog/pi1)

一件是记住活儿干到哪了。柜门开没开，哪只手里有东西，刚才说要收进去的罐子现在在哪。新画面和记忆对不上，就得改记忆，必要时连计划一起改。另一件是管好接下来几秒钟的动作，比如手怎么靠近罐子，夹爪跟罐子接触了没有。

这两件事不用等着对方。论文给过一组运行节奏，任务层每隔 1 到 2 秒更新一次，动作层的推理大约每 250 毫秒一次，更细的控制指令发得还要快。要是手每挪一点都得等整套厨房收纳计划重新想一遍，勺子恐怕早掉了。[论文第 3 节](https://www.pi.website/download/pi1.pdf#page=7)

<figure class="study"><div><span>图 02</span><strong class="figtitle">同样两秒钟，机器人要想几次？</strong></div><div class="rate"><b>任务层 · 先做什么</b><span>每 1 至 2 秒</span></div><div class="ticks " aria-hidden="true"><i style="left:0%"></i><i style="left:50%"></i><i style="left:100%"></i></div><div class="rate"><b>动作层 · 手怎么动</b><span>约每 250 毫秒</span></div><div class="ticks fast" aria-hidden="true"><i style="left:0%"></i><i style="left:12.5%"></i><i style="left:25%"></i><i style="left:37.5%"></i><i style="left:50%"></i><i style="left:62.5%"></i><i style="left:75%"></i><i style="left:87.5%"></i><i style="left:100%"></i></div><div class="ruler"><span>0 秒</span><span>1 秒</span><span>2 秒</span></div><figcaption>竖线表示更新时刻。图中任务层取每秒更新一次作示例，动作层在这段间隔里可以更新四次。底层控制频率更高，图中省略。</figcaption></figure>

## 6 分 53 秒，计的是谁的时？

[12 月 16 日的发布文章](https://www.pi.website/blog/pi1)里，团队把上一代 π₀.₇ 的 39 秒和 π₁ 的接近 7 分钟放在了一起。很容易顺手读成「机器人现在能连续干 7 分钟了」。

先看计时方法。研究人员让熟练的操作员远程操纵同一台机器人，记下做完一件活需要多久。这个时间用来给任务排长短。再看模型在不同长度的任务上能做到哪一步。

<figure class="study"><div><span>图 03</span><strong class="figtitle">这把尺子量的是人做完任务要多久</strong></div><div class="rate"><b>π₀.₇</b><strong>39 秒</strong></div><div class="bar"><i style="width:9.443099273607748%"></i></div><div class="rate"><b>π₁</b><strong>6 分 53 秒</strong></div><div class="bar hot"><i style="width:100%"></i></div><figcaption>两条线从零起算，按秒数等比例绘制。这是按熟练操作员遥操作用时折算的任务时长指标，无法据此推断机器人能连续运行多久。数据见 <a href="https://www.pi.website/download/pi1.pdf#page=9">报告图 7</a>。</figcaption></figure>

比如论文图 8 里有一项，把沥水架上晾干的餐具收起来。人遥操作要花 22 分钟，图上标了 71 个操作步骤，π₁ 在这项任务上的平均进度是 47%。你不知道它到底收好了几个碗，也不能据此说每做 100 次就有 47 次能把餐具全收完。[论文图 8](https://www.pi.website/download/pi1.pdf#page=10)

再回到 6 分 53 秒。这个数是团队根据一批任务的表现拟合出来的。读到这里，我在报告旁边打了个问号。

- 第 4 节先把「做完超过一半的步骤」算作有实质进展，再看达到这个标准的概率在哪个任务长度降到 50%。
- 图 7 和第 5.1 节的说明，写的却是拟合出来的任务进度达到 50%。

这两个口径有区别。假设做了十次，每次恰好做完一半，平均进度是 50%，可一次都没超过一半。只看这几段文字，我没法确认团队最终计算时用的是哪一种。能确定的是，**6 分 53 秒说的是人遥操作所需的任务时长，不能由此推出机器人有一半的机会把整件事做完。** [对照论文第 4 节、图 7 和第 5.1 节](https://www.pi.website/download/pi1.pdf#page=8)

<figure class="study"><div><span>图 04</span><strong class="figtitle">平均进度一样，能做完几次？</strong></div><div class="choices" role="group" aria-label="切换假设情形"><button aria-pressed="true">每次都做一半</button><button aria-pressed="false">五次做完，五次没动</button></div><div class="ex"><span><span class="column"><i style="height:50%"></i></span>50%</span><span><span class="column"><i style="height:50%"></i></span>50%</span><span><span class="column"><i style="height:50%"></i></span>50%</span><span><span class="column"><i style="height:50%"></i></span>50%</span><span><span class="column"><i style="height:50%"></i></span>50%</span><span><span class="column"><i style="height:50%"></i></span>50%</span><span><span class="column"><i style="height:50%"></i></span>50%</span><span><span class="column"><i style="height:50%"></i></span>50%</span><span><span class="column"><i style="height:50%"></i></span>50%</span><span><span class="column"><i style="height:50%"></i></span>50%</span></div><div class="meters three"><div>平均进度<b>50%</b></div><div>超过一半<b id="over">0 次</b></div><div>全部做完<b id="all">0 次</b></div></div><p id="explain" aria-live="polite">每次刚好做了一半。没有一次超过一半，也没有一次做完。</p><figcaption>点上面的按钮切换。每根柱子是一次尝试，虚线是 50% 进度。这两组都是为说明口径设计的假设数据。</figcaption></figure>

## 再给它十把勺子呢？

要是能补看一组实验，我想看同一台机器人在同一个厨房收十次木勺。把勺子掉回台面的那几次单独拎出来，看看有几次它自己发现了，有几次捡起来又掉了，最后有几次勺子确实进了筒，中间有没有人伸手帮忙。

图 9 让我知道它有过这样的应对。至于我敢不敢把一厨房的餐具交给它，我想先看掉勺子那几次的录像，尤其是没捡回来的那几次。
