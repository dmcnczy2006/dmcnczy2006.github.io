# 6 信息系统与应用（上）

高考考查的内容和形式都在不断变化，但信息系统与应用始终是其中的重难点。现实世界中，通信、电力、金融等基础性系统都由信息系统支撑，因此学习信息系统相关的理论和实践对我们来说是非常重要的。高二的“信息系统搭建”实践活动是一次非常好的机会，有助于加深对信息系统搭建的理解，从而更轻松地应对考试。

这篇笔记中的内容不能代替课本，更多是对知识点和考点的总结提升，以及对搭建信息系统实践活动的一些可能有用的指导。建议掌握课本中的理论和编程知识之后阅读。

---

## 6.1 信息系统的组成

### 6.1.1 硬件、软件、数据、通信网络和用户

我们知道，信息系统由五个关键要素组成——**硬件、软件、数据、通信网络和用户**。其中，通信网络的相关内容已经在“信息社会”部分中提到。

**硬件**是信息系统中 **“看得见摸得着”** 的组成部分。大到“神威·太湖之光”超级计算机，小到移动终端中微小的传感器，都属于硬件。

**计算机硬件**包括运算器、控制器、存储器、输入设备和输出设备。请注意，这里有 5 个组成部分，刚才的信息系统也有 5 个组成要素。现在如果题目问“温度传感器属于信息系统的哪一个组成要素”，应该回答“硬件”还是“输入设备”？

计算机大多采用**存储程序式体系结构**。请翻阅课本复习该结构下计算机的工作原理。

建议大家看一下必修二图 2.1.11 中两种不同的箭头。假设我坐在机房电脑前输入两个数，要求计算机将它们相加并输出结果。要相加的两个数要存储，告诉计算机“把这两个数相加”的指令也要存储。控制器取出并分析指令，控制有关部件完成相应的操作，具体做加法的是运算器。现在回到刚才的问题，传感器在整个信息系统中属于**硬件**，按其在计算机硬件中所起的作用进一步分类，属于**输入设备**。

手机参数中常见的“12 GB + 512 GB”，前者是运行内存的容量，后者是机身存储容量，可以分别和电脑的内存、硬盘作类比。有的商家将后者标为“ROM”，请大家不要据此认为拍进去的照片只能读，不能改了。

**软件**分为系统软件和应用软件。在机房中搭建信息系统，电脑上安装的 Windows 操作系统、运行 Python 程序所用的 Python 解释器都属于系统软件。我们自己用 Python 编写的供同学们查询成绩的程序则属于应用软件。两者都可以和 Python 有关，分类时要看它们分别用来做什么。

假如我把这套成绩查询系统连同电脑一起搬到了隔壁学校，隔壁学校的同学能直接用它查询自己的成绩吗？显然还缺少他们的**数据**。再假如我把电脑关在了办公室里，同学们又没有办法通过**通信网络**访问这台电脑，那么这一系统对于同学们来说还是形同虚设。

至于**用户**，除了查成绩的同学，还有录入成绩的老师、管理这套系统的管理员等。不同用户对系统的需求不同，允许他们进行的操作也有所不同。这一点在后面设计用户登录功能的时候还会提到。

### 6.1.2 信息系统开发重点

![信息系统完整框图](images/6_1.png)

上图是课本中给出的信息系统框图。做故障分析题时请同学们先看**题目给出的框图**，把出故障的地方用笔划掉，再沿着箭头走一遍。尤其要注意，设备甲把数据发给了设备乙，并不能据此断定设备乙还要给甲发送控制指令。这两件事要分别到题目中找依据。

> 【例题 6.1】 某小组搭建水质监测系统，采集某水域溶解氧和 pH 的数据。智能终端每小时获取 3 次传感器数据，将 3 个数据的中位数通过 5G 模块上传至服务器。服务器检测异常时向管理员发送警示信息，并控制智能终端的指示灯闪烁。用户通过浏览器查看系统数据。请回答下列问题：

