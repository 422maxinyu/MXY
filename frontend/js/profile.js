/**
 * 个人中心逻辑（马欣宇 24001010422）
 * 登录态校验、订单列表、账户资料修改
 */
(function () {
  let session = null;

  function guard() {
    session = Api.getSession();
    if (!session) {
      location.href = "login.html?redirect=profile.html";
      return false;
    }
    return true;
  }

  function renderUser() {
    document.getElementById("avatar").textContent = session.username.slice(0, 1).toUpperCase();
    document.getElementById("userName").textContent = session.username;
    document.getElementById("userRole").textContent = session.role === "admin" ? "管理员" : "小米会员";
    document.getElementById("accUsername").value = session.username;
    document.getElementById("accPhone").value = session.phone || "";
    document.getElementById("accRole").value = session.role === "admin" ? "管理员" : "普通用户";
  }

  async function renderOrders() {
    const list = document.getElementById("orderList");
    const meta = document.getElementById("ordersMeta");
    try {
      const res = await Api.getOrders({ userId: session.id, page: 1, size: 20 });
      const total = res.items.reduce(function (s, o) { return o.status === "已取消" ? s : s + Number(o.total); }, 0);
      document.getElementById("statRow").innerHTML =
        '<div class="stat-box"><b>' + res.total + '</b><span>累计订单</span></div>' +
        '<div class="stat-box"><b>¥' + total + '</b><span>累计消费</span></div>' +
        '<div class="stat-box"><b>' + res.items.filter(function (o) { return o.status !== "已完成" && o.status !== "已取消"; }).length + '</b><span>进行中</span></div>' +
        '<div class="stat-box"><b>' + Api.cartCount() + '</b><span>购物车件数</span></div>';
      meta.textContent = "共 " + res.total + " 笔订单";

      if (!res.items.length) {
        list.innerHTML = '<div class="empty-state"><p>还没有订单，去挑一件喜欢的商品吧</p><a class="btn btn-primary btn-sm" href="list.html">去逛逛</a></div>';
        return;
      }
      list.innerHTML = res.items.map(function (o) {
        const products = (o.items || []).map(function (it) {
          return '<div class="order-product">' +
            '<img src="' + UI.base + (it.image || "images/p_buds1.jpg") + '" alt="">' +
            '<div class="op-name">' + it.name + '</div>' +
            '<div class="op-qty">×' + it.qty + '</div>' +
            '<div class="price" style="font-size:14px">¥' + it.price + '</div></div>';
        }).join("");
        return '<div class="order-item">' +
          '<div class="order-top"><span>订单号 <b>' + o.id + '</b> · ' + o.created_at + '</span>' +
          '<span class="order-status ' + o.status + '">' + o.status + '</span></div>' +
          '<div class="order-products">' + products + '</div>' +
          '<div class="order-bottom">合计：<span class="total">¥' + o.total + '</span></div></div>';
      }).join("");
    } catch (e) {
      meta.textContent = "订单加载失败";
      list.innerHTML = '<p class="section-sub">' + e.message + '</p>';
    }
  }

  function initTabs() {
    const buttons = document.querySelectorAll(".profile-menu [data-view]");
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        buttons.forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        const view = b.getAttribute("data-view");
        document.getElementById("ordersPanel").hidden = view !== "orders";
        document.getElementById("accountPanel").hidden = view !== "account";
      });
    });
  }

  function initAccount() {
    const form = document.getElementById("accountForm");
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const phone = document.getElementById("accPhone").value.trim();
      const msg = document.getElementById("accMsg");
      if (!/^1[3-9]\d{9}$/.test(phone)) {
        msg.textContent = "请输入正确的 11 位手机号";
        msg.classList.remove("ok");
        return;
      }
      msg.textContent = "已保存";
      msg.classList.add("ok");
      session = await Api.updateProfile(session, { phone: phone });
      UI.toast("资料已更新", "success");
    });
  }

  function initLogout() {
    document.getElementById("logoutBtn").addEventListener("click", function () {
      Api.logout();
      UI.toast("已退出登录", "success");
      setTimeout(function () { location.href = "index.html"; }, 500);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!guard()) return;
    renderUser();
    renderOrders();
    initTabs();
    initAccount();
    initLogout();
  });
})();
