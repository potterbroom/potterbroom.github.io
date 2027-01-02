---
title: 元旦这周，周报怎么只算了四天？
date: 2027-01-02 21:23:40
cover: /images/covers/iso-week-year.svg
cover_alt: 跨年那一周，12 月的四天和 1 月的三天同属 2026 年第 53 周
section: productivity
categories: 研发效率
tags: [Python, ISO 8601, 日期处理, 回归测试]
summary: 八条记录一条没少，周报却把元旦那三天塞进了一个根本不存在的星期。
description: 用 Python 重现跨年周报分组错误，看看 1 月初和 12 月底的日期分别去了哪儿，再用两组固定日期检查修复结果。
---

假设从 12 月 28 日开始，每天发一篇文章。到 1 月 4 日，周一，发完第八篇，顺手看了眼上周的统计。

上周只发了四篇？

翻回列表，元旦那篇还在，周六、周日的也都在。再看周报，底下多了一行，叫 `2027-W53`。

<!-- more -->

## 2027 年有第 53 周吗？

拿这八天做了个小实验。一天一条记录，按周分组。特意多放了下一个周一，看看新的一周从哪天开始算。

| 周报分组 | 实际日期 | 条数 |
| --- | --- | ---: |
| 2026-W53 | 12 月 28 日至 31 日 | 4 |
| 2027-W53 | 1 月 1 日至 3 日 | 3 |
| 2027-W01 | 1 月 4 日 | 1 |

四加三加一，八条。只核对总数的话，这个测试就过了。

我让 Python 算了一下，2027 年第 53 周的周一是哪天。

```pycon
>>> from datetime import date
>>> date.fromisocalendar(2027, 53, 1)
Traceback (most recent call last):
  ...
ValueError: Invalid week: 53
```

按 ISO 周历，2027 年压根没有第 53 周。那这行是谁拼出来的？

## 两个数字，分别取都对

问题出在这行分组代码。

```python
key = (d.year, d.isocalendar().week)
```

拿元旦当天试一下。以下示例用 Python 3.13.0。

```pycon
>>> d = date(2027, 1, 1)
>>> d.year
2027
>>> d.isocalendar()
datetime.IsoCalendarDate(year=2026, week=53, weekday=5)
```

左边拿了日历上的 2027，右边拿了 **2026 年的第 53 周**。拼起来就是刚才那个查不到的星期。

判断这周归哪一年，看周四就行。ISO 周从周一开始，包含当年第一个周四的那周算第一周。元旦是周五，往前一天是 2026 年 12 月 31 日，所以这整个星期都归 2026 年。到 1 月 4 日才轮到 2027 年第一周。

Python 已经把周所属的年份算出来了。取周号时，把旁边的年份一起拿走就行。

```python
year, week, _ = d.isocalendar()
key = (year, week)
```

## 再试一次，换成 12 月底

只测元旦，很容易想到给 1 月初加个特殊判断。换一张日历就知道这招不够用。

2024 年 12 月 30 日是周一，周四是 2025 年 1 月 2 日。12 月最后两天已经算进了 2025 年第一周。旧写法却把它们塞到了 **2024 年第一周**。

这个错误更难发现。2024 年确实有第一周。如果拉一整年的数据，年末那两条记录就跟年初的混在一起了。

| 从周一开始，连续八天 | 旧写法每组条数 | 改完以后 |
| --- | --- | --- |
| 2026-12-28 起 | 4、3、1 | 7、1 |
| 2024-12-30 起 | 2、5、1 | 7、1 |

## 在 PowerShell 里跑一遍

下面整段可以直接粘贴。只用 Python 标准库，日期写死，不用改系统时间。最后检查每一组的年份、周号和条数。想看看测试能不能拦住原来的错误，把 `iso[year, week]` 改成 `iso[d.year, week]` 再跑一次。

```powershell
@'
from collections import Counter
from datetime import date, timedelta

def check(start, expected):
    mixed, iso = Counter(), Counter()
    for offset in range(8):
        d = start + timedelta(days=offset)
        year, week, _ = d.isocalendar()
        mixed[d.year, week] += 1
        iso[year, week] += 1
    print(start, "mixed", dict(mixed))
    print(start, "ISO  ", dict(iso))
    if dict(iso) != expected:
        raise ValueError(iso)

check(date(2026, 12, 28), {(2026, 53): 7, (2027, 1): 1})
check(date(2024, 12, 30), {(2025, 1): 7, (2025, 2): 1})
'@ | python -
```

两次输出里，修正后的分组分别是

```text
2026-12-28 ISO   {(2026, 53): 7, (2027, 1): 1}
2024-12-30 ISO   {(2025, 1): 7, (2025, 2): 1}
```

这次只测了按 ISO 周统计的日期。手里如果是 UTC 时间戳，先按业务时区换算到当地日期。团队习惯从周日开始算，或者财务有自己的周历，也得另定规则。

至于报表上那行标题，我会把「2026 年第 53 周」后面补上「12 月 28 日至 1 月 3 日」。省得下次看到一月份的文章归在去年，还得再翻一遍日历。

## 参考

- [Python 文档中的 isocalendar](https://docs.python.org/3/library/datetime.html#datetime.date.isocalendar) 和 [fromisocalendar](https://docs.python.org/3/library/datetime.html#datetime.date.fromisocalendar)
- [GOV.UK Pay 团队遇到的跨年问题](https://technology.blog.gov.uk/2021/03/24/how-we-fixed-a-strange-week-year-bug/)，同一个日期在不同地区设置下显示出了不同的年份。
