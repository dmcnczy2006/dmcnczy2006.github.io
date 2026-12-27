# 5 Python 应用

必修一、必修二教材中对很多 Python 的应用作了讲解，具体有 `pandas`、`jieba`、`matplotlib`、`re`、`flask` 和 `sqlite3` 等。这些 Python 库使得“编程解决问题”不只是简单的字符串输入与输出，而可以**以图表、数据库，乃至网页界面、硬件与现实的交互形式呈现**，大大拓宽了“编程解决问题”的有效范围。本节主要介绍 `pandas`、`jieba`、`matplotlib`、`re` 和 `PIL.Image` 库的相关内容。`pandas` 和 `matplotlib` 需要重点掌握，余下的库了解即可。考虑到大家对“信息系统”这一大块的重点需求，与信息系统关联较强的 `flask`、`sqlite3` 将在“信息系统与应用”部分再行介绍。

下文用到 `pd` 和 `plt` 的地方，默认已执行以下两行代码。

```python
import pandas as pd
import matplotlib.pyplot as plt
```

---

## 5.1 `pandas` —— 数据表分析工具包

### 5.1.0 类及其属性和方法

`a.append(1)` 和 `b.append(1)` 调用的是同一个列表类中的方法。请问 Python 是如何知道究竟要往哪个列表的末尾添加 1 的？

我想通过一个例子向同学们简单介绍一下 Python 中的**类**（class）。假设我们要在电脑中存储全年级同学的成绩。每一位同学都有姓名、成绩，都可以根据成绩评定等级。至于姓名叫什么，成绩是几分，各人自然有所不同。

我们不妨定义一个 `Student` 类，把每一位同学作为这个类的一个**实例**。

```python
class Student:
    # 类属性（所有学生共享）
    school = "第一中学"
    
    def __init__(self, name, score):
        # 实例属性（每个学生独有）
        self.name = name
        self.score = score
    
    # 实例方法
    def get_grade(self):
        if self.score >= 90:
            return "优秀"
        elif self.score >= 60:
            return "合格"
        return "不合格"


stu1 = Student("张三", 85)  # 创建类的实例（对象）
print(stu1.name)          # 获取属性："张三"
print(stu1.get_grade())   # 调用方法："合格"
print(stu1.school)        # 获取类属性："第一中学"
```

调用 `Student("张三", 85)` 时，`__init__` 负责给刚刚创建的对象设置姓名和成绩。`school` 是类属性，`name` 和 `score` 是实例属性。再看 `stu1.get_grade()`，乍看之下没有参数，实际上相当于 `Student.get_grade(stu1)`。于是 `self.score` 就是张三的成绩了。开头的问题也就迎刃而解了。

### 5.1.1 `Series` 和 `DataFrame` 的属性

`pandas` 中有两个类需要大家熟悉。一维的 `Series` 可以理解为一列带有索引的数据，二维的 `DataFrame` 可以理解为一张有行索引和列名的表。以下例子中，`values` 取出数据，`index` 取出行索引。

```python
s = pd.Series([10, 20, 30], index=['a', 'b', 'c'], name='分数')
print(s.values)  # [10 20 30]
print(list(s.index))  # ['a', 'b', 'c']
print(s.name)         # 分数
```

**`DataFrame` 核心属性**：
- `columns`：列名索引（表头）
- `index`：行索引
- `values`：二维数据数组
- `shape`：表格形状（行数，列数）
- `dtypes`：各列数据类型

```python
data = {'姓名': ['张三', '李四'], '成绩': [85, 92]}
df = pd.DataFrame(data)
print(list(df.columns))  # ['姓名', '成绩']
print(list(df.index))    # [0, 1]
print(df.values.tolist())  # [['张三', 85], ['李四', 92]]
print(df.shape)    # (2, 2)
```

> 【例题 5.1】 上表中 `df["成绩"]` 和 `df[["成绩"]]` 的 `shape` 分别是什么？

【例题解答】 后者内层的中括号是列表的中括号。要求取出列表中各列，恰巧这个列表里只有一项而已，得到的仍是一张表。故前者是 `Series`，`shape` 为 `(2,)`，后者是 `DataFrame`，`shape` 为 `(2, 1)`。

### 5.1.2 `Series` 和 `DataFrame` 的算术与逻辑操作

`[1, 2, 3] * 2` 得到一个长度为 6 的列表。将这个列表换成 `Series` 呢？

