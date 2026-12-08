/*
 * 姓名：马欣宇 | 学号：24001010422 | 时间：2026-12-08 | 大模型：Doubao
 * 文件：js/config.js
 */
/**
 * 项目配置（马欣宇 24001010422）
 * 说明：填写 Supabase 项目地址与 anon key 后，前端会自动切换为真实数据库接口；
 *      留空则使用内置演示数据（本地 localStorage），方便离线演示。
 */
window.MA_APP_CONFIG = {
  // 例：https://xxxxxxxxxxxx.supabase.co
  supabaseUrl: "",
  // Supabase 项目 Settings > API 中的 anon public key
  supabaseAnonKey: "",

  // AI 导购（任意 OpenAI 兼容接口，填写后启用真实大模型调用）
  ai: {
    endpoint: "https://api.openai.com/v1/chat/completions",
    apiKey: "",
    model: "gpt-4o-mini"
  },

  site: {
    name: "小米商城",
    author: "马欣宇",
    studentNo: "24001010422"
  }
};

// 后台页面位于 /admin 目录，通过该变量修正资源前缀
window.MA_APP_BASE = window.MA_APP_BASE || "";
