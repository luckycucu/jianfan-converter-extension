# 简繁小译 · 简体繁体离线互转

<p align="center">
  <img src="assets\icons\icon128.png" width="72" alt="简繁小译 logo">
</p>

Chrome / Edge（Manifest V3）浏览器扩展：离线简繁转换弹窗 + 可选的整页翻译（默认关闭）。
**完全离线** —— 转换基于内置 opencc-js 词库在本地完成，不发起任何网络请求。

`Chrome 120+` · `Manifest V3` · `无网络权限` · `无追踪`

## 预览

**弹窗互转**

![弹窗互转](docs/screenshots/screenshot-1-popup.png)

**翻译网页**

![翻译网页](docs/screenshots/screenshot-2-page.png)

**设置**

![设置](docs/screenshots/screenshot-3-settings.png)

## 安装（开发者模式加载）

1. 下载或克隆本仓库
2. 打开 `chrome://extensions`（Edge 为 `edge://extensions`）
3. 打开右上角「开发者模式」→「加载已解压的扩展程序」→ 选择本仓库根目录
4. 工具栏出现「简繁小译」图标即安装成功

## 使用

- **弹窗转换**：点击工具栏图标 → 粘贴文字 → 自动转换 → 复制结果
- **翻译网页**：弹窗内点「翻译网页」→ 选择转换方向 → 打开当前站点的开关
- **设置**：右上角 ⚙ → 调整皮肤、主题、界面语言、字号、默认转换语言与黑名单

## 致谢

- [opencc-js](https://www.npmjs.com/package/opencc-js)（Apache-2.0）—— 简繁转换词库与引擎
