# 4 Python 语言基础

实际上，教材中已有详细的 Python 语言基础内容，覆盖了数据的输入、处理和输出。在笔记中重复这些内容并没有意义。本节将从 **Python 函数** 角度对 Python 语言基础作出进一步探讨。此外，本节将分享一些 Python 语言的技巧，它们可能在试卷中以陌生代码的形式出现。本节中会出现较多的超纲内容，对高考没有显著的用处，但有助于有一定基础的同学“拔尖”，在模拟考中争取更多的分数。

---

## 4.1 内置函数和类型

### 4.1.1 内置函数和类型说明

编写程序时，无需 `import` 便可直接使用 `print`、`len` 等内置函数。`int`、`float`、`str`、`list` 等是 Python 的内置类型。`int("123")` 写起来和调用函数一模一样，它的作用是由字符串 `"123"` 得到整数 `123`。

回顾数学中对于运算的定义。我们在复数集上定义了四则运算，在整数集上定义了取余等运算。在实数集上，数可以比较大小；但虚数没有大小之分。Python 的运算符与之类似，实际上是被它左右两边的数据类型定义的。也就是说，**运算符的具体实现和功能取决于它所作用的对象类型**。Python 先定义了整数、浮点数、字符串、列表等数据类型，再定义了它们的运算。这些运算符包括但不限于**算术运算符**（如 `+`、`-`、`*`、`/` 等），**比较运算符**（如 `==`、`<`、`>` 等）和**成员运算符**（`in`、`not in`）。请复习算术运算符和逻辑运算符（`not`、`and`、`or`）的**优先级**。

于是，我们定义字符串之间可以用加号（`+`）进行拼接操作，结果是按顺序连接后的新字符串；但字符串与整数、浮点数等其他类型不能直接相加：

```
>>> "abc" + "def"        # 两个字符串拼接
'abcdef'
>>> "abc" + "d" + "ef"   # 多次拼接结果相同
'abcdef'
>>> 1 + "ab"             # 数字与字符串相加会报错
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: unsupported operand type(s) for +: 'int' and 'str'
```

`input()` 的返回值是字符串。输出时情况复杂了一点，请留意下面两行 `print` 语句有什么不同。

> 【例题 4.1】 输入三个整数（每行一个），打印输出这三个数的和以及乘积。填写代码：
> ```python
> a, b, c = int(input()), int(input()), int(input())
> print("这三个数的和为", 【1】)
> print("这三个数的乘积为" + 【2】)
> ```
>
> **【例题解答】**
>
> 假如同学们两空分别填了 `a + b + c`、`a * b * c`，会发现和已经打印出来了，程序却报错了。第一行中传给 `print` 的有两个参数，各自输出即可。第二行中传给 `print` 的只有一个参数，得先把加法做完。字符串怎么和整数相加呢？因此【2】应填 `str(a * b * c)`。

同样，我们定义列表可以相加，得到的是它们的顺次拼接:

```
>>> [1, 2, 3] + [4] + [5, 6] + [] + [7, 8]
[1, 2, 3, 4, 5, 6, 7, 8]
```

定义字符串可以和整数 n 相乘，得到的是 n 遍重复的原字符串；但是字符串和字符串不可以相乘：

```
>>> "abc" * 3
'abcabcabc'
>>> 3 * "abc"
'abcabcabc'
>>> "abc" * "abc"
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: can't multiply sequence by non-int of type 'str'
```

定义列表可以和整数 n 相乘，得到的是 n 遍重复的原列表：

```
>>> [1, 2, 3] * 2
[1, 2, 3, 1, 2, 3]
```

对于整数和浮点数，我们定义了整除和取余。

先讨论整数。设 `b != 0`，将 `a / b` 的数学结果**向下取整**得到商 `q`，再用 `a - b * q` 求余数。余数非零时与**除数**同号。对负数向下取整和用 `int` 去掉小数部分可就不一样了。 <span style="font-size: smaller;">模拟考</span>

```python
# 负整数的整除向负无穷取整
print(-7 // 3)   # 输出 -3（数学商为-2.333，向下取整为-3）
print(7 // -3)   # 输出 -3（数学商为-2.333，向下取整仍为-3）

# 非零余数与除数同号
print(-7 % 3)    # 输出 2（因 -7 = (-3)*3 + 2）
print(7 % -3)    # 输出 -2（因 7 = (-3)*(-3) + (-2)）

# 浮点数运算结果仍为浮点型
print(7.5 // 2)  # 3.0，注意结果的类型
print(7.5 % 2)   # 输出 1.5（余数满足 7.5 = 3*2 + 1.5）
```

