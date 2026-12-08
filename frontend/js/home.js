/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Doubao
 * 文件：js/home.js
 */
/**
 * 首页逻辑（马欣宇 24001010422）
 * 轮播 / 分类渲染 / 推荐商品 / AI 导购
 */
(function () {
  const catIcons = { phone: "phone", earbuds: "earbuds", earphone: "earbuds", watch: "watch", wearable: "watch", pad: "pad", tv: "tv", home: "home", appliance: "home", powerbank: "powerbank", accessory: "powerbank" };

  async function MA_renderCategories() {
    const rail = document.getElementById("categoryRail");
    if (!rail) return;
    try {
      const cats = await MA_Api.getCategories();
      const all = await MA_Api.getProducts({ page: 1, size: 100 });
      const counts = {};
      all.items.forEach(function (p) { counts[p.category_id] = (counts[p.category_id] || 0) + 1; });
      rail.innerHTML = cats.map(function (c) {
        return '<a class="MA_category-item MA_reveal MA_d1" href="list.html?category=' + c.id + '">' +
          '<span class="MA_category-thumb">' + MA_Icons.get(catIcons[c.icon] || "category", 26) + '</span>' +
          '<span>' + MA_UI.escape(c.name) + '</span><small>' + (counts[c.id] || 0) + ' 款在售</small></a>';
      }).join("");
      rail.querySelectorAll(".MA_reveal").forEach(function (el, i) {
        setTimeout(function () { el.classList.add("MA_in"); }, i * 40);
      });
    } catch (e) {
      rail.innerHTML = '<p class="MA_section-sub">分类加载失败：' + MA_UI.escape(e.message) + '</p>';
    }
  }

  async function MA_renderRecommend() {
    const grid = document.getElementById("recommendGrid");
    const sub = document.getElementById("recommendSub");
    if (!grid) return;
    grid.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      grid.insertAdjacentHTML("beforeend", '<div class="MA_skeleton-card"><div class="MA_skeleton-block"></div><div class="MA_skeleton-line"></div><div class="MA_skeleton-line" style="width:45%"></div></div>');
    }
    try {
      const res = await MA_Api.getProducts({ page: 1, size: 8, sort: "sales" });
      grid.innerHTML = res.items.map(MA_UI.productCard).join("");
      if (sub) sub.textContent = "共 " + res.total + " 款在售商品，按销量为你排序";
    } catch (e) {
      grid.innerHTML = '<p class="MA_section-sub">商品加载失败：' + MA_UI.escape(e.message) + '</p>';
    }
  }

  /* 轮播：自动播放 + 指示点 + 切换 */
  function MA_initHero() {
    const slides = Array.prototype.slice.call(document.querySelectorAll("#slides .MA_slide"));
    const dotsBox = document.getElementById("heroDots");
    if (!slides.length || !dotsBox) return;
    let index = 0, timer = null;

    slides.forEach(function (_, i) {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "第 " + (i + 1) + " 张");
      if (i === 0) b.className = "MA_on";
      b.addEventListener("click", function () { go(i, true); });
      dotsBox.appendChild(b);
    });
    const dots = dotsBox.querySelectorAll("button");

    function go(n, manual) {
      index = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("MA_active", i === index); });
      dots.forEach(function (d, i) { d.classList.toggle("MA_on", i === index); });
      if (manual) MA_restart();
    }
    function MA_restart() {
      clearInterval(timer);
      timer = setInterval(function () { go(index + 1); }, 5200);
    }

    document.getElementById("heroPrev").addEventListener("click", function () { go(index - 1, true); });
    document.getElementById("heroNext").addEventListener("click", function () { go(index + 1, true); });
    const hero = document.getElementById("hero");
    hero.addEventListener("mouseenter", function () { clearInterval(timer); });
    hero.addEventListener("mouseleave", MA_restart);
    MA_restart();
  }

  /* AI 导购 */
  function MA_initAi() {
    const form = document.getElementById("aiForm");
    const input = document.getElementById("aiInput");
    const log = document.getElementById("aiLog");
    if (!form || !input || !log) return;

    function MA_append(text, who) {
      const el = document.createElement("div");
      el.className = "MA_ai-msg " + who;
      el.textContent = text;
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
      return el;
    }

    async function ask(question) {
      MA_append(question, "MA_me");
      const loading = MA_append("AI 正在挑选商品…", "MA_bot");
      loading.style.opacity = "0.6";
      try {
        const res = await MA_Api.aiRecommend(question);
        loading.remove();
        MA_append(res.answer, "MA_bot");
      } catch (e) {
        loading.remove();
        MA_append("抱歉，暂时无法获取推荐，请稍后再试。", "MA_bot");
      }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) { MA_UI.toast("先说说你的需求～", "MA_error"); return; }
      input.value = "";
      ask(q);
    });

    document.querySelectorAll(".MA_ai-tips button").forEach(function (b) {
      b.addEventListener("click", function () {
        const q = b.getAttribute("data-q");
        if (q) ask(q);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    MA_initHero();
    MA_renderCategories();
    MA_renderRecommend();
    MA_initAi();
  });
})();
