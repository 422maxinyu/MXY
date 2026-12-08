# 图标与字体资源说明

本项目所有图标均使用**内联 SVG**（定义在 `frontend/js/common.js` 的 `Icons` 对象中），
随 HTML 一起本地渲染，**不依赖任何 CDN 或在线图标库**，满足“图标本地存放”的要求。
`admin/` 目录中的少量图标同样为内联 SVG。

`fonts/` 目录用于存放本地字体文件（如需要）：

1. 若后续要切换到 iconfont 字体图标：
   - 在 iconfont.cn 创建项目、加入所需图标，下载代码包；
   - 将 `iconfont.ttf / iconfont.woff2 / iconfont.css` 复制到本目录；
   - 在页面 `<head>` 引入 `fonts/iconfont.css`，把 `Icons.get()` 的返回替换为 `<i class="iconfont icon-xxx"></i>`。
2. 若需要自定义中文字体：将字体文件放入本目录，并在 `css/maxinyu.css` 中用 `@font-face` 引用
   （注意：字体文件体积较大，不建议提交到 Git 仓库）。

当前版本为了开箱即用、体积小，直接使用内联 SVG，无需额外字体文件。