有浮点数参与时还要考虑精度问题。比如大家不妨上机试一下 `1.0 // 0.1`，看一看能否得到 `10.0`。

“大于、小于、等于”等比较运算符也是“人为定义”的。请自行复习**字符串按字典序比较大小**的规则、**列表比较大小**的规则等。

此外，Python 中内置，表示 “空” 或 “无” 的特殊对象是 `None`。它也是保留字。

### 4.1.2 `str`、`list`、`tuple`、`dict` 补充说明

我们知道，字符串 `str` 是**无法被修改子串**的：

```python
mystring = "ab123fg"
mystring[1] = "0"      # 单独执行，报 TypeError
mystring[2:5] = "cde"  # 同上
```

但列表 `list` 可以被修改元素或子序列，而且自带 `append()`、`pop()` 等修改方法：

```python
mylist = [1, 2, 3, 4]
mylist[0] = 0     # [0, 2, 3, 4]
mylist[1:3] = ["a", "b"]  # [0, 'a', 'b', 4]
mylist.append(5)  # [0, 'a', 'b', 4, 5]
mylist.pop(0)     # ['a', 'b', 4, 5]
mylist.pop()      # 默认去掉列表最后一项，得到 mylist 为 ['a', 'b', 4]
```

我们说列表是**可变的**，字符串是**不可变的**。大家很熟悉的整数、浮点数也都是不可变的。

此外，Python 中还有一种有序的、不可变的数据类型，叫做**元组**（`tuple`）。它同样支持索引和切片，以下三个操作单独尝试时都会报错。

```python
mytuple = (1, "a", [2,3], 4.5)
mytuple[0] = 0        # 报错 TypeError，元素不可修改
mytuple[1:3] = ("b", 5)  # 报错 TypeError，子序列不可修改
mytuple.append(6)     # 报错 AttributeError，无追加方法
```

请注意上面这个颇有意思的元组。`mytuple[2] = [2, 3, 4]` 不行，`mytuple[2].append(4)` 却是可以的！后者自始至终都没有把元组中第 3 个元素换掉，修改的只是这个列表中的内容。

同学们实际上早就接触过元组了。

```python
# 解包赋值
point = (10, 20)
x, y = point          # x=10, y=20

# 快速交换变量值（原理是右侧自动组包为元组）
a, b = 5, 7
a, b = b, a           # 右侧等价于 (b, a) 元组
```

在函数返回时，看似返回多个值的操作本质上是通过元组实现的：

```python
def calculate(a, b):
    return a + b, a * b, a - b  # 返回 (a+b, a*b, a-b) 的元组

sum_result, product_result, diff_result = calculate(3, 2)  # 5, 6, 1
```

需要注意的是，单元素元组必须添加逗号以区别普通括号表达式：

```python
singleton = (42,)     # 正确创建单元素元组
not_a_tuple = (42)    # 实际类型为 int
```

而对于字典 `dict`，我们已经知道它由**键值对**构成，它定义的 `in` 运算符判定特定字段是否存在于字典的**键**中。代码 `for i in mydict:` 遍历了字典所有的键。

字典的键要求**可哈希**（hashable）。例如，`(2, 3)` 可以作键，`[2, 3]` 不可以。上面的 `mytuple` 虽然是元组，但由于其中有一个列表，也不能作键。元组可哈希要求它的每一个元素均可哈希。

---

## 4.2 自定义函数 `def` <span style="font-size: smaller;">学考</span>

当内置函数无法满足特定需求时，可通过 `def` 关键字创建自定义函数。函数定义包含**名称**、**参数列表**和**函数体**。

函数支持返回 `return` 值（就如数学中的 $y=f(x)$ 或 $z=f(x, y)$），例如实现斐波那契数列的函数：

```python
def fibonacci(n):
    # 生成斐波那契数列前n项
    a, b = 0, 1
    result = []
    for i in range(n):
        result.append(a)
        a, b = b, a + b
    return result
```

也可以不返回任何具有意义的值（实际返回 `None`），而与环境进行交互，例如批量打印函数：

```python
def repeat_print(string, n):
    for _ in range(n):  # 下划线 _ 可以作为变量名，表示这个变量不会在后续（循环体中）被使用到
        print(string)
```

当然，也可以把上面两者结合起来：

```python
def fibonacci(n):
    # 生成斐波那契数列前n项
    a, b = 0, 1
    result = []
    for i in range(n):
        result.append(a)
        print("第", i + 1, "次运算的结果为", result)
        a, b = b, a + b
    return result
```

