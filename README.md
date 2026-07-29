# Cocos Creator 3.8.8 企业级 2D 游戏架构

团队级架构红线、标准研发流程、评审门禁和 Definition of Done 见
[当前框架使用规范](docs/当前框架使用规范.md)。

项目的第一、第二阶段及 FairyGUI 工程化阶段均已完成，包含可运行的
`Boot → Login → Lobby` 示例。

## 快速运行

1. 使用 Cocos Creator 3.8.8 打开项目。
2. 打开 `assets/scenes/Boot.scene`。
3. 点击预览。
4. 点击 FairyGUI 登录页的“开始游戏”与 Lobby 的 `Back to Login` 验证流程切换。

示例会加载真实的 `common` Asset Bundle、读取配置表、更新版本化本地存档，并在 Lobby
显示配置条目数、访问次数与性能采样结果。

## 已实现模块

- 生命周期作用域、依赖组装、强类型事件。
- 资源、时间、UI、场景流程、多分辨率与安全区适配。
- FairyGUI 运行时、`.bin` 自动解析、双 Catalog、TypedFairyView 与 FeatureInstaller。
- 配置表、版本化存档、音频、对象池。
- HTTP 网络层、结构化日志、性能监控。
- `common` Asset Bundle 和自动化核心测试。

完整接入方式、代码示例、开发规范及发布检查见
[中文使用手册](docs/使用手册.md)。

FairyGUI Editor 发布、路由注册和生命周期规则见
[FairyGUI 接入手册](docs/FairyGUI接入手册.md)。

设计分辨率、FairyGUI 布局关系和真机验收矩阵见
[多分辨率适配手册](docs/多分辨率适配手册.md)。

## 关键入口

- `assets/app/scripts/bootstrap/GameBootstrap.ts`
- `assets/app/scripts/bootstrap/AppContext.ts`
- `assets/app/scripts/core/screen/ScreenAdapter.ts`
- `assets/app/scripts/features/login/LoginFeature.ts`
- `assets/app/scripts/presentation/fairy/TypedFairyView.ts`
- `tools/sync-fairygui.mjs`
- `assets/app/scripts/core/public.ts`
- `assets/app/scripts/bootstrap/GameDefinitions.ts`
- `tests/core.spec.ts`

`build/`、`library/` 和 `temp/` 是 Creator 生成目录，不进入版本控制。
