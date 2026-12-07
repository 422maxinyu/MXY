/**
 * 统一数据接口层（马欣宇 24001010422）
 * ------------------------------------------------------------
 * 设计思路：页面只调用 Api 的方法，不关心数据来自哪里。
 *  - 配置了 Supabase（config.js 填写 url + anon key）→ 走 Supabase REST 真实接口
 *  - 未配置 → 走内置演示数据（localStorage 持久化），保证离线也能完整演示
 * 所有方法均为 async，返回 JSON 结构，满足“前后端分离、JSON 驱动渲染”。
 */
(function () {
  const cfg = window.APP_CONFIG || {};
  const SB_URL = (cfg.supabaseUrl || "").replace(/\/+$/, "");
  const SB_KEY = cfg.supabaseAnonKey || "";
  const MODE = SB_URL && SB_KEY ? "supabase" : "local";
  const DB_KEY = "xm_mall_db_v1";
  const CART_KEY = "xm_cart";
  const SESSION_KEY = "xm_session";
  const AI_LOG_KEY = "xm_ai_logs";
  const LOCAL_ORDER_BASE = 1001;

  /* ---------------------- 本地数据库 ---------------------- */
  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function db() {
    let raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const seed = clone(window.SEED_DATA);
      seed.orders = seed.orders || [];
      localStorage.setItem(DB_KEY, JSON.stringify(seed));
      return seed;
    }
    try { return JSON.parse(raw); } catch (e) { localStorage.setItem(DB_KEY, JSON.stringify(window.SEED_DATA)); return clone(window.SEED_DATA); }
  }
  function save(next) { localStorage.setItem(DB_KEY, JSON.stringify(next)); }

  /* ---------------------- Supabase 请求 ---------------------- */
  async function sb(path, options) {
    const opt = options || {};
    const headers = Object.assign({
      "apikey": SB_KEY,
      "Authorization": "Bearer " + SB_KEY,
      "Content-Type": "application/json"
    }, opt.headers || {});
    let url = SB_URL + "/rest/v1/" + path;
    if (opt.count) url += (url.includes("?") ? "&" : "?") + "limit=1&select=id";
    const res = await fetch(url, {
      method: opt.method || "GET",
      headers: headers,
      body: opt.body ? JSON.stringify(opt.body) : undefined
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error("接口请求失败(" + res.status + ")：" + text.slice(0, 120));
    }
    if (res.status === 204) return [];
    return res.json();
  }

  function range(res) {
    const cr = res.headers ? null : null;
    return cr;
  }

  /* ---------------------- 商品 ---------------------- */
  const SORT_MAP = {
    recommend: { local: (a, b) => b.sales - a.sales, sb: "sales.desc" },
    sales: { local: (a, b) => b.sales - a.sales, sb: "sales.desc" },
    "price-asc": { local: (a, b) => a.price - b.price, sb: "price.asc" },
    "price-desc": { local: (a, b) => b.price - a.price, sb: "price.desc" },
    newest: { local: (a, b) => b.id - a.id, sb: "id.desc" }
  };

  async function getProducts(params) {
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
      const items = await sb("products?" + q.join("&"));
      // 统计总数（count=exact 时由 content-range 返回，这里做一次轻量查询兜底）
      const totalRows = await sb("products?select=id" + (p.category ? "&category_id=eq." + p.category : "") +
        (p.keyword ? "&or=" + encodeURIComponent("(name.ilike.*" + p.keyword + "*,subtitle.ilike.*" + p.keyword + "*,tags.ilike.*" + p.keyword + "*)") : ""));
      return { items: items, total: totalRows.length, page: page, size: size };
    }

    const d = db();
    let list = d.products.slice();
    if (p.category) list = list.filter(function (x) { return String(x.category_id) === String(p.category); });
    if (p.keyword) {
      const k = p.keyword.toLowerCase();
      const catIds = d.categories.filter(function (c) { return c.name.toLowerCase().indexOf(k) > -1; })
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

  async function getProduct(id) {
    if (MODE === "supabase") {
      const rows = await sb("products?id=eq." + encodeURIComponent(id) + "&select=*");
      if (!rows.length) throw new Error("商品不存在");
      return rows[0];
    }
    const row = db().products.find(function (x) { return String(x.id) === String(id); });
    if (!row) throw new Error("商品不存在");
    return clone(row);
  }

  async function getCategories() {
    if (MODE === "supabase") return sb("categories?select=*&order=sort.asc");
    return clone(db().categories.slice().sort(function (a, b) { return a.sort - b.sort; }));
  }

  async function searchSuggest(keyword, limit) {
    const k = (keyword || "").trim();
    if (!k) return { products: [], categories: [] };
    const res = await getProducts({ keyword: k, page: 1, size: limit || 6 });
    const cats = await getCategories();
    return {
      products: res.items,
      categories: cats.filter(function (c) { return c.name.indexOf(k) > -1; })
    };
  }

  /* ---------------------- 登录 / 用户 ---------------------- */
  async function login(username, password) {
    let user = null;
    if (MODE === "supabase") {
      const rows = await sb("users?username=eq." + encodeURIComponent(username) + "&select=*");
      user = rows[0];
    } else {
      user = db().users.find(function (u) { return u.username === username; });
    }
    if (!user) throw new Error("用户不存在，请先注册");
    if (user.password !== password) throw new Error("密码错误，请重新输入");
    const session = { id: user.id, username: user.username, phone: user.phone, role: user.role || "user" };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  async function register(payload) {
    const name = payload.username.trim();
    let exists = null;
    if (MODE === "supabase") {
      const rows = await sb("users?username=eq." + encodeURIComponent(name) + "&select=id");
      exists = rows[0];
    } else {
      exists = db().users.find(function (u) { return u.username === name; });
    }
    if (exists) throw new Error("该用户名已被注册");

    if (MODE === "supabase") {
      const rows = await sb("users", {
        method: "POST",
        headers: { "Prefer": "return=representation" },
        body: [{ username: name, password: payload.password, phone: payload.phone, role: "user" }]
      });
      return rows[0];
    }
    const d = db();
    const user = { id: Math.max.apply(null, d.users.map(function (u) { return u.id; })) + 1, username: name, password: payload.password, phone: payload.phone, role: "user", created_at: new Date().toISOString().slice(0, 10) };
    d.users.push(user);
    save(d);
    return clone(user);
  }

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; }
  }
  function logout() { localStorage.removeItem(SESSION_KEY); }

  async function updateProfile(session, payload) {
    if (MODE === "supabase") {
      await sb("users?id=eq." + session.id, { method: "PATCH", headers: { "Prefer": "return=representation" }, body: payload });
    } else {
      const d = db();
      const u = d.users.find(function (x) { return String(x.id) === String(session.id); });
      if (u) Object.assign(u, payload);
      save(d);
    }
    const next = Object.assign({}, session, payload);
    delete next.password;
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    return next;
  }

  async function getUsers() {
    if (MODE === "supabase") return sb("users?select=*&order=id.asc");
    return clone(db().users);
  }

  async function saveUser(data, id) {
    if (MODE === "supabase") {
      if (id) {
        const rows = await sb("users?id=eq." + encodeURIComponent(id), { method: "PATCH", headers: { "Prefer": "return=representation" }, body: data });
        return rows[0];
      }
      const rows = await sb("users", { method: "POST", headers: { "Prefer": "return=representation" }, body: [data] });
      return rows[0];
    }
    const d = db();
    if (id) {
      const u = d.users.find(function (x) { return String(x.id) === String(id); });
      if (!u) throw new Error("用户不存在");
      Object.assign(u, data);
      save(d);
      return clone(u);
    }
    const u = Object.assign({ id: nextId(d.users), role: "user", created_at: new Date().toISOString().slice(0, 10) }, data);
    d.users.push(u);
    save(d);
    return clone(u);
  }

  async function deleteUser(id) {
    if (MODE === "supabase") return sb("users?id=eq." + encodeURIComponent(id), { method: "DELETE" });
    const d = db();
    d.users = d.users.filter(function (x) { return String(x.id) !== String(id); });
    save(d);
    return true;
  }

  async function deleteOrder(id) {
    if (MODE === "supabase") return sb("orders?id=eq." + encodeURIComponent(id), { method: "DELETE" });
    const d = db();
    d.orders = d.orders.filter(function (x) { return String(x.id) !== String(id); });
    save(d);
    return true;
  }

  /* ---------------------- 购物车 ---------------------- */
  function cartKey() {
    const s = getSession();
    return CART_KEY + "_" + (s ? s.id : "guest");
  }
  function getCart() {
    try { return JSON.parse(localStorage.getItem(cartKey()) || "[]"); } catch (e) { return []; }
  }
  function saveCart(list) { localStorage.setItem(cartKey(), JSON.stringify(list)); }

  function addToCart(product, qty) {
    const list = getCart();
    const n = Math.max(1, parseInt(qty, 10) || 1);
    const found = list.find(function (x) { return String(x.product_id) === String(product.id); });
    if (found) found.qty += n; else list.push({ product_id: product.id, name: product.name, price: product.price, image: product.image, qty: n });
    saveCart(list);
    return list;
  }
  function updateCartQty(productId, qty) {
    let list = getCart();
    const n = parseInt(qty, 10);
    if (n <= 0) list = list.filter(function (x) { return String(x.product_id) !== String(productId); });
    else list.forEach(function (x) { if (String(x.product_id) === String(productId)) x.qty = n; });
    saveCart(list);
    return list;
  }
  function removeCartItem(productId) {
    saveCart(getCart().filter(function (x) { return String(x.product_id) !== String(productId); }));
    return getCart();
  }
  function clearCart() { saveCart([]); }
  function cartCount() { return getCart().reduce(function (s, x) { return s + x.qty; }, 0); }

  /* ---------------------- 订单 ---------------------- */
  async function createOrder(items, session) {
    const total = items.reduce(function (s, x) { return s + x.price * x.qty; }, 0);
    if (MODE === "supabase") {
      const rows = await sb("orders", {
        method: "POST", headers: { "Prefer": "return=representation" },
        body: [{ user_id: session ? session.id : null, items: items, total: total, status: "待发货", created_at: new Date().toISOString().slice(0, 10) }]
      });
      clearCart();
      return rows[0];
    }
    const d = db();
    const id = Math.max(LOCAL_ORDER_BASE, d.orders.reduce(function (m, o) { return Math.max(m, o.id); }, 0)) + 1;
    const order = { id: id, user_id: session ? session.id : null, items: items, total: total, status: "待发货", created_at: new Date().toISOString().slice(0, 10) };
    d.orders.push(order);
    items.forEach(function (it) {
      const p = d.products.find(function (x) { return String(x.id) === String(it.product_id); });
      if (p) { p.sales += it.qty; p.stock = Math.max(0, p.stock - it.qty); }
    });
    // 记录 AI 调用日志同样放在本地，这里不动
    save(d);
    clearCart();
    return clone(order);
  }

  async function getOrders(params) {
    const p = Object.assign({ page: 1, size: 10, status: "", keyword: "", userId: null }, params || {});
    const page = Math.max(1, parseInt(p.page, 10) || 1);
    const size = Math.max(1, parseInt(p.size, 10) || 10);
    let list;

    if (MODE === "supabase") {
      const q = ["select=*", "order=created_at.desc", "limit=" + size, "offset=" + (page - 1) * size];
      if (p.status) q.push("status=eq." + encodeURIComponent(p.status));
      if (p.userId) q.push("user_id=eq." + encodeURIComponent(p.userId));
      list = await sb("orders?" + q.join("&"));
      if (p.keyword) list = list.filter(function (o) { return String(o.id).indexOf(p.keyword) > -1; });
      const all = await sb("orders?select=id" + (p.status ? "&status=eq." + encodeURIComponent(p.status) : "") + (p.userId ? "&user_id=eq." + encodeURIComponent(p.userId) : ""));
      return { items: list, total: all.length, page: page, size: size };
    }

    list = db().orders.slice();
    if (p.userId) list = list.filter(function (o) { return String(o.user_id) === String(p.userId); });
    if (p.status) list = list.filter(function (o) { return o.status === p.status; });
    if (p.keyword) list = list.filter(function (o) {
      return String(o.id).indexOf(p.keyword) > -1 || (o.items || []).some(function (it) { return it.name.indexOf(p.keyword) > -1; });
    });
    list.sort(function (a, b) { return (b.created_at > a.created_at ? 1 : b.created_at < a.created_at ? -1 : 0); });
    return { items: clone(list.slice((page - 1) * size, page * size)), total: list.length, page: page, size: size };
  }

  async function updateOrderStatus(id, status) {
    if (MODE === "supabase") {
      return sb("orders?id=eq." + encodeURIComponent(id), { method: "PATCH", headers: { "Prefer": "return=representation" }, body: { status: status } });
    }
    const d = db();
    const o = d.orders.find(function (x) { return String(x.id) === String(id); });
    if (o) o.status = status;
    save(d);
    return clone(o);
  }

  /* ---------------------- 后台商品 / 分类维护 ---------------------- */
  function nextId(list) { return list.reduce(function (m, x) { return Math.max(m, Number(x.id)); }, 0) + 1; }

  async function saveProduct(data, id) {
    if (MODE === "supabase") {
      const body = Object.assign({}, data);
      if (id) {
        const rows = await sb("products?id=eq." + encodeURIComponent(id), { method: "PATCH", headers: { "Prefer": "return=representation" }, body: body });
        return rows[0];
      }
      const rows = await sb("products", { method: "POST", headers: { "Prefer": "return=representation" }, body: [body] });
      return rows[0];
    }
    const d = db();
    if (id) {
      const p = d.products.find(function (x) { return String(x.id) === String(id); });
      if (!p) throw new Error("商品不存在");
      Object.assign(p, data);
      save(d);
      return clone(p);
    }
    const p = Object.assign({ id: nextId(d.products), sales: 0, stock: 0 }, data);
    d.products.push(p);
    save(d);
    return clone(p);
  }

  async function deleteProduct(id) {
    if (MODE === "supabase") return sb("products?id=eq." + encodeURIComponent(id), { method: "DELETE" });
    const d = db();
    d.products = d.products.filter(function (x) { return String(x.id) !== String(id); });
    save(d);
    return true;
  }

  async function saveCategory(data, id) {
    if (MODE === "supabase") {
      if (id) {
        const rows = await sb("categories?id=eq." + encodeURIComponent(id), { method: "PATCH", headers: { "Prefer": "return=representation" }, body: data });
        return rows[0];
      }
      const rows = await sb("categories", { method: "POST", headers: { "Prefer": "return=representation" }, body: [data] });
      return rows[0];
    }
    const d = db();
    if (id) {
      const c = d.categories.find(function (x) { return String(x.id) === String(id); });
      if (!c) throw new Error("分类不存在");
      Object.assign(c, data);
      save(d);
      return clone(c);
    }
    const c = Object.assign({ id: nextId(d.categories), sort: d.categories.length + 1 }, data);
    d.categories.push(c);
    save(d);
    return clone(c);
  }

  async function deleteCategory(id) {
    if (MODE === "supabase") return sb("categories?id=eq." + encodeURIComponent(id), { method: "DELETE" });
    const d = db();
    d.categories = d.categories.filter(function (x) { return String(x.id) !== String(id); });
    save(d);
    return true;
  }

  /* ---------------------- 仪表盘统计 ---------------------- */
  function dayOffset(n) {
    const dt = new Date();
    dt.setDate(dt.getDate() - n);
    return dt.toISOString().slice(0, 10);
  }

  async function getStats() {
    const products = MODE === "supabase" ? await sb("products?select=id,name,price,sales,category_id") : clone(db().products);
    const orders = MODE === "supabase" ? await sb("orders?select=id,user_id,total,status,created_at") : clone(db().orders);
    const categories = await getCategories();
    const users = await getUsers();

    const revenue = orders.filter(function (o) { return o.status !== "已取消"; }).reduce(function (s, o) { return s + Number(o.total); }, 0);
    const trend = [];
    for (let i = 13; i >= 0; i--) {
      const day = dayOffset(i);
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
  function getAiLogs() {
    try { return JSON.parse(localStorage.getItem(AI_LOG_KEY) || "[]"); } catch (e) { return []; }
  }
  function addAiLog(log) {
    const logs = getAiLogs();
    logs.unshift(log);
    localStorage.setItem(AI_LOG_KEY, JSON.stringify(logs.slice(0, 50)));
  }

  function localAnswer(question, products) {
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

  async function aiRecommend(question) {
    const started = performance.now();
    const products = (await getProducts({ page: 1, size: 20, sort: "sales" })).items;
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
        answer = localAnswer(question, products);
        source = "local-fallback(error)";
      }
    } else {
      answer = localAnswer(question, products);
    }

    addAiLog({
      time: new Date().toISOString().slice(0, 19).replace("T", " "),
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
  function localCopy(info) {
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

  async function aiCopy(info) {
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
        const fb = localCopy(info);
        subtitle = fb.subtitle; description = fb.description;
        source = "local-template(error)";
      }
    } else {
      const fb = localCopy(info);
      subtitle = fb.subtitle; description = fb.description;
    }

    addAiLog({
      time: new Date().toISOString().slice(0, 19).replace("T", " "),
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

  window.Api = {
    mode: MODE,
    getProducts: getProducts,
    getProduct: getProduct,
    getCategories: getCategories,
    searchSuggest: searchSuggest,
    login: login,
    register: register,
    getSession: getSession,
    logout: logout,
    updateProfile: updateProfile,
    getUsers: getUsers,
    saveUser: saveUser,
    deleteUser: deleteUser,
    deleteOrder: deleteOrder,
    getCart: getCart,
    addToCart: addToCart,
    updateCartQty: updateCartQty,
    removeCartItem: removeCartItem,
    clearCart: clearCart,
    cartCount: cartCount,
    createOrder: createOrder,
    getOrders: getOrders,
    updateOrderStatus: updateOrderStatus,
    saveProduct: saveProduct,
    deleteProduct: deleteProduct,
    saveCategory: saveCategory,
    deleteCategory: deleteCategory,
    getStats: getStats,
    aiRecommend: aiRecommend,
    aiCopy: aiCopy,
    getAiLogs: getAiLogs
  };
})();