```python
# Series 算术运算
s1 = pd.Series([1, 2, 3])
s2 = pd.Series([10, 20, 30])
print((s1 + s2).tolist())  # [11, 22, 33]
print((s1 * 2).tolist())   # [2, 4, 6]

# DataFrame 算术运算
df = pd.DataFrame({'A': [1, 2], 'B': [3, 4]})
print(df * 2)
#    A  B
# 0  2  6
# 1  4  8
```

还有一件事情一定要注意。请把 `s2` 改成 `pd.Series([10, 20, 30], index=[2, 1, 0])`，再做一次加法。`s1` 中 1 的索引为 0，`s2` 中索引为 0 的元素却是 30。于是结果为 31、22、13！在这里，两个 `Series` 相加要先**按索引对齐**。（参见 [pandas 中有关索引对齐的说明](https://pandas.pydata.org/docs/user_guide/dsintro.html#vectorized-operations-and-label-alignment-with-series)。）

将比较运算符作用于一列数据和一个数，可以得到一列布尔值。
```python
# 筛选成绩大于90的行
df = pd.DataFrame({'姓名': ['张三', '李四'], '成绩': [85, 92]})
print((df['成绩'] > 90).tolist())  # [False, True]
print(df[df['成绩'] > 90])  # 李四 92
```

如果接下来要输出这位同学的姓名，能否写 `df[df["成绩"] > 90].loc[0, "姓名"]`？筛选以后李四是第 1 行，行索引却仍为 1。用 `loc` 按标签找应当写 1，用 `iloc` 按位置找才写 0。一个更加方便的写法为 `df.loc[df["成绩"] > 90, "姓名"]`，得到的是一个 `Series`。

同样，`df.sort_values("成绩", ascending=False)` 默认既保留各行原有的索引，又不改变 `df` 本身。请大家上机时分别输出排序结果和 `df`，看看谁排在第一行。`head(n)` 取前 $n$ 行，`describe()` 可以查看数值列的统计结果。

最后介绍一下 `apply`。若要给每位同学的成绩加上 5 分，又不能超过 100 分，可以写 `df["成绩"].apply(lambda x: min(x + 5, 100))`。这里 `x` 是一个分数。若改成 `df.apply(f, axis=1)`，每次传给 `f` 的则是一整行。

### 5.1.3 `groupby` 方法

在 **第 2 节** 中我们曾经分学校统计过营业额。类似地，下面我们分班统计平均成绩。

```python
# 按班级分组求平均成绩
data = {'班级': ['A', 'A', 'B', 'B'], '成绩': [80, 90, 85, 95]}
df = pd.DataFrame(data)

grouped = df.groupby('班级')
print(grouped.mean())
#      成绩
# 班级     
# A    85.0
# B    90.0
```

这里最值得同学们注意的是注释中的“班级”两个字比“成绩”低了一行。将 `grouped.mean()` 赋给 `result`，此时“班级”已经成了行索引的名称。想取出 A、B 两个班名，应写 `result.index`。当然也可以先 `result = result.reset_index()`，再取 `result["班级"]`。

求和、求最大值、求最小值时可以将 `mean()` 分别换成 `sum()`、`max()`、`min()`。若 A 班有一位同学缺考，成绩记为空值，`grouped["成绩"].count()` 统计有成绩的人数，`grouped.size()` 统计各班的记录数。两者相差的 1 恰好就是这位同学。

---

## 5.2 `matplotlib` —— Python 制图工具包

### 5.2.1 `plt` 绘图需要的坐标

接上例。请画出各班平均成绩的柱状图。

```python
result = df.groupby("班级").mean()
plt.bar(result.index, result["成绩"])
plt.xlabel("班级")
plt.ylabel("平均成绩")
plt.title("各班平均成绩")
plt.show()
```

第一个参数给出了两根柱子分别画在哪里，第二个参数给出了这两根柱子各有多高。假如改画折线图，将 `bar` 改成 `plot` 即可。至于能否将横坐标写成 `df["班级"]`，数一数横坐标有几个、纵坐标有几个也就知道了。

### 5.2.2 `Series` 和 `DataFrame` 的 `plot()` 方法

`pandas` 集成 `plot()` 方法，简化绘图：

```python
# Series 绘图
s = pd.Series([1, 3, 2], index=['a', 'b', 'c'])
s.plot(kind='bar')  # 柱状图
plt.show()

# DataFrame 绘图（多列对比）
df = pd.DataFrame({
    'A': [1, 2, 3],
    'B': [4, 5, 6]
}, index=['X', 'Y', 'Z'])
df.plot(kind='bar')  # 分组柱状图
plt.show()
```

**常用图表类型**：
- `'line'`：折线图（默认）
- `'bar'`：柱状图
- `'barh'`：水平柱状图
- `'pie'`：饼图
- `'scatter'`：散点图

其中 `df.plot(kind="scatter", x="A", y="B")` 将 A、B 两列的值分别作为横、纵坐标。同学们可以想一下，上表画出的 3 个点在不在同一条直线上？

---

## 5.3 `jieba` 和中文分词

### 5.3.1 中文分词理论知识

中文分词是将连续汉字序列切分为有独立意义的词语。如：
"我爱编程" → ["我", "爱", "编程"]

### 5.3.2 `jieba` 简单使用 <span style="font-size: smaller;">模拟考</span>

```python
import jieba

text = "学考Python编程很有趣"
words = jieba.lcut(text)  # 精确模式分词
print(words)  # 分词结果和词典有关

# 词频统计（模拟考典型题）
from collections import Counter
word_counts = Counter(words)
print(word_counts.most_common(3))  # 出现频率最高的3个词
```

上例中不少词只出现了 1 次，取前 3 名意义不大。请同学们将 `text` 换成一篇文章，看看统计结果中“的”“了”和标点符号各占了多少。若要知道这篇文章主要讲了什么，就有必要在统计之前将这些词和符号筛去。

---

## 5.4 `PIL.Image` —— 简单图像处理 <span style="font-size: smaller;">模拟考</span>

这里使用 Pillow 库，假设 `test.jpg` 是一幅宽和高均大于 400 像素的 RGB 图像。

```python
from PIL import Image

# 1. 打开图片
img = Image.open('test.jpg')

# 2. 获取图片信息
width, height = img.size  # 图片尺寸
mode = img.mode          # 颜色模式（如 'RGB'）

# 3. 裁剪图片（左，上，右，下）
box = (100, 100, 400, 400)  # 裁剪区域坐标
cropped = img.crop(box)

# 4. 保存图片
cropped.save('cropped.jpg')
```

裁剪后图像的宽度是多少？和 `range(100, 400)` 一样，横坐标取 100~399，恰好是 300 个像素。原点在左上角，纵坐标向下增大。`img.size` 先宽后高，和 `DataFrame` 的 `shape` 先行数后列数恰好相反。

---

## 5.5 `re` —— 用正则表达式进一步实现字符串处理 <span style="font-size: smaller;">模拟考</span>

正则表达式实现高级字符串匹配：

```python
import re

text = "联系电话：123-4567-8900，备用：987654321"

# 找出符合以下书写格式的号码
phones = re.findall(r'\d{3,4}-\d{4}-\d{4}', text)
print(phones)  # ['123-4567-8900']

# 2. 替换敏感信息
new_text = re.sub(r'\d{3,4}-\d{4}-\d{4}', '***-****-****', text)
print(new_text)  # "联系电话：***-****-****，备用：987654321"
```

**常用元字符**：
下面几条均按 Python 默认的字符串匹配方式讨论。

- `\d` 匹配一位十进制数字，中文输入法打出来的全角数字 `１` 也可以匹配。若只允许半角的 0~9，可用 `[0-9]`。
- `\w` 匹配字母、数字等文字字符及下划线，也可以匹配汉字。
- `.` 匹配除换行符 `\n` 外的任意一个字符。
- `*`、`+` 分别表示前一项重复 0 次及以上、1 次及以上。上面的 `{3,4}` 则表示重复 3 次或 4 次。

上面的备用号码仍然原封不动地留在那里。计算机怎么知道这一串没有连字符的数字也是电话号码呢？

---

## “Python 应用”总结

1. `df["成绩"]` 是一列，`df[["成绩"]]` 是一张表。`df.shape` 先行后列，`img.size` 先宽后高。
2. 筛选、排序以后，排在第 1 行的记录，其行索引大可不必为 0。`loc` 看标签，`iloc` 看位置，两个 `Series` 相加注意**索引对齐**。
3. 做完 `groupby` 和统计运算以后，建议大家在草稿纸上把结果的表头写出来。分组依据究竟在行索引中还是在数据列中，直接关系到下一行绘图程序如何填写。
4. 分词之前用什么词典，统计之前去掉哪些词，正则表达式中规定了怎样的书写格式，都会影响到最后的统计结果。
