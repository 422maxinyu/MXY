# 小米商城（仿站）· 高级网页设计 I 三级项目

> 作者：**马欣宇**　学号：**24001010422**
> 技术栈：原生 HTML + CSS + JavaScript（无 Vue / React / jQuery / Bootstrap）
> 布局：Flex + Grid　|　图表：ECharts（本地文件）　|　后端：Supabase（BaaS，PostgREST 接口）

---

## 1. 项目简介

一个可完整走通“浏览 → 搜索 → 详情 → 加购 → 登录 → 下单 → 后台管理”的小米商城仿站，前台 9 个页面 + 独立后台管理系统。

- **前台**：首页（轮播 + 品类 + 推荐 + AI 导购）、栏目列表页（分类/排序/分页）、内容详情页（URL 传 id）、搜索结果页、登录、注册、个人中心、购物车、品牌介绍。
- **后台**：数据仪表盘（真实接口数据驱动 ECharts）、商品 / 分类 / 用户三个实体的增删改查 + 搜索 + 分页、订单管理、AI 调用日志；未登录或非管理员访问会被拦截。
- **数据**：填写 Supabase 配置即走真实数据库；未配置时用同构的本地演示数据，保证离线可演示、可截图。

---

## 2. 目录结构

```
xiaomi-mall/
├─ frontend/                 # 可直接部署的站点根目录
│  ├─ index.html             # 首页
│  ├─ list.html              # 栏目列表页  ?category=&sort=&page=
│  ├─ detail.html            # 内容详情页  ?id=
│  ├─ search.html            # 搜索结果页  ?kw=
│  ├─ login.html             # 登录
│  ├─ register.html          # 注册
│  ├─ profile.html           # 个人中心（登录后可见）
│  ├─ cart.html              # 购物车 / 结算
│  ├─ about.html             # 品牌介绍
│  ├─ admin/                 # 后台管理
│  │  ├─ index.html
│  │  ├─ admin.css
│  │  └─ admin.js
│  ├─ css/maxinyu.css       # 全站样式（本人姓名全拼）
│  ├─ js/
│  │  ├─ config.js           # Supabase / AI 配置
│  │  ├─ seed.js             # 内置演示数据
│  │  ├─ api.js              # 统一数据接口层（15+ 接口）
│  │  ├─ common.js           # 页头页脚 / 图标 / Toast / 搜索联想 / 加购动画
│  │  ├─ home.js list.js detail.js search.js auth.js profile.js cart.js
│  │  └─ echarts.min.js      # 本地 ECharts（非 CDN）
│  ├─ images/                # 19 张本地商品图（英文命名）
│  └─ fonts/                 # 预留本地字体/图标目录
├─ docs/
│  ├─ 24001010422-马欣宇.sql        # 建表 + 每表 20 条数据 + RLS（可直接在 Supabase 执行）
│  ├─ 24001010422-马欣宇-interface.md  # 接口文档（参数、请求、响应示例）
│  ├─ 24001010422-马欣宇-database.md   # 数据库文档（结构说明，可据此重建）
│  ├─ 24001010422-马欣宇-三级项目报告.docx / .pdf  # 项目报告
│  └─ screenshots/           # 各页面真实渲染截图
├─ maxinyu_prompt.md        # AI 开发指令记录（时间 | 提示词全文 | 大模型）
├─ ma_database.md            # 数据库变更记录（建表 / 改表 / 插入 SQL）
├─ start.bat                 # 双击启动本地服务器并打开首页
├─ agents.md                 # 项目开发约定（AGENTS.md）
├─ README.md
└─ .gitignore
```

### 命名与数据约定

- CSS 类名、JS 函数名、全局对象名、Supabase 表名统一以 `MA_` 开头，例如 `.MA_product-card`、`MA_Api`、`MA_products`
- 每个源文件头部标注「姓名 | 学号 | 时间 | 大模型」
- 数据库四张表（`MA_categories` / `MA_products` / `MA_users` / `MA_orders`）各 20 条模拟数据
- 接口层统一 `console.log` 输出返回数据、`console.error` 输出错误，便于调试

