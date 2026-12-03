# 验收截图说明（本项目均使用页面真实渲染截图，不是设计稿）

| 文件 | 对应页面 | 截图内容 |
| --- | --- | --- |
| `index.png` | index.html | 首页整页：页头、轮播（已自动切到第 3 屏）、品类精选、为你推荐 10 款商品、服务保障、AI 导购 |
| `list.png` | list.html?category=2 | 耳机分类列表：左侧分类筛选、排序栏、商品卡片、分页提示 |
| `detail.png` | detail.html?id=5 | Xiaomi 15 详情：图集、价格/评分、颜色与数量选择、加购与立即购买、参数标签页、同类推荐 |
| `search.png` | search.html?kw=耳机 | 关键词搜索结果（关键词同时匹配分类名，命中该分类全部商品） |
| `cart-filled.png` | cart.html | 已登录并加购后的购物车：商品清单、数量增减、订单摘要与结算按钮 |
| `login.png` | login.html | 登录页表单（含账号密码校验提示位） |
| `register.png` | register.html | 注册页表单（手机号/密码/确认密码校验） |
| `profile.png` | profile.html | 个人中心：账号信息、我的订单、资料修改 |
| `about.png` | about.html | 关于我们 / 项目说明页 |
| `admin.png` | admin/index.html | 未登录访问后台时的拦截页（权限拦截证据） |
| `admin-dashboard.png` | admin/index.html | 管理员登录后的数据仪表盘：4 个 KPI、销售额折线、订单状态环形图、分类柱状图、热销 TOP5（数据均来自接口） |
| `admin-products.png` | admin/index.html#商品管理 | 商品管理：搜索、分类筛选、分页、每行编辑/删除、新增按钮 |
| `admin-orders.png` | admin/index.html#订单管理 | 订单管理：状态筛选、搜索、分页、改状态/删除 |

截图环境：Chrome 无头模式，窗口宽 1440px，整页纵向拼接；数据源为本地演示数据（`Api.mode = "local"`）。
配置 Supabase URL 与 anon key 后，同一套页面可直接切换为真实数据库渲染，无需改代码。
