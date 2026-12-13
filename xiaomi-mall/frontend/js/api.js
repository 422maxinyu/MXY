/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Trae
 * 文件：js/api.js
 */
/**
 * 统一数据接口层（马欣宇 24001010422）
 * ------------------------------------------------------------
 * 设计思路：页面只调用 MA_Api 的方法，不关心数据来自哪里。
 *  - 配置了 Supabase（config.js 填写 url + anon key）→ 走 Supabase REST 真实接口
 *  - 未配置 → 走内置演示数据（localStorage 持久化），保证离线也能完整演示
 * 所有方法均为 async，返回 JSON 结构，满足“前后端分离、JSON 驱动渲染”。
 */
(function () {
  const cfg = window.MA_APP_CONFIG || {};
  const SB_URL = (cfg.supabaseUrl || "").replace(/\/+$/, "");
  const SB_KEY = cfg.supabaseAnonKey || "";
  const MODE = SB_URL && SB_KEY ? "supabase" : "local";
  const DB_KEY = "xm_mall_db_v2";
  const CART_KEY = "xm_cart";
  const SESSION_KEY = "xm_session";
  const AI_LOG_KEY = "xm_ai_logs";
  const LOCAL_ORDER_BASE = 1001;

  /* ---------------------- 本地数据库 ---------------------- */
  function MA_clone(v) { return JSON.parse(JSON.stringify(v)); }

  function db() {
    localStorage.removeItem("xm_mall_db_v1");
    let raw = localStorage.getItem(DB_KEY);
    const seed = MA_clone(window.MA_SEED_DATA);
    seed.MA_orders = seed.MA_orders || [];
    if (!raw) {
      localStorage.setItem(DB_KEY, JSON.stringify(seed));
      return seed;
    }
    try {
      const cached = JSON.parse(raw);
      let changed = false;
      Object.keys(seed).forEach(function (key) {
        if (!Array.isArray(cached[key])) {
          cached[key] = MA_clone(seed[key]);
          changed = true;
        }
      });
      if (changed) MA_save(cached);
      return cached;
    } catch (e) {
      localStorage.setItem(DB_KEY, JSON.stringify(seed));
      return MA_clone(seed);
    }
  }
  function MA_save(next) { localStorage.setItem(DB_KEY, JSON.stringify(next)); }

  /* ---------------------- Supabase 请求 ---------------------- */
  async function sb(path, options) {
    const opt = options || {};
    const headers = Object.assign({
      "apikey": SB_KEY,
      "Authorization": "Bearer " + SB_KEY,
      "Content-Type": "application/json"
    }, opt.headers || {});
    // count=exact：由响应头 Content-Range 返回总数，避免额外再发一次统计请求
    if (opt.count) headers["Prefer"] = (headers["Prefer"] ? headers["Prefer"] + "," : "") + "count=exact";
    const url = SB_URL + "/rest/v1/" + path;
    const res = await fetch(url, {
      method: opt.method || "GET",
      headers: headers,
      body: opt.body ? JSON.stringify(opt.body) : undefined
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error("接口请求失败(" + res.status + ")：" + text.slice(0, 120));
    }
    if (res.status === 204) return opt.count ? { rows: [], total: 0 } : [];
    const data = await res.json();
    if (!opt.count) return data;
    // Content-Range 形如 "0-7/123"，取斜杠后的总数
    const cr = res.headers.get("Content-Range") || "";
    const m = cr.match(/\/(\d+)$/);
    const total = m ? parseInt(m[1], 10) : (Array.isArray(data) ? data.length : 0);
    return { rows: data, total: total };
  }

  /* ---------------------- 安全与工具 ---------------------- */
  /* 本地日期 YYYY-MM-DD（避免 toISOString 的 UTC 时区错位，国内用户夜间下单不会错日） */
  function MA_localDate(d) {
    const dt = d || new Date();
    return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
  }
  function MA_localDateTime(d) {
    const dt = d || new Date();
    const p = function (n) { return String(n).padStart(2, "0"); };
    return MA_localDate(dt) + " " + p(dt.getHours()) + ":" + p(dt.getMinutes()) + ":" + p(dt.getSeconds());
  }

  /* 密码哈希存储：优先 SHA-256（安全上下文），非安全上下文用兜底哈希，始终输出 64 位十六进制 */
  function MA_isHash(s) { return typeof s === "string" && /^[a-f0-9]{64}$/.test(s); }
  async function MA_hashPassword(pw) {
    const str = String(pw);
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    }
    // 非安全上下文兜底（保证 file:// 等场景仍可运行）
    let h1 = 0x811c9dc5 >>> 0, h2 = 0x01000193 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h1 = Math.imul(h1 ^ str.charCodeAt(i), 16777619) >>> 0;
      h2 = Math.imul(h2 ^ str.charCodeAt(i), 16777619) >>> 0;
    }
    const hex = (h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0"));
    return (hex + hex + hex + hex).slice(0, 64);
  }
  async function MA_verifyPassword(input, stored) {
    if (MA_isHash(stored)) return (await MA_hashPassword(input)) === stored;
    return String(input) === String(stored); // 兼容历史明文数据
  }
  async function MA_upgradePassword(userId, newHash) {
    try {
      if (MODE === "supabase") {
        await sb("MA_users?id=eq." + encodeURIComponent(userId), { method: "PATCH", body: { password: newHash } });
      } else {
        const d = db();
        const u = d.MA_users.find(function (x) { return String(x.id) === String(userId); });
        if (u) { u.password = newHash; MA_save(d); }
      }
    } catch (e) { /* 升级失败不影响本次登录 */ }
  }

  /* ---------------------- 商品 ---------------------- */
  const SORT_MAP = {
    recommend: { local: (a, b) => b.sales - a.sales, sb: "sales.desc" },
    sales: { local: (a, b) => b.sales - a.sales, sb: "sales.desc" },
    "price-asc": { local: (a, b) => a.price - b.price, sb: "price.asc" },
    "price-desc": { local: (a, b) => b.price - a.price, sb: "price.desc" },
    newest: { local: (a, b) => b.id - a.id, sb: "id.desc" }
  };

  async function MA_getProducts(params) {
    const p = Object.assign({ page: 1, size: 8, category: null, keyword: "", sort: "recommend" }, params || {});
    const page = Math.max(1, parseInt(p.page, 10) || 1);
    const size = Math.max(1, parseInt(p.size, 10) || 8);

    if (MODE === "supabase") {
      const q = [];
      q.push("select=*");
      if (p.category) q.push("category_id=eq." + encodeURIComponent(p.category));
      if (p.keyword) q.push("or=" + encodeURIComponent("(name.ilike.*" + p.keyword + "*,subtitle.ilike.*" + p.keyword + "*,tags.ilike.*" + p.keyword + "*)"));
      const sort = (SORT_MAP[p.sort] || SORT_MAP.recommend).sb;
      q.push("order=" + sort);
      q.push("limit=" + size + "&offset=" + (page - 1) * size);
      // 单次请求同时取当前页数据与总数（Prefer: count=exact → Content-Range）
      const r = await sb("MA_products?" + q.join("&"), { count: true });
      return { items: r.rows, total: r.total, page: page, size: size };
    }

    const d = db();
    let list = d.MA_products.slice();
    if (p.category) list = list.filter(function (x) { return String(x.category_id) === String(p.category); });
    if (p.keyword) {
      const k = p.keyword.toLowerCase();
      const catIds = d.MA_categories.filter(function (c) { return c.name.toLowerCase().indexOf(k) > -1; })
        .map(function (c) { return String(c.id); });
      list = list.filter(function (x) {
        const text = (x.name + x.subtitle + (x.tags || "")).toLowerCase();
        return text.indexOf(k) > -1 || catIds.indexOf(String(x.category_id)) > -1;
      });
    }
    list.sort((SORT_MAP[p.sort] || SORT_MAP.recommend).local);
    const total = list.length;
    return { items: list.slice((page - 1) * size, page * size), total: total, page: page, size: size };
  }

  async function MA_getProduct(id) {
    if (MODE === "supabase") {
      const rows = await sb("MA_products?id=eq." + encodeURIComponent(id) + "&select=*");
      if (!rows.length) throw new Error("商品不存在");
      return rows[0];
    }
    const row = db().MA_products.find(function (x) { return String(x.id) === String(id); });
    if (!row) throw new Error("商品不存在");
    return MA_clone(row);
  }

  async function MA_getCategories() {
    if (MODE === "supabase") return sb("MA_categories?select=*&order=sort.asc");
    return MA_clone(db().MA_categories.slice().sort(function (a, b) { return a.sort - b.sort; }));
  }

  async function MA_searchSuggest(keyword, limit) {
    const k = (keyword || "").trim();
    if (!k) return { products: [], categories: [] };
    // 商品与分类互不依赖，并行请求以降低联想延迟
    const [res, cats] = await Promise.all([
      MA_getProducts({ keyword: k, page: 1, size: limit || 6 }),
      MA_getCategories()
    ]);
    return {
      products: res.items,
      categories: cats.filter(function (c) { return c.name.indexOf(k) > -1; })
    };
  }

  /* ---------------------- 登录 / 用户 ---------------------- */
  async function MA_login(username, password) {
    let user = null;
    if (MODE === "supabase") {
      const rows = await sb("MA_users?username=eq." + encodeURIComponent(username) + "&select=*");
      user = rows[0];
    } else {
      user = db().MA_users.find(function (u) { return u.username === username; });
    }
    if (!user) throw new Error("用户不存在，请先注册");
    if (!(await MA_verifyPassword(password, user.password))) throw new Error("密码错误，请重新输入");
    // 历史明文密码：校验通过后静默升级为哈希，不影响用户登录
    if (!MA_isHash(user.password)) MA_upgradePassword(user.id, await MA_hashPassword(password));
    const session = { id: user.id, username: user.username, phone: user.phone, role: user.role || "user" };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  async function MA_register(payload) {
    const name = payload.username.trim();
    let exists = null;
    if (MODE === "supabase") {
      const rows = await sb("MA_users?username=eq." + encodeURIComponent(name) + "&select=id");
      exists = rows[0];
    } else {
      exists = db().MA_users.find(function (u) { return u.username === name; });
    }
    if (exists) throw new Error("该用户名已被注册");

    const hashed = await MA_hashPassword(payload.password);
    if (MODE === "supabase") {
      const rows = await sb("MA_users", {
        method: "POST",
        headers: { "Prefer": "return=representation" },
        body: [{ username: name, password: hashed, phone: payload.phone, role: "user" }]
      });
      return rows[0];
    }
    const d = db();
    const user = { id: Math.max.apply(null, d.MA_users.map(function (u) { return u.id; })) + 1, username: name, password: hashed, phone: payload.phone, role: "user", created_at: MA_localDate() };
    d.MA_users.push(user);
    MA_save(d);
    return MA_clone(user);
  }

  function MA_getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; }
  }
  function MA_logout() { localStorage.removeItem(SESSION_KEY); }

  async function MA_updateProfile(session, payload) {
    if (MODE === "supabase") {
      await sb("MA_users?id=eq." + session.id, { method: "PATCH", headers: { "Prefer": "return=representation" }, body: payload });
    } else {
      const d = db();
      const u = d.MA_users.find(function (x) { return String(x.id) === String(session.id); });
      if (u) Object.assign(u, payload);
      MA_save(d);
    }
    const next = Object.assign({}, session, payload);
    delete next.password;
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    return next;
  }

  async function MA_getUsers() {
    if (MODE === "supabase") return sb("MA_users?select=*&order=id.asc");
    return MA_clone(db().MA_users);
  }

  async function MA_saveUser(data, id) {
    const body = Object.assign({}, data);
    // 已是哈希（编辑未改密码）则原样保存；新明文则哈希后保存，避免重复哈希
    if (body.password != null && body.password !== "" && !MA_isHash(body.password)) {
      body.password = await MA_hashPassword(body.password);
    }
    if (MODE === "supabase") {
      if (id) {
        const rows = await sb("MA_users?id=eq." + encodeURIComponent(id), { method: "PATCH", headers: { "Prefer": "return=representation" }, body: body });
        return rows[0];
      }
      const rows = await sb("MA_users", { method: "POST", headers: { "Prefer": "return=representation" }, body: [body] });
      return rows[0];
    }
    const d = db();
    if (id) {
      const u = d.MA_users.find(function (x) { return String(x.id) === String(id); });
      if (!u) throw new Error("用户不存在");
      Object.assign(u, body);
      MA_save(d);
      return MA_clone(u);
    }
    const u = Object.assign({ id: MA_nextId(d.MA_users), role: "user", created_at: MA_localDate() }, body);
    d.MA_users.push(u);
    MA_save(d);
    return MA_clone(u);
  }

  async function MA_deleteUser(id) {
    if (MODE === "supabase") return sb("MA_users?id=eq." + encodeURIComponent(id), { method: "DELETE" });
    const d = db();
    d.MA_users = d.MA_users.filter(function (x) { return String(x.id) !== String(id); });
    MA_save(d);
    return true;
  }

  async function MA_deleteOrder(id) {
    if (MODE === "supabase") return sb("MA_orders?id=eq." + encodeURIComponent(id), { method: "DELETE" });
    const d = db();
    d.MA_orders = d.MA_orders.filter(function (x) { return String(x.id) !== String(id); });
    MA_save(d);
    return true;
  }

  /* ---------------------- 购物车 ---------------------- */
  function MA_cartKey() {
    const s = MA_getSession();
    return CART_KEY + "_" + (s ? s.id : "guest");
  }
  function MA_getCart() {
    try { return JSON.parse(localStorage.getItem(MA_cartKey()) || "[]"); } catch (e) { return []; }
  }
  function MA_saveCart(list) { localStorage.setItem(MA_cartKey(), JSON.stringify(list)); }

  function MA_addToCart(product, qty) {
    const list = MA_getCart();
    const n = Math.max(1, parseInt(qty, 10) || 1);
    const found = list.find(function (x) { return String(x.product_id) === String(product.id); });
    if (found) found.qty += n; else list.push({ product_id: product.id, name: product.name, price: product.price, image: product.image, qty: n });
    MA_saveCart(list);
    return list;
  }
  function MA_updateCartQty(productId, qty) {
    let list = MA_getCart();
    const n = parseInt(qty, 10);
    if (n <= 0) list = list.filter(function (x) { return String(x.product_id) !== String(productId); });
    else list.forEach(function (x) { if (String(x.product_id) === String(productId)) x.qty = n; });
    MA_saveCart(list);
    return list;
  }
  function MA_removeCartItem(productId) {
    MA_saveCart(MA_getCart().filter(function (x) { return String(x.product_id) !== String(productId); }));
    return MA_getCart();
  }
  function MA_clearCart() { MA_saveCart([]); }
  function MA_cartCount() { return MA_getCart().reduce(function (s, x) { return s + x.qty; }, 0); }

  /* ---------------------- 订单 ---------------------- */
  async function MA_createOrder(items, session) {
    const total = items.reduce(function (s, x) { return s + x.price * x.qty; }, 0);
    if (MODE === "supabase") {
      const rows = await sb("MA_orders", {
        method: "POST", headers: { "Prefer": "return=representation" },
        body: [{ user_id: session ? session.id : null, items: items, total: total, status: "待发货", created_at: MA_localDate() }]
      });
      MA_clearCart();
      return rows[0];
    }
    const d = db();
    const id = Math.max(LOCAL_ORDER_BASE, d.MA_orders.reduce(function (m, o) { return Math.max(m, o.id); }, 0)) + 1;
    const order = { id: id, user_id: session ? session.id : null, items: items, total: total, status: "待发货", created_at: MA_localDate() };
    d.MA_orders.push(order);
    items.forEach(function (it) {
      const p = d.MA_products.find(function (x) { return String(x.id) === String(it.product_id); });
      if (p) { p.sales += it.qty; p.stock = Math.max(0, p.stock - it.qty); }
    });
    // 记录 AI 调用日志同样放在本地，这里不动
    MA_save(d);
    MA_clearCart();
    return MA_clone(order);
  }

  async function MA_getOrders(params) {
    const p = Object.assign({ page: 1, size: 10, status: "", keyword: "", userId: null }, params || {});
    const page = Math.max(1, parseInt(p.page, 10) || 1);
    const size = Math.max(1, parseInt(p.size, 10) || 10);
    let list;

    if (MODE === "supabase") {
      const q = ["select=*", "order=created_at.desc", "limit=" + size, "offset=" + (page - 1) * size];
      if (p.status) q.push("status=eq." + encodeURIComponent(p.status));
      if (p.userId) q.push("user_id=eq." + encodeURIComponent(p.userId));
      list = await sb("MA_orders?" + q.join("&"));
      if (p.keyword) list = list.filter(function (o) { return String(o.id).indexOf(p.keyword) > -1; });
      const all = await sb("MA_orders?select=id" + (p.status ? "&status=eq." + encodeURIComponent(p.status) : "") + (p.userId ? "&user_id=eq." + encodeURIComponent(p.userId) : ""));
      return { items: list, total: all.length, page: page, size: size };
    }

    list = db().MA_orders.slice();
    if (p.userId) list = list.filter(function (o) { return String(o.user_id) === String(p.userId); });
    if (p.status) list = list.filter(function (o) { return o.status === p.status; });
    if (p.keyword) list = list.filter(function (o) {
      return String(o.id).indexOf(p.keyword) > -1 || (o.items || []).some(function (it) { return it.name.indexOf(p.keyword) > -1; });
    });
    list.sort(function (a, b) { return (b.created_at > a.created_at ? 1 : b.created_at < a.created_at ? -1 : 0); });
    return { items: MA_clone(list.slice((page - 1) * size, page * size)), total: list.length, page: page, size: size };
  }

  async function MA_updateOrderStatus(id, status) {
    if (MODE === "supabase") {
      return sb("MA_orders?id=eq." + encodeURIComponent(id), { method: "PATCH", headers: { "Prefer": "return=representation" }, body: { status: status } });
    }
    const d = db();
    const o = d.MA_orders.find(function (x) { return String(x.id) === String(id); });
    if (o) o.status = status;
    MA_save(d);
    return MA_clone(o);
  }

  /* ---------------------- 后台商品 / 分类维护 ---------------------- */
  function MA_nextId(list) { return list.reduce(function (m, x) { return Math.max(m, Number(x.id)); }, 0) + 1; }

  async function MA_saveProduct(data, id) {
    if (MODE === "supabase") {
      const body = Object.assign({}, data);
      if (id) {
        const rows = await sb("MA_products?id=eq." + encodeURIComponent(id), { method: "PATCH", headers: { "Prefer": "return=representation" }, body: body });
        return rows[0];
      }
      const rows = await sb("MA_products", { method: "POST", headers: { "Prefer": "return=representation" }, body: [body] });
      return rows[0];
    }
    const d = db();
    if (id) {
      const p = d.MA_products.find(function (x) { return String(x.id) === String(id); });
      if (!p) throw new Error("商品不存在");
      Object.assign(p, data);
      MA_save(d);
      return MA_clone(p);
    }
    const p = Object.assign({ id: MA_nextId(d.MA_products), sales: 0, stock: 0 }, data);
    d.MA_products.push(p);
    MA_save(d);
    return MA_clone(p);
  }

  async function MA_deleteProduct(id) {
    if (MODE === "supabase") return sb("MA_products?id=eq." + encodeURIComponent(id), { method: "DELETE" });
    const d = db();
    d.MA_products = d.MA_products.filter(function (x) { return String(x.id) !== String(id); });
    MA_save(d);
    return true;
  }

  async function MA_saveCategory(data, id) {
    if (MODE === "supabase") {
      if (id) {
        const rows = await sb("MA_categories?id=eq." + encodeURIComponent(id), { method: "PATCH", headers: { "Prefer": "return=representation" }, body: data });
        return rows[0];
      }
      const rows = await sb("MA_categories", { method: "POST", headers: { "Prefer": "return=representation" }, body: [data] });
      return rows[0];
    }
    const d = db();
    if (id) {
      const c = d.MA_categories.find(function (x) { return String(x.id) === String(id); });
      if (!c) throw new Error("分类不存在");
      Object.assign(c, data);
      MA_save(d);
      return MA_clone(c);
    }
    const c = Object.assign({ id: MA_nextId(d.MA_categories), sort: d.MA_categories.length + 1 }, data);
    d.MA_categories.push(c);
    MA_save(d);
    return MA_clone(c);
  }

  async function MA_deleteCategory(id) {
    if (MODE === "supabase") return sb("MA_categories?id=eq." + encodeURIComponent(id), { method: "DELETE" });
    const d = db();
    d.MA_categories = d.MA_categories.filter(function (x) { return String(x.id) !== String(id); });
    MA_save(d);
    return true;
  }

  /* ---------------------- 仪表盘统计 ---------------------- */
  function MA_dayOffset(n) {
    const dt = new Date();
    dt.setDate(dt.getDate() - n);
    return MA_localDate(dt);
  }

  async function MA_getStats() {
    const products = MODE === "supabase" ? await sb("MA_products?select=id,name,price,sales,category_id") : MA_clone(db().MA_products);
    const orders = MODE === "supabase" ? await sb("MA_orders?select=id,user_id,total,status,created_at") : MA_clone(db().MA_orders);
    const categories = await MA_getCategories();
    const users = await MA_getUsers();

    const revenue = orders.filter(function (o) { return o.status !== "已取消"; }).reduce(function (s, o) { return s + Number(o.total); }, 0);
    const trend = [];
    for (let i = 13; i >= 0; i--) {
      const day = MA_dayOffset(i);
      const value = orders.filter(function (o) { return String(o.created_at).slice(0, 10) === day && o.status !== "已取消"; })
        .reduce(function (s, o) { return s + Number(o.total); }, 0);
      trend.push({ date: day.slice(5), value: value });
    }
    const byCategory = categories.map(function (c) {
      return { name: c.name, value: products.filter(function (p) { return String(p.category_id) === String(c.id); }).length };
    });
    const statusNames = ["待发货", "已发货", "已完成", "已取消"];
    const byStatus = statusNames.map(function (s) {
      return { name: s, value: orders.filter(function (o) { return o.status === s; }).length };
    });
    return {
      productCount: products.length,
      orderCount: orders.length,
      revenue: revenue,
      userCount: users.length,
      stockTotal: products.reduce(function (s, p) { return s + Number(p.stock || 0); }, 0),
      trend: trend, byCategory: byCategory, byStatus: byStatus
    };
  }

  /* ---------------------- AI 导购（大模型业务功能） ---------------------- */
  function MA_getAiLogs() {
    try { return JSON.parse(localStorage.getItem(AI_LOG_KEY) || "[]"); } catch (e) { return []; }
  }
  function MA_addAiLog(log) {
    const logs = MA_getAiLogs();
    logs.unshift(log);
    localStorage.setItem(AI_LOG_KEY, JSON.stringify(logs.slice(0, 50)));
  }

  function MA_localAnswer(question, products) {
    const q = question || "";
    const hit = products.filter(function (p) {
      return (p.name + p.subtitle + (p.tags || "")).indexOf(q.slice(0, 4)) > -1;
    });
    const candidates = hit.length ? hit : products.slice().sort(function (a, b) { return b.sales - a.sales; }).slice(0, 3);
    const lines = ["根据你的需求，我推荐这几款："];
    candidates.slice(0, 3).forEach(function (p) {
      lines.push("· " + p.name + "（¥" + p.price + "）—— " + (p.subtitle || ""));
    });
    lines.push("想看更多可以到「全部商品」里按分类筛选～");
    return lines.join("\n");
  }

  async function MA_aiRecommend(question) {
    const started = performance.now();
    const products = (await MA_getProducts({ page: 1, size: 20, sort: "sales" })).items;
    const conf = (cfg.ai || {});
    let answer = "";
    let source = "local-fallback";
    let ok = true;

    if (conf.apiKey && conf.endpoint) {
      try {
        const messages = [
          { role: "system", content: "你是小米商城的 AI 导购，用简洁中文推荐商品，只能推荐给定清单中的商品，最多推荐 3 款，并说明理由与价格。" },
          { role: "user", content: "可推荐商品清单：" + products.map(function (p) { return p.name + "/¥" + p.price + "/" + p.subtitle; }).join("；") + "\n\n用户需求：" + question }
        ];
        const res = await fetch(conf.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + conf.apiKey },
          body: JSON.stringify({ model: conf.model, messages: messages, temperature: 0.6 })
        });
        const data = await res.json();
        answer = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : "";
        if (!answer) throw new Error("模型未返回内容");
        source = "llm:" + conf.model;
      } catch (e) {
        ok = false;
        answer = MA_localAnswer(question, products);
        source = "local-fallback(error)";
      }
    } else {
      answer = MA_localAnswer(question, products);
    }

    MA_addAiLog({
      time: MA_localDateTime(),
      model: conf.apiKey ? conf.model : "本地规则引擎",
      prompt: question,
      answer: answer,
      latency: Math.max(1, Math.round(performance.now() - started)) + "ms",
      source: source,
      ok: ok
    });
    return { answer: answer, source: source };
  }

  /* 商品文案生成：优先调用大模型，未配置时用本地模板，每次都记录调用信息 */
  function MA_localCopy(info) {
    const specs = String(info.specs || "").split("|").filter(Boolean).slice(0, 3)
      .map(function (s) { const kv = s.split(":"); return kv[1] ? kv[1] + " " + kv[0] : s; });
    const points = specs.length ? specs.join(" · ") : (info.category || "数码") + "优选";
    const subtitle = points + "｜到手价 ¥" + info.price;
    const description = (info.name || "该商品") + " 主打" + points + "，" +
      (info.tags ? "定位「" + info.tags + "」，" : "") +
      "现价 ¥" + info.price + (info.oldPrice ? "（原价 ¥" + info.oldPrice + "）" : "") +
      "，库存 " + (info.stock || 0) + " 件、累计销量 " + (info.sales || 0) + " 件。" +
      "适合注重日常使用体验、追求性价比的用户，支持官方正品、全国联保与 7 天无理由退货。";
    return { subtitle: subtitle, description: description };
  }

  async function MA_aiCopy(info) {
    const started = performance.now();
    const conf = (cfg.ai || {});
    let subtitle = "";
    let description = "";
    let source = "local-template";
    let ok = true;

    if (conf.apiKey && conf.endpoint) {
      try {
        const messages = [
          { role: "system", content: "你是小米商城的商品文案编辑。输出两行：第一行以“副标题：”开头，不超过 22 个汉字、含 2-3 个核心卖点；第二行以“描述：”开头，80-120 字，突出卖点、价格与适用人群，不要夸大。" },
          { role: "user", content: "商品信息：" + JSON.stringify(info) }
        ];
        const res = await fetch(conf.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + conf.apiKey },
          body: JSON.stringify({ model: conf.model, messages: messages, temperature: 0.7 })
        });
        const data = await res.json();
        const text = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : "";
        if (!text) throw new Error("模型未返回内容");
        const lines = text.split("\n").filter(function (l) { return l.trim(); });
        subtitle = (lines.find(function (l) { return /副标题/.test(l); }) || "").replace(/^.*副标题[:：]\s*/,"").trim();
        description = (lines.find(function (l) { return /描述/.test(l); }) || "").replace(/^.*描述[:：]\s*/,"").trim();
        if (!subtitle || !description) throw new Error("文案格式解析失败");
        source = "llm:" + conf.model;
      } catch (e) {
        ok = false;
        const fb = MA_localCopy(info);
        subtitle = fb.subtitle; description = fb.description;
        source = "local-template(error)";
      }
    } else {
      const fb = MA_localCopy(info);
      subtitle = fb.subtitle; description = fb.description;
    }

    MA_addAiLog({
      time: MA_localDateTime(),
      model: conf.apiKey ? conf.model : "本地模板引擎",
      prompt: "为商品生成卖点文案：" + (info.name || ""),
      answer: "副标题：" + subtitle + "\n描述：" + description,
      latency: Math.max(1, Math.round(performance.now() - started)) + "ms",
      source: source,
      ok: ok,
      type: "商品文案"
    });
    return { subtitle: subtitle, description: description, source: source };
  }

  window.MA_Api = {
    mode: MODE,
    getProducts: MA_getProducts,
    getProduct: MA_getProduct,
    getCategories: MA_getCategories,
    searchSuggest: MA_searchSuggest,
    login: MA_login,
    register: MA_register,
    getSession: MA_getSession,
    logout: MA_logout,
    updateProfile: MA_updateProfile,
    getUsers: MA_getUsers,
    saveUser: MA_saveUser,
    deleteUser: MA_deleteUser,
    deleteOrder: MA_deleteOrder,
    getCart: MA_getCart,
    addToCart: MA_addToCart,
    updateCartQty: MA_updateCartQty,
    removeCartItem: MA_removeCartItem,
    clearCart: MA_clearCart,
    cartCount: MA_cartCount,
    createOrder: MA_createOrder,
    getOrders: MA_getOrders,
    updateOrderStatus: MA_updateOrderStatus,
    saveProduct: MA_saveProduct,
    deleteProduct: MA_deleteProduct,
    saveCategory: MA_saveCategory,
    deleteCategory: MA_deleteCategory,
    getStats: MA_getStats,
    aiRecommend: MA_aiRecommend,
    aiCopy: MA_aiCopy,
    getAiLogs: MA_getAiLogs
  };

  /* 需求：服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error） */
  /* 注意：同步方法必须保持同步返回，只有返回 Promise 的方法才走 then 链路 */
  (function () {
    const raw = window.MA_Api;
    const wrapped = {};
    Object.keys(raw).forEach(function (key) {
      const fn = raw[key];
      if (typeof fn !== "function") { wrapped[key] = fn; return; }
      wrapped[key] = function () {
        const args = Array.prototype.slice.call(arguments);
        const t0 = Date.now();
        let out;
        try {
          out = fn.apply(raw, args);
        } catch (err) {
          console.error("[接口] MA_Api." + key + " 请求失败（" + (Date.now() - t0) + "ms）", err && err.message ? err.message : err);
          throw err;
        }
        if (out && typeof out.then === "function") {
          return out.then(function (data) {
            console.log("[接口] MA_Api." + key + " 返回数据（" + (Date.now() - t0) + "ms）", { 参数: args, 数据: data });
            return data;
          }).catch(function (err) {
            console.error("[接口] MA_Api." + key + " 请求失败（" + (Date.now() - t0) + "ms）", err && err.message ? err.message : err);
            throw err;
          });
        }
        console.log("[接口] MA_Api." + key + " 返回数据（" + (Date.now() - t0) + "ms）", { 参数: args, 数据: out });
        return out;
      };
    });
    window.MA_Api = wrapped;
  })();
})();
