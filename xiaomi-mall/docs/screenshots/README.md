# 验收截图说明

本项目所有截图均为 Chrome 实际渲染（窗口宽 1440px，整页截图），不是设计稿。

| 文件 | 对应页面 | 截图内容 |
| --- | --- | --- |
| `index.png` | index.html | 首页整页：页头、轮播、品类精选、为你推荐 10 款商品、服务保障、AI 智能导购 |
| `index-ai.png` | index.html | 首页 AI 导购真实问答结果（提问 + 模型回复 + 推荐商品） |
| `list.png` | list.html?category=2 | 耳机分类列表：左侧分类筛选、排序栏、商品卡片 |
| `detail.png` | detail.html?id=5 | Xiaomi 15 详情：图集、价格评分、颜色与数量选择、加购/立即购买、参数标签页、同类推荐 |
| `search.png` | search.html?kw=耳机 | 关键词搜索结果（关键词同时匹配分类名，命中该分类全部商品） |
| `login.png` | login.html | 登录页表单与校验提示位 |
| `register.png` | register.html | 注册页（手机号/密码/确认密码/协议勾选校验） |
| `profile.png` | profile.html | 个人中心：账号信息、我的订单、资料修改 |
| `cart.png` | cart.html | 空购物车状态 |
| `cart-filled.png` | cart.html | 已登录并加购：商品清单、数量增减、订单摘要与结算 |
| `about.png` | about.html | 品牌介绍 / 项目说明 |
| `admin.png` | admin/index.html | 未登录访问后台的权限拦截页 |
| `admin-dashboard.png` | admin/index.html | 数据仪表盘：4 个 KPI、销售额折线、订单状态环形图、分类柱状图、热销 TOP5（均由接口聚合） |
| `admin-products.png` | admin/index.html#商品管理 | 商品管理：搜索、分类筛选、分页、编辑/删除、新增 |
| `admin-orders.png` | admin/index.html#订单管理 | 订单管理：状态筛选、搜索、分页、改状态/删除 |
| `admin-ai-copy.png` | admin/index.html（新增商品弹窗） | 点「AI 生成卖点文案」后副标题与描述自动回填 |
| `admin-ai-logs.png` | admin/index.html#AI调用日志 | 两条真实调用记录：AI 商品文案 + AI 智能导购（含模型、提示词、耗时、来源） |

环境说明：截图时 `Api.mode = "local"`（未填 Supabase 配置），数据来自内置演示数据；
填好 `frontend/js/config.js` 的 Supabase URL 与 anon key 后，同一套页面直接渲染真实数据库，无需改代码。
AI 三张截图（`index-ai.png`、`admin-ai-copy.png`、`admin-ai-logs.png`）是**真实大模型调用结果**：
模型为 `Qwen/Qwen2.5-7B-Instruct`（OpenAI 兼容接口），日志中记录真实耗时（1.7s / 4.9s）与 `source=llm:...`。
在未配置模型密钥的机器上，同一功能会自动降级为本地规则/模板，界面一致、日志标记为本地来源。
