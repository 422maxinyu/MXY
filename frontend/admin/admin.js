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
  function guard() {
    session = Api.getSession();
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
    document.getElementById("adminMode").textContent = "数据源：" + (Api.mode === "supabase" ? "Supabase 数据库" : "本地演示数据");
    return true;
  }

  /* ---------------- 通用工具 ---------------- */
  function money(n) { return "¥" + Number(n).toLocaleString("zh-CN"); }

  function pager(container, total, page, size, onChange) {
    const pages = Math.max(1, Math.ceil(total / size));
    let html = '<span class="info">共 ' + total + ' 条 · 第 ' + page + '/' + pages + ' 页</span><div class="pages">';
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

  function openModal(id) { document.getElementById(id).classList.add("on"); }
  function closeModal(id) { document.getElementById(id).classList.remove("on"); }
  function askConfirm(text, okText, cb) {
    document.getElementById("confirmText").textContent = text;
    document.getElementById("confirmOk").textContent = okText || "确认删除";
    confirmCb.fn = cb;
    openModal("confirmModal");
  }

  function bindCloseButtons() {
    document.querySelectorAll("[data-close]").forEach(function (b) {
      b.addEventListener("click", function () { closeModal(b.getAttribute("data-close")); });
    });
    document.querySelectorAll(".modal-mask").forEach(function (m) {
      m.addEventListener("click", function (e) { if (e.target === m) m.classList.remove("on"); });
    });
    document.getElementById("confirmOk").addEventListener("click", function () {
      const fn = confirmCb.fn;
      closeModal("confirmModal");
      if (fn) fn();
      confirmCb.fn = null;
    });
  }

  /* ---------------- 视图切换 ---------------- */
  function initNav() {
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
        nav.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        const view = b.getAttribute("data-view");
        document.querySelectorAll(".view").forEach(function (v) {
          v.classList.toggle("on", v.getAttribute("data-view") === view);
        });
        document.getElementById("viewTitle").textContent = titles[view][0];
        document.getElementById("viewDesc").textContent = titles[view][1];
        if (view === "dashboard") setTimeout(renderCharts, 60);
        if (view === "products") loadProducts();
        if (view === "categories") loadCategories();
        if (view === "orders") loadOrders();
        if (view === "users") loadUsers();
        if (view === "ai") renderAiLogs();
      });
    });
  }

  /* ---------------- 仪表盘 ---------------- */
  async function loadDashboard() {
    const grid = document.getElementById("kpiGrid");
    grid.innerHTML = '<div class="kpi"><span>加载中…</span><b>—</b></div>'.repeat(4);
    try {
      const s = await Api.getStats();
      grid.innerHTML =
        '<div class="kpi"><span>商品总数</span><b>' + s.productCount + '</b><i>' + iconSvg("box") + '</i><div class="trend">库存 ' + s.stockTotal + ' 件</div></div>' +
        '<div class="kpi"><span>订单总数</span><b>' + s.orderCount + '</b><i>' + iconSvg("order") + '</i><div class="trend">含全部状态</div></div>' +
        '<div class="kpi"><span>累计销售额</span><b>' + money(s.revenue) + '</b><i>' + iconSvg("money") + '</i><div class="trend">不含已取消订单</div></div>' +
        '<div class="kpi"><span>注册用户</span><b>' + s.userCount + '</b><i>' + iconSvg("user") + '</i><div class="trend">可用于权限演示</div></div>';
      document.getElementById("catTotal").textContent = s.productCount;
      window.__stats = s;
      renderCharts();
      renderTopProducts();
    } catch (e) {
      grid.innerHTML = '<p class="section-sub">统计加载失败：' + e.message + '</p>';
    }
  }

  function iconSvg(name) {
    const map = {
      box: '<path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5Z"/><path d="M4 7.5 12 12l8-4.5"/>',
      order: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6"/><path d="M9 11h6"/>',
      money: '<path d="M12 2v20"/><path d="M17 6.5c0-1.9-2.2-2.8-5-2.8s-5 1-5 2.8c0 4.4 10 2.2 10 6.6 0 1.9-2.2 2.9-5 2.9s-5-1-5-2.9"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'
    };
    return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6">' + (map[name] || "") + '</svg>';
  }

  function renderCharts() {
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

  async function renderTopProducts() {
    const box = document.getElementById("topProducts");
    try {
      const res = await Api.getProducts({ page: 1, size: 5, sort: "sales" });
      box.innerHTML = '<table style="min-width:auto"><tbody>' + res.items.map(function (p, i) {
        return '<tr><td style="width:34px;color:#ff6900;font-weight:600">' + (i + 1) + '</td>' +
          '<td><div class="cell-name">' + p.name + '</div><div class="cell-sub">' + (p.tags || "") + '</div></td>' +
          '<td style="text-align:right;white-space:nowrap"><b>' + p.sales + '</b><div class="cell-sub">销量</div></td></tr>';
      }).join("") + '</tbody></table>';
    } catch (e) {
      box.innerHTML = '<p class="cell-sub">加载失败</p>';
    }
  }

  /* ---------------- 商品 ---------------- */
  function categoryName(id) {
    const c = categories.find(function (x) { return String(x.id) === String(id); });
    return c ? c.name : "未分类";
  }

  async function loadProducts() {
    const st = state.products;
    const tbody = document.getElementById("productTbody");
    tbody.innerHTML = '<tr><td colspan="7" style="color:#737a82">加载中…</td></tr>';
    try {
      const res = await Api.getProducts({ page: st.page, size: st.size, keyword: st.keyword, category: st.category });
      allProducts = res.items;
      tbody.innerHTML = res.items.map(function (p) {
        return '<tr>' +
          '<td style="color:#737a82">' + p.id + '</td>' +
          '<td><div style="display:flex;gap:10px;align-items:center"><img class="cell-img" src="' + UI_BASE() + p.image + '" alt="">' +
          '<div><div class="cell-name">' + p.name + '</div><div class="cell-sub">' + (p.subtitle || "") + '</div></div></div></td>' +
          '<td><span class="badge gray">' + categoryName(p.category_id) + '</span></td>' +
          '<td><b style="color:#ff6900">' + money(p.price) + '</b><div class="cell-sub">' + (p.old_price ? "原价 " + money(p.old_price) : "") + '</div></td>' +
          '<td>' + p.stock + '</td>' +
          '<td>' + p.sales + '</td>' +
          '<td><div class="row-actions">' +
          '<button class="btn btn-ghost btn-sm" data-edit="' + p.id + '">编辑</button>' +
          '<button class="btn btn-danger btn-sm" data-del="' + p.id + '">删除</button>' +
          '</div></td></tr>';
      }).join("") || '<tr><td colspan="7" style="color:#737a82">没有找到匹配的商品</td></tr>';

      tbody.querySelectorAll("[data-edit]").forEach(function (b) {
        b.addEventListener("click", function () { openProductModal(b.getAttribute("data-edit")); });
      });
      tbody.querySelectorAll("[data-del]").forEach(function (b) {
        b.addEventListener("click", function () {
          const id = b.getAttribute("data-del");
          const p = allProducts.find(function (x) { return String(x.id) === String(id); });
          askConfirm('确定删除商品「' + (p ? p.name : id) + '」吗？该操作不可恢复。', "确认删除", async function () {
            await Api.deleteProduct(id);
            toastInline("商品已删除");
            loadProducts();
          });
        });
      });
      pager(document.getElementById("productPager"), res.total, res.page, res.size, function (n) {
        st.page = n; loadProducts();
      });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="7" style="color:#d93025">加载失败：' + e.message + '</td></tr>';
    }
  }

  function UI_BASE() { return window.APP_BASE || "../"; }

  function fillCategorySelects() {
    const filter = document.getElementById("productCategoryFilter");
    const formSelect = document.getElementById("pfCategory");
    const opts = categories.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join("");
    filter.innerHTML = '<option value="">全部分类</option>' + opts;
    if (!formSelect.options.length) formSelect.innerHTML = opts;
    filter.value = state.products.category || "";
  }

  function openProductModal(id) {
    const modal = document.getElementById("productModal");
    const title = document.getElementById("productModalTitle");
    const msg = document.getElementById("productMsg");
    msg.textContent = "";
    if (id) {
      title.textContent = "编辑商品 #" + id;
      Api.getProduct(id).then(function (p) {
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
        openModal("productModal");
      });
    } else {
      title.textContent = "新增商品";
      document.getElementById("productForm").reset();
      document.getElementById("pfId").value = "";
      document.getElementById("pfSales").value = 0;
      document.getElementById("pfImage").value = "images/p_band.jpg";
      openModal("productModal");
    }
  }

  function initProductForm() {
    document.getElementById("addProductBtn").addEventListener("click", function () { openProductModal(); });
    document.getElementById("productSearch").addEventListener("input", debounce(function (e) {
      state.products.keyword = e.target.value.trim();
      state.products.page = 1;
      loadProducts();
    }, 300));
    document.getElementById("productCategoryFilter").addEventListener("change", function (e) {
      state.products.category = e.target.value;
      state.products.page = 1;
      loadProducts();
    });

    const aiBtn = document.getElementById("aiCopyBtn");
    if (aiBtn) {
      aiBtn.addEventListener("click", async function () {
        const name = document.getElementById("pfName").value.trim();
        if (!name) { toastInline("请先填写商品名称"); return; }
        const catSel = document.getElementById("pfCategory");
        const oldText = aiBtn.textContent;
        aiBtn.disabled = true;
        aiBtn.textContent = "生成中…";
        try {
          const res = await Api.aiCopy({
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
          toastInline(res.source.indexOf("llm") === 0 ? "已由大模型生成文案，可在 AI 调用日志中查看" : "已用本地模板生成文案，可在 AI 调用日志中查看");
        } catch (err) {
          toastInline("生成失败：" + err.message);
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
        await Api.saveProduct(data, id || null);
        closeModal("productModal");
        toastInline(id ? "商品已更新" : "商品已新增");
        loadProducts();
      } catch (err) {
        msg.textContent = "保存失败：" + err.message;
      }
    });
  }

  /* ---------------- 分类 ---------------- */
  async function loadCategories() {
    const st = state.categories;
    const tbody = document.getElementById("categoryTbody");
    tbody.innerHTML = '<tr><td colspan="6" style="color:#737a82">加载中…</td></tr>';
    try {
      categories = await Api.getCategories();
      fillCategorySelects();
      const all = await Api.getProducts({ page: 1, size: 100 });
      const counts = {};
      all.items.forEach(function (p) { counts[p.category_id] = (counts[p.category_id] || 0) + 1; });

      const filtered = categories.filter(function (c) { return !st.keyword || c.name.indexOf(st.keyword) > -1; });
      const pageItems = filtered.slice((st.page - 1) * st.size, st.page * st.size);
      tbody.innerHTML = pageItems.map(function (c) {
        return '<tr><td style="color:#737a82">' + c.id + '</td>' +
          '<td class="cell-name">' + c.name + '</td>' +
          '<td><span class="badge gray">' + (c.slug || "-") + '</span></td>' +
          '<td>' + (c.sort || 0) + '</td>' +
          '<td>' + (counts[c.id] || 0) + ' 款</td>' +
          '<td><div class="row-actions">' +
          '<button class="btn btn-ghost btn-sm" data-cedit="' + c.id + '">编辑</button>' +
          '<button class="btn btn-danger btn-sm" data-cdel="' + c.id + '">删除</button></div></td></tr>';
      }).join("") || '<tr><td colspan="6" style="color:#737a82">没有匹配的分类</td></tr>';

      tbody.querySelectorAll("[data-cedit]").forEach(function (b) {
        b.addEventListener("click", function () { openCategoryModal(b.getAttribute("data-cedit")); });
      });
      tbody.querySelectorAll("[data-cdel]").forEach(function (b) {
        b.addEventListener("click", function () {
          const id = b.getAttribute("data-cdel");
          const c = categories.find(function (x) { return String(x.id) === String(id); });
          askConfirm('删除分类「' + (c ? c.name : id) + '」？分类下的商品不会被删除，但会失去归类。', "确认删除", async function () {
            await Api.deleteCategory(id);
            toastInline("分类已删除");
            state.categories.page = 1;
            loadCategories();
            loadProducts();
          });
        });
      });
      pager(document.getElementById("categoryPager"), filtered.length, st.page, st.size, function (n) { st.page = n; loadCategories(); });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="6" style="color:#d93025">加载失败：' + e.message + '</td></tr>';
    }
  }

  function openCategoryModal(id) {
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
    openModal("categoryModal");
  }

  function initCategoryForm() {
    document.getElementById("addCategoryBtn").addEventListener("click", function () { openCategoryModal(); });
    document.getElementById("categorySearch").addEventListener("input", debounce(function (e) {
      state.categories.keyword = e.target.value.trim();
      state.categories.page = 1;
      loadCategories();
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
        await Api.saveCategory(data, id || null);
        closeModal("categoryModal");
        toastInline(id ? "分类已更新" : "分类已新增");
        loadCategories();
        loadProducts();
      } catch (err) {
        document.getElementById("categoryMsg").textContent = "保存失败：" + err.message;
      }
    });
  }

  /* ---------------- 订单 ---------------- */
  async function loadOrders() {
    const st = state.orders;
    const tbody = document.getElementById("orderTbody");
    tbody.innerHTML = '<tr><td colspan="6" style="color:#737a82">加载中…</td></tr>';
    try {
      const res = await Api.getOrders({ page: st.page, size: st.size, keyword: st.keyword, status: st.status });
      tbody.innerHTML = res.items.map(function (o) {
        const first = (o.items || [])[0] || { name: "—", qty: 0 };
        const more = (o.items || []).length > 1 ? ' 等 ' + o.items.length + ' 件' : "";
        return '<tr>' +
          '<td style="font-weight:600">#' + o.id + '</td>' +
          '<td><div class="cell-name">' + first.name + more + '</div><div class="cell-sub">数量 ×' + first.qty + '</div></td>' +
          '<td><b style="color:#ff6900">' + money(o.total) + '</b></td>' +
          '<td style="color:#737a82">' + o.created_at + '</td>' +
          '<td><select class="status-select" data-oid="' + o.id + '">' +
          ["待发货", "已发货", "已完成", "已取消"].map(function (s) {
            return '<option ' + (s === o.status ? "selected" : "") + '>' + s + '</option>';
          }).join("") + '</select></td>' +
          '<td><button class="btn btn-danger btn-sm" data-odel="' + o.id + '">删除</button></td></tr>';
      }).join("") || '<tr><td colspan="6" style="color:#737a82">没有匹配的订单</td></tr>';

      tbody.querySelectorAll("[data-oid]").forEach(function (sel) {
        sel.addEventListener("change", async function () {
          try {
            await Api.updateOrderStatus(sel.getAttribute("data-oid"), sel.value);
            toastInline("订单状态已更新为「" + sel.value + "」");
            loadDashboard();
          } catch (e) { toastInline("更新失败：" + e.message); }
        });
      });
      tbody.querySelectorAll("[data-odel]").forEach(function (b) {
        b.addEventListener("click", function () {
          const id = b.getAttribute("data-odel");
          askConfirm("确定删除订单 #" + id + " 吗？", "确认删除", async function () {
            await Api.deleteOrder(id);
            toastInline("订单已删除");
            loadOrders();
            loadDashboard();
          });
        });
      });
      pager(document.getElementById("orderPager"), res.total, res.page, res.size, function (n) { st.page = n; loadOrders(); });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="6" style="color:#d93025">加载失败：' + e.message + '</td></tr>';
    }
  }

  function initOrderFilters() {
    document.getElementById("orderSearch").addEventListener("input", debounce(function (e) {
      state.orders.keyword = e.target.value.trim();
      state.orders.page = 1;
      loadOrders();
    }, 300));
    document.getElementById("orderStatusFilter").addEventListener("change", function (e) {
      state.orders.status = e.target.value;
      state.orders.page = 1;
      loadOrders();
    });
  }

  /* ---------------- 用户 ---------------- */
  async function loadUsers() {
    const st = state.users;
    const tbody = document.getElementById("userTbody");
    tbody.innerHTML = '<tr><td colspan="6" style="color:#737a82">加载中…</td></tr>';
    try {
      const users = await Api.getUsers();
      const filtered = users.filter(function (u) {
        return !st.keyword || u.username.indexOf(st.keyword) > -1 || String(u.phone || "").indexOf(st.keyword) > -1;
      });
      const pageItems = filtered.slice((st.page - 1) * st.size, st.page * st.size);
      tbody.innerHTML = pageItems.map(function (u) {
        return '<tr><td style="color:#737a82">' + u.id + '</td>' +
          '<td class="cell-name">' + u.username + '</td>' +
          '<td>' + (u.phone || "—") + '</td>' +
          '<td><span class="badge ' + (u.role === "admin" ? "orange" : "gray") + '">' + (u.role === "admin" ? "管理员" : "普通用户") + '</span></td>' +
          '<td style="color:#737a82">' + (u.created_at || "—") + '</td>' +
          '<td><div class="row-actions">' +
          '<button class="btn btn-ghost btn-sm" data-uedit="' + u.id + '">编辑</button>' +
          '<button class="btn btn-danger btn-sm" data-udel="' + u.id + '">删除</button></div></td></tr>';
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
          openModal("userModal");
        });
      });
      tbody.querySelectorAll("[data-udel]").forEach(function (b) {
        b.addEventListener("click", function () {
          const id = b.getAttribute("data-udel");
          if (String(id) === String(session.id)) { toastInline("不能删除当前登录的管理员账号"); return; }
          askConfirm("确定删除该用户吗？", "确认删除", async function () {
            await Api.deleteUser(id);
            toastInline("用户已删除");
            loadUsers();
            loadDashboard();
          });
        });
      });
      pager(document.getElementById("userPager"), filtered.length, st.page, st.size, function (n) { st.page = n; loadUsers(); });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="6" style="color:#d93025">加载失败：' + e.message + '</td></tr>';
    }
  }

  function initUserForm() {
    document.getElementById("addUserBtn").addEventListener("click", function () {
      document.getElementById("userModalTitle").textContent = "新增用户";
      document.getElementById("userForm").reset();
      document.getElementById("ufId").value = "";
      document.getElementById("userMsg").textContent = "";
      openModal("userModal");
    });
    document.getElementById("userSearch").addEventListener("input", debounce(function (e) {
      state.users.keyword = e.target.value.trim();
      state.users.page = 1;
      loadUsers();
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
        await Api.saveUser(data, id || null);
        closeModal("userModal");
        toastInline(id ? "用户已更新" : "用户已新增");
        loadUsers();
        loadDashboard();
      } catch (err) {
        document.getElementById("userMsg").textContent = "保存失败：" + err.message;
      }
    });
  }

  /* ---------------- AI 日志 ---------------- */
  function renderAiLogs() {
    const box = document.getElementById("aiLogList");
    const logs = Api.getAiLogs();
    if (!logs.length) {
      box.innerHTML = '<div class="cart-empty" style="padding:50px 0;color:#737a82">' +
        '暂无调用记录。去前台首页的「AI 智能导购」提问一次，或在商品管理里点「AI 生成卖点文案」，这里就会记录模型、提示词与耗时。</div>';
      return;
    }
    box.innerHTML = logs.map(function (l) {
      return '<div class="log-item">' +
        '<div class="log-top"><b>' + l.time + '</b>' +
        '<span class="badge ' + (l.ok ? "green" : "orange") + '">' + (l.ok ? "成功" : "降级") + '</span>' +
        '<span>模型：' + l.model + '</span><span>耗时：' + l.latency + '</span><span>来源：' + l.source + '</span></div>' +
        '<div class="log-prompt">❓ ' + escapeHtml(l.prompt) + '</div>' +
        '<div class="log-answer">💬 ' + escapeHtml(l.answer) + '</div></div>';
    }).join("");
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------- 小工具 ---------------- */
  function debounce(fn, delay) {
    let t = null;
    return function (e) {
      clearTimeout(t);
      const ev = e;
      t = setTimeout(function () { fn(ev); }, delay);
    };
  }

  function toastInline(text) {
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

  function initMisc() {
    document.getElementById("adminLogout").addEventListener("click", function () {
      Api.logout();
      location.href = "../login.html";
    });
    document.getElementById("refreshAiLogs").addEventListener("click", function () {
      renderAiLogs();
      toastInline("日志已刷新");
    });
    window.addEventListener("resize", function () {
      Object.keys(charts).forEach(function (k) { if (charts[k]) charts[k].resize(); });
    });
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener("DOMContentLoaded", async function () {
    if (!guard()) return;
    bindCloseButtons();
    initNav();
    initMisc();
    initProductForm();
    initCategoryForm();
    initOrderFilters();
    initUserForm();

    await loadDashboard();
    try {
      categories = await Api.getCategories();
      fillCategorySelects();
    } catch (e) { /* 忽略 */ }
  });
})();
