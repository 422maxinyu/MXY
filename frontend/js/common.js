/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Trae
 * 文件：js/common.js
 */
/**
 * 公共组件与全局交互（马欣宇 24001010422）
 *  - SVG 图标集合（全部内联本地，不依赖任何 CDN）
 *  - 统一页头 / 页脚注入
 *  - 全局 Toast、购物车角标、回到顶部、滚动显现、搜索联想
 */
(function () {
  const BASE = window.MA_APP_BASE || "";

  const PATHS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/>',
    phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.2"/><path d="M10 5.2h4"/>',
    earbuds: '<path d="M7 4.2a2.2 2.2 0 0 1 4.4 0v6.6a2.2 2.2 0 0 1-4.4 0Z"/><path d="M9.2 10.8v6.2"/><path d="M17 4.2a2.2 2.2 0 0 0-4.4 0v6.6a2.2 2.2 0 0 0 4.4 0Z"/><path d="M14.8 10.8v6.2"/>',
    watch: '<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9.5 6V3.5h5V6"/><path d="M9.5 18v2.5h5V18"/>',
    pad: '<rect x="3" y="4" width="18" height="15" rx="2"/><path d="M8 22h8"/>',
    tv: '<rect x="3" y="4.5" width="18" height="12" rx="1.6"/><path d="M8 21h8"/><path d="M12 16.5V21"/>',
    powerbank: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M10 6h4"/><path d="M12 10.5v4"/>',
    cart: '<circle cx="9.5" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/><path d="M3 4h2.2l2.3 10.5h10.6L21 7H6"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    left: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8Z"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    close: '<path d="m5 5 14 14"/><path d="m19 5-14 14"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6Z"/><path d="m9 12 2 2 4-4"/>',
    trash: '<path d="M4 7h16"/><path d="M7 7V4.5h10V7"/><path d="M6 7l1 13h10l1-13"/>',
    edit: '<path d="M4 20h4l11-11-4-4L4 16Z"/><path d="m14 5 4 4"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2 6"/><path d="M20 4v7h-7"/>',
    ai: '<path d="M12 3v3"/><path d="M12 18v3"/><rect x="5" y="6" width="14" height="12" rx="4"/><circle cx="9.5" cy="12" r="1"/><circle cx="14.5" cy="12" r="1"/>',
    logout: '<path d="M14 4h4.5a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 18.5 20H14"/><path d="M9 8l-4 4 4 4"/><path d="M5 12h11"/>',
    menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    trend: '<path d="M4 17l5-5 3 3 7-8"/><path d="M15 7h4v4"/>',
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    order: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6"/><path d="M9 11h6"/><path d="M9 15h4"/>',
    category: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/>',
    location: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M4 13h16"/><path d="M12 9v11"/><path d="M12 9c-1.5-4-6-4-6-1.5S9 9 12 9Zm0 0c1.5-4 6-4 6-1.5S15 9 12 9Z"/>',
    fire: '<path d="M13 3c3 4 5 6 5 10a6 6 0 1 1-12 0c0-2 1-3.5 2-5 0 2 1 3 2.5 3 0-3 .5-5 2.5-8Z"/>'
  };

  /* 本地自定义图标（frontend/images/icons/ 下的 PNG 图标资源） */
  const PNG_ICONS = {
    search: "sousuo.png",
    user: "people_fill.png",
    logout: "tuichu.png",
    service: "service_fill.png",
    kefu: "kefu.png",
    store: "mendian.png",
    favorite: "shoucang.png",
    message: "xiaoxi.png",
    coupon: "coupons.png",
    like: "praise_fill.png",
    enter: "jinru.png",
    lock: "lock_fill.png",
    feedback: "yonghufankuibeifen.png",
    rights: "quanyizhongxinbeifen.png"
  };

  const MA_Icons = {
    get: function (name, size) {
      const sz = size || 20;
      if (PNG_ICONS[name]) {
        return '<img class="ico MA_ico-img" src="' + BASE + 'images/icons/' + PNG_ICONS[name] +
          '" width="' + sz + '" height="' + sz + '" alt="" aria-hidden="true">';
      }
      const p = PATHS[name] || PATHS.home;
      return '<svg class="ico" viewBox="0 0 24 24" width="' + sz + '" height="' + sz +
        '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
    }
  };
  window.MA_Icons = MA_Icons;

  /* HTML 转义：所有动态拼进 innerHTML 的内容必须先经过它，防止 XSS */
  function MA_escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* 页头 */
  function MA_buildHeader() {
    const session = window.MA_Api ? MA_Api.getSession() : null;
    const userArea = session
      ? '<a class="MA_user-chip" href="' + BASE + 'profile.html">' + MA_Icons.get("user", 18) + '<span>' + MA_escapeHtml(session.username) + '</span></a>'
      : '<a class="MA_user-chip" href="' + BASE + 'login.html">' + MA_Icons.get("user", 18) + '<span>登录</span></a>';

    const nav = [
      { text: "首页", href: "index.html" },
      { text: "全部商品", href: "list.html" },
      { text: "手机", href: "list.html?category=1" },
      { text: "耳机", href: "list.html?category=2" },
      { text: "穿戴", href: "list.html?category=3" },
      { text: "家电", href: "list.html?category=6" },
      { text: "关于我们", href: "about.html" }
    ].map(function (n) {
      return '<a href="' + BASE + n.href + '">' + n.text + '</a>';
    }).join("");

    return '' +
      '<div class="MA_promo-bar"><div class="MA_container">' +
      '<span>小米商城 · 高级网页设计 I 三级项目作品</span>' +
      '<span class="MA_promo-right"><a href="' + BASE + 'admin/index.html">后台管理</a><a href="' + BASE + 'about.html">帮助中心</a><span>马欣宇 24001010422</span></span>' +
      '</div></div>' +
      '<header class="MA_site-header">' +
      '<div class="MA_header-inner MA_container">' +
      '<a class="MA_logo" href="' + BASE + 'index.html" aria-label="小米商城首页"><span class="MA_logo-mark">MI</span><span class="MA_logo-text">小米商城</span></a>' +
      '<nav class="MA_nav-links" id="navLinks">' + nav + '</nav>' +
      '<form class="MA_search-form" id="searchForm" action="' + BASE + 'search.html" autocomplete="off">' +
      '<div class="MA_search-input-wrap">' +
      '<input type="search" name="kw" id="globalSearch" placeholder="搜索 手机 / 耳机 / 手环 …" aria-label="搜索商品">' +
      '<button type="submit" aria-label="搜索">' + MA_Icons.get("search", 18) + '</button>' +
      '</div>' +
      '<div class="MA_suggest" id="suggestPanel"></div>' +
      '</form>' +
      '<div class="MA_header-actions">' +
      userArea +
      '<a class="MA_icon-btn MA_cart-btn" href="' + BASE + 'cart.html" aria-label="购物车">' + MA_Icons.get("cart", 21) +
      '<span class="MA_cart-badge" id="cartBadge">0</span></a>' +
      '<button class="MA_menu-btn" id="menuBtn" aria-label="菜单">' + MA_Icons.get("menu", 22) + '</button>' +
      '</div></div></header>';
  }

  function MA_buildFooter() {
    return '' +
      '<footer class="MA_site-footer">' +
      '<div class="MA_container MA_footer-top">' +
      '<div class="MA_footer-brand"><span class="MA_logo-mark">MI</span><div><strong>小米商城</strong><p>让每个人都能享受科技的乐趣</p></div></div>' +
      '<div class="MA_footer-cols">' +
      '<div><h4>选购</h4><a href="' + BASE + 'list.html">全部商品</a><a href="' + BASE + 'list.html?category=2">耳机专区</a><a href="' + BASE + 'list.html?category=3">智能穿戴</a></div>' +
      '<div><h4>服务</h4><a href="' + BASE + 'about.html">' + MA_Icons.get("kefu", 15) + '帮助中心</a><a href="' + BASE + 'about.html">' + MA_Icons.get("service", 15) + '售后政策</a><a href="' + BASE + 'about.html">' + MA_Icons.get("store", 15) + '门店查询</a></div>' +
      '<div><h4>关于</h4><a href="' + BASE + 'about.html">品牌故事</a><a href="' + BASE + 'register.html">注册新账号</a><a href="' + BASE + 'admin/index.html">后台管理</a><a href="' + BASE + 'profile.html">个人中心</a></div>' +
      '</div></div>' +
      '<div class="MA_footer-bottom"><div class="MA_container">© 2026 小米商城课程项目 · 马欣宇 24001010422 · 仅用于教学演示，非小米官方站点</div></div>' +
      '</footer>';
  }

  /* Toast */
  function MA_toast(message, type) {
    let box = document.getElementById("toastBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "toastBox";
      box.className = "MA_toast-box";
      document.body.appendChild(box);
    }
    const item = document.createElement("div");
    item.className = "MA_toast " + (type || "MA_info");
    item.innerHTML = (type === "MA_success" ? MA_Icons.get("check", 16) : type === "MA_error" ? MA_Icons.get("close", 16) : MA_Icons.get("ai", 16)) +
      '<span>' + MA_escapeHtml(message) + '</span>';
    box.appendChild(item);
    requestAnimationFrame(function () { item.classList.add("MA_show"); });
    setTimeout(function () {
      item.classList.remove("MA_show");
      setTimeout(function () { item.remove(); }, 260);
    }, 2600);
  }
  window.MA_UI = window.MA_UI || {};
  window.MA_UI.toast = MA_toast;
  window.MA_UI.icons = MA_Icons.get;
  window.MA_UI.escape = MA_escapeHtml;
  window.MA_UI.base = BASE;

  function MA_refreshCartBadge() {
    const badge = document.getElementById("cartBadge");
    if (!badge) return;
    const n = window.MA_Api ? MA_Api.cartCount() : 0;
    badge.textContent = n > 99 ? "99+" : String(n);
    badge.classList.toggle("MA_has", n > 0);
  }
  window.MA_UI.refreshCartBadge = MA_refreshCartBadge;

  /* 商品卡片（各页面复用） */
  function MA_productCard(p) {
    const name = MA_escapeHtml(p.name), sub = MA_escapeHtml(p.subtitle || ""), tags = MA_escapeHtml(p.tags || "");
    const image = MA_escapeHtml(p.image), price = MA_escapeHtml(p.price), oldPrice = MA_escapeHtml(p.old_price || "");
    const old = oldPrice ? '<span class="MA_price-old">¥' + oldPrice + '</span>' : "";
    const tag = tags ? '<span class="MA_tag-flag">' + tags + '</span>' : "";
    return '<article class="MA_product-card">' +
      '<a class="MA_product-media" href="' + BASE + 'detail.html?id=' + p.id + '">' + tag +
      '<img src="' + BASE + image + '" alt="' + name + '" loading="lazy">' +
      '</a>' +
      '<div class="MA_product-body">' +
      '<a class="MA_product-name" href="' + BASE + 'detail.html?id=' + p.id + '">' + name + '</a>' +
      '<p class="MA_product-sub">' + sub + '</p>' +
      '<div class="MA_product-foot">' +
      '<div class="MA_price"><small>¥</small>' + price + old + '</div>' +
      '<button class="MA_add-cart" title="加入购物车" data-id="' + p.id + '" data-name="' + name + '" data-price="' + price + '" data-image="' + image + '">' +
      MA_Icons.get("cart", 17) + '</button>' +
      '</div></div></article>';
  }
  window.MA_UI.productCard = MA_productCard;

  /* 加入购物车 + 飞入动画 */
  function MA_flyToCart(fromEl, image) {
    const cart = document.querySelector(".MA_cart-btn");
    if (!cart || !fromEl) return;
    const a = fromEl.getBoundingClientRect();
    const b = cart.getBoundingClientRect();
    const dot = document.createElement("img");
    dot.src = BASE + image;
    dot.className = "MA_fly-dot";
    dot.style.left = (a.left + a.width / 2 - 26) + "px";
    dot.style.top = (a.top + a.height / 2 - 26) + "px";
    document.body.appendChild(dot);
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    requestAnimationFrame(function () {
      dot.style.transform = "translate(" + dx + "px," + dy + "px) scale(.2)";
      dot.style.opacity = "0.25";
    });
    setTimeout(function () { dot.remove(); }, 700);
    setTimeout(function () {
      cart.classList.add("MA_bounce");
      setTimeout(function () { cart.classList.remove("MA_bounce"); }, 500);
    }, 520);
  }

  document.addEventListener("click", function (e) {
    const btn = e.target.closest(".MA_add-cart");
    if (!btn) return;
    e.preventDefault();
    const item = {
      id: btn.getAttribute("data-id"),
      name: btn.getAttribute("data-name"),
      price: Number(btn.getAttribute("data-price")),
      image: btn.getAttribute("data-image")
    };
    MA_Api.addToCart(item, 1);
    MA_flyToCart(btn.closest(".MA_product-card") || btn, item.image);
    MA_toast("已加入购物车：" + item.name, "MA_success");
    MA_refreshCartBadge();
  });

  function MA_initLayout() {
    const header = document.querySelector('[data-layout="header"]');
    if (header) header.outerHTML = MA_buildHeader();
    const footer = document.querySelector('[data-layout="footer"]');
    if (footer) footer.outerHTML = MA_buildFooter();

    MA_refreshCartBadge();

    const menuBtn = document.getElementById("menuBtn");
    if (menuBtn) {
      menuBtn.addEventListener("click", function () {
        document.body.classList.toggle("MA_nav-open");
      });
    }
    document.addEventListener("click", function (e) {
      if (!e.target.closest("#navLinks") && !e.target.closest("#menuBtn")) document.body.classList.remove("MA_nav-open");
    });

    MA_initSearchSuggest();
    MA_initReveal();
    MA_initBackTop();
  }

  /* 搜索联想 */
  function MA_initSearchSuggest() {
    const form = document.getElementById("searchForm");
    const input = document.getElementById("globalSearch");
    const panel = document.getElementById("suggestPanel");
    if (!form || !input || !panel) return;

    // 搜索页带上关键词
    if (location.pathname.indexOf("search.html") > -1) {
      const kw = new URLSearchParams(location.search).get("kw");
      if (kw) input.value = kw;
    }
    form.addEventListener("submit", function (e) {
      if (!input.value.trim()) { e.preventDefault(); MA_toast("请输入商品关键词", "MA_error"); }
    });

    let timer = null;
    input.addEventListener("input", function () {
      const kw = input.value.trim();
      clearTimeout(timer);
      if (!kw) { panel.classList.remove("MA_open"); panel.innerHTML = ""; return; }
      timer = setTimeout(function () { MA_fetchSuggest(kw, panel); }, 220);
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest("#searchForm")) panel.classList.remove("MA_open");
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") panel.classList.remove("MA_open");
    });
  }

  async function MA_fetchSuggest(kw, panel) {
    try {
      const res = await MA_Api.searchSuggest(kw, 5);
      if (!res.products.length && !res.categories.length) {
        panel.innerHTML = '<div class="MA_suggest-empty">没有找到相关商品，换个关键词试试</div>';
      } else {
        let html = "";
        if (res.categories.length) {
          html += '<div class="suggest-group"><div class="MA_suggest-label">分类</div>' +
            res.categories.map(function (c) {
              return '<a class="MA_suggest-item" href="' + BASE + 'list.html?category=' + c.id + '">' + MA_Icons.get("category", 16) + '<span>' + MA_escapeHtml(c.name) + '</span></a>';
            }).join("") + '</div>';
        }
        if (res.products.length) {
          html += '<div class="suggest-group"><div class="MA_suggest-label">商品</div>' +
            res.products.map(function (p) {
              return '<a class="MA_suggest-item" href="' + BASE + 'detail.html?id=' + p.id + '">' +
                '<img src="' + BASE + MA_escapeHtml(p.image) + '" alt=""><span class="s-name">' + MA_escapeHtml(p.name) + '</span><span class="s-price">¥' + MA_escapeHtml(p.price) + '</span></a>';
            }).join("") + '</div>';
        }
        panel.innerHTML = html;
      }
      panel.classList.add("MA_open");
    } catch (e) {
      panel.classList.remove("MA_open");
    }
  }

  /* 滚动显现 */
  function MA_initReveal() {
    const items = document.querySelectorAll(".MA_reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("MA_in"); });
      return;
    }
    const ob = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("MA_in"); ob.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { ob.observe(el); });
    /* 兜底：个别环境（截图工具、无头浏览器）observer 不触发时，按视口位置兜底显现 */
    function MA_sweep() {
      items.forEach(function (el) {
        if (el.classList.contains("MA_in")) return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.05 && r.bottom > -40) el.classList.add("MA_in");
      });
    }
    setTimeout(MA_sweep, 700);
    window.addEventListener("scroll", function () {
      if (window.__revealSweep) return;
      window.__revealSweep = setTimeout(function () { window.__revealSweep = null; MA_sweep(); }, 120);
    }, { passive: true });
  }

  /* 回到顶部 */
  function MA_initBackTop() {
    let btn = document.querySelector(".MA_back-top");
    if (!btn) {
      btn = document.createElement("button");
      btn.className = "MA_back-top";
      btn.setAttribute("aria-label", "回到顶部");
      btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>';
      document.body.appendChild(btn);
    }
    window.addEventListener("scroll", function () {
      btn.classList.toggle("MA_show", window.scrollY > 420);
    }, { passive: true });
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  document.addEventListener("DOMContentLoaded", MA_initLayout);
})();