---

## 3. 本地运行

方式零（最省事）：双击项目根目录的 **`start.bat`**，脚本会自动在 `frontend` 起静态服务器（8000 端口）并打开首页。

方式一（推荐，能完整使用接口）：

```bash
# 在项目根目录执行任意静态服务器（示例）
cd frontend
python -m http.server 8000
# 浏览器打开 http://localhost:8000/index.html
```

方式二：直接在 VS Code 中右键 `frontend/index.html` → **Open with Live Server**。

> 说明：直接双击 html 也能运行（本项目不依赖 fetch 本地文件），但推荐用服务器，避免个别浏览器对 `file://` 的限制。

### 演示账号

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| admin | admin123 | 管理员（可进后台） |
| maxinyu | 123456 | 普通用户 |

后台入口：`frontend/admin/index.html`，未登录会跳转登录页并回跳；非管理员账号会被拦截。

---

## 4. 接入 Supabase（真实后端）

1. 打开 [supabase.com](https://supabase.com) 新建项目，进入 **Project Settings → API**，复制 `Project URL` 与 `anon public` key。
2. 进入 **SQL Editor**，把 `docs/24001010422-马欣宇.sql` 全文粘贴执行（会建 4 张表并写入演示数据）。
3. 修改 `frontend/js/config.js`：

```js
window.APP_CONFIG = {
  supabaseUrl: "https://xxxxxxxx.supabase.co",
  supabaseAnonKey: "eyJhbGciOi...",
  ...
};
```

4. 刷新页面，右上角数据会自动切换为 Supabase；后台“数据源”会显示 **Supabase 数据库**。

> ⚠️ SQL 中的 RLS 策略为课程演示放宽了 anon 读写权限。正式上线应收紧策略、写操作改走服务端与 service key，密码改用 Supabase Auth。

---

## 5. AI 功能（大模型业务应用）

### 5.0 密钥放在哪（重要）

页面按顺序加载 `js/config.js` → `js/config.secret.js`。前者提交到仓库、只留空字段；后者**已在 `.gitignore` 中忽略**，用来放真实密钥，不会被上传 GitHub。

```js
// frontend/js/config.secret.js（本地私有，不提交）
window.APP_CONFIG.ai = Object.assign({}, window.APP_CONFIG.ai, {
  endpoint: "https://api.siliconflow.cn/v1/chat/completions",
  apiKey: "sk-你自己的key",
  model: "Qwen/Qwen2.5-7B-Instruct"
});
```

没有这个文件也照样能跑，AI 功能自动降级为本地规则/模板。

### 5.1 AI 智能导购（前台）

在 `js/config.js` 的 `ai` 中填入任意 OpenAI 兼容接口（或按 5.0 放在私密文件里）：

```js
ai: {
  endpoint: "https://api.openai.com/v1/chat/completions",
  apiKey: "sk-xxx",
  model: "gpt-4o-mini"
}
```

- 首页「AI 智能导购」提问后，会把在售商品清单作为上下文交给模型，约束其只推荐清单内商品。
- 未配置 key 时自动降级为本地规则推荐，功能仍可演示。
- 每次调用都会记录：时间、模型、提示词、回答、耗时、来源，可在后台 **AI 调用日志** 查看。

### 5.2 AI 商品文案生成（后台）

后台「商品管理 → 新增/编辑商品」弹窗左下角有 **AI 生成卖点文案** 按钮：

- 点击后把商品名称、分类、价格、库存、销量、规格、标签作为提示词交给模型，要求输出“副标题 + 描述”两行；
- 自动回填到弹窗的「副标题」「商品描述」输入框，可直接改后保存；
- 未配置 key 或请求失败时，用本地模板引擎按规格/价格生成，保证演示不断；
- 两次调用（导购、文案）都会写入 `xm_ai_logs`，后台 AI 调用日志可看到 `source` 区分 `llm:模型名` 与本地降级。

> 本项目实测记录：接入 `Qwen/Qwen2.5-7B-Instruct` 后，导购调用耗时约 4.9s、文案生成约 1.7s，日志中 `source` 为 `llm:Qwen/Qwen2.5-7B-Instruct`，可在 `docs/screenshots/admin-ai-logs.png` 看到真实记录。

---

## 6. 功能对照（对应课程评分点）

| 要求 | 本项目实现 |
| --- | --- |
| 前台 ≥8 页 | 9 个前台页面（首页/列表/详情/搜索/登录/注册/个人中心/购物车/关于） |
| 页头页脚统一 | `common.js` 动态注入，所有页面一致 |
| Flex / Grid 布局 | 全站 Grid（商品网格、后台卡片）+ Flex（导航、工具栏） |
| JS 交互 ≥6 个 | 轮播切换、搜索联想、搜索历史、选项卡、表单校验、加购动画、数量步进、排序分页、AI 对话、返回顶部、滚动显现（11+） |
| 动画 ≥3 处 | 轮播淡入缩放、商品图悬浮放大、加购飞入 + 购物车弹跳、骨架屏微光、弹窗/Toast 动效 |
| 接口 ≥5 个 | 15+（列表、详情、分类、搜索、联想、登录、注册、资料、订单、统计、商品/分类/用户 CRUD、AI） |
| 列表/详情/搜索 | `list.html` / `detail.html?id=` / `search.html?kw=`，全部 JSON 驱动 |
| 登录注册 + 校验 | `auth.js`：用户名格式、手机号、密码强度、两次一致、协议勾选；session 持久化 |
| 后台 ≥3 实体 CRUD | 商品、分类、用户三实体全量 CRUD + 搜索 + 分页；订单状态修改/删除 |
| 未登录拦截 | 个人中心跳转登录；后台 `guard()` 拦截，非管理员提示无权限 |
| 仪表盘真实数据 | ECharts 三项图表全部由 `Api.getStats()` 实时聚合 |
| 大模型接入 | AI 智能导购 + 后台 AI 商品文案生成，两种业务均记录调用信息 |
| 资源本地化 | 图片、ECharts、SVG 图标全部本地，无 CDN、无框架 |
| 文档 | `agents.md`、`README.md`、`docs/24001010422-马欣宇-interface.md`、`docs/24001010422-马欣宇.sql`、`maxinyu_prompt.md`、`ma_database.md` |

---

## 7. 项目发布链接

- **GitHub 公开仓库**：<https://github.com/422maxinyu/MXY/tree/main/xiaomi-mall>
- **在线演示（GitHub Pages）**：<https://422maxinyu.github.io/MXY/xiaomi-mall/frontend/index.html>

其他页面按 `.../xiaomi-mall/frontend/` 前缀拼接，例如：

| 页面 | 地址 |
| --- | --- |
| 首页 | `.../frontend/index.html` |
| 列表 | `.../frontend/list.html?category=2` |
| 详情 | `.../frontend/detail.html?id=5` |
| 搜索 | `.../frontend/search.html?kw=小米` |
| 登录 | `.../frontend/login.html` |
| 个人中心 | `.../frontend/profile.html` |
| 购物车 | `.../frontend/cart.html` |
| 后台 | `.../frontend/admin/index.html` |

> 部署方式：仓库 **Settings → Pages**，Source 选 `Deploy from a branch`，Branch `main`，目录 `/ (root)`。GitHub Pages 为纯静态托管，Supabase 与 AI 接口由浏览器直连，无需服务端。

---

## 8. 测试情况

- `node --check` 校验全部 JS 文件语法通过。
- 使用 jsdom 对 9 个前台页面 + 后台做了渲染自测：页头注入、商品渲染、筛选分页、详情、搜索、购物车合计、个人中心订单、后台权限拦截与表格均通过，无运行时错误。
- 已在 Chrome / Edge 中手工验证页面布局、图片加载、页面跳转、登录注册、加购下单、后台增删改查与图表展示。

---

## 9. 已知限制

- 演示数据中的商品图片来自公开商品图，仅用于课堂作业展示，版权归原品牌方。
- 密码明文存储、RLS 宽松策略仅用于课程演示，不可直接用于生产。
- 支付环节未接入真实支付，结算为生成订单记录。
