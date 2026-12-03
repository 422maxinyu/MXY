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
new-chat/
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
│  ├─ css/style.css          # 全站样式
│  ├─ js/
│  │  ├─ config.js           # Supabase / AI 配置
│  │  ├─ seed.js             # 内置演示数据
│  │  ├─ api.js              # 统一数据接口层（15+ 接口）
│  │  ├─ common.js           # 页头页脚 / 图标 / Toast / 搜索联想 / 加购动画
│  │  ├─ home.js list.js detail.js search.js auth.js profile.js cart.js
│  │  └─ echarts.min.js      # 本地 ECharts（非 CDN）
│  ├─ images/                # 本地商品图（英文命名）
│  └─ fonts/                 # 预留本地字体/图标目录
├─ docs/
│  ├─ database.sql           # 建表 + 种子数据 + RLS（可直接在 Supabase 执行）
│  ├─ interface.md           # 接口文档（参数、请求、响应示例）
│  └─ prompt-log.md          # 提示词记录（14 条）
├─ agents.md                 # 项目开发约定
├─ README.md
└─ .gitignore
```

---

## 3. 本地运行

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
2. 进入 **SQL Editor**，把 `docs/database.sql` 全文粘贴执行（会建 4 张表并写入演示数据）。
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

## 5. AI 导购（大模型业务功能）

在 `js/config.js` 的 `ai` 中填入任意 OpenAI 兼容接口：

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
| 大模型接入 | AI 导购 + 调用日志 |
| 资源本地化 | 图片、ECharts、SVG 图标全部本地，无 CDN、无框架 |
| 文档 | `agents.md`、`README.md`、`docs/interface.md`、`docs/database.sql`、`docs/prompt-log.md` |

---

## 7. 发布到 GitHub Pages

1. 将项目推送到 GitHub 仓库（建议仓库根目录即本项目根目录，`frontend/` 保持完整）。
2. 仓库 **Settings → Pages**：Source 选 `Deploy from a branch`，Branch 选 `main`，目录 `/ (root)`，保存。
3. 等待 1~5 分钟，访问 `https://<用户名>.github.io/<仓库名>/frontend/index.html`。
4. 各页面在线地址（用于报告“发布图”截图）：
   - `.../frontend/index.html`
   - `.../frontend/list.html`
   - `.../frontend/detail.html?id=5`
   - `.../frontend/admin/index.html`

> GitHub Pages 是纯静态托管，Supabase 与 AI 接口走浏览器直连，仍可正常使用；若使用 `file://` 之外的路径，请确保 `images/` 目录一并上传（区分大小写）。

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
