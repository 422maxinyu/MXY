# AGENTS.md — 项目开发规则

> 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Doubao
> 项目：小米商城（高级网页设计 I 三级项目）

## 一、项目结构与技术栈（课程提示词）

- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；`fonts/` 存放 iconfont 图标文件（如果有）
- 后台和数据库使用 Supabase，CDN 下载到本地，每个表里有 20 条有意义的模拟数据
- 所有修改的文件都在 `frontend/` 目录

## 二、命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `MA_` 开头
- 每个文件头部包含注释块：
  `姓名：马欣宇 | 学号：24001010422 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}`

## 三、记录文件（一律追加写入，禁止覆盖已有内容）

- `maaxinyu_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称
- `ma_database.md`（项目根目录）：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT）

## 四、前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 detail 的页面除外

---

## 五、本项目定位

- 前台：小米商城核心购物流程（首页 / 列表 / 详情 / 搜索 / 登录 / 注册 / 个人中心 / 购物车 / 品牌介绍）
- 后台：数据仪表盘 + 商品、分类、用户三实体管理 + 订单管理 + AI 调用日志
- 数据：优先接入 Supabase（BaaS，满足“真实后端接口”要求）；未配置时使用内置演示数据，保证离线可运行、可截图

## 六、目录约定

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
│  ├─ css/              全站样式（maxinyu.css，本人姓名全拼）
│  ├─ js/               接口层与页面逻辑
│  ├─ images/           所有商品图片（英文命名，本地存放）
│  └─ fonts/            预留本地字体/图标目录
├─ docs/                数据库 SQL、接口文档、截图
├─ maaxinyu_prompt.md   AI 开发指令记录
├─ ma_database.md       数据库变更记录
├─ AGENTS.md            本文件
└─ README.md            项目说明与运行步骤
```

## 七、代码规范

- 不使用 Vue / React / jQuery / Bootstrap 等框架；布局只使用 Flex 与 Grid
- ECharts 下载为本地 `js/echarts.min.js`，不走 CDN
- 每个 HTML 头部写明姓名、学号、时间、大模型与页面说明
- 数据一律通过 `MA_Api` 接口层获取，页面不直接拼接 Supabase 请求，也不写死数据
- 提交信息使用 `type: 描述` 形式（feat / fix / docs / chore）

## 八、数据与安全

- `js/config.js` 只放 Supabase 地址与 anon key；大模型密钥放 `js/config.secret.js` 并已加入 `.gitignore`
- 课程演示阶段 RLS 采用宽松策略，README 已注明风险；公开仓库不得提交 `config.secret.js`
- 密码以 SHA-256 哈希存储，旧明文数据在首次登录时自动升级

## 九、演示账号

- 管理员：`admin / admin123`
- 普通用户：`maxinyu / 123456`（含 5 笔订单记录）
