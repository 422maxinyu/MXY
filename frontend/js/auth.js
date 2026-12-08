/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Doubao
 * 文件：js/auth.js
 */
/**
 * 登录 / 注册表单校验（马欣宇 24001010422）
 * 校验规则：用户名格式、手机号、密码强度、两次密码一致、协议勾选
 */
(function () {
  function MA_fieldBox(name) { return document.querySelector('[data-field="' + name + '"]'); }
  function MA_setMsg(name, text, ok) {
    const box = MA_fieldBox(name);
    if (!box) return;
    const msg = box.querySelector(".MA_msg");
    box.classList.toggle("MA_field-error", !!text && !ok);
    msg.textContent = text || "";
    msg.classList.toggle("MA_ok", !!ok);
  }

  function MA_initPwToggle() {
    document.querySelectorAll(".MA_pw-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const input = btn.parentElement.querySelector("input");
        const isPw = input.type === "password";
        input.type = isPw ? "text" : "password";
        btn.textContent = isPw ? "隐藏" : "显示";
      });
    });
  }

  /* 只允许站内相对路径或同源 URL，防止开放重定向钓鱼 */
  function MA_safeRedirect(target) {
    if (!target) return null;
    const t = String(target).trim();
    if (!t) return null;
    // 站内相对路径（不含协议、不以 // 开头）
    if (/^[a-zA-Z0-9_\-./?=&%#]+$/.test(t) && !/^https?:\/\//i.test(t) && t.slice(0, 2) !== "//") return t;
    // 绝对 URL 必须与当前页同源
    try {
      const u = new URL(t, location.href);
      if (u.origin === location.origin) return u.pathname + u.search + u.hash;
    } catch (e) { /* 非法 URL 忽略 */ }
    return null;
  }

  /* ---------------- 登录 ---------------- */
  function MA_initLogin() {
    const form = document.getElementById("loginForm");
    if (!form) return;
    const remember = document.getElementById("remember");
    const userInput = document.getElementById("username");
    const remembered = localStorage.getItem("xm_last_user");
    if (remembered) userInput.value = remembered;

    function MA_validate() {
      const u = userInput.value.trim();
      const p = document.getElementById("password").value;
      let ok = true;
      if (!u) { MA_setMsg("username", "请输入用户名", false); ok = false; }
      else MA_setMsg("username", "格式正确", true);
      if (!p) { MA_setMsg("password", "请输入密码", false); ok = false; }
      else if (p.length < 6) { MA_setMsg("password", "密码长度至少 6 位", false); ok = false; }
      else MA_setMsg("password", "", false);
      return ok;
    }

    userInput.addEventListener("blur", MA_validate);
    document.getElementById("password").addEventListener("blur", MA_validate);

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!MA_validate()) { MA_UI.toast("请先修正表单中的问题", "MA_error"); return; }
      const btn = document.getElementById("loginBtn");
      btn.disabled = true;
      btn.textContent = "登录中…";
      try {
        const session = await MA_Api.login(userInput.value.trim(), document.getElementById("password").value);
        if (remember.checked) localStorage.setItem("xm_last_user", session.username); else localStorage.removeItem("xm_last_user");
        MA_UI.toast("欢迎回来，" + session.username, "MA_success");
        const redirect = MA_safeRedirect(new URLSearchParams(location.search).get("redirect"));
        setTimeout(function () {
          location.href = redirect ? redirect : (session.role === "admin" ? "admin/index.html" : "index.html");
        }, 600);
      } catch (err) {
        MA_setMsg("password", err.message, false);
        MA_UI.toast(err.message, "MA_error");
        btn.disabled = false;
        btn.textContent = "登录";
      }
    });
  }

  /* ---------------- 注册 ---------------- */
  function MA_initRegister() {
    const form = document.getElementById("registerForm");
    if (!form) return;
    const uEl = document.getElementById("regUsername");
    const phoneEl = document.getElementById("regPhone");
    const pwEl = document.getElementById("regPassword");
    const cfEl = document.getElementById("regConfirm");
    const agree = document.getElementById("agree");

    const rules = {
      username: function (v) { return /^[A-Za-z0-9_]{4,16}$/.test(v) ? "" : "用户名需为 4-16 位字母、数字或下划线"; },
      phone: function (v) { return /^1[3-9]\d{9}$/.test(v) ? "" : "请输入正确的 11 位手机号"; },
      password: function (v) {
        if (v.length < 6 || v.length > 20) return "密码长度需为 6-20 位";
        if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return "密码需同时包含字母和数字";
        return "";
      },
      confirm: function (v) { return v === pwEl.value ? "" : "两次输入的密码不一致"; }
    };

    function MA_check(key, silent) {
      const map = { username: uEl, phone: phoneEl, password: pwEl, confirm: cfEl };
      const msg = rules[key](map[key].value.trim ? map[key].value.trim() : map[key].value);
      if (msg) { if (!silent) MA_setMsg(key, msg, false); return false; }
      MA_setMsg(key, "填写正确", true);
      return true;
    }

    uEl.addEventListener("blur", function () { uEl.value.trim() && MA_check("username"); });
    phoneEl.addEventListener("blur", function () { phoneEl.value && MA_check("phone"); });
    pwEl.addEventListener("input", function () {
      const v = pwEl.value;
      if (!v) { MA_setMsg("password", "", false); return; }
      if (rules.password(v)) MA_setMsg("password", rules.password(v), false);
      else MA_setMsg("password", "密码强度符合要求", true);
      if (cfEl.value) MA_check("confirm", true);
    });
    cfEl.addEventListener("blur", function () { cfEl.value && MA_check("confirm"); });

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const okAll = ["username", "phone", "password", "confirm"].every(function (k) { return MA_check(k); });
      if (!agree.checked) { MA_UI.toast("请先阅读并同意用户协议", "MA_error"); return; }
      if (!okAll) { MA_UI.toast("请先修正表单中的问题", "MA_error"); return; }

      const btn = document.getElementById("registerBtn");
      btn.disabled = true;
      btn.textContent = "注册中…";
      try {
        await MA_Api.register({ username: uEl.value.trim(), password: pwEl.value, phone: phoneEl.value.trim() });
        await MA_Api.login(uEl.value.trim(), pwEl.value);
        MA_UI.toast("注册成功，正在进入个人中心", "MA_success");
        setTimeout(function () { location.href = "profile.html"; }, 700);
      } catch (err) {
        MA_setMsg("username", err.message, false);
        MA_UI.toast(err.message, "MA_error");
        btn.disabled = false;
        btn.textContent = "注册并登录";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    MA_initPwToggle();
    MA_initLogin();
    MA_initRegister();
  });
})();