### 4.2.1 默认参数 <span style="font-size: smaller;">学考</span>

定义函数时，可为参数设定默认值，调用时若省略该参数则自动使用默认值。例如，计算商品价格打折后的金额：

```python
def calculate_price(price, discount=0.9):
    # 默认打9折，可传入其他折扣
    return price * discount

print(calculate_price(100))    # 输出 90.0（默认9折）
print(calculate_price(100, 0.8))  # 输出 80.0（8折）
```

在上面这样的形参表中，有默认值的位置参数要放在没有默认值的位置参数后面。默认值在执行 `def` 语句时求出。为什么我非要在这里交代一下时间呢？

```python
def record(x, a=[]):
    a.append(x)
    return a


print(record(1))
print(record(2))
```

第二次输出的是 `[1, 2]`。两次调用只执行过一次 `def` 语句，因而用的是同一个列表。假如每次都要用一个新的空列表，可以写成 `def record(x, a=None):`，在函数开头判断 `if a is None:`，再在这一分支内执行 `a = []`。

### 4.2.2 自定义函数处理函数外面的变量

不少同学看到函数中用到了函数外面的变量，就开始找 `global`。请大家找一找，下面哪一句非得用上 `global` 不可？

```python
a = [1, 2]


def f():
    a[0] = 3


def g():
    a = [4, 5]


f()
print(a)
g()
print(a)
```

两次输出均为 `[3, 2]`。`f` 中等号左边是 `a[0]`，要修改列表的第 1 个元素，当然得先找到这个列表。函数内部没有对 `a` 本身赋值，便到函数外面去找。`g` 中等号左边是 `a`，这下方便了，直接在函数内部定义一个局部变量 `a` 即可。

现在请同学们在 `g` 的第一行加上 `global a`，第二次输出才会变成 `[4, 5]`。至于 `f`，加与不加结果完全一样。

下面这道题稍有难度。`a` 和 `b` 谁发生了变化？

```python
def change(a, b):
    a, b = b, a
    a.append(3)


a, b = [1], [2]
change(a, b)
print(a, b)
```

很多同学在听到“函数内部的变量和外面的变量没有关系”以后就会将这道题做错。不妨把形参及函数体中的 `a`、`b` 全部改成 `x`、`y`。调用时相当于先做了 `x, y = a, b`，函数中又做了 `x, y = y, x`。于是执行 `x.append(3)` 时，`x` 和外面的 `b` 恰好指向同一个列表。输出为 `[1] [2, 3]`。

后面链表题目中经常要将一个二维列表和一个整数 `head` 一起传进函数。函数内部执行 `data[p][1] = q`，原表就已经改好了。执行 `head = q`，函数外面的头指针却没有改变。因此常常要在函数的最后 `return head`，外面再写一句 `head = insert(data, head, q)`。

### 4.2.3 `def` 的注释 <span style="font-size: smaller;">模拟考</span>

为增强代码可读性，可通过两种方式为函数添加注释：

1. **文档字符串（Docstring）**：用三引号包裹的字符串，说明函数功能、参数和返回值。例如：

```python
def fibonacci(n):
    """
    生成斐波那契数列前n项
    
    参数：
        n: 需要生成的项数（整数）
    返回值：
        list: 包含前n项的列表
    """
    a, b = 0, 1
    result = []
    for _ in range(n):
        result.append(a)
        a, b = b, a + b
    return result
```

2. **类型提示**：标注参数和返回值的类型。

```python
def calculate_price(price: float, discount: float = 0.9) -> float:
    """计算折扣后的价格"""
    return price * discount
```

为函数添加注释之后，如果使用 VS Code 等集成开发环境，在编写代码调用这些函数的时候会把这些注释显示出来，给编程提供方便。类型提示本身并不会替我们做类型转换，也不会在调用时自动检查类型。

---

## 4.3 让 Python 函数更像数学函数 <span style="font-size: smaller;">模拟考</span>

**提示：基础不是很好的同学不必阅读此部分。此部分主要针对基础较好的同学，希望他们在模拟考中快速认识陌生代码，从而争得满分。**

数学中定义了函数 $f(x)$ 以后，可以单独讨论 $f$ 的性质（如“二域四性”）。在 Python 中，`f` 和 `f(x)` 也大有区别。假设 `f` 是一个函数，`g = f` 是让 `g` 和 `f` 指向同一个函数，`g = f(x)` 则要先调用一次 `f`，再将返回值赋给 `g`。请看下面这个例子。

