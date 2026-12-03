/**
 * 登录 / 注册表单校验（马欣宇 24001010422）
 * 校验规则：用户名格式、手机号、密码强度、两次密码一致、协议勾选
 */
(function () {
  function fieldBox(name) { return document.querySelector('[data-field="' + name + '"]'); }
  function setMsg(name, text, ok) {
    const box = fieldBox(name);
    if (!box) return;
    const msg = box.querySelector(".msg");
    box.classList.toggle("field-error", !!text && !ok);
    msg.textContent = text || "";
    msg.classList.toggle("ok", !!ok);
  }

  function initPwToggle() {
    document.querySelectorAll(".pw-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const input = btn.parentElement.querySelector("input");
        const isPw = input.type === "password";
        input.type = isPw ? "text" : "password";
        btn.textContent = isPw ? "隐藏" : "显示";
      });
    });
  }

  /* ---------------- 登录 ---------------- */
  function initLogin() {
    const form = document.getElementById("loginForm");
    if (!form) return;
    const remember = document.getElementById("remember");
    const userInput = document.getElementById("username");
    const remembered = localStorage.getItem("xm_last_user");
    if (remembered) userInput.value = remembered;

    function validate() {
      const u = userInput.value.trim();
      const p = document.getElementById("password").value;
      let ok = true;
      if (!u) { setMsg("username", "请输入用户名", false); ok = false; }
      else setMsg("username", "格式正确", true);
      if (!p) { setMsg("password", "请输入密码", false); ok = false; }
      else if (p.length < 6) { setMsg("password", "密码长度至少 6 位", false); ok = false; }
      else setMsg("password", "", false);
      return ok;
    }

    userInput.addEventListener("blur", validate);
    document.getElementById("password").addEventListener("blur", validate);

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!validate()) { UI.toast("请先修正表单中的问题", "error"); return; }
      const btn = document.getElementById("loginBtn");
      btn.disabled = true;
      btn.textContent = "登录中…";
      try {
        const session = await Api.login(userInput.value.trim(), document.getElementById("password").value);
        if (remember.checked) localStorage.setItem("xm_last_user", session.username); else localStorage.removeItem("xm_last_user");
        UI.toast("欢迎回来，" + session.username, "success");
        const redirect = new URLSearchParams(location.search).get("redirect");
        setTimeout(function () {
          location.href = redirect ? redirect : (session.role === "admin" ? "admin/index.html" : "index.html");
        }, 600);
      } catch (err) {
        setMsg("password", err.message, false);
        UI.toast(err.message, "error");
        btn.disabled = false;
        btn.textContent = "登录";
      }
    });
  }

  /* ---------------- 注册 ---------------- */
  function initRegister() {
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

    function check(key, silent) {
      const map = { username: uEl, phone: phoneEl, password: pwEl, confirm: cfEl };
      const msg = rules[key](map[key].value.trim ? map[key].value.trim() : map[key].value);
      if (msg) { if (!silent) setMsg(key, msg, false); return false; }
      setMsg(key, "填写正确", true);
      return true;
    }

    uEl.addEventListener("blur", function () { uEl.value.trim() && check("username"); });
    phoneEl.addEventListener("blur", function () { phoneEl.value && check("phone"); });
    pwEl.addEventListener("input", function () {
      const v = pwEl.value;
      if (!v) { setMsg("password", "", false); return; }
      if (rules.password(v)) setMsg("password", rules.password(v), false);
      else setMsg("password", "密码强度符合要求", true);
      if (cfEl.value) check("confirm", true);
    });
    cfEl.addEventListener("blur", function () { cfEl.value && check("confirm"); });

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const okAll = ["username", "phone", "password", "confirm"].every(function (k) { return check(k); });
      if (!agree.checked) { UI.toast("请先阅读并同意用户协议", "error"); return; }
      if (!okAll) { UI.toast("请先修正表单中的问题", "error"); return; }

      const btn = document.getElementById("registerBtn");
      btn.disabled = true;
      btn.textContent = "注册中…";
      try {
        await Api.register({ username: uEl.value.trim(), password: pwEl.value, phone: phoneEl.value.trim() });
        await Api.login(uEl.value.trim(), pwEl.value);
        UI.toast("注册成功，正在进入个人中心", "success");
        setTimeout(function () { location.href = "profile.html"; }, 700);
      } catch (err) {
        setMsg("username", err.message, false);
        UI.toast(err.message, "error");
        btn.disabled = false;
        btn.textContent = "注册并登录";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initPwToggle();
    initLogin();
    initRegister();
  });
})();
