/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Doubao
 * 文件：js/list.js
 */
/**
 * 列表页逻辑（马欣宇 24001010422）
 * 分类筛选 / 排序 / 分页，参数全部来自 URL，可分享、可刷新
 */
(function () {
  const params = new URLSearchParams(location.search);
  const state = {
    category: params.get("category") || "",
    sort: params.get("sort") || "recommend",
    page: Math.max(1, parseInt(params.get("page"), 10) || 1),
    size: 8
  };
  let categories = [];
  let currentName = "全部商品";

  function MA_syncUrl() {
    const q = new URLSearchParams();
    if (state.category) q.set("category", state.category);
    if (state.sort !== "recommend") q.set("sort", state.sort);
    if (state.page > 1) q.set("page", state.page);
    const url = location.pathname + (q.toString() ? "?" + q.toString() : "");
    history.replaceState(null, "", url);
  }

  async function MA_renderFilters() {
    const box = document.getElementById("filterLinks");
    try {
      categories = await MA_Api.getCategories();
      const all = await MA_Api.getProducts({ page: 1, size: 100 });
      const counts = {};
      all.items.forEach(function (p) { counts[p.category_id] = (counts[p.category_id] || 0) + 1; });
      const total = all.total;
      box.innerHTML = '<a href="javascript:void(0)" data-cat="" class="' + (state.category ? "" : "on") + '"><span>全部商品</span><span class="MA_count">' + total + '</span></a>' +
        categories.map(function (c) {
          return '<a href="javascript:void(0)" data-cat="' + c.id + '" class="' + (String(state.category) === String(c.id) ? "on" : "") + '"><span>' + MA_UI.escape(c.name) + '</span><span class="MA_count">' + (counts[c.id] || 0) + '</span></a>';
        }).join("");
      box.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          state.category = a.getAttribute("data-cat");
          state.page = 1;
          MA_renderFilters();
          MA_load();
          MA_syncUrl();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
    } catch (e) {
      box.innerHTML = '<p class="MA_section-sub">分类加载失败</p>';
    }
  }

  function MA_updateHead() {
    const cat = categories.find(function (c) { return String(c.id) === String(state.category); });
    currentName = cat ? cat.name : "全部商品";
    document.getElementById("listTitle").textContent = cat ? cat.name + "专区" : "全部商品";
    document.getElementById("crumbNow").textContent = currentName;
    document.getElementById("listDesc").textContent = cat ? "浏览 " + cat.name + " 分类下的全部在售商品。" : "按分类浏览商城在售商品，支持排序与分页。";
    document.title = currentName + " · 小米商城";
  }

  async function MA_load() {
    const grid = document.getElementById("listGrid");
    const info = document.getElementById("toolbarInfo");
    grid.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      grid.insertAdjacentHTML("beforeend", '<div class="MA_skeleton-card"><div class="MA_skeleton-block"></div><div class="MA_skeleton-line"></div></div>');
    }
    try {
      MA_updateHead();
      const res = await MA_Api.getProducts({ page: state.page, size: state.size, category: state.category, sort: state.sort });
      if (!res.items.length) {
        grid.innerHTML = '<div class="MA_empty-state"><div class="MA_big">' +
          MA_UI.icons("search", 40) + '</div><p>该分类下暂时没有商品</p><a class="MA_btn MA_btn-ghost MA_btn-sm" href="list.html">查看全部商品</a></div>';
        info.textContent = "共 0 件商品";
        document.getElementById("pagination").innerHTML = "";
        return;
      }
      grid.innerHTML = res.items.map(MA_UI.productCard).join("");
      const from = (res.page - 1) * res.size + 1;
      const to = Math.min(res.total, res.page * res.size);
      info.innerHTML = '共 <b>' + res.total + '</b> 件商品 · 当前显示第 ' + from + ' - ' + to + ' 件';
      MA_renderPagination(res.total, res.page, res.size);
    } catch (e) {
      grid.innerHTML = '<p class="MA_section-sub">加载失败：' + MA_UI.escape(e.message) + '</p>';
    }
  }

  function MA_renderPagination(total, page, size) {
    const box = document.getElementById("pagination");
    const pages = Math.max(1, Math.ceil(total / size));
    if (pages <= 1) { box.innerHTML = '<span class="MA_page-info">共 ' + total + ' 件商品</span>'; return; }
    let html = '<button data-page="' + (page - 1) + '" ' + (page === 1 ? "disabled" : "") + '>上一页</button>';
    for (let i = 1; i <= pages; i++) {
      html += '<button data-page="' + i + '" class="' + (i === page ? "on" : "") + '">' + i + '</button>';
    }
    html += '<button data-page="' + (page + 1) + '" ' + (page === pages ? "disabled" : "") + '>下一页</button>';
    html += '<span class="MA_page-info">共 ' + pages + ' 页</span>';
    box.innerHTML = html;
    box.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        const n = parseInt(b.getAttribute("data-page"), 10);
        if (n < 1 || n > pages) return;
        state.page = n;
        MA_load();
        MA_syncUrl();
        window.scrollTo({ top: 120, behavior: "smooth" });
      });
    });
  }

  function MA_initSort() {
    const tabs = document.getElementById("sortTabs");
    tabs.querySelectorAll("button").forEach(function (b) {
      if (b.getAttribute("data-sort") === state.sort) {
        tabs.querySelectorAll("button").forEach(function (x) { x.classList.remove("MA_on"); });
        b.classList.add("MA_on");
      }
      b.addEventListener("click", function () {
        tabs.querySelectorAll("button").forEach(function (x) { x.classList.remove("MA_on"); });
        b.classList.add("MA_on");
        state.sort = b.getAttribute("data-sort");
        state.page = 1;
        MA_load();
        MA_syncUrl();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", async function () {
    await MA_renderFilters();
    MA_initSort();
    MA_load();
  });
})();
