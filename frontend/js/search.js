/**
 * 搜索页逻辑（马欣宇 24001010422）
 * 关键词搜索 / 搜索历史（localStorage）/ 热门词 / 排序
 */
(function () {
  const HISTORY_KEY = "xm_search_history";
  const HOT = ["耳机", "手环", "手机", "平板", "电视", "扫地机器人", "移动电源"];
  let keyword = new URLSearchParams(location.search).get("kw") || "";
  let sort = "recommend";

  function getHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch (e) { return []; }
  }
  function pushHistory(kw) {
    let list = getHistory().filter(function (x) { return x !== kw; });
    list.unshift(kw);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
  }

  function renderHistory() {
    const box = document.getElementById("historyChips");
    const list = getHistory();
    if (!list.length) {
      box.innerHTML = '<span class="section-sub">还没有搜索记录，试试下面的热门关键词。</span>';
    } else {
      box.innerHTML = list.map(function (k) {
        return '<button type="button" class="swatch" data-kw="' + k + '">' + k + '</button>';
      }).join("");

      box.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () { keyword = b.getAttribute("data-kw"); search(); });
      });
    }
    document.getElementById("hotChips").innerHTML = HOT.map(function (k) {
      return '<button type="button" class="swatch" data-kw="' + k + '">' + k + '</button>';
    }).join("");
    document.getElementById("hotChips").querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { keyword = b.getAttribute("data-kw"); search(); });
    });
  }

  async function search() {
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
      const res = await Api.getProducts({ keyword: keyword, page: 1, size: 12, sort: sort });
      if (!res.items.length) {
        desc.textContent = "没有找到相关商品，换个关键词试试。";
        info.textContent = "共 0 件商品";
        grid.innerHTML = '<div class="empty-state"><div class="big">' + UI.icons("search", 40) +
          '</div><p>没有找到与“' + keyword + '”相关的商品</p><a class="btn btn-ghost btn-sm" href="list.html">去逛逛全部商品</a></div>';
        return;
      }
      desc.textContent = "在售商品中匹配到相关结果，可按销量或价格重新排序。";
      info.innerHTML = '共找到 <b>' + res.total + '</b> 件相关商品';
      grid.innerHTML = res.items.map(UI.productCard).join("");
    } catch (e) {
      info.textContent = "搜索失败：" + e.message;
    }
  }

  function initSort() {
    const tabs = document.getElementById("searchSortTabs");
    tabs.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        tabs.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        sort = b.getAttribute("data-sort");
        search();
      });
    });
  }

  function init() {
    renderHistory();
    initSort();
    if (keyword) {
      pushHistory(keyword);
      document.getElementById("historyPanel").hidden = true;
      const input = document.getElementById("globalSearch");
      if (input) input.value = keyword;
      search();
    }
    document.getElementById("clearHistory").addEventListener("click", function () {
      localStorage.removeItem(HISTORY_KEY);
      UI.toast("已清空搜索历史", "success");
      renderHistory();
    });

    // 顶部搜索提交时记录关键词
    const form = document.getElementById("searchForm");
    if (form) {
      form.addEventListener("submit", function () {
        const v = document.getElementById("globalSearch").value.trim();
        if (v) pushHistory(v);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