1. **pH 数据从采集到存入数据库的流向是？（单选）**
   A. 传感器→服务器→智能终端→数据库  
   B. 传感器→智能终端→服务器→数据库  
   **答案：B**   

2. **该系统的数据处理方式？（单选）**
   A. 全部在服务器端完成  
   B. 全部在智能终端完成  
   C. 部分在智能终端完成，部分在服务器端完成  
   **答案：C**（智能终端计算中位数，服务器处理异常和存储数据）  

3. **若智能终端和服务器之间仅通过该 5G 模块通信，该模块损坏，其他设备及线路均正常，以下哪些通信会直接中断？（多选）**
   A. 无法通过浏览器访问溶解氧历史数据  
   B. 智能终端无法传输 pH 数据至服务器  
   C. 服务器向智能终端传送控制信号失败  
   D. 服务器向管理员发送警示信息失败  
   **答案：B、C**（5G 模块负责终端与服务器的双向通信，故障将中断数据传输和控制信号）  

第 3 小题中 D 选项尤其值得一提。假设此时水质确实出了问题，管理员很可能收不到警示信息。但这是因为服务器连新采集的数据都没有收到。假如服务器根据上一小时的数据发出警示信息，智能终端的 5G 模块坏了，又有什么关系呢？

---

## 6.2 搭建信息系统的全过程

课本中将搭建信息系统的过程分为以下三个阶段。

1. **前期准备**：需求分析、可行性分析、开发模式选择、概要设计和详细设计；
2. **开发搭建**：硬件搭建、软件开发；
3. **测试完善**：系统测试、文档编写。

每个阶段具体需要做何种工作也需要掌握，例如“详细设计”包括输入设计、输出设计、人机界面设计、数据库设计、代码设计和安全设计。部分考试会考得比较细，例如给出某信息系统“安全设计”的具体过程，要求判断该过程属于详细设计步骤。

---

## 6.3 网络服务的搭建

我们在机房里选定一台电脑当服务器，记下它的 IP 地址，然后请隔壁的同学打开浏览器访问这台电脑。他能看到什么？

恐怕什么也看不到。我们还没有告诉这台电脑，同学们来访问的时候应该给他们看些什么。下面就来用 Python 中的 `flask` 搭建网络服务。希望大家将后面的程序在机房里运行一下，尤其是试一试**有意写错某个地方**，看看浏览器中会有什么反应。

### 6.3.1 基础功能

假设我们开了一家手机专卖店，有销售区、维修区。先将下面的网址分成三部分来看。

```
http://192.168.43.1:8000
```

- `http` 指明使用的协议。
- `192.168.43.1` 是假设的服务器 IP 地址，相当于这家店开在哪里。
- `8000` 是端口号。同一台电脑可以同时提供多种服务，我们和顾客约定从 8000 号门进店。

这就是一个 URL（Uniform Resource Locator，统一资源定位符）。如果使用 HTTP 而省略端口号，浏览器默认访问 80 端口。HTTPS 则默认访问 443 端口。

知道了服务器的 IP 地址和端口号之后，就可以用 `flask` 启动网络服务了。写给服务器程序的 IP 地址可以是 `0.0.0.0`，表示在本机所有 IPv4 网络接口上监听。请注意，其他同学在浏览器中访问时，仍然需要填写服务器在该局域网中的实际 IP 地址。

```python
from flask import Flask
app = Flask(__name__)  # 创建 Flask 应用

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)  # 启动服务
```

这个程序启动以后，在本机访问 `http://127.0.0.1:8000/`，同学们大概会看到一个很大的“Not Found”。这是好消息，至少已经有程序在这个端口上答复我们了！至于为什么找不到页面，请继续往下看。下面用的是开发服务器，供机房内实验使用。

客户进店后需要明确销售区、维修区等功能分区，而 Web 服务器则需要通过定义不同的**路由**来划分不同功能模块。如可以定义路由 `/sell` 表示销售区， `/repair` 表示维修区，等等。

