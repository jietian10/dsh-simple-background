# 极简背景图

给整个 DeepSeek Harness 界面换上一张自己的图片背景，把各个区域的透明度分开调。

## 安装

- **npm（推荐）**：打开「插件 → 添加插件」，输入 `dsh-simple-background`（或固定版本 `dsh-simple-background@1.0.1`），安装并按提示启用。npm 包页面：<https://www.npmjs.com/package/dsh-simple-background>
- **DSH CLI**：`dsh plugin --profile desktop add dsh-simple-background`
- **GitHub / Gitee 源码**：
  - GitHub：<https://github.com/jietian10/dsh-simple-background>
  - Gitee：<https://gitee.com/jietian10/dsh-simple-background>
  - 在「插件 → 添加插件」中填 `https://github.com/jietian10/dsh-simple-background.git` 或 `https://gitee.com/jietian10/dsh-simple-background.git` 也可安装。
- **离线安装**：`git clone https://github.com/jietian10/dsh-simple-background.git`（或 Gitee 仓库）后，把克隆下来的目录路径填进「插件 → 添加插件」。

仓库内已是可直接加载的预构建文件，安装时不需要构建，也不会运行任何安装脚本。

## 功能

- **上传本地图片**：支持 PNG、JPG、WebP、GIF、AVIF 等浏览器可显示的图片，最大 30 MB。
- **整体不透明度滑块**：默认 50%；0% 为默认界面，100% 时壁纸完整显现，主区域、卡片、输入框、聊天内容逐渐透出图片。数值越高背景越明显，文字对比也会相应下降。
- **左侧边栏不透明度单独设置**：默认 35%（保持原来的左侧栏效果）；100% 表示和主内容区一样透，0% 为纯色不透明。
- **右侧边栏不透明度单独设置**：默认 100%（保持原来的右侧栏效果）；100% 表示和主内容区一样透，0% 为纯色不透明。
- **输入框不透明度单独设置**：默认 55%；100% 表示和主内容区一样透，0% 为纯色不透明。
- **整页背景**：主内容区、左右侧边栏、卡片、聊天气泡、行内代码、围栏代码块（含语言标题栏）、输入框、变更文件卡片、Windows 顶部标题栏都透出同一张图片；弹窗、菜单、「查询用量」平台覆盖层保持不透明可读。
- **本地保存**：图片存储在本机浏览器的 IndexedDB，透明度设置存储在 localStorage，不联网、不上传。
- **干净卸载**：停用或移除插件后恢复 DSH 默认界面；重新启用后恢复上次的图片与透明度。

## 使用

1. 打开 **设置 → 背景图**。
2. 点击 **选择图片**，选择一张本地图片。
3. 拖动 **不透明度** 滑块调整壁纸的整体显现程度；**左侧边栏不透明度**、**右侧边栏不透明度** 和 **输入框不透明度** 分别调整对应区域。
4. 点击 **移除背景** 并确认，即可恢复默认界面（整体 50%、左侧栏 35%、右侧栏 100%、输入框 55%）。

整体不透明度是总开关：0% 时完全恢复默认界面；数值越高壁纸越明显、界面越通透，文字与背景的对比度也会相应下降，可按需调低。

## 数据位置

- 图片：IndexedDB 数据库 `dsh-simple-background`（存储 `files`，键 `wallpaper`）。
- 设置：localStorage 键 `dsh-simple-background.settings.v1`。

## 兼容性与限制

- **不限制 DSH 版本**：manifest 未声明 `engines.dsh`，任何 DSH 版本都可以尝试安装和加载。已在 DSH `0.4.0-rc.1` 的 Windows 桌面端实测；其他版本若遇到界面选择器、主题 token 或桌面端标题栏接口变化，相应效果可能失效，欢迎反馈。
- 只在 DSH 内置的明 / 暗主题下验证；同时启用其他会改写界面样式的主题插件时，两边可能互相覆盖。
- 单个浏览器 / 客户端一份设置；不同客户端或浏览器之间不共享。
- 标题栏透明依赖 DSH 桌面端的 Windows 标题栏覆盖层，仅桌面端生效。

## 开发

本仓库是可直接加载的 DSH 插件 bundle，源码即发布文件：

- `client.js`：浏览器端模块（界面、存储、透明化逻辑；按宿主提供的 `window.__ModuleLoader__` 格式编写）
- `index.js`：Host 半部占位入口
- `cordis.patch.yml`：bundle 安装补丁
- `locale/`：中英文插件元信息

开发时可用本地目录安装（link）到 DSH：修改 `client.js` 后在插件页重新启用即可热重载。`node --check index.js && node --check client.js` 可做语法校验；`npm pack --dry-run` 可查看发布包内的文件清单。

## 相关链接

- npm：<https://www.npmjs.com/package/dsh-simple-background>
- GitHub：<https://github.com/jietian10/dsh-simple-background>
- Gitee：<https://gitee.com/jietian10/dsh-simple-background>

## 许可证

[MIT](LICENSE)
