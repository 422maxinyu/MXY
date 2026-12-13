# 图标与字体资源说明

本项目的自定义图标分两种，均**本地存放、不依赖任何 CDN 或在线图标库**：

- **PNG 图标**：存放在 `frontend/images/icons/`（搜索、用户、客服、服务、门店、收藏、消息、优惠券等），
  由 `frontend/js/common.js` 的 `MA_Icons` 通过 `<img>` 注入，覆盖页头搜索/用户、页脚服务等多处；
- **内联 SVG 图标**：其余线性图标定义在 `common.js` 的 `PATHS` 中，经 `MA_Icons.get()` 随 HTML 本地渲染。

`admin/` 目录中的少量图标同样为内联 SVG。

`fonts/` 目录用于存放本地字体文件（如需要）：

1. 若后续要切换到 iconfont 字体图标：
   - 在 iconfont.cn 创建项目、加入所需图标，下载代码包；
   - 将 `iconfont.ttf / iconfont.woff2 / iconfont.css` 复制到本目录；
   - 在页面 `<head>` 引入 `fonts/iconfont.css`，把 `Icons.get()` 的返回替换为 `<i class="iconfont icon-xxx"></i>`。
2. 若需要自定义中文字体：将字体文件放入本目录，并在 `css/maxinyu.css` 中用 `@font-face` 引用
   （注意：字体文件体积较大，不建议提交到 Git 仓库）。

当前版本使用 `images/icons/` 下的 PNG 图标 + 内联 SVG，无需额外字体文件。
