/**
 * 购物车逻辑（马欣宇 24001010422）
 * 勾选 / 增减数量 / 删除 / 合计 / 提交订单（生成真实订单数据）
 */
(function () {
  const selected = new Set();

  function money(n) { return "¥" + Number(n).toFixed(2).replace(/\.00$/, ""); }

  function rowsData() { return Api.getCart(); }

  function render() {
    const rows = document.getElementById("cartRows");
    const meta = document.getElementById("cartMeta");
    const list = rowsData();

    if (!list.length) {
      meta.textContent = "共 0 件商品";
      rows.innerHTML = '<div class="cart-empty"><p style="font-size:16px;color:#33383f">购物车还是空的</p>' +
        '<p style="margin:8px 0 18px">去挑选一件心仪的小米产品吧</p>' +
        '<a class="btn btn-primary btn-sm" href="list.html">去逛逛</a></div>';
      updateSummary();
      return;
    }

    list.forEach(function (it) { if (!selected.size) selected.add(String(it.product_id)); });
    selected.forEach(function (id) {
      if (!list.some(function (x) { return String(x.product_id) === String(id); })) selected.delete(id);
    });

    meta.textContent = "共 " + list.length + " 种商品 · " + Api.cartCount() + " 件";
    rows.innerHTML = list.map(function (it) {
      const checked = selected.has(String(it.product_id)) ? "checked" : "";
      return '<div class="cart-row" data-id="' + it.product_id + '">' +
        '<input type="checkbox" class="cart-check" ' + checked + ' aria-label="选择商品">' +
        '<a href="detail.html?id=' + it.product_id + '"><img src="' + UI.base + it.image + '" alt="' + it.name + '"></a>' +
        '<div><div class="cr-name">' + it.name + '</div><div class="cr-sub">官方标配 · 顺丰包邮</div></div>' +
        '<div class="cr-price">' + money(it.price) + '</div>' +
        '<div class="qty" style="width:118px">' +
        '<button type="button" class="q-minus" aria-label="减少">−</button>' +
        '<input type="number" class="q-input" value="' + it.qty + '" min="1" max="99" aria-label="数量">' +
        '<button type="button" class="q-plus" aria-label="增加">+</button></div>' +
        '<button class="cr-del" title="删除" aria-label="删除">' + UI.icons("trash", 18) + '</button>' +
        '</div>';
    }).join("");

    bindRows();
    updateSummary();
  }

  function bindRows() {
    const rows = document.getElementById("cartRows");
    rows.querySelectorAll(".cart-row").forEach(function (row) {
      const id = row.getAttribute("data-id");
      const input = row.querySelector(".q-input");

      row.querySelector(".cart-check").addEventListener("change", function (e) {
        if (e.target.checked) selected.add(String(id)); else selected.delete(String(id));
        updateSummary();
      });
      row.querySelector(".q-minus").addEventListener("click", function () {
        const n = Math.max(1, (parseInt(input.value, 10) || 1) - 1);
        input.value = n;
        Api.updateCartQty(id, n);
        render();
      });
      row.querySelector(".q-plus").addEventListener("click", function () {
        const n = Math.min(99, (parseInt(input.value, 10) || 1) + 1);
        input.value = n;
        Api.updateCartQty(id, n);
        render();
      });
      input.addEventListener("change", function () {
        const n = Math.max(1, Math.min(99, parseInt(input.value, 10) || 1));
        Api.updateCartQty(id, n);
        render();
      });
      row.querySelector(".cr-del").addEventListener("click", function () {
        Api.removeCartItem(id);
        selected.delete(String(id));
        UI.toast("已从购物车移除", "success");
        UI.refreshCartBadge();
        render();
      });
    });
  }

  function updateSummary() {
    const list = rowsData();
    const picked = list.filter(function (x) { return selected.has(String(x.product_id)); });
    const count = picked.reduce(function (s, x) { return s + x.qty; }, 0);
    const price = picked.reduce(function (s, x) { return s + x.price * x.qty; }, 0);
    document.getElementById("sumCount").textContent = count + " 件";
    document.getElementById("sumPrice").textContent = money(price);
    document.getElementById("sumTotal").textContent = money(price);
    const btn = document.getElementById("checkoutBtn");
    btn.disabled = count === 0;
  }

  function initCheckout() {
    document.getElementById("checkoutBtn").addEventListener("click", async function () {
      const btn = this;
      const session = Api.getSession();
      const list = rowsData().filter(function (x) { return selected.has(String(x.product_id)); });
      if (!list.length) { UI.toast("请先勾选要结算的商品", "error"); return; }
      if (!session) {
        UI.toast("请先登录后再结算", "info");
        setTimeout(function () { location.href = "login.html?redirect=cart.html"; }, 700);
        return;
      }
      btn.disabled = true;
      btn.textContent = "正在提交订单…";
      try {
        const items = list.map(function (x) { return { product_id: x.product_id, name: x.name, price: x.price, qty: x.qty, image: x.image }; });
        const order = await Api.createOrder(items, session);
        UI.refreshCartBadge();
        UI.toast("订单提交成功，订单号 " + order.id, "success");
        setTimeout(function () { location.href = "profile.html"; }, 900);
      } catch (e) {
        UI.toast("提交失败：" + e.message, "error");
        btn.disabled = false;
        btn.textContent = "去结算";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    render();
    initCheckout();
  });
})();
