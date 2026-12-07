# agents.md — 项目开发约定

> 项目：小米商城（仿站，教学演示）
> 作者：马欣宇 24001010422
> 课程：《高级网页设计 I》三级项目

## 1. 项目定位

- 前台：小米商城核心购物流程（首页 / 列表 / 详情 / 搜索 / 登录 / 注册 / 个人中心 / 购物车 / 品牌介绍）。
- 后台：数据仪表盘 + 商品、分类、用户三实体管理 + 订单管理 + AI 调用日志。
- 数据：优先接入 Supabase（BaaS，满足“真实后端接口”要求）；未配置时使用内置演示数据，保证离线可运行、可截图。

## 2. 目录约定

```
xiaomi-mall/
├─ frontend/            前台 + 后台（纯静态，可直接部署）
│  ├─ index.html        首页
│  ├─ list.html         栏目列表页
│  ├─ detail.html       内容详情页（?id=）
│  ├─ search.html       搜索结果页（?kw=）
│  ├─ login.html        登录
│  ├─ register.html     注册
│  ├─ profile.html      个人中心（需登录）
│  ├─ cart.html         购物车
│  ├─ about.html        品牌介绍
│  ├─ admin/            后台管理（index.html + admin.css + admin.js）
│  ├─ css/              全站样式（style.css）
│  ├─ js/               接口层与页面逻辑
│  ├─ images/           所有商品图片（英文命名，本地存放）
│  └─ fonts/            预留本地字体/图标目录
├─ docs/                数据库 SQL、接口文档、提示词记录、报告正文、验收截图
├─ 启动项目.bat          双击启动本地静态服务器并打开首页
├─ agents.md            本文件
└─ README.md            项目说明与运行步骤
```

## 3. 命名规范

- 文件、目录、图片全部使用英文小写，采用下划线或连字符分隔，禁止中文与空格。
- 图片命名：`p_<产品线>.jpg`，例如 `p_phone.jpg`、`p_band.jpg`。
- JS 全局对象统一挂在 `window.Api` / `window.UI` / `window.Icons`，页面脚本使用 IIFE，避免污染全局。

## 4. 代码规范

- 不使用 Vue / React / jQuery / Bootstrap 等框架；布局只使用 Flex 与 Grid。
- 允许使用 ECharts（已下载为本地 js/echarts.min.js，不走 CDN）、内联 SVG 图标。
- 每个 HTML 头部必须写明“姓名：马欣宇 / 学号：24001010422 / 页面说明”。
- 数据一律通过 `Api` 接口层获取，页面不直接拼接 Supabase 请求，也不写死数据。
- 提交信息使用 `type: 描述` 形式（feat / fix / docs / chore）。

## 5. 数据与安全约定

- Supabase 地址与 anon key 仅填写在 `js/config.js`，不提交其他密钥；生产环境应改用 service key 的服务端接口并收紧 RLS。
- 模型密钥一律放在 `js/config.secret.js`（已在 `.gitignore` 忽略，每个页面在 `config.js` 之后加载），禁止写进 `config.js` 提交。
- 课程演示阶段为便于前端直接增删改查，RLS 采用宽松策略，README 中已注明风险。
- 密码以明文存储仅用于课堂演示，真实项目必须使用 Supabase Auth 或加盐哈希。

## 6. 交付物清单

- 源码：frontend 全量文件 + docs
- 数据库：docs/database.sql（可直接在 Supabase SQL Editor 执行）
- 接口文档：docs/interface.md
- 提示词记录：docs/prompt-log.md（≥10 条）
- 项目说明：README.md
- 演示：GitHub Pages 在线地址 + 各页面截图
