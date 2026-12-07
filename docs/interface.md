# 接口文档

> 项目：小米商城（马欣宇 24001010422）
> 数据层：`frontend/js/api.js`，页面统一通过 `window.Api.xxx()` 调用
> 后端：Supabase（PostgREST）。配置 `js/config.js` 中的 `supabaseUrl` / `supabaseAnonKey` 后自动切换为真实数据库；未配置时使用同构的本地演示数据，**函数签名与返回结构完全一致**。

## 0. 约定

- 所有接口均为异步（`async`），返回 JSON 结构；失败时抛出 `Error`，页面用 `try/catch` 处理并提示。
- Supabase 请求头：
  - `apikey: <anon key>`
  - `Authorization: Bearer <anon key>`
  - `Content-Type: application/json`
- 写操作统一带 `Prefer: return=representation`，便于前端拿到写入结果。
- 基础地址：`https://<project-ref>.supabase.co/rest/v1`

---

## 1. 商品列表 / 分页 / 分类筛选 / 搜索

**前端方法**：`Api.getProducts({ page, size, category, keyword, sort })`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 8 |
| category | number | 否 | 分类 id，空表示全部 |
| keyword | string | 否 | 关键词，匹配名称/副标题/标签/分类名 |
| sort | string | 否 | recommend / sales / price-asc / price-desc / newest |

**Supabase 请求**

```
GET /rest/v1/products?select=*&category_id=eq.2&order=sales.desc&limit=8&offset=0
GET /rest/v1/products?select=*&or=(name.ilike.*耳机*,subtitle.ilike.*耳机*,tags.ilike.*耳机*)
```

**响应示例**

```json
{
  "items": [
    {
      "id": 4,
      "name": "REDMI Buds 8",
      "subtitle": "至高 50dB 宽频降噪｜11mm 高动态单元",
      "price": 229,
      "old_price": 249,
      "image": "images/p_buds2.jpg",
      "category_id": 2,
      "stock": 200,
      "sales": 4200,
      "tags": "爆款",
      "color": "冰釉白 / 子夜黑"
    }
  ],
  "total": 3,
  "page": 1,
  "size": 8
}
```

---

## 2. 商品详情

**前端方法**：`Api.getProduct(id)`

```
GET /rest/v1/products?id=eq.5&select=*
```

**响应**：单个商品对象（同列表 item 字段，另含 `specs`、`description`）。不存在时抛出 `"商品不存在"`。

---

## 3. 分类列表

**前端方法**：`Api.getCategories()`

```
GET /rest/v1/categories?select=*&order=sort.asc
```

```json
[{ "id": 1, "name": "手机", "slug": "phone", "icon": "phone", "sort": 1 }]
```

---

## 4. 搜索联想

**前端方法**：`Api.searchSuggest(keyword, limit)`

内部复用接口 1 与接口 3，返回：

```json
{
  "products": [ { "id": 2, "name": "REDMI 头戴降噪耳机", "price": 349, "image": "images/p_headphone.jpg" } ],
  "categories": [ { "id": 2, "name": "耳机" } ]
}
```

---

## 5. 登录

**前端方法**：`Api.login(username, password)`

```
GET /rest/v1/users?username=eq.admin&select=*
```

服务端校验密码后写入 `localStorage.xm_session`。返回：

```json
{ "id": 1, "username": "admin", "phone": "13800000001", "role": "admin" }
```

失败提示：`用户不存在，请先注册` / `密码错误，请重新输入`。

---

## 6. 注册

**前端方法**：`Api.register({ username, password, phone })`

```
POST /rest/v1/users
Prefer: return=representation

[{ "username": "test_user", "password": "abc123", "phone": "13900000000", "role": "user" }]
```

同名已存在时抛出 `"该用户名已被注册"`。

---

## 7. 更新个人资料

**前端方法**：`Api.updateProfile(session, payload)`（如 `{ phone }`）

```
PATCH /rest/v1/users?id=eq.2
Prefer: return=representation
```

---

## 8. 订单列表（支持用户维度 / 状态 / 搜索 / 分页）

**前端方法**：`Api.getOrders({ page, size, status, keyword, userId })`

```
GET /rest/v1/orders?select=*&user_id=eq.2&status=eq.已完成&order=created_at.desc&limit=10&offset=0
```

```json
{
  "items": [
    {
      "id": 1003,
      "user_id": 2,
      "items": [{ "product_id": 5, "name": "Xiaomi 15", "price": 4499, "qty": 1 }],
      "total": 4499,
      "status": "已发货",
      "created_at": "2026-11-12"
    }
  ],
  "total": 6,
  "page": 1,
  "size": 10
}
```

