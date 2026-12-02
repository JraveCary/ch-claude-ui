# Claude UI for CodexHost

为 CodexHost 提供 Claude 风格外观、品牌标识、像素宠物和中文界面的社区主题扩展。

当前版本：**1.6.46** · [仓库](https://github.com/JraveCary/ch-claude-ui) · [Releases](https://github.com/JraveCary/ch-claude-ui/releases)

![Claude UI 侧栏与品牌](assets/screenshots/thread.png)

![Composer 与像素宠物](assets/screenshots/composer.png)

![中文权限菜单](assets/screenshots/permission.png)

## 功能

- **Claude 风格界面**：暖色明暗主题、字体、图标、对话框、侧栏和代码/工具卡片。
- **原版 Claude 标识**：侧栏太阳芒 + 衬线字标；收起侧栏时显示紧凑标记，并跟随会话标题。
- **像素宠物**：停在输入框上沿，支持待命、工作、审批、错误等状态，可拖拽、点击互动、跟随侧栏。
- **上下文适配**：打开上下文洞察时隐藏宠物，覆盖 shadow DOM composer dock 与完整页面；百分比 meter 不隐藏。
- **中文权限**：在中文 locale 下汉化权限标签、说明和选项。
- **文件变更隔离**：文件变更卡和全宽 wrapper 不抬高、不推挤宠物。
- **设置中心**：外观、字体、宠物、兼容状态、主题恢复。
- **兼容层**：宿主控件选择器集中管理，带 fallback、语义探测和设置页状态卡。
- **纯前端**：无 backend、无遥测、无外部网络请求。

## 安装

1. 从 [Releases](https://github.com/JraveCary/ch-claude-ui/releases) 下载 `claude-ui-1.6.46.zip`。
2. 在 CodexHost 中打开「插件」→ 安装本地扩展 / 从文件安装。
3. 启用 **Claude UI**，按需在设置页调整主题、字体和宠物。

要求：CodexHost **0.31.0+**（当前验证 0.32.1）。

## 兼容性

- Web 表面完整支持；Desktop 入口保留。
- 侧栏展开/收起、icon rail、右侧栏、文件变更、上下文洞察、权限菜单、队列和 popover 已验证。
- 宿主更新后如选择器变化，兼容层会在设置页报告缺失控件。

## 开发

```bash
npm run validate
npm run package
npm run release:check
```

- 源码入口：`page/`、`widget/`、`web/`、`desktop.js`
- 共享模块：`shared/`
- 兼容注册表：`shared/compat.mjs`
- 发布脚本：`scripts/`
- 发布说明：`docs/PUBLISHING.md`
- 合规审计：`docs/COMPLIANCE.md`

## 许可与声明

- 代码：MIT，见 [LICENSE](LICENSE)。
- 像素宠物、Claude 风格 palette 与品牌 SVG 路径来自 [claude-style 1.7.5 / dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)（Nwflower，MIT）。
- Claude 与 Claude 标志是 Anthropic 的商标；本项目为社区非官方主题，与 Anthropic 无隶属关系。
- 第三方声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## English summary

A community Claude-inspired appearance for CodexHost: warm light/dark palette, the original Claude lockup, a pixel companion, localized Chinese permission copy, file-change/context compatibility, and a settings page. Frontend-only, MIT-licensed, not affiliated with Anthropic.

Install the latest `claude-ui-<version>.zip` from Releases via CodexHost → Extensions → Install from file. Requires CodexHost 0.31.0+.
