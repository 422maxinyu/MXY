/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Doubao
 * 文件：js/cart.js
 */
/**
 * 购物车逻辑（马欣宇 24001010422）
 * 勾选 / 增减数量 / 删除 / 合计 / 提交订单（生成真实订单数据）
 */
(function () {
  const selected = new Set();

  function MA_money(n) { return "¥" + Number(n).toFixed(2).replace(/\.00$/, ""); }

  function MA_rowsData() { return MA_Api.getCart(); }

  function MA_render() {
    const rows = document.getElementById("cartRows");
    const meta = document.getElementById("cartMeta");
    const list = MA_rowsData();

    if (!list.length) {
      meta.textContent = "共 0 件商品";
      rows.innerHTML = '<div class="MA_cart-empty"><p style="font-size:16px;color:#33383f">购物车还是空的</p>' +
        '<p style="margin:8px 0 18px">去挑选一件心仪的小米产品吧</p>' +
        '<a class="MA_btn MA_btn-primary MA_btn-sm" href="list.html">去逛逛</a></div>';
      MA_updateSummary();
      return;
    }

    list.forEach(function (it) { if (!selected.size) selected.add(String(it.product_id)); });
    selected.forEach(function (id) {
      if (!list.some(function (x) { return String(x.product_id) === String(id); })) selected.delete(id);
    });

    meta.textContent = "共 " + list.length + " 种商品 · " + MA_Api.cartCount() + " 件";
    rows.innerHTML = list.map(function (it) {
      const checked = selected.has(String(it.product_id)) ? "checked" : "";
      return '<div class="MA_cart-row" data-id="' + it.product_id + '">' +
        '<input type="checkbox" class="MA_cart-check" ' + checked + ' aria-label="选择商品">' +
        '<a href="detail.html?id=' + it.product_id + '"><img src="' + MA_UI.base + MA_UI.escape(it.image) + '" alt="' + MA_UI.escape(it.name) + '"></a>' +
        '<div><div class="MA_cr-name">' + MA_UI.escape(it.name) + '</div><div class="MA_cr-sub">官方标配 · 顺丰包邮</div></div>' +
        '<div class="MA_cr-price">' + MA_money(it.price) + '</div>' +
        '<div class="MA_qty" style="width:118px">' +
        '<button type="button" class="q-minus" aria-label="减少">−</button>' +
        '<input type="number" class="q-input" value="' + it.MA_qty + '" min="1" max="99" aria-label="数量">' +
        '<button type="button" class="q-plus" aria-label="增加">+</button></div>' +
        '<button class="MA_cr-del" title="删除" aria-label="删除">' + MA_UI.icons("trash", 18) + '</button>' +
        '</div>';
    }).join("");

    MA_bindRows();
    MA_updateSummary();
  }

  function MA_bindRows() {
    const rows = document.getElementById("cartRows");
    rows.querySelectorAll(".MA_cart-row").forEach(function (row) {
      const id = row.getAttribute("data-id");
      const input = row.querySelector(".q-input");

      row.querySelector(".MA_cart-check").addEventListener("change", function (e) {
        if (e.target.checked) selected.add(String(id)); else selected.delete(String(id));
        MA_updateSummary();
      });
      row.querySelector(".q-minus").addEventListener("click", function () {
        const n = Math.max(1, (parseInt(input.value, 10) || 1) - 1);
        input.value = n;
        MA_Api.updateCartQty(id, n);
        MA_render();
      });
      row.querySelector(".q-plus").addEventListener("click", function () {
        const n = Math.min(99, (parseInt(input.value, 10) || 1) + 1);
        input.value = n;
        MA_Api.updateCartQty(id, n);
        MA_render();
      });
      input.addEventListener("change", function () {
        const n = Math.max(1, Math.min(99, parseInt(input.value, 10) || 1));
        MA_Api.updateCartQty(id, n);
        MA_render();
      });
      row.querySelector(".MA_cr-del").addEventListener("click", function () {
        MA_Api.removeCartItem(id);
        selected.delete(String(id));
        MA_UI.toast("已从购物车移除", "MA_success");
        MA_UI.refreshCartBadge();
        MA_render();
      });
    });
  }

  function MA_updateSummary() {
    const list = MA_rowsData();
    const picked = list.filter(function (x) { return selected.has(String(x.product_id)); });
    const count = picked.reduce(function (s, x) { return s + x.qty; }, 0);
    const price = picked.reduce(function (s, x) { return s + x.price * x.qty; }, 0);
    document.getElementById("sumCount").textContent = count + " 件";
    document.getElementById("sumPrice").textContent = MA_money(price);
    document.getElementById("sumTotal").textContent = MA_money(price);
    const btn = document.getElementById("checkoutBtn");
    btn.disabled = count === 0;
  }

  function MA_initCheckout() {
    document.getElementById("checkoutBtn").addEventListener("click", async function () {
      const btn = this;
      const session = MA_Api.getSession();
      const list = MA_rowsData().filter(function (x) { return selected.has(String(x.product_id)); });
      if (!list.length) { MA_UI.toast("请先勾选要结算的商品", "MA_error"); return; }
      if (!session) {
        MA_UI.toast("请先登录后再结算", "MA_info");
        setTimeout(function () { location.href = "login.html?redirect=cart.html"; }, 700);
        return;
      }
      btn.disabled = true;
      btn.textContent = "正在提交订单…";
      try {
        const items = list.map(function (x) { return { product_id: x.product_id, name: x.name, price: x.price, qty: x.qty, image: x.image }; });
        const order = await MA_Api.createOrder(items, session);
        MA_UI.refreshCartBadge();
        MA_UI.toast("订单提交成功，订单号 " + order.id, "MA_success");
        setTimeout(function () { location.href = "profile.html"; }, 900);
      } catch (e) {
        MA_UI.toast("提交失败：" + e.message, "MA_error");
        btn.disabled = false;
        btn.textContent = "去结算";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    MA_render();
    MA_initCheckout();
  });
})();
