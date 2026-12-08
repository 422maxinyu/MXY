/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Doubao
 * 文件：admin/admin.js
 */
/**
 * 后台管理逻辑（马欣宇 24001010422）
 * 权限拦截 + 仪表盘（ECharts 真实数据）+ 商品/分类/用户三实体增删改查、搜索、分页 + 订单管理 + AI 调用日志
 */
(function () {
  let session = null;
  let categories = [];
  let allProducts = [];
  let charts = {};
  const confirmCb = { fn: null };

  const state = {
    products: { page: 1, size: 6, keyword: "", category: "" },
    categories: { page: 1, size: 5, keyword: "" },
    orders: { page: 1, size: 6, keyword: "", status: "" },
    users: { page: 1, size: 5, keyword: "" }
  };

  /* ---------------- 权限拦截 ---------------- */
  function MA_guard() {
    session = MA_Api.getSession();
    const guardPage = document.getElementById("guardPage");
    const shell = document.getElementById("adminShell");
    if (!session) {
      guardPage.hidden = false;
      shell.hidden = true;
      return false;
    }
    if (session.role !== "admin") {
      document.getElementById("guardTitle").textContent = "无访问权限";
      document.getElementById("guardDesc").textContent = "当前账号（" + session.username + "）不是管理员，请切换管理员账号登录。";
      guardPage.hidden = false;
      shell.hidden = true;
      return false;
    }
    guardPage.hidden = true;
    shell.hidden = false;
    document.getElementById("adminName").textContent = session.username;
    document.getElementById("adminAvatar").textContent = session.username.slice(0, 1).toUpperCase();
    document.getElementById("adminMode").textContent = "数据源：" + (MA_Api.mode === "supabase" ? "Supabase 数据库" : "本地演示数据");
    return true;
  }

  /* ---------------- 通用工具 ---------------- */
  function MA_money(n) { return "¥" + Number(n).toLocaleString("zh-CN"); }

  function MA_pager(container, total, page, size, onChange) {
    const pages = Math.max(1, Math.ceil(total / size));
    let html = '<span class="MA_info">共 ' + total + ' 条 · 第 ' + page + '/' + pages + ' 页</span><div class="MA_pages">';
    html += '<button data-p="' + (page - 1) + '" ' + (page <= 1 ? "disabled" : "") + '>上一页</button>';
    for (let i = 1; i <= pages; i++) {
      html += '<button data-p="' + i + '" class="' + (i === page ? "on" : "") + '">' + i + '</button>';
    }
    html += '<button data-p="' + (page + 1) + '" ' + (page >= pages ? "disabled" : "") + '>下一页</button></div>';
    container.innerHTML = html;
    container.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        const n = parseInt(b.getAttribute("data-p"), 10);
        if (n >= 1 && n <= pages) onChange(n);
      });
    });
  }

  function MA_openModal(id) { document.getElementById(id).classList.add("MA_on"); }
  function MA_closeModal(id) { document.getElementById(id).classList.remove("MA_on"); }
  function MA_askConfirm(text, okText, cb) {
    document.getElementById("confirmText").textContent = text;
    document.getElementById("confirmOk").textContent = okText || "确认删除";
    confirmCb.fn = cb;
    MA_openModal("confirmModal");
  }

  function MA_bindCloseButtons() {
    document.querySelectorAll("[data-close]").forEach(function (b) {
      b.addEventListener("click", function () { MA_closeModal(b.getAttribute("data-close")); });
    });
    document.querySelectorAll(".MA_modal-mask").forEach(function (m) {
      m.addEventListener("click", function (e) { if (e.target === m) m.classList.remove("MA_on"); });
    });
    document.getElementById("confirmOk").addEventListener("click", function () {
      const fn = confirmCb.fn;
      MA_closeModal("confirmModal");
      if (fn) fn();
      confirmCb.fn = null;
    });
  }

  /* ---------------- 视图切换 ---------------- */
  function MA_initNav() {
    const nav = document.getElementById("adminNav");
    const titles = {
      dashboard: ["数据仪表盘", "指标与图表均来自接口实时数据，非静态写死。"],
      products: ["商品管理", "支持新增、编辑、删除、搜索与分页。"],
      categories: ["分类管理", "维护商品分类，影响前台筛选与分类导航。"],
      orders: ["订单管理", "查看订单、修改发货状态与删除异常订单。"],
      users: ["用户管理", "维护商城账号与角色权限。"],
      ai: ["AI 调用日志", "AI 导购与 AI 商品文案每次调用大模型的记录。"]
    };
    nav.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        nav.querySelectorAll("button").forEach(function (x) { x.classList.remove("MA_on"); });
        b.classList.add("MA_on");
        const view = b.getAttribute("data-view");
        document.querySelectorAll(".MA_view").forEach(function (v) {
          v.classList.toggle("MA_on", v.getAttribute("data-view") === view);
        });
        document.getElementById("viewTitle").textContent = titles[view][0];
        document.getElementById("viewDesc").textContent = titles[view][1];
        if (view === "dashboard") setTimeout(MA_renderCharts, 60);
        if (view === "products") MA_loadProducts();
        if (view === "categories") MA_loadCategories();
        if (view === "orders") MA_loadOrders();
        if (view === "users") MA_loadUsers();
        if (view === "ai") MA_renderAiLogs();
      });
    });
  }

  /* ---------------- 仪表盘 ---------------- */
  async function MA_loadDashboard() {
    const grid = document.getElementById("kpiGrid");
    grid.innerHTML = '<div class="MA_kpi"><span>加载中…</span><b>—</b></div>'.repeat(4);
    try {
      const s = await MA_Api.getStats();
      grid.innerHTML =
        '<div class="MA_kpi"><span>商品总数</span><b>' + s.productCount + '</b><i>' + MA_iconSvg("box") + '</i><div class="MA_trend">库存 ' + s.stockTotal + ' 件</div></div>' +
        '<div class="MA_kpi"><span>订单总数</span><b>' + s.orderCount + '</b><i>' + MA_iconSvg("order") + '</i><div class="MA_trend">含全部状态</div></div>' +
        '<div class="MA_kpi"><span>累计销售额</span><b>' + MA_money(s.revenue) + '</b><i>' + MA_iconSvg("money") + '</i><div class="MA_trend">不含已取消订单</div></div>' +
        '<div class="MA_kpi"><span>注册用户</span><b>' + s.userCount + '</b><i>' + MA_iconSvg("user") + '</i><div class="MA_trend">可用于权限演示</div></div>';
      document.getElementById("catTotal").textContent = s.productCount;
      window.__stats = s;
      MA_renderCharts();
      MA_renderTopProducts();
    } catch (e) {
      grid.innerHTML = '<p class="MA_section-sub">统计加载失败：' + MA_escapeHtml(e.message) + '</p>';
    }
  }

  function MA_iconSvg(name) {
    const map = {
      box: '<path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5Z"/><path d="M4 7.5 12 12l8-4.5"/>',
      order: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6"/><path d="M9 11h6"/>',
      money: '<path d="M12 2v20"/><path d="M17 6.5c0-1.9-2.2-2.8-5-2.8s-5 1-5 2.8c0 4.4 10 2.2 10 6.6 0 1.9-2.2 2.9-5 2.9s-5-1-5-2.9"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'
    };
    return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6">' + (map[name] || "") + '</svg>';
  }

  function MA_renderCharts() {
    const s = window.__stats;
    if (!s || typeof echarts === "undefined") return;
    const orange = "#ff6900", ink = "#14161a", muted = "#737a82", line = "#e9ebef";

    charts.trend = charts.trend || echarts.init(document.getElementById("chartTrend"));
    charts.trend.setOption({
      grid: { left: 8, right: 12, top: 26, bottom: 6, containLabel: true },
      tooltip: { trigger: "axis", valueFormatter: function (v) { return "¥" + v; } },
      xAxis: {
        type: "category", data: s.trend.map(function (t) { return t.date; }),
        axisLine: { lineStyle: { color: line } }, axisTick: { show: false },
        axisLabel: { color: muted, fontSize: 11 }
      },
      yAxis: {
        type: "value", splitLine: { lineStyle: { color: line } },
        axisLabel: { color: muted, fontSize: 11 }
      },
      series: [{
        type: "line", smooth: true, symbolSize: 6,
        data: s.trend.map(function (t) { return t.value; }),
        lineStyle: { width: 3, color: orange },
        itemStyle: { color: orange, borderColor: "#fff", borderWidth: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(255,105,0,.35)" },
            { offset: 1, color: "rgba(255,105,0,0)" }
          ])
        }
      }]
    });

    charts.status = charts.status || echarts.init(document.getElementById("chartStatus"));
    charts.status.setOption({
      tooltip: { trigger: "item" },
      legend: { bottom: 0, icon: "circle", itemWidth: 8, itemHeight: 8, textStyle: { color: muted, fontSize: 11 } },
      color: ["#ff6900", "#2a5db0", "#1a7f4b", "#c8ccd2"],
      series: [{
        type: "pie", radius: ["46%", "68%"], center: ["50%", "44%"],
        itemStyle: { borderColor: "#fff", borderWidth: 3 },
        label: { color: ink, fontSize: 11, formatter: "{c}" },
        data: s.byStatus.map(function (x) { return { name: x.name, value: x.value }; })
      }]
    });

    charts.cat = charts.cat || echarts.init(document.getElementById("chartCat"));
    charts.cat.setOption({
      grid: { left: 8, right: 12, top: 20, bottom: 6, containLabel: true },
      tooltip: { trigger: "axis" },
      xAxis: { type: "category", data: s.byCategory.map(function (c) { return c.name; }), axisTick: { show: false }, axisLine: { lineStyle: { color: line } }, axisLabel: { color: muted, fontSize: 11 } },
      yAxis: { type: "value", splitLine: { lineStyle: { color: line } }, axisLabel: { color: muted, fontSize: 11 } },
      series: [{
        type: "bar", barWidth: 18, data: s.byCategory.map(function (c) { return c.value; }),
        itemStyle: { borderRadius: [6, 6, 0, 0], color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "#ff9d57" }, { offset: 1, color: "#ff6900" }]) }
      }]
    });
  }

  async function MA_renderTopProducts() {
    const box = document.getElementById("topProducts");
    try {
      const res = await MA_Api.getProducts({ page: 1, size: 5, sort: "sales" });
      box.innerHTML = '<table style="min-width:auto"><tbody>' + res.items.map(function (p, i) {
        return '<tr><td style="width:34px;color:#ff6900;font-weight:600">' + (i + 1) + '</td>' +
          '<td><div class="MA_cell-name">' + MA_escapeHtml(p.name) + '</div><div class="MA_cell-sub">' + MA_escapeHtml(p.tags || "") + '</div></td>' +
          '<td style="text-align:right;white-space:nowrap"><b>' + p.sales + '</b><div class="MA_cell-sub">销量</div></td></tr>';
      }).join("") + '</tbody></table>';
    } catch (e) {
      box.innerHTML = '<p class="MA_cell-sub">加载失败</p>';
    }
  }

  /* ---------------- 商品 ---------------- */
  function MA_categoryName(id) {
    const c = categories.find(function (x) { return String(x.id) === String(id); });
    return c ? c.name : "未分类";
  }

  async function MA_loadProducts() {
    const st = state.products;
    const tbody = document.getElementById("productTbody");
    tbody.innerHTML = '<tr><td colspan="7" style="color:#737a82">加载中…</td></tr>';
    try {
      const res = await MA_Api.getProducts({ page: st.page, size: st.size, keyword: st.keyword, category: st.category });
      allProducts = res.items;
      tbody.innerHTML = res.items.map(function (p) {
        return '<tr>' +
          '<td style="color:#737a82">' + p.id + '</td>' +
          '<td><div style="display:flex;gap:10px;align-items:center"><img class="MA_cell-img" src="' + MA_UI_BASE() + MA_escapeHtml(p.image) + '" alt="">' +
          '<div><div class="MA_cell-name">' + MA_escapeHtml(p.name) + '</div><div class="MA_cell-sub">' + MA_escapeHtml(p.subtitle || "") + '</div></div></div></td>' +
          '<td><span class="MA_badge MA_gray">' + MA_escapeHtml(MA_categoryName(p.category_id)) + '</span></td>' +
          '<td><b style="color:#ff6900">' + MA_money(p.price) + '</b><div class="MA_cell-sub">' + (p.old_price ? "原价 " + MA_money(p.old_price) : "") + '</div></td>' +
          '<td>' + p.stock + '</td>' +
          '<td>' + p.sales + '</td>' +
          '<td><div class="MA_row-actions">' +
          '<button class="MA_btn MA_btn-ghost MA_btn-sm" data-edit="' + p.id + '">编辑</button>' +
          '<button class="MA_btn MA_btn-danger MA_btn-sm" data-del="' + p.id + '">删除</button>' +
          '</div></td></tr>';
      }).join("") || '<tr><td colspan="7" style="color:#737a82">没有找到匹配的商品</td></tr>';

      tbody.querySelectorAll("[data-edit]").forEach(function (b) {
        b.addEventListener("click", function () { MA_openProductModal(b.getAttribute("data-edit")); });
      });
      tbody.querySelectorAll("[data-del]").forEach(function (b) {
        b.addEventListener("click", function () {
          const id = b.getAttribute("data-del");
          const p = allProducts.find(function (x) { return String(x.id) === String(id); });
          MA_askConfirm('确定删除商品「' + (p ? p.name : id) + '」吗？该操作不可恢复。', "确认删除", async function () {
            await MA_Api.deleteProduct(id);
            MA_toastInline("商品已删除");
            MA_loadProducts();
          });
        });
      });
      MA_pager(document.getElementById("productPager"), res.total, res.page, res.size, function (n) {
        st.page = n; MA_loadProducts();
      });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="7" style="color:#d93025">加载失败：' + MA_escapeHtml(e.message) + '</td></tr>';
    }
  }

  function MA_UI_BASE() { return window.MA_APP_BASE || "../"; }

  function MA_fillCategorySelects() {
    const filter = document.getElementById("productCategoryFilter");
    const formSelect = document.getElementById("pfCategory");
    const opts = categories.map(function (c) { return '<option value="' + c.id + '">' + MA_escapeHtml(c.name) + '</option>'; }).join("");
    filter.innerHTML = '<option value="">全部分类</option>' + opts;
    if (!formSelect.options.length) formSelect.innerHTML = opts;
    filter.value = state.products.category || "";
  }

  function MA_openProductModal(id) {
    const modal = document.getElementById("productModal");
    const title = document.getElementById("productModalTitle");
    const msg = document.getElementById("productMsg");
    msg.textContent = "";
    if (id) {
      title.textContent = "编辑商品 #" + id;
      MA_Api.getProduct(id).then(function (p) {
        document.getElementById("pfId").value = p.id;
        document.getElementById("pfName").value = p.name;
        document.getElementById("pfSubtitle").value = p.subtitle || "";
        document.getElementById("pfCategory").value = p.category_id;
        document.getElementById("pfPrice").value = p.price;
        document.getElementById("pfOldPrice").value = p.old_price || "";
        document.getElementById("pfStock").value = p.stock;
        document.getElementById("pfSales").value = p.sales || 0;
        document.getElementById("pfTags").value = p.tags || "";
        document.getElementById("pfColor").value = p.color || "";
        document.getElementById("pfImage").value = p.image;
        document.getElementById("pfSpecs").value = p.specs || "";
        document.getElementById("pfDescription").value = p.description || "";
        MA_openModal("productModal");
      });
    } else {
      title.textContent = "新增商品";
      document.getElementById("productForm").reset();
      document.getElementById("pfId").value = "";
      document.getElementById("pfSales").value = 0;
      document.getElementById("pfImage").value = "images/p_band.jpg";
      MA_openModal("productModal");
    }
  }

  function MA_initProductForm() {
    document.getElementById("addProductBtn").addEventListener("click", function () { MA_openProductModal(); });
    document.getElementById("productSearch").addEventListener("input", MA_debounce(function (e) {
      state.products.keyword = e.target.value.trim();
      state.products.page = 1;
      MA_loadProducts();
    }, 300));
    document.getElementById("productCategoryFilter").addEventListener("change", function (e) {
      state.products.category = e.target.value;
      state.products.page = 1;
      MA_loadProducts();
    });

    const aiBtn = document.getElementById("aiCopyBtn");
    if (aiBtn) {
      aiBtn.addEventListener("click", async function () {
        const name = document.getElementById("pfName").value.trim();
        if (!name) { MA_toastInline("请先填写商品名称"); return; }
        const catSel = document.getElementById("pfCategory");
        const oldText = aiBtn.textContent;
        aiBtn.disabled = true;
        aiBtn.textContent = "生成中…";
        try {
          const res = await MA_Api.aiCopy({
            name: name,
            category: catSel.options[catSel.selectedIndex] ? catSel.options[catSel.selectedIndex].text : "",
            price: document.getElementById("pfPrice").value,
            oldPrice: document.getElementById("pfOldPrice").value,
            stock: document.getElementById("pfStock").value,
            sales: document.getElementById("pfSales").value,
            tags: document.getElementById("pfTags").value.trim(),
            specs: document.getElementById("pfSpecs").value.trim()
          });
          document.getElementById("pfSubtitle").value = res.subtitle;
          document.getElementById("pfDescription").value = res.description;
          MA_toastInline(res.source.indexOf("llm") === 0 ? "已由大模型生成文案，可在 AI 调用日志中查看" : "已用本地模板生成文案，可在 AI 调用日志中查看");
        } catch (err) {
          MA_toastInline("生成失败：" + err.message);
        } finally {
          aiBtn.disabled = false;
          aiBtn.textContent = oldText;
        }
      });
    }

    document.getElementById("productForm").addEventListener("submit", async function (e) {      e.preventDefault();
      const msg = document.getElementById("productMsg");
      const id = document.getElementById("pfId").value;
      const data = {
        name: document.getElementById("pfName").value.trim(),
        subtitle: document.getElementById("pfSubtitle").value.trim(),
        category_id: Number(document.getElementById("pfCategory").value),
        price: Number(document.getElementById("pfPrice").value),
        old_price: document.getElementById("pfOldPrice").value ? Number(document.getElementById("pfOldPrice").value) : null,
        stock: Number(document.getElementById("pfStock").value),
        sales: Number(document.getElementById("pfSales").value) || 0,
        tags: document.getElementById("pfTags").value.trim(),
        color: document.getElementById("pfColor").value.trim(),
        image: document.getElementById("pfImage").value.trim(),
        specs: document.getElementById("pfSpecs").value.trim(),
        description: document.getElementById("pfDescription").value.trim()
      };
      if (!data.name || !data.image || data.price < 0) {
        msg.textContent = "请填写商品名称、价格与图片路径";
        return;
      }
      try {
        if (id) data.id = Number(id);
        await MA_Api.saveProduct(data, id || null);
        MA_closeModal("productModal");
        MA_toastInline(id ? "商品已更新" : "商品已新增");
        MA_loadProducts();
      } catch (err) {
        msg.textContent = "保存失败：" + err.message;
      }
    });
  }

  /* ---------------- 分类 ---------------- */
  async function MA_loadCategories() {
    const st = state.categories;
    const tbody = document.getElementById("categoryTbody");
    tbody.innerHTML = '<tr><td colspan="6" style="color:#737a82">加载中…</td></tr>';
    try {
      categories = await MA_Api.getCategories();
      MA_fillCategorySelects();
      const all = await MA_Api.getProducts({ page: 1, size: 100 });
      const counts = {};
      all.items.forEach(function (p) { counts[p.category_id] = (counts[p.category_id] || 0) + 1; });

      const filtered = categories.filter(function (c) { return !st.keyword || c.name.indexOf(st.keyword) > -1; });
      const pageItems = filtered.slice((st.page - 1) * st.size, st.page * st.size);
      tbody.innerHTML = pageItems.map(function (c) {
        return '<tr><td style="color:#737a82">' + c.id + '</td>' +
          '<td class="MA_cell-name">' + MA_escapeHtml(c.name) + '</td>' +
          '<td><span class="MA_badge MA_gray">' + MA_escapeHtml(c.slug || "-") + '</span></td>' +
          '<td>' + (c.sort || 0) + '</td>' +
          '<td>' + (counts[c.id] || 0) + ' 款</td>' +
          '<td><div class="MA_row-actions">' +
          '<button class="MA_btn MA_btn-ghost MA_btn-sm" data-cedit="' + c.id + '">编辑</button>' +
          '<button class="MA_btn MA_btn-danger MA_btn-sm" data-cdel="' + c.id + '">删除</button></div></td></tr>';
      }).join("") || '<tr><td colspan="6" style="color:#737a82">没有匹配的分类</td></tr>';

      tbody.querySelectorAll("[data-cedit]").forEach(function (b) {
        b.addEventListener("click", function () { MA_openCategoryModal(b.getAttribute("data-cedit")); });
      });
      tbody.querySelectorAll("[data-cdel]").forEach(function (b) {
        b.addEventListener("click", function () {
          const id = b.getAttribute("data-cdel");
          const c = categories.find(function (x) { return String(x.id) === String(id); });
          MA_askConfirm('删除分类「' + (c ? c.name : id) + '」？分类下的商品不会被删除，但会失去归类。', "确认删除", async function () {
            await MA_Api.deleteCategory(id);
            MA_toastInline("分类已删除");
            state.categories.page = 1;
            MA_loadCategories();
            MA_loadProducts();
          });
        });
      });
      MA_pager(document.getElementById("categoryPager"), filtered.length, st.page, st.size, function (n) { st.page = n; MA_loadCategories(); });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="6" style="color:#d93025">加载失败：' + MA_escapeHtml(e.message) + '</td></tr>';
    }
  }

  function MA_openCategoryModal(id) {
    const msg = document.getElementById("categoryMsg");
    msg.textContent = "";
    if (id) {
      const c = categories.find(function (x) { return String(x.id) === String(id); });
      document.getElementById("categoryModalTitle").textContent = "编辑分类";
      document.getElementById("cfId").value = c.id;
      document.getElementById("cfName").value = c.name;
      document.getElementById("cfSlug").value = c.slug || "";
      document.getElementById("cfIcon").value = c.icon || "phone";
      document.getElementById("cfSort").value = c.sort || 1;
    } else {
      document.getElementById("categoryModalTitle").textContent = "新增分类";
      document.getElementById("categoryForm").reset();
      document.getElementById("cfId").value = "";
      document.getElementById("cfSort").value = categories.length + 1;
    }
    MA_openModal("categoryModal");
  }

  function MA_initCategoryForm() {
    document.getElementById("addCategoryBtn").addEventListener("click", function () { MA_openCategoryModal(); });
    document.getElementById("categorySearch").addEventListener("input", MA_debounce(function (e) {
      state.categories.keyword = e.target.value.trim();
      state.categories.page = 1;
      MA_loadCategories();
    }, 300));
    document.getElementById("categoryForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      const id = document.getElementById("cfId").value;
      const data = {
        name: document.getElementById("cfName").value.trim(),
        slug: document.getElementById("cfSlug").value.trim() || "cat",
        icon: document.getElementById("cfIcon").value,
        sort: Number(document.getElementById("cfSort").value) || 1
      };
      if (!data.name) { document.getElementById("categoryMsg").textContent = "请填写分类名称"; return; }
      try {
        await MA_Api.saveCategory(data, id || null);
        MA_closeModal("categoryModal");
        MA_toastInline(id ? "分类已更新" : "分类已新增");
        MA_loadCategories();
        MA_loadProducts();
      } catch (err) {
        document.getElementById("categoryMsg").textContent = "保存失败：" + err.message;
      }
    });
  }

  /* ---------------- 订单 ---------------- */
  async function MA_loadOrders() {
    const st = state.orders;
    const tbody = document.getElementById("orderTbody");
    tbody.innerHTML = '<tr><td colspan="6" style="color:#737a82">加载中…</td></tr>';
    try {
      const res = await MA_Api.getOrders({ page: st.page, size: st.size, keyword: st.keyword, status: st.status });
      tbody.innerHTML = res.items.map(function (o) {
        const first = (o.items || [])[0] || { name: "—", qty: 0 };
        const more = (o.items || []).length > 1 ? ' 等 ' + o.items.length + ' 件' : "";
        return '<tr>' +
          '<td style="font-weight:600">#' + o.id + '</td>' +
          '<td><div class="MA_cell-name">' + MA_escapeHtml(first.name) + MA_escapeHtml(more) + '</div><div class="MA_cell-sub">数量 ×' + first.qty + '</div></td>' +
          '<td><b style="color:#ff6900">' + MA_money(o.total) + '</b></td>' +
          '<td style="color:#737a82">' + MA_escapeHtml(o.created_at) + '</td>' +
          '<td><select class="MA_status-select" data-oid="' + o.id + '">' +
          ["待发货", "已发货", "已完成", "已取消"].map(function (s) {
            return '<option ' + (s === o.status ? "selected" : "") + '>' + s + '</option>';
          }).join("") + '</select></td>' +
          '<td><button class="MA_btn MA_btn-danger MA_btn-sm" data-odel="' + o.id + '">删除</button></td></tr>';
      }).join("") || '<tr><td colspan="6" style="color:#737a82">没有匹配的订单</td></tr>';

      tbody.querySelectorAll("[data-oid]").forEach(function (sel) {
        sel.addEventListener("change", async function () {
          try {
            await MA_Api.updateOrderStatus(sel.getAttribute("data-oid"), sel.value);
            MA_toastInline("订单状态已更新为「" + sel.value + "」");
            MA_loadDashboard();
          } catch (e) { MA_toastInline("更新失败：" + e.message); }
        });
      });
      tbody.querySelectorAll("[data-odel]").forEach(function (b) {
        b.addEventListener("click", function () {
          const id = b.getAttribute("data-odel");
          MA_askConfirm("确定删除订单 #" + id + " 吗？", "确认删除", async function () {
            await MA_Api.deleteOrder(id);
            MA_toastInline("订单已删除");
            MA_loadOrders();
            MA_loadDashboard();
          });
        });
      });
      MA_pager(document.getElementById("orderPager"), res.total, res.page, res.size, function (n) { st.page = n; MA_loadOrders(); });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="6" style="color:#d93025">加载失败：' + MA_escapeHtml(e.message) + '</td></tr>';
    }
  }

  function MA_initOrderFilters() {
    document.getElementById("orderSearch").addEventListener("input", MA_debounce(function (e) {
      state.orders.keyword = e.target.value.trim();
      state.orders.page = 1;
      MA_loadOrders();
    }, 300));
    document.getElementById("orderStatusFilter").addEventListener("change", function (e) {
      state.orders.status = e.target.value;
      state.orders.page = 1;
      MA_loadOrders();
    });
  }

  /* ---------------- 用户 ---------------- */
  async function MA_loadUsers() {
    const st = state.users;
    const tbody = document.getElementById("userTbody");
    tbody.innerHTML = '<tr><td colspan="6" style="color:#737a82">加载中…</td></tr>';
    try {
      const users = await MA_Api.getUsers();
      const filtered = users.filter(function (u) {
        return !st.keyword || u.username.indexOf(st.keyword) > -1 || String(u.phone || "").indexOf(st.keyword) > -1;
      });
      const pageItems = filtered.slice((st.page - 1) * st.size, st.page * st.size);
      tbody.innerHTML = pageItems.map(function (u) {
        return '<tr><td style="color:#737a82">' + u.id + '</td>' +
          '<td class="MA_cell-name">' + MA_escapeHtml(u.username) + '</td>' +
          '<td>' + MA_escapeHtml(u.phone || "—") + '</td>' +
          '<td><span class="badge ' + (u.role === "admin" ? "orange" : "gray") + '">' + (u.role === "admin" ? "管理员" : "普通用户") + '</span></td>' +
          '<td style="color:#737a82">' + MA_escapeHtml(u.created_at || "—") + '</td>' +
          '<td><div class="MA_row-actions">' +
          '<button class="MA_btn MA_btn-ghost MA_btn-sm" data-uedit="' + u.id + '">编辑</button>' +
          '<button class="MA_btn MA_btn-danger MA_btn-sm" data-udel="' + u.id + '">删除</button></div></td></tr>';
      }).join("") || '<tr><td colspan="6" style="color:#737a82">没有匹配的用户</td></tr>';

      tbody.querySelectorAll("[data-uedit]").forEach(function (b) {
        b.addEventListener("click", function () {
          const u = users.find(function (x) { return String(x.id) === b.getAttribute("data-uedit"); });
          document.getElementById("userModalTitle").textContent = "编辑用户";
          document.getElementById("ufId").value = u.id;
          document.getElementById("ufName").value = u.username;
          document.getElementById("ufPhone").value = u.phone || "";
          document.getElementById("ufPassword").value = u.password || "";
          document.getElementById("ufRole").value = u.role || "user";
          document.getElementById("userMsg").textContent = "";
          MA_openModal("userModal");
        });
      });
      tbody.querySelectorAll("[data-udel]").forEach(function (b) {
        b.addEventListener("click", function () {
          const id = b.getAttribute("data-udel");
          if (String(id) === String(session.id)) { MA_toastInline("不能删除当前登录的管理员账号"); return; }
          MA_askConfirm("确定删除该用户吗？", "确认删除", async function () {
            await MA_Api.deleteUser(id);
            MA_toastInline("用户已删除");
            MA_loadUsers();
            MA_loadDashboard();
          });
        });
      });
      MA_pager(document.getElementById("userPager"), filtered.length, st.page, st.size, function (n) { st.page = n; MA_loadUsers(); });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="6" style="color:#d93025">加载失败：' + MA_escapeHtml(e.message) + '</td></tr>';
    }
  }

  function MA_initUserForm() {
    document.getElementById("addUserBtn").addEventListener("click", function () {
      document.getElementById("userModalTitle").textContent = "新增用户";
      document.getElementById("userForm").reset();
      document.getElementById("ufId").value = "";
      document.getElementById("userMsg").textContent = "";
      MA_openModal("userModal");
    });
    document.getElementById("userSearch").addEventListener("input", MA_debounce(function (e) {
      state.users.keyword = e.target.value.trim();
      state.users.page = 1;
      MA_loadUsers();
    }, 300));
    document.getElementById("userForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      const id = document.getElementById("ufId").value;
      const data = {
        username: document.getElementById("ufName").value.trim(),
        phone: document.getElementById("ufPhone").value.trim(),
        password: document.getElementById("ufPassword").value,
        role: document.getElementById("ufRole").value
      };
      if (!data.username || data.password.length < 6) {
        document.getElementById("userMsg").textContent = "用户名不能为空，密码至少 6 位";
        return;
      }
      try {
        await MA_Api.saveUser(data, id || null);
        MA_closeModal("userModal");
        MA_toastInline(id ? "用户已更新" : "用户已新增");
        MA_loadUsers();
        MA_loadDashboard();
      } catch (err) {
        document.getElementById("userMsg").textContent = "保存失败：" + err.message;
      }
    });
  }

  /* ---------------- AI 日志 ---------------- */
  function MA_renderAiLogs() {
    const box = document.getElementById("aiLogList");
    const logs = MA_Api.getAiLogs();
    if (!logs.length) {
      box.innerHTML = '<div class="MA_cart-empty" style="padding:50px 0;color:#737a82">' +
        '暂无调用记录。去前台首页的「AI 智能导购」提问一次，或在商品管理里点「AI 生成卖点文案」，这里就会记录模型、提示词与耗时。</div>';
      return;
    }
    box.innerHTML = logs.map(function (l) {
      return '<div class="MA_log-item">' +
        '<div class="MA_log-top"><b>' + MA_escapeHtml(l.time) + '</b>' +
        '<span class="badge ' + (l.MA_ok ? "green" : "orange") + '">' + (l.ok ? "成功" : "降级") + '</span>' +
        '<span>模型：' + MA_escapeHtml(l.model) + '</span><span>耗时：' + MA_escapeHtml(l.latency) + '</span><span>来源：' + MA_escapeHtml(l.source) + '</span></div>' +
        '<div class="MA_log-prompt">❓ ' + MA_escapeHtml(l.prompt) + '</div>' +
        '<div class="MA_log-answer">💬 ' + MA_escapeHtml(l.answer) + '</div></div>';
    }).join("");
  }

  function MA_escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------- 小工具 ---------------- */
  function MA_debounce(fn, delay) {
    let t = null;
    return function (e) {
      clearTimeout(t);
      const ev = e;
      t = setTimeout(function () { fn(ev); }, delay);
    };
  }

  function MA_toastInline(text) {
    let box = document.getElementById("adminToast");
    if (!box) {
      box = document.createElement("div");
      box.id = "adminToast";
      box.style.cssText = "position:fixed;left:50%;top:24px;transform:translateX(-50%);background:rgba(20,22,26,.94);color:#fff;padding:10px 18px;border-radius:999px;font-size:13px;z-index:999;opacity:0;transition:opacity .25s";
      document.body.appendChild(box);
    }
    box.textContent = text;
    box.style.opacity = "1";
    clearTimeout(box.__t);
    box.__t = setTimeout(function () { box.style.opacity = "0"; }, 2400);
  }

  function MA_initMisc() {
    document.getElementById("adminLogout").addEventListener("click", function () {
      MA_Api.logout();
      location.href = "../login.html";
    });
    document.getElementById("refreshAiLogs").addEventListener("click", function () {
      MA_renderAiLogs();
      MA_toastInline("日志已刷新");
    });
    window.addEventListener("resize", function () {
      Object.keys(charts).forEach(function (k) { if (charts[k]) charts[k].resize(); });
    });
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener("DOMContentLoaded", async function () {
    if (!MA_guard()) return;
    MA_bindCloseButtons();
    MA_initNav();
    MA_initMisc();
    MA_initProductForm();
    MA_initCategoryForm();
    MA_initOrderFilters();
    MA_initUserForm();

    await MA_loadDashboard();
    try {
      categories = await MA_Api.getCategories();
      MA_fillCategorySelects();
    } catch (e) { /* 忽略 */ }
  });
})();
