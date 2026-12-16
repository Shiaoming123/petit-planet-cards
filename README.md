# 星布谷地 · 友邻闪卡集

[打开卡册](https://shiaoming123.github.io/petit-planet-cards/) · [云果的星落特典](https://shiaoming123.github.io/petit-planet-cards/#card/0/4) · [幻雪的双面镭射票](https://shiaoming123.github.io/petit-planet-cards/#ticket/0/2) · [素材与许可](NOTICE.md)

这是《星布谷地》的非官方同人网站。十位友邻各有奇遇画窗、星轨烫金、星落特典、海风邮票和糖晶彩窗五款竖卡，共五十张。幻雪与纳蕾娜另有两张双面纪念票。

## 翻看卡册

- 首页从云果开始，每 5.5 秒轮换一张。每十张会见到全部十位友邻，每轮更换款式，五轮看完五十张。点两侧卡片将它移到中央，点中央卡或标题下的按钮打开对应款式。手机左右滑动可换卡，上下滑动仍滚动页面。
- 鼠标悬停在卡面、用键盘聚焦卡片、打开详情或离开展示区域时，轮播自动暂停。卡下的左右箭头可以翻卡，暂停键只控制轮播。键盘焦点在轮播区时可以用左右方向键切换。
- 移动鼠标，可见卡片会一起转动。图鉴上方的暂停键可单独停止卡片联动。系统开启「减少动态效果」时，自动换卡和联动默认关闭，仍可手动翻卡。
- 在图鉴中按星系、姓名或职业筛选，选择一种款式即可查看整套。选「精选混排」可同时看到不同款式。
- 点开竖卡，在卡面上拖动，或选「对照」查看左右视角。关掉「闪光」后仍能看到道具、人物和背景之间的位置变化。「拆层」可逐层查看。原画中被遮挡的区域经过补绘或柔化填充。
- 纪念票可看正面、背面或双面对照。票面反光会随视角变化，插画保持完整。
- 「沉浸检视」支持双指、滚轮和双击缩放，放大后可拖动平移。左右方向键切换角色，H 收起或展开控制栏，0 恢复比例，Esc 返回。复制地址栏链接可分享当前角色和款式或票面。
- 支持设备方向的手机可通过 HTTPS 打开网站，点「开启体感」，按需允许浏览器读取运动数据。保持手机在自然角度完成校准，换姿势后可点「校准」。方向数据仅用于本页显示。浏览器不提供数据或拒绝授权时仍可拖动。[设备方向权限说明](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static)

## 保存图片

「保存图片」提供高清 WebP、实验性双目 HEIC 和左右眼并排 JPG。竖卡 WebP 为 1200 × 1620，双目版本每眼 1120 × 1512。纪念票每面 2016 × 600，双目版本每眼同尺寸。双面对照可分别保存正反面。下载的是当前款式的正面构图，未录制浏览时的动作。

双目图由图层合成，卡框与字样固定。纪念票的深度来自纸面、纹章、烫印和插画的相对位置。HEIC 以左眼为主图，包含立体配对和虚拟相机参数。可分别解码两个视图，尚未在 Apple 设备的「照片」中验证原生空间显示。部分软件只显示单眼。也可用支持并排格式的 3D 查看器打开 SBS JPG。[Apple 空间照片说明](https://developer.apple.com/documentation/imageio/writing-spatial-photos)

## 本地预览与检查

直接打开 `index.html`，或在仓库根目录运行 `python -m http.server 8080 --bind 127.0.0.1`，再访问 [本机预览](http://127.0.0.1:8080/)。网页的脚本、字体与图片均在仓库内，无需构建。独立旧版云果卡保留在 [orchard.html](orchard.html)。

可选的检查与导出工具使用 Node.js、`playwright-core` 及对应的 Chromium。本次使用 Node.js 24 与 playwright-core 1.62.1。若环境尚未准备，可在独立开发目录安装这些工具，并将其 node_modules 加入当前进程的 NODE_PATH。生成双目图片还需 PATH 中有支持 libx265 的 FFmpeg。

```sh
node tools/check.cjs
node tools/check.cjs https://shiaoming123.github.io/petit-planet-cards/
node tools/export.cjs 0-4 ticket-0-front
node tools/export.cjs --stereo 0-4 ticket-0-front
```

检查脚本会检查首页五十款轮播的唯一性、侧卡居中、首尾循环、键盘与滑动操作，再逐张打开全部卡面，核对分层、下载路径、筛选、图鉴联动、横票和沉浸检视，并模拟触摸与方向事件。传入 HTTPS 或本机服务地址时，还会获取 162 个下载文件，逐项与本地版本比对 SHA-256。导出命令会覆盖所选卡面的成图，省略编号时重建全部。运行前先保留需要的旧稿。

## 项目结构

- `neighbors.js` 记录友邻资料与图层坐标，序号从 0 开始。款式编号 0 至 4 依次对应星轨烫金、海风邮票、糖晶彩窗、奇遇画窗和星落特典。
- `cards.js` 和 `tickets.js` 绘制卡框、签名、徽记和票面。`prism.js` 组合景物、角色和前景，`motion.js` 驱动可见卡片和体感，`carousel.js` 负责首页换卡、计时与手势，`viewer.js` 管理详情与检视。
- `depth/` 存放分层图像，`cards/` 存放高清 WebP 与缩略图，`stereo/` 存放按需下载的双目图片。
- GitHub Pages 从 main 分支根目录发布，`.nojekyll` 跳过 Jekyll。提交前核对授权、文件清单和本地检查，发布后复查线上版本。

原创网页程序与说明按 [MIT](LICENSE) 授权。游戏角色及图像另有权利归属，字体按各自的 SIL OFL 1.1 许可提供。请先阅读 [NOTICE.md](NOTICE.md)。
