---
title: 我删了四个字符，测试就绿了？
date: 2026-12-30 17:00:22
section: productivity
description: 删掉 Python 示例开头的四个字符，失败数就归零了。拿六份 Markdown 文件试试，看看 doctest 到底执行了几条。
categories: 研发效率
tags: [Python, doctest, 技术写作, 自动化测试]
---

给两张照片按文件名排序，photo2.jpg 和 photo10.jpg，哪张在前面？

我把答案写反了。Python 提示有一条失败。后来我只删了行首三个大于号和一个空格，失败数就回到了零。

<!-- more -->

**复现环境**　Windows、PowerShell、Python 3.13.0。下面只用 Python 标准库。

<nav class="toc-inline" aria-label="文章目录"><a href="#顺序根本没变">文件名排序</a><a href="#三次对照">三次对照</a><a href="#放进-Markdown-里再跑一次">文件实测</a><a href="#漏了一条怎么办">检查执行数</a></nav>

## 顺序根本没变

这是给 Python 标准库 doctest 看的交互示例。第二行故意写成按编号大小排列。

```text
>>> sorted(['photo2.jpg', 'photo10.jpg'])
['photo2.jpg', 'photo10.jpg']
```

默认按字符串排序，前面五个字母相同，接下来比的是字符 1 和 2。所以 photo10.jpg 反而在前面。至于相册应不应该这么排，还得回去问做相册的人。

删掉 `>>>` 和紧跟着的空格后，第一行看起来仍然像一条 Python 命令。可是 doctest 靠这个提示符识别示例。少了它，这两行就成了说明文字。

## 三次对照

把下面这段粘贴进 PowerShell。它在内存里跑三次，第一轮会故意报错。

```powershell
@'
import doctest
cmd = ">>> sorted(['photo2.jpg', 'photo10.jpg'])"
ok = "['photo10.jpg', 'photo2.jpg']"
bad = "['photo2.jpg', 'photo10.jpg']"
for name, line, expected in [
    ("wrong", cmd, bad), ("missing", cmd[4:], ok),
    ("fixed", cmd, ok)]:
    t = doctest.DocTestParser().get_doctest(
        line + "\n" + expected + "\n", {}, name, "demo", 0)
    r = doctest.DocTestRunner().run(t)
    print(name, r.attempted, r.failed,
          "PASS" if r.attempted == 1 and not r.failed else "CHECK")
'@ | python -B -
```

| 情况 | 执行 | 失败 |
| --- | ---: | ---: |
| 提示符在，预期写反 | 1 | 1 |
| 预期改对，删去提示符 | 0 | 0 |
| 提示符和预期都正确 | 1 | 0 |

要看提示符的影响，比较最后两行。要看预期值的影响，比较首尾两行。这段演示把异常情况打印出来，没给 CI 设置退出码。

## 放进 Markdown 里再跑一次

上面的 `CHECK` 是我自己加的。换成 Python 自带的命令，它会怎么说？

我把开头那个写错答案的例子放进 `demo.md`，在预期输出和代码块结尾的三个反引号之间留了一行空白。只用自己检查过的示例来试，doctest 会执行里面的代码。

```powershell
python -m doctest -v demo.md
$LASTEXITCODE
```

第一次，执行一条，失败一条，退出码是 1。接下来只删掉行首的 `>>>` 和一个空格，那个写反的答案一字没动。再跑一次，末尾是这三行。

```text
0 tests in 1 item.
0 passed.
Test passed.
```

最后一行挺让人放心的。往上看两行，一条都没跑。

我又准备了几份副本。两条示例的版本里，第二个代码块算的是 `1 + 1`，预期输出是 `2`。

| 文件内容 | 执行 | 失败 | 退出码 |
| --- | ---: | ---: | ---: |
| 预期写反 | 1 | 1 | 1 |
| 只删提示符 | 0 | 0 | 0 |
| 排序写对 | 1 | 0 | 0 |
| 少了空行 | 1 | 1 | 1 |
| 两条都写对 | 2 | 0 | 0 |
| 排序缺提示符 | 1 | 0 | 0 |

第四行倒是有点意外。排序结果明明对了，怎么又报错了？翻了下输出，`Expected` 里还跟着三个反引号。没了空行，doctest 把 Markdown 代码块的结束标记也当成了程序该打印的东西。

## 漏了一条怎么办

最后一行更容易漏看。假如只要求至少跑一条，加法通过了，排序这条消失了也没人知道。

这份小文档里应该有两条示例，我就把这个数也写进检查。把下面的代码存成 `check_docs.py`，和 `demo.md` 放在一起，在这个目录执行 `python check_docs.py`。

```python
import doctest
import sys

r = doctest.testfile("demo.md", module_relative=False, encoding="utf-8")
print(r)
sys.exit(0 if r.attempted == 2 and r.failed == 0 else 1)
```

用这条规则再查最后两份副本，两条都执行的返回 0，只跑了加法的返回 1。以后有意增删示例时，记得把预期数量也改掉。数量对得上，仍有可能漏掉一条又多算了另一条。

如果项目已经用普通 Python 代码围栏写了很多教程，也可以挑一页，看看 [pytest-examples](https://github.com/pydantic/pytest-examples) 能发现多少。换工具之前先把两边各自认什么格式弄清楚。

[Python 3.13 的 doctest 文档](https://docs.python.org/3.13/library/doctest.html)讲了如何识别示例和核对输出。[Google 测试团队关于测试命名的文章](https://testing.googleblog.com/2014/10/testing-on-toilet-writing-descriptive.html)则提醒我，测试到底想确认哪种排序，名字里就该写清楚。
