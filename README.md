# 星眠的迷你小窝 ♡ 어서오세요~

赛我网（Cyworld）复古 Web2.0 风格的个人独立网站。纯静态、零依赖，双击 `index.html` 即可在本地打开，也可以直接扔到任何静态托管平台上线。

## 功能
- 2.5D 像素迷你房间（手写 SVG，斜二测）
- 访客脚印系统（访问次数累计，脚印逐个显示在房间地板上）
- 全站 BGM（WebAudio 合成的 8-bit 芯片音乐，2 首原创循环曲）
- 悬浮挂件 / 点击小爱心 / 今日运势 / LCD 计数器 / 霓虹闪字
- 6 大模块：首页 · 日记 · 相册 · 涂鸦 · 留言板 · 关于我
- 主人后台：页脚「🔑 主人通道」，默认暗号 `1234`（可改）
  - 日志新增/编辑/删除 · 相册上传 · 留言回复/删除 · 装修设置（心情/BGM/底色）
- 云端留言板（可选）：接入腾讯云 CloudBase，留言全站共享、换设备可见

## 文件结构
```
cyworld/
├── index.html      页面结构与像素房间 SVG
├── LICENSE         MIT 开源许可
├── css/style.css   赛我复古主题样式
└── js/
    ├── data.js     内容数据（日志/相册/涂鸦/像素画）+ 更新入口
    ├── cloud.js    腾讯云 CloudBase 云端留言板封装（可整体删除来关掉云）
    ├── bgm.js      WebAudio 芯片音乐引擎
    └── app.js      交互逻辑 + 主人后台
```

## 更新内容
改 `js/data.js` 里的 `diary` / `albums` / `doodles` 数组即可，格式见文件内注释。

## 部署
把 `cyworld/` 整个文件夹上传到任意静态托管即可（GitHub Pages / Vercel / Netlify / EdgeOne Pages），无需构建步骤。

## 二次开发（拿去搭你自己的小窝）
1. **改站名/昵称**：`index.html` 里搜「星眠」「迷你小窝」全局替换
2. **换头像/像素画**：改 `js/data.js` 里的 16x16 像素画数组，或新增 `art.xxx` 后挂到相册
3. **换主题色**：改 `css/style.css` 顶部 `:root` 变量（`--pink` / `--lav` 等）
4. **开/关云端留言板**（`js/cloud.js` 顶部三行配置）：
   - 关闭：从 `index.html` 删掉 `cloudbase` 的 `<script>` 和 `js/cloud.js`，留言自动回落本地存储
   - 开启：在腾讯云 CloudBase 创建环境 → 建 `guestbook` 集合（权限选「读取全部数据，修改本人数据」）→ 开启匿名登录 → 把环境 ID 填进 `js/cloud.js` 的 `ENV`，并把 `OWNER_HOSTS` 改成你自己的域名（或留空数组 `[]` 表示不限域名）
   - ⚠️ 额度保护：`OWNER_HOSTS` 是域名白名单，只有名单里的域名才会连接云端。原模板只认 `nn3aa9.github.io`，所以你把代码部署到别处时云端自动关闭、留言存本地——**不会占用原作者的环境额度**；换自己的环境 ID 后才能生效
5. **换 BGM**：改 `js/bgm.js` 的 `tracks` 数组（midi 音符编号序列）

## 开源许可
本项目采用 **MIT License**（见 `LICENSE`）——可以自由使用、修改、再分发、商用，只需保留版权声明。
代码中的字体（Jua / Varela Round）为 SIL OFL 开源许可，可商用；BGM 为 WebAudio 实时合成，无版权问题。

> 提示：留言与装修数据默认存访客浏览器 localStorage；接入 CloudBase 后留言全站共享。
