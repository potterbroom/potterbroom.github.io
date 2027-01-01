---
title: SQL 从 5 条减到 1 条，怎么少了一篇文章？
date: 2027-01-01 21:51:23
cover: /images/covers/sql-missing-row.svg
cover_alt: 四条记录中，最后一条没有匹配的作者
description: 在 SQLite 中比较逐条查询、内连接与左连接，看看作者 ID 为空时，哪种写法能保留全部四篇文章。
section: productivity
categories: 研发效率
tags: [Python, SQLite, SQL, 性能分析, 回归测试]
summary: 四篇文章里有一篇没写作者。两条查询同样只查一次，为什么一条返回三篇，另一条返回四篇？
---

假设让 AI 帮我改一个文章列表。原来取四篇文章，要查五次数据库。现在查一次就够了。

有个问题。第四篇去哪儿了？

<!-- more -->

这是个用虚构数据写的小实验，和本站实际用的 Hexo 没关系。脚本在 Python 3.13.0、SQLite 3.45.3 下跑过。它只数查询、比结果，没有测响应速度，也没让某个模型生成改动。

## 先把第四篇写进预期

文章 1、2 都是 Lin 写的。第 3 篇是 Bo 写的。第 4 篇没署名，作者 ID 为空。产品要求很简单，作者名可以空，文章得在，顺序按文章 ID 升序。

先把四行预期写死，三种写法都跟它比。这样不用假定旧代码一定正确。

## 跑一次，再看少了谁

在 PowerShell 里整段粘贴。只用 Python 标准库，退出时关闭内存数据库。

```powershell
@'
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE author(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE post(id INTEGER PRIMARY KEY, aid INTEGER);
INSERT INTO author VALUES(1,'Lin'),(2,'Bo');
INSERT INTO post VALUES(1,1),(2,1),(3,2),(4,NULL);
""")
def check(mode):
    log = []
    db.set_trace_callback(log.append)
    if mode == "loop":
        rows = []
        for pid, aid in db.execute("SELECT id,aid FROM post ORDER BY id"):
            r = db.execute("SELECT name FROM author WHERE id=?", (aid,)).fetchone()
            rows.append((pid, r[0] if r else None))
    else:
        join = {"left":"LEFT JOIN","inner":"JOIN"}[mode]
        rows = list(db.execute(f"SELECT p.id,a.name FROM post p {join} author a ON p.aid=a.id ORDER BY p.id"))
    db.set_trace_callback(None)
    print(mode, len(log), len(rows), rows == expected)
    return rows
expected = [(1,"Lin"),(2,"Lin"),(3,"Bo"),(4,None)]
try:
    a, b, c = [check(m) for m in ("loop","inner","left")]
    assert a == c == expected and b != expected
finally:
    db.close()
'@ | python -
```

这次运行的输出如下。

```text
loop 5 4 True
inner 1 3 False
left 1 4 True
```

第一列是方案，接下来是 SQL 条数、列表长度、整份结果是否符合预期。

逐条查先读文章，再给每篇查一遍作者。第四次没查到作者，Python 仍会补上一个 None。内连接只留下匹配成功的组合，第 4 篇就在这里没了。换成左连接，左表的记录留下，右表没匹配上的列填空。

还有个坑。假如在左连接后面加上 `WHERE a.name IS NOT NULL`，第 4 篇又会消失。验收里要留着这篇没署名的文章，光看代码里写了 LEFT JOIN 也不够。

## 少查四次，页面能快多少

这次还没测。SQLite 和 Python 在同一个进程里，少发四条语句，省下的时间跟调用远程数据库完全不同。SQLite 官网甚至专门写了篇文章，解释它自己的页面为什么能接受很多小查询。

下一轮先把下面三件事记下来。

| 待验证项 | 怎么改输入 | 要记的结果 |
| --- | --- | --- |
| 关联缺失 | 第 4 篇填一个不存在的作者 ID | 是否仍有 4 篇，作者名是否为空 |
| 同名作者 | 两个不同作者都叫 Lin，查询多返回作者 ID | 文章 ID 顺序、作者 ID 是否对应，是否意外合并 |
| 列表变长 | 分别生成 10、100、1000 篇 | SQL 条数、结果差集、预热后耗时中位数和 P95 |

计时前关掉跟踪回调，把取出全部结果的时间也算进去。若要写远端服务耗时，需要在有代表性的环境里另外测。现在这组数字能说明的是，查一次数据库的两个版本里，只有一个把四篇文章都拿回来了。

## 参考资料

- [SQLite 怎样处理连接和空值](https://www.sqlite.org/lang_select.html)
- [Python sqlite3 的语句跟踪回调](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.set_trace_callback)
- [PlanetScale 的 N+1 示例](https://planetscale.com/blog/what-is-n-1-query-problem-and-how-to-solve-it)
- [SQLite 对多次小查询的解释](https://www.sqlite.org/np1queryprob.html)