```python
def greet(name):
    return "Hello, " + name + "!"

say_hi = greet  # 将函数赋值给新变量（类似数学中 f=g）
print(say_hi("Alice"))  # 输出 "Hello, Alice!"（等价于 greet("Alice")）
```

更有意思的是，**函数本身还可以作为另一个函数的参数或返回值**。请特别注意下面调用 `f` 时传入的是 `cube` 还是 `cube(2)`。

```python
# 计算 2g(x)，至于 g 是什么函数，调用时再说
def cube(t):  # 返回 t 的立方
    return t ** 3

def f(g, x):
    return 2 * g(x)

result = f(cube, 2)  # 2 * cube(2)
print(result)  # 输出 16
```

函数返回另一个函数的示例如下：

```python
# 示例：函数返回另一个函数（类似数学中的“函数生成器”）
def create_multiplier(n):
    def multiplier(x):
        return x * n
    return multiplier

double = create_multiplier(2)  # 生成一个“乘以2”的函数
print(double(5))  # 输出 10
```

上述知识为模拟考中时常出现的 `lambda`、`map` 等陌生代码做出了充足的准备。

### 4.3.1 匿名函数 `lambda`

`lambda` 用于快速定义**临时小函数**，语法如 `lambda 参数: 表达式`。

**类比**：数学中定义 $f(x)=x^2$，其中的 $f$ 可以直接写成 `lambda x: x**2` （也可以写成 `lambda t: t**2`），无需完整地通过 `def` 来定义。  

```python
# 示例：定义平方函数
square = lambda x: x**2  # （等价于 def square(x): return x**2）
print(square(3))  # 输出 9
```

`lambda` 后面冒号的右边只能是一个表达式，当然也可以是后面要介绍的条件表达式。

### 4.3.2 `map` 函数

用 `map(f, a)` 可以将 `f` 逐个作用于 `a` 中的元素。在 Python 3 中得到的是一个**迭代器**。需要结果时可以用 `for` 循环逐个取出，也可以用 `list` 一次取完。

```python
# a~z 中的小写字母转换成相应的大写字母
def to_upper(ch):
    return chr(ord(ch) - 32)

result = map(to_upper, ["a", "b", "c"])
print(list(result))  # 输出 ['A', 'B', 'C']
print(list(result))  # []，上一句中已经取完了

# 示例 2：配合 lambda 计算平方（模拟考典型题）
numbers = [1, 2, 3]
squares = map(lambda x: x**2, numbers)
print(list(squares))  # 输出 [1, 4, 9]
```

掌握上述知识后，可以再次回顾在做 OJ 时常用的代码块 `list(map(int, input().split()))` 具体的意思。

> 【例题 4.2】 若 `data = [2, 3, 4]`，写出以下代码的输出：

```python
func = lambda x: "偶数" if x % 2 == 0 else "奇数"  # 对“三元表达式”的详解见后文
print(list(map(func, data)))
```
【例题解答】 将 2、3、4 依次代入 `func`，得 `['偶数', '奇数', '偶数']`。

> 【例题 4.3】 写出以下代码的输出：

```python
actions = [lambda x: x + 1, lambda x: x * 2]
result = actions[1](5)
print(result)
```

【例题解答】 `actions[1]` 恰好是列表中的第 2 个函数，因此结果为 10。

---

## 4.4 简洁表达式技巧

### 4.4.1 条件表达式（三元表达式）

对于分段函数 $f(x)$，若 $x>0$ 时取 $x+1$，其余情况下取 0，可以直接写成 `x + 1 if x > 0 else 0`。

```python
num = 5
if num % 2 == 0:
    tag = "偶数"
else:
    tag = "奇数"

# 三元表达式简化版
tag = "偶数" if num % 2 == 0 else "奇数"

# 示例 2：取两数较大值
a, b = 7, 5
max_value = a if a > b else b  # 结果为 7
```

### 4.4.2 列表推导式

请同学们比较 `[x if x > 0 else 0 for x in a]` 与 `[x for x in a if x > 0]`。前者把非正数换成了 0，后者索性不要了，因而这两个列表的长度都可能不一样。

```python
# 将 0~4 各数的平方依次加入列表
squares = []
for i in range(5):
    squares.append(i**2)

# 列表推导式简化版
squares = [i**2 for i in range(5)]  # 输出 [0, 1, 4, 9, 16]

# 示例 2：筛选正数（结合条件判断）
numbers = [3, -1, 4, -5]
positive = [x for x in numbers if x > 0]  # 输出 [3, 4]
```

