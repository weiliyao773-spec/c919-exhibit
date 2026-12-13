# 翼览无余 · C919 互动航空科普展

从一架完整的 C919 出发，旋转观察机身，切换拆解视图，再沿着时间轴回顾从总装下线到商业首航的过程。

[![飞机探索 · 夕阳云海上空的 C919 整机](docs/screenshots/explore.jpg)](docs/screenshots/explore.jpg)

## 展厅场景

点击截图可查看 1600 × 900 原图。

| 结构拆解 | 研制历程 |
| :---: | :---: |
| [![C919 机身与尾翼分离后的三维视图](docs/screenshots/structure.jpg)](docs/screenshots/structure.jpg) | [![从总装下线到商业首航的五个时间节点](docs/screenshots/history.jpg)](docs/screenshots/history.jpg) |
| **模拟飞行** | **新闻影像** |
| [![驾驶舱窗外的天空、飞行仪表和操作面板](docs/screenshots/flight.jpg)](docs/screenshots/flight.jpg) | [![新闻影像球与中国航展视频封面](docs/screenshots/media.jpg)](docs/screenshots/media.jpg) |

## 快速体验

安装 [Node.js](https://nodejs.org/)，下载并解压仓库。Windows 用户双击 **启动预览.cmd**，保持预览窗口开启。其他系统在项目目录运行 `node server.mjs`，用浏览器打开 [本地展厅](http://127.0.0.1:9190/)。

仓库已包含编译好的组件，预览无需安装依赖。请通过本地服务打开页面，直接双击 index.html 会影响三维资源加载。建议使用支持 WebGL 的新版 Edge 或 Chrome。

## 展厅导览

| 页面 | 体验方式 |
| --- | --- |
| 飞机探索 | 拖动旋转，滚轮或双指缩放，点击重置视角恢复初始构图 |
| 结构拆解 | 切换至拆解模型，从不同角度观察部件位置 |
| 研制历程 | 拖动时间轴，选择五个里程碑的照片，查看新闻资料 |
| 模拟飞行 | 操作侧杆、推力和方向舵，观察窗外天空和仪表数值的变化 |
| 新闻影像 | 拖动影像球或使用方向键选择新闻，点击封面播放 |

模拟飞行仅用于科普演示。部分视频和报道来自中国商飞、央视网，播放需要联网，清晰度和可用性取决于原站。

## 修改与构建

- `index.html`、`style.css` 管理页面结构和视觉样式。
- `app.js` 与 `libs/` 负责 Three.js 场景、模型加载和视角控制。
- `pages.js`、`flight-sky.js`、`media-gallery.js` 分别管理展厅内容、天空和新闻播放。
- `assets/` 保存模型、图片和本地视频。
- `components/` 与根目录的 `*-entry.jsx` 保存 React 组件和接入代码。

修改 React 组件后，在项目根目录执行以下命令，将生成的 JS 和 CSS 一并提交。

```sh
npm ci
npm run build:menu
npm run build:cursor
npm run build:star-border
```

## 静态部署

将托管平台连接到 main 分支。入口为根目录的 index.html，使用已编译的文件即可。部署时保留 assets、libs 及根目录的 JS 和 CSS 文件。server.mjs 仅用于本地预览。上线后检查整机和拆解模型、时间轴、模拟飞行及外部视频能否正常加载。

## 来源与使用范围

项目使用 [Three.js](https://threejs.org/)、[React](https://react.dev/) 和 [React Bits](https://reactbits.dev/) 的 Infinite Menu、Glow Cursor、Star Border。研制资料参见 [中国商飞](https://www.comac.cc/cpyzr/c919/) 和 [央视网](https://tv.cctv.com/)。第三方素材及代码保留各自权利，公开展示前请核实使用授权。