销售区路由的 URL 是：

```
http://192.168.43.1:8000/sell
```

使用 `flask` 时，可通过 `@app.route()` **装饰器**创建路由，每个路由对应特定 URL 路径的请求处理。所谓“装饰器”，装饰的是一个自定义函数（`def`），这个函数需要**紧跟** `@app.route()` 装饰器：

```python
from flask import Flask
app = Flask(__name__)

@app.route("/sell")  # 销售区
def sell_area():  # 函数名称可以任取
    return "欢迎买手机，钱包掏出来"

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)  # 启动服务
```

这样，当网络服务开启，用户用浏览器访问 `http://192.168.43.1:8000/sell` 时，浏览器上就会显示一行字：“欢迎买手机，钱包掏出来”。

也可以为 `http://192.168.43.1:8000` 创建一个**根路径**（`/`）对应的路由。请将下面这几行加在 `app.run` 所在的 `if` 语句**之前**，重新运行程序。

```python
@app.route("/")  # 主路由
def index():  # 函数名称可以任取
    return "欢迎光临"
```

现在再去访问刚才显示“Not Found”的那个网址，应该可以看到“欢迎光临”了。`/sell` 和 `/` 这两个请求到了**同一台电脑的同一个端口**，Flask 却根据请求的路径分别调用了 `sell_area` 和 `index` 两个函数。这是 **第 3 节** 中的路由器替我们做的吗？

下面给出一个完整的 `flask` 网络服务示例。其中拓展了**带参数的服务接口**，有真实开发需要的可以了解，对于考试不必掌握。

```python
# 文件名：app.py
from flask import Flask
app = Flask(__name__)

# 基础服务接口
@app.route('/')  # 主控按钮
def service_home():
    return "智能家居控制中心 \n 可用接口：/light /temperature/房间名"

# 设备状态查询接口
@app.route('/light')  # 灯光控制按钮
def check_light():
    return str({"device": "客厅灯", "status": "off", "brightness": 0})

# 带参数的服务接口
@app.route('/temperature/<room>')  # 动态路径参数
def get_temperature(room):
    # 模拟数据库查询（实际开发需连接真实传感器）
    mock_data = {"客厅": 25.3, "卧室": 24.7}
    if room in mock_data:
        return f"{room}当前温度：{mock_data[room]}℃"
    else:
        return "暂无数据"

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000)  # 启动服务
```

运行测试（假设提供网络服务的 Web 服务器的 IP 地址是 `10.3.42.110`）：

- 通过手机（和运行 `flask` 程序的计算机处于同一局域网）访问 `http://10.3.42.110:8000` 可以看到类似下图的结果。图中的 `/temperature` 后面还要补上房间名。

![flask_example_1](images/6_2.jpg)

- 访问 `http://10.3.42.110:8000/light` 获取灯光状态；
- 访问 `http://10.3.42.110:8000/temperature/卧室` 显示动态参数处理结果，即卧室的模拟温度 24.7℃；
- 访问 `http://10.3.42.110:8000/temperature/厨房` 显示“暂无数据”。

### 6.3.2 前端页面展示：HTML  

刚才我们让浏览器显示了几行字。要想让它显示标题、图片、表格等内容，就可以用到 HTML 了。

![html1](images/6_3.png)

如果我们需要一个如图所示的网页界面，可以这么写 HTML：

```html
<!DOCTYPE html>
<html>
<head>
    <title>我的第一个HTML页面</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        h1 {
            color: darkblue;
        }
        img {
            max-width: 100%;
            height: auto;
            border: 2px solid gray;
        }
    </style>
</head>
<body>
    <h1>Lorem Ipsum 示例文本</h1>
    
    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. <br>Nullam auctor, nisl eget ultricies tincidunt, nisl nisl aliquam nisl.</p>
    
    <hr>
    
    <h2>什么是Lorem Ipsum?</h2>
    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
    
    <p>这是一张示例图片:</p>
    <img src="https://picsum.photos/600/400" alt="随机示例图片">
    
    <hr>
    
    <h3>更多内容</h3>
    <p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
    
    <p>这是<br>换行<br>的<br>示例</p>

    <!-- 这是注释 -->
    
    <p><b>加粗文本</b>和<i>斜体文本</i>示例</p>
</body>
</html>
```