---

## 9. 创建订单（结算）

**前端方法**：`Api.createOrder(items, session)`

```
POST /rest/v1/orders
Prefer: return=representation

[{ "user_id": 2, "items": [...], "total": 458, "status": "待发货", "created_at": "2026-12-03" }]
```

成功后清空购物车；本地模式下同时累加对应商品销量、扣减库存。

---

## 10. 修改订单状态 / 删除订单（后台）

```
PATCH /rest/v1/orders?id=eq.1013     body: { "status": "已发货" }
DELETE /rest/v1/orders?id=eq.1013
```

前端方法：`Api.updateOrderStatus(id, status)`、`Api.deleteOrder(id)`。

---

## 11. 后台商品维护（增 / 改 / 删）

```
POST   /rest/v1/products                 body: [{ name, price, image, category_id, stock, sales, ... }]
PATCH  /rest/v1/products?id=eq.11        body: { name, price, ... }
DELETE /rest/v1/products?id=eq.11
```

前端方法：`Api.saveProduct(data, id?)`、`Api.deleteProduct(id)`。

---

## 12. 后台分类维护

```
POST   /rest/v1/categories               body: [{ name, slug, icon, sort }]
PATCH  /rest/v1/categories?id=eq.8       body: { name, sort, ... }
DELETE /rest/v1/categories?id=eq.8
```

前端方法：`Api.saveCategory(data, id?)`、`Api.deleteCategory(id)`。

---

## 13. 后台用户维护

```
GET    /rest/v1/users?select=*&order=id.asc
POST   /rest/v1/users                    body: [{ username, password, phone, role }]
PATCH  /rest/v1/users?id=eq.5            body: { phone, role, ... }
DELETE /rest/v1/users?id=eq.5
```

前端方法：`Api.getUsers()`、`Api.saveUser(data, id?)`、`Api.deleteUser(id)`。

---

## 14. 仪表盘统计

**前端方法**：`Api.getStats()`

由 `products`、`orders`、`users`、`categories` 四张表聚合计算（本地模式同样从数据中实时计算，不写死）：

```json
{
  "productCount": 10,
  "orderCount": 13,
  "revenue": 31643,
  "userCount": 5,
  "stockTotal": 839,
  "trend": [{ "date": "11-20", "value": 2999 }],
  "byCategory": [{ "name": "手机", "value": 1 }],
  "byStatus": [{ "name": "待发货", "value": 3 }]
}
```

---

## 15. AI 业务接口（大模型）

### 15.1 AI 智能导购

**前端方法**：`Api.aiRecommend(question)`

- 已配置 `APP_CONFIG.ai.apiKey`：调用 OpenAI 兼容接口 `POST {endpoint}`，`model` 取自配置，系统提示词约束只能推荐商品清单内的商品。
- 未配置：本地规则引擎按销量/关键词给出推荐，保证功能可演示。
- 每次调用写入 `localStorage.xm_ai_logs`（时间、模型、提示词、回答、耗时、来源），后台“AI 调用日志”页展示。

```json
{ "answer": "根据你的需求，我推荐这几款：…", "source": "llm:gpt-4o-mini" }
```

### 15.2 AI 商品文案生成

**前端方法**：`Api.aiCopy({ name, category, price, oldPrice, stock, sales, tags, specs })`

- 后台「商品管理 → 新增/编辑」弹窗的“AI 生成卖点文案”按钮调用。
- 提示词要求模型输出两行：`副标题：`（≤22 字，2-3 个卖点）与 `描述：`（80-120 字，含卖点、价格、适用人群）；返回后自动回填表单。
- 未配置 key 或格式解析失败：回退到本地模板引擎（按规格、价格、库存拼接），`source` 标记为 `local-template`。
- 同样写入 `xm_ai_logs`，`type` 字段为 `商品文案`，可与导购记录区分。

```json
{
  "subtitle": "40dB 降噪 · 70小时 续航 · 40mm 单元｜到手价 ¥349",
  "description": "REDMI 头戴降噪耳机 主打40dB 降噪 · 70小时 续航 · 40mm 单元，定位「热销」…",
  "source": "llm:gpt-4o-mini"
}
```

---

## 16. 本地存储键说明

| 键 | 内容 |
| --- | --- |
| `xm_mall_db_v1` | 本地演示数据库（分类/商品/用户/订单） |
| `xm_session` | 当前登录用户信息 |
| `xm_cart_<userId|guest>` | 购物车 |
| `xm_search_history` | 搜索历史（最多 8 条） |
| `xm_last_user` | 记住的用户名 |
| `xm_ai_logs` | AI 调用日志（最多 50 条） |
