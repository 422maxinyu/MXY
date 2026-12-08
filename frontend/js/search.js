/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Doubao
 * 文件：js/search.js
 */
/**
 * 搜索页逻辑（马欣宇 24001010422）
 * 关键词搜索 / 搜索历史（localStorage）/ 热门词 / 排序
 */
(function () {
  const HISTORY_KEY = "xm_search_history";
  const HOT = ["耳机", "手环", "手机", "平板", "电视", "扫地机器人", "移动电源"];
  let keyword = new URLSearchParams(location.search).get("kw") || "";
  let sort = "recommend";

  function MA_getHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch (e) { return []; }
  }
  function MA_pushHistory(kw) {
    let list = MA_getHistory().filter(function (x) { return x !== kw; });
    list.unshift(kw);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
  }

  function MA_renderHistory() {
    const box = document.getElementById("historyChips");
    const list = MA_getHistory();
    if (!list.length) {
      box.innerHTML = '<span class="MA_section-sub">还没有搜索记录，试试下面的热门关键词。</span>';
    } else {
      box.innerHTML = list.map(function (k) {
        return '<button type="button" class="MA_swatch" data-kw="' + MA_UI.escape(k) + '">' + MA_UI.escape(k) + '</button>';
      }).join("");

      box.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () { keyword = b.getAttribute("data-kw"); MA_search(); });
      });
    }
    document.getElementById("hotChips").innerHTML = HOT.map(function (k) {
      return '<button type="button" class="MA_swatch" data-kw="' + MA_UI.escape(k) + '">' + MA_UI.escape(k) + '</button>';
    }).join("");
    document.getElementById("hotChips").querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { keyword = b.getAttribute("data-kw"); MA_search(); });
    });
  }

  async function MA_search() {
    const grid = document.getElementById("searchGrid");
    const toolbar = document.getElementById("resultToolbar");
    const info = document.getElementById("resultInfo");
    const title = document.getElementById("searchTitle");
    const desc = document.getElementById("searchDesc");

    if (!keyword) {
      title.textContent = "搜索商品";
      desc.textContent = "输入关键词，找到你想要的小米产品。";
      grid.innerHTML = "";
      toolbar.hidden = true;
      document.getElementById("historyPanel").hidden = false;
      return;
    }
    title.textContent = '“' + keyword + '” 的搜索结果';
    document.title = keyword + " 搜索结果 · 小米商城";
    grid.innerHTML = "";
    toolbar.hidden = false;
    info.textContent = "正在搜索…";

    try {
      const res = await MA_Api.getProducts({ keyword: keyword, page: 1, size: 12, sort: sort });
      if (!res.items.length) {
        desc.textContent = "没有找到相关商品，换个关键词试试。";
        info.textContent = "共 0 件商品";
        grid.innerHTML = '<div class="MA_empty-state"><div class="MA_big">' + MA_UI.icons("search", 40) +
          '</div><p>没有找到与“' + MA_UI.escape(keyword) + '”相关的商品</p><a class="MA_btn MA_btn-ghost MA_btn-sm" href="list.html">去逛逛全部商品</a></div>';
        return;
      }
      desc.textContent = "在售商品中匹配到相关结果，可按销量或价格重新排序。";
      info.innerHTML = '共找到 <b>' + res.total + '</b> 件相关商品';
      grid.innerHTML = res.items.map(MA_UI.productCard).join("");
    } catch (e) {
      info.textContent = "搜索失败：" + e.message;
    }
  }

  function MA_initSort() {
    const tabs = document.getElementById("searchSortTabs");
    tabs.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        tabs.querySelectorAll("button").forEach(function (x) { x.classList.remove("MA_on"); });
        b.classList.add("MA_on");
        sort = b.getAttribute("data-sort");
        MA_search();
      });
    });
  }

  function MA_init() {
    MA_renderHistory();
    MA_initSort();
    if (keyword) {
      MA_pushHistory(keyword);
      document.getElementById("historyPanel").hidden = true;
      const input = document.getElementById("globalSearch");
      if (input) input.value = keyword;
      MA_search();
    }
    document.getElementById("clearHistory").addEventListener("click", function () {
      localStorage.removeItem(HISTORY_KEY);
      MA_UI.toast("已清空搜索历史", "MA_success");
      MA_renderHistory();
    });

    // 顶部搜索提交时记录关键词
    const form = document.getElementById("searchForm");
    if (form) {
      form.addEventListener("submit", function () {
        const v = document.getElementById("globalSearch").value.trim();
        if (v) MA_pushHistory(v);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", MA_init);
})();
