# Editing Guide

这个站是纯 `HTML + CSS + JS` 版本，直接双击 [index.html](D:/29049/Documents/ltt-homepage/index.html) 就能打开。

## 最常改的地方

1. 文案
   - 在 [index.html](D:/29049/Documents/ltt-homepage/index.html) 里直接改。
   - `Hero / About / Experience / Interests / Contact` 都是独立区块，改文字时优先在对应区块内修改。

2. 图片
   - 所有图片在 [public/assets](D:/29049/Documents/ltt-homepage/public/assets)。
   - 想换图时，替换文件，或者直接把 `src="./public/assets/xxx.jpg"` 改成新的文件名。

3. 兴趣图组弹窗
   - 在 [content.js](D:/29049/Documents/ltt-homepage/content.js) 里改。
   - 每个图组都有 `title / description / items`，新增图片时照着同样格式继续加。

4. 动效和配色
   - 在 [styles.css](D:/29049/Documents/ltt-homepage/styles.css) 里改。
   - 顶部 `:root` 里是主要颜色和圆角变量。

5. 交互逻辑
   - 在 [script.js](D:/29049/Documents/ltt-homepage/script.js) 里改。
   - 包括 loading、滚动进场、背景场景切换、兴趣弹窗、复制按钮、环境音开关。

## 你后面最可能会做的升级

- 增加新的经历卡片：在 [index.html](D:/29049/Documents/ltt-homepage/index.html) 里复制一个 `.experience-card`
- 增加新的兴趣分类：在 [index.html](D:/29049/Documents/ltt-homepage/index.html) 增加卡片，在 [content.js](D:/29049/Documents/ltt-homepage/content.js) 增加对应图组
- 替换首页主图：改 [index.html](D:/29049/Documents/ltt-homepage/index.html) 里的 `hero-portrait.png`
- 调整整体风格：改 [styles.css](D:/29049/Documents/ltt-homepage/styles.css) 里的颜色变量和 section 样式