请同学们将以上内容保存为一个扩展名为 `.html` 的文件，用浏览器打开。修改 `title`，再修改 `h1`，看一看两次改动分别体现在哪里。前者位于 `head` 中，改动的是浏览器标签页上的标题，后者位于 `body` 中，改动的是网页正文中的一级标题。

`p` 表示段落，`br` 表示换行，`hr` 用于分隔内容，`b`、`i` 中的文字默认分别以粗体、斜体显示。`img` 的 `src` 属性指定图片的地址，`alt` 属性给出替代文字。`style` 中的 CSS 指定字体、颜色、边距等。`<!--` 和 `-->` 之间的内容为注释。

这里有一个很有意思的地方。即使同学们一字未改，刷新网页，图片仍有可能发生变化。因为 `src` 中填的是一个提供随机图片的网址。浏览器取得 HTML 以后，还要根据这个地址另外请求图片。

下面考虑另外一个问题。假如全校 2000 位同学查询成绩，难道我们要事先写好 2000 个 HTML 文件吗？有了 Jinja2，我们只需写一份模板。

`jinja2` 通过在原有的 HTML 文档中 **“挖空”** 来实现。例如将网页标题挖空，原有的

```html
<title>我的第一个HTML页面</title>
```

将被换成：

```jinja2
<title>{{ page_title }}</title>
```

其中，`page_title` 是一个**变量**，它的值可以在服务器的 Python 程序中被改变，而浏览器上显示的就是变量的值。

当然，`jinja2` 还提供了**选择结构**和**循环结构**，可以应用在显示用户是否登录、实时绘制表格等方面。具体见下方代码：

```jinja2
<!DOCTYPE html>
<html>
<head>
    <title>{{ page_title }}</title>
    <!-- style 代码略 -->
</head>
<body>
    <h1>{{ main_heading }}</h1>
    <p>{% if show_lorem %}{{ lorem_text }}{% else %}欢迎来到我的网站！{% endif %}</p>
    <hr>
    
    <h2>{% block subtitle %}默认副标题{% endblock %}</h2>
    <p>{{ description|default("这里是一段默认描述。") }}</p>
    
    <p>这是一张示例图片:</p>
    <img src="{{ image_url }}" alt="示例图片">
    
    <hr>
    <h3>更多内容</h3>
    <ul>
        {% for item in items %}
        <li>{{ item }}</li>
        {% endfor %}
    </ul>
    
    <p>这是<br>换行<br>的<br>示例</p>
    
    <p><b>{{ bold_text }}</b>和<i>{{ italic_text }}</i>示例</p>

</body>
</html>
```

双大括号中填写要输出的内容，`{% if ... %}`、`{% for ... %}` 等分别起选择、循环的作用。`description` 没有传进来时，`default` 还可以给出默认值。请同学们特别留意，**循环是在服务器上执行的**。假如 `items` 中有 5 个元素，在浏览器中按下 `Ctrl + U` 查看网页源代码，看到的应该是 5 对 `<li></li>`，哪里还有什么 `for` 循环呢？

### 6.3.3 简单的 `flask` + `HTML` + `jinja2` 服务示例

下面给出一个简单的“室内物联网设备控制系统”服务器提供的 Web 服务代码。

**文件结构**

```
my_system/
├── templates/
│   └── device_control.html
├── static/
│   └── style.css
└── app_ui.py
```

**1. 控制页面模板（templates/device_control.html）**

