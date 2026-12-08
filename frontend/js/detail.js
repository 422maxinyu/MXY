/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Doubao
 * 文件：js/detail.js
 */
/**
 * 详情页逻辑（马欣宇 24001010422）
 * 通过 URL 参数 id 查询商品，JSON 驱动渲染；含选项卡、数量、颜色、加购、同类推荐
 */
(function () {
  const id = new URLSearchParams(location.search).get("id");
  let product = null;
  let color = "";

  const REVIEWS = [
    { name: "科***技", date: "2026-11-28", text: "包装很完整，物流两天就到。实物比图片更有质感，做工扎实。" },
    { name: "米***粉", date: "2026-11-20", text: "用了几天，续航和描述一致，连接很稳定，值得推荐。" },
    { name: "小***白", date: "2026-11-11", text: "价格合适，功能齐全，家里老人也会用，客服回复也很快。" }
  ];

  function MA_stars(n) {
    let s = "";
    for (let i = 0; i < 5; i++) {
      s += '<svg viewBox="0 0 24 24" width="14" height="14" fill="' + (i < n ? "#ff6900" : "none") + '" stroke="#ff6900" stroke-width="1.4"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8Z"/></svg>';
    }
    return s;
  }

  function MA_render() {
    document.title = product.name + " · 小米商城";
    document.getElementById("crumbName").textContent = product.name;
    document.getElementById("mainImage").src = MA_UI.base + product.image;
    document.getElementById("mainImage").alt = product.name;
    document.getElementById("pName").textContent = product.name;
    document.getElementById("pSub").textContent = product.subtitle || "";
    document.getElementById("pPrice").textContent = product.price;
    document.getElementById("pOld").textContent = product.old_price ? "¥" + product.old_price : "";
    document.getElementById("pSales").textContent = "已售 " + product.sales + " 件 · 库存 " + product.stock + " 件";
    document.getElementById("pStars").innerHTML = MA_stars(5) + '<span style="color:#737a82">4.9 分</span>';

    document.getElementById("detailTags").innerHTML =
      (product.tags ? '<span class="MA_chip">' + MA_UI.escape(product.tags) + '</span>' : "") +
      '<span class="MA_chip MA_gray">' + MA_UI.escape((product.specs || "").split("|")[0]) + '</span>' +
      '<span class="MA_chip MA_gray">官方自营</span>';

    document.getElementById("galleryThumbs").innerHTML =
      '<img class="MA_on" src="' + MA_UI.base + MA_UI.escape(product.image) + '" alt="' + MA_UI.escape(product.name) + ' 细节图">';

    const colors = (product.color || "标准版").split("/").map(function (s) { return s.trim(); }).filter(Boolean);
    color = colors[0] || "标准版";
    const colorBox = document.getElementById("pColors");
    colorBox.innerHTML = colors.map(function (c, i) {
      return '<button type="button" class="swatch ' + (i === 0 ? "on" : "") + '" data-color="' + MA_UI.escape(c) + '">' + MA_UI.escape(c) + '</button>';
    }).join("");
    colorBox.querySelectorAll(".MA_swatch").forEach(function (b) {
      b.addEventListener("click", function () {
        colorBox.querySelectorAll(".MA_swatch").forEach(function (x) { x.classList.remove("MA_on"); });
        b.classList.add("MA_on");
        color = b.getAttribute("data-color");
        MA_UI.toast("已选择：" + color, "MA_info");
      });
    });

    document.getElementById("tabIntro").innerHTML =
      '<h3 style="font-size:18px;margin-bottom:12px">' + MA_UI.escape(product.name) + '</h3>' +
      '<p style="font-size:14px;line-height:2;color:#33383f;max-width:760px">' + MA_UI.escape(product.description || "") + '</p>' +
      '<p style="font-size:13px;color:#737a82;margin-top:18px">配色：' + MA_UI.escape(product.color || "标准版") + ' · 商品编号：XM' + (100000 + Number(product.id)) + '</p>';

    const specs = (product.specs || "").split("|").filter(Boolean);
    document.getElementById("tabSpec").innerHTML =
      '<table class="MA_spec-table"><tbody>' + specs.map(function (s) {
        const parts = s.split(":");
        return '<tr><td>' + MA_UI.escape(parts[0] || "") + '</td><td>' + MA_UI.escape(parts[1] || "") + '</td></tr>';
      }).join("") + '</tbody></table>';

    document.getElementById("tabReview").innerHTML = REVIEWS.map(function (r) {
      return '<div class="MA_review-item"><div class="MA_review-head"><span class="MA_avatar">' + MA_UI.escape(r.name.slice(0, 1)) +
        '</span><div><div class="MA_review-name">' + MA_UI.escape(r.name) + '</div><div class="MA_review-date">' + MA_UI.escape(r.date) + '</div></div></div>' +
        '<div class="MA_review-text">' + MA_UI.escape(r.text) + '</div></div>';
    }).join("");
  }

  async function MA_loadRelated() {
    const grid = document.getElementById("relatedGrid");
    try {
      const same = await MA_Api.getProducts({ page: 1, size: 4, category: product.category_id, sort: "sales" });
      let items = same.items.filter(function (p) { return String(p.id) !== String(product.id); });
      if (items.length < 4) {
        // 同分类不足时，用全站热销补齐，保证推荐区不为空
        const hot = await MA_Api.getProducts({ page: 1, size: 8, sort: "sales" });
        const extra = hot.items.filter(function (p) {
          return String(p.id) !== String(product.id) && !items.some(function (x) { return String(x.id) === String(p.id); });
        });
        items = items.concat(extra).slice(0, 4);
      }
      grid.innerHTML = items.length ? items.map(MA_UI.productCard).join("") : '<p class="section-sub">暂无同类商品</p>';
    } catch (e) {
      grid.innerHTML = "";
    }
  }

  function MA_initTabs() {
    const head = document.getElementById("tabHead");
    const panels = { intro: document.getElementById("tabIntro"), spec: document.getElementById("tabSpec"), review: document.getElementById("tabReview") };
    head.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        head.querySelectorAll("button").forEach(function (x) { x.classList.remove("MA_on"); });
        b.classList.add("MA_on");
        Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== b.getAttribute("data-tab"); });
      });
    });
  }

  function MA_initBuy() {
    const input = document.getElementById("qtyInput");
    document.getElementById("qtyMinus").addEventListener("click", function () {
      input.value = Math.max(1, (parseInt(input.value, 10) || 1) - 1);
    });
    document.getElementById("qtyPlus").addEventListener("click", function () {
      input.value = Math.min(99, (parseInt(input.value, 10) || 1) + 1);
    });

    document.getElementById("addCartBtn").addEventListener("click", function () {
      const qty = Math.max(1, parseInt(input.value, 10) || 1);
      MA_Api.addToCart(product, qty);
      MA_UI.refreshCartBadge();
      MA_UI.toast("已加入购物车 ×" + qty + "（" + color + "）", "MA_success");
    });

    document.getElementById("buyNowBtn").addEventListener("click", function () {
      const qty = Math.max(1, parseInt(input.value, 10) || 1);
      MA_Api.addToCart(product, qty);
      location.href = "cart.html";
    });
  }

  async function MA_init() {
    if (!id) {
      document.getElementById("pName").textContent = "缺少商品参数";
      return;
    }
    try {
      product = await MA_Api.getProduct(id);
      MA_render();
      MA_initTabs();
      MA_initBuy();
      MA_loadRelated();
    } catch (e) {
      document.getElementById("pName").textContent = "商品不存在或已下架";
      document.getElementById("pSub").textContent = e.message;
    }
  }

  document.addEventListener("DOMContentLoaded", MA_init);
})();