---

## 4.5 编程解决简单问题 <span style="font-size: smaller;">学考</span>

学考的简单编程大题，需要配合日常练习，“稳、准、狠”地拿下。选考中还要读懂信息系统中智能终端的程序（详见 **第 7 节**）。

> 【例题 4.4】 输入一个正整数，输出它的各位数字之和。如输入 2026，输出 10。

假如我一上来就写 `n = int(input())`，接下来恐怕得不断地除以 10 取余数了。请注意题目中要相加的是哪几个数。输入的时候，Python 已经替我们将这 4 个数字按次序放在字符串中了！

```python
s = input()
total = 0
for ch in s:
    total += int(ch)
print(total)
```

如果题目已经替大家写好了 `n = int(input())`，也大可不必和出题老师赌气。可以用 `for ch in str(n):`，也可以在 `while n > 0:` 中先 `total += n % 10`，再 `n //= 10`。这两种写法中，2、0、2、6 相加的先后次序有什么不同？

---

## 4.6 转义字符、r 字符串、格式化字符串 <span style="font-size: smaller;">模拟考</span>

在 Python 中，字符串处理支持**转义字符**，用于表示特殊符号或不可见字符。以反斜杠 `\` 开头实现特定功能：

```python
# 常见转义字符
print("换行符：第一行\n第二行")          # \n 换行
print("双引号：\"Hello\"")             # \" 保留双引号
print("反斜杠本身：C:\\User\\file")     # \\ 表示单个反斜杠
```

当需要**禁用转义**时，可在字符串前添加 `r` 或 `R` 声明为原始字符串，常用于正则表达式或文件路径：

```python
# 原始字符串保持反斜杠字面意义
path = r"C:\User\data\new_folder"  # 无需双写反斜杠
print(path)  # 输出 C:\User\data\new_folder
```

字符串格式化提供**动态插入变量**的能力，推荐使用 **f-字符串**，以 `f` 或 `F` 开头，用 `{}` 包裹变量或表达式：

```python
# f-string 基本用法
name = "Alice"
age = 25
print(f"{name}今年{age}岁")  # 输出 Alice今年25岁

# 支持表达式和格式控制
price = 19.99
print(f"总价：{price * 3:.2f}元")  # 总价：59.97元（保留两位小数）

# 多行 f-string（注意每行需单独添加 f 前缀）
message = (
    f"姓名：{name}\n"
    f"年龄：{age}\n"
    f"余额：{price:.1f}元"
)
```

另外，**`%` 运算符**是传统的字符串格式化工具，通过占位符将变量嵌入字符串。基本语法为 `"格式化字符串" % (变量)`，其中占位符以 `%` 开头表示数据类型：

```python
# 基础用法：单变量
name = "Bob"
print("Hello, %s!" % name)  # 输出 Hello, Bob!（%s 表示字符串）

age = 30
print("年龄：%d 岁" % age)   # 输出 年龄：30 岁（%d 表示整数）

price = 9.988
print("价格：%.2f 元" % price)  # 输出 价格：9.99 元（%.2f 保留两位小数）
```

多变量需按顺序传入**元组**，占位符与变量一一对应：

```python
# 多变量按顺序匹配
x, y = 5, 7
print("%d + %d = %d" % (x, y, x+y))  # 输出 5 + 7 = 12

# 混合类型示例
user_info = ("Alice", 25, 160.51)
print("姓名：%s，年龄：%d，身高：%.1fcm" % user_info)  
# 输出 姓名：Alice，年龄：25，身高：160.5cm
```

常见占位符：

  - `%s`：字符串（自动将非字符串转为字符串）
  - `%d`：整数
  - `%f` 表示浮点数，如 `%.3f` 保留三位小数
  - `%%`：表示百分号本身（转义）

---

## “Python 语言基础”总结

1. `"3" + "4"`、`3 + 4`、`[3] + [4]` 显然是三道不同的题。读到运算符时，先确认两边的数据类型，尤其是 `input()` 得到的字符串。
2. 整数除法的商向下取整。要是记不清负数取余的规则，就用**被除数减去除数与商的乘积**。
3. 元组不可变，其中的列表却可以变。字典的键必须可哈希。
4. 看函数内部的赋值语句，分清楚等号左边究竟是 `a` 还是 `a[i]`。读函数调用语句时，分清楚传进去的是函数 `f` 还是函数值 `f(x)`。
5. 碰到 `lambda`、列表推导式等陌生代码，不妨把它们分别还原成自己熟悉的 `def`、`for` 语句。