```jinja2
<!DOCTYPE html>
<html>
<head>
    <title>设备控制台</title>
    <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
    <h1>{{ room }}控制面板</h1>
    
    <!-- 设备状态卡片 -->
    <div class="card {% if device.status == 'on' %}active{% endif %}">
        <h2>{{ device.name }}</h2>
        <p>状态：{{ device.status | upper }}</p>
        <!-- 条件判断 -->
        {% if device.status == 'on' %}
        <div class="slider">
            亮度：{{ device.brightness }}%
        </div>
        {% endif %}
    </div>
</body>
</html>
```

**2. 样式文件（static/style.css）**
```css
body { background: #f5f5f5; }
.card {
    padding: 20px;
    background: white;
    box-shadow: 0 2px 5px rgba(0,0,0,0.1);
}
.active { border-left: 4px solid #4CAF50; }
```

**3. Flask 渲染逻辑（app_ui.py）**
```python
from flask import Flask, render_template

app = Flask(__name__)

@app.route('/control/<room>')
def device_control(room):
    # 模拟物联网设备数据
    device = {
        "name": "智能吸顶灯",
        "status": "on",
        "brightness": 75
    }
    return render_template('device_control.html', room=room, device=device)

if __name__ == '__main__':
    app.run()
```

### 6.3.4 两种数据输入方式：`GET` 和 `POST`

把下面两个表单放在一起看。表单的 `action` 指定提交到哪里，`method` 指定用什么方法提交。请大家找一找，搜索框中的 `keyword`，究竟在哪一句 Python 代码中还要用到。将下面的内容保存到 `templates/forms.html` 中。

```html
<!-- GET方式表单 -->
<form method="get" action="/search">
    <input type="text" name="keyword" placeholder="请输入搜索关键词">
    <button type="submit">搜索</button>
</form>

<!-- POST方式表单 -->
<form method="post" action="/login">
    <input type="text" name="username" placeholder="用户名">
    <input type="password" name="password" placeholder="密码">
    <button type="submit">登录</button>
</form>
```

在服务器上运行下面的程序，在本机访问 `http://127.0.0.1:5000/`，分别试一试两个提交按钮。下面只演示如何接收数据，试验时随手填几个字母就可以了。

```python
from flask import Flask, render_template, request
from markupsafe import escape

app = Flask(__name__)


@app.route('/')
def forms():
    return render_template('forms.html')


@app.route('/search')
def search():
    keyword = request.args.get('keyword', '')  # 从URL参数获取
    return f"正在搜索：{escape(keyword)}"


@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')  # 从表单数据获取
        password = request.form.get('password')
        return f"收到了用户 {escape(username)} 提交的表单"

    return "请填写登录表单"


if __name__ == "__main__":
    app.run()
```

假设在搜索框中输入 `Python` 并提交，浏览器访问的路径连同查询字符串为 `/search?keyword=Python`。问号后面有多组参数时，通常用 `&` 分隔。例如 `/search?keyword=Python&page=2` 中，`request.args.get("page")` 得到的是字符串 `"2"`。

有些同学把输入框的 `name` 改成 `q`，忘了改 Python 程序。服务器照常收到请求，调用的也是 `search`，偏偏怎么搜都搜不到。这时请看一看浏览器地址栏里究竟写的是 `q=Python` 还是 `keyword=Python`。

直接在地址栏中输入上述网址也可以发出 GET 请求。**URL 只是请求中用到的地址**。例如，直接在地址栏中访问 `/login` 和提交上面的登录表单，路径完全相同，执行结果却大不相同。前者发出 GET 请求，后者发出 POST 请求，表单数据放在请求体中，用 `request.form` 读取。

密码框将密码显示成一串小圆点，提交以后地址栏中又没有密码，是否就可以放心了？这两件事都不能使传输中的密码自动加密。实际传送登录信息要用 HTTPS。关于表单数据发往何处，可以参阅 [MDN 的说明](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Sending_and_retrieving_form_data)。

