# 星布谷地 · 友邻闪卡集

[浏览卡册](https://shiaoming123.github.io/petit-planet-cards/) · [素材来源与许可范围](NOTICE.md)

非官方同人静态网站。当前收录 9 张三视角分层特写、10 位友邻的 30 张印花卡面、两张特写纪念票，以及独立的云果分层互动特别卡。

## 浏览与预览

直接打开 index.html，或在仓库根目录运行 `python -m http.server 8080 --bind 127.0.0.1` 后访问 http://127.0.0.1:8080/ 。无需安装前端依赖。

在首页切换星夜与晴昼。分层特写使用场景、人物、近景道具和独立箔纹，可选择固定视角、并排对照、关闭闪光及拆层。云果支持连续拖动。

按星系、姓名或职业查找友邻。卡片详情可以切换三种印花，用左右键翻页，Esc 退出。云果互动卡支持拖动、自动展示、关闭闪光和拆层。

## 文件与部署

- neighbors.js 的记录顺序对应 cards/ 中的文件编号。后缀 0、1、2 依次为星轨烫金、海风邮票和糖晶彩窗。
- cards.js 是离线排版用的 Canvas 函数。自备有使用权的透明图像，等待 Wen 字体和图像加载后调用 paint(canvas, record, index, style, image)，再用 canvas.toBlob 导出 WebP。网页直接读取预先导出的卡面。
- orchard.html 为独立互动页，图片内嵌。站内资源均使用相对路径。
- GitHub Pages 从 main 根目录发布，.nojekyll 跳过 Jekyll。部署后检查筛选、无结果重置、详情翻页和互动卡。公开部署须先核对素材授权。

原创程序使用 MIT 许可，图片不随程序授权，网页字体使用 SIL OFL 1.1。详见 [NOTICE.md](NOTICE.md)。