### 6.3.5 用户登录

上面的程序有一个相当严重的问题。哪怕用户名、密码都是我随手乱敲的，服务器也照样收到了表单。收到表单以后，至少还有两件事要做。

1. 在数据库中找到相应的用户，核对密码。
2. 我在登录页面输入过一次密码，接下来查语文成绩、查数学成绩，总不至于每查一次再输一次密码。服务器如何知道这几次请求是我发来的呢？

第 2 件事可以借助**会话**（session）来完成。在 Flask 的默认实现中，服务器将会话数据签名后交给浏览器保存在 Cookie 中，浏览器在后续符合条件的请求中带上 Cookie。签名用来检验数据有没有被改动，里面的内容用户仍有可能看到，所以请不要把密码放进去。具体可参阅 [Flask 中有关 session 的说明](https://flask.palletsprojects.com/en/stable/quickstart/#sessions)。

下面的程序供大家在本机试验。为省去注册这一步，我在内存数据库中事先加了一位用户名为 `test`、密码为 `abc123` 的用户。数据库中保存的是密码的散列值，核对时调用现成的函数（参见 [Flask 教程](https://flask.palletsprojects.com/en/stable/tutorial/views/)）。数据库部分的代码可以看完 **第 7 节** 再回来看。

```python
import secrets
import sqlite3

from flask import Flask, redirect, request, session
from markupsafe import escape
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = secrets.token_bytes(32)
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (name TEXT PRIMARY KEY, pwd TEXT)")
db.execute("INSERT INTO users VALUES (?, ?)",
           ("test", generate_password_hash("abc123")))
db.commit()


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return """
        <form method="post">
            <input name="username" required>
            <input type="password" name="password" required>
            <button>登录</button>
        </form>
        """
    name = request.form.get("username", "")
    pwd = request.form.get("password", "")
    row = db.execute("SELECT pwd FROM users WHERE name=?", (name,)).fetchone()
    if row is None or not check_password_hash(row[0], pwd):
        return "认证失败"
    session["user"] = name
    return redirect("/dashboard")


@app.route("/dashboard")
def dashboard():
    if "user" not in session:
        return redirect("/login")
    return f"""
    欢迎回来，{escape(session["user"])}
    <form method="post" action="/logout"><button>退出登录</button></form>
    """


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return redirect("/login")


if __name__ == "__main__":
    app.run(threaded=False)
```

请直接运行这个文件，访问 `http://127.0.0.1:5000/dashboard`。登录前、登录后、退出登录后各访问一次。程序为了便于试验，采用单线程，每次重新运行时数据库和密钥也都重新生成。

现在请同学们删掉 `dashboard` 中的前两行，把后面的返回语句暂且改成 `return "全班成绩"`。再精美的登录页面也拦不住一位知道 `/dashboard` 这个地址的同学。可见要在**提供数据的那一个函数中**检查登录状态。即使已经登录，查成绩时还应根据该用户的权限限定能查到哪些记录。

---

## “信息系统与应用（上）”总结

1. 信息系统的五个组成要素为**硬件、软件、数据、通信网络和用户**。画完信息系统框图，请沿着自己画的箭头，口述一遍每一项功能是如何实现的。
2. 搭建信息系统需要经过**前期准备、开发搭建、测试完善**三个阶段。设计一张数据表应该有哪些字段、用 SQL 创建这张表、向表中写入一条数据检验结果，分别属于哪个阶段？
3. 访问 Web 服务器时，先弄清楚访问的是**哪台计算机、哪个端口、哪个路由**，再考虑客户端用什么方式传递了哪些参数，服务器接收之后调用哪个函数、返回什么内容。
4. 上机实践时，建议大家至少实现一次**在一台电脑上运行 `flask` 程序，在另一台电脑上通过浏览器访问自己写的网页**。仅在服务器上访问 `127.0.0.1`，会使我们错过很多很有意思的调试机会。
