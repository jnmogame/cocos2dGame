# Cocos Creator 3.8.8 企业级 2D 游戏空模板

这是一个不包含业务功能和演示资源的可运行项目模板。当前只保留 `Boot.scene`、
应用组合根以及可复用的企业级基础设施，可以直接从第一个 Feature 开始开发。

团队规则、研发流水线和 Definition of Done 见
[当前框架使用规范](docs/当前框架使用规范.md)。

## 快速验证

1. 使用 Cocos Creator 3.8.8 打开项目。
2. 打开 `assets/scenes/Boot.scene`。
3. 点击预览。
4. 控制台出现 `Clean application template initialized.` 即表示框架启动成功。

`GameBootstrap` 会创建持久化 Canvas、UIRoot、UICamera、AudioRoot 和 AppContext，
但不会注册业务配置、存档、UI 路由或场景流程。

## 当前保留能力

- 生命周期作用域、强类型事件和 FeatureInstaller。
- Asset Bundle、资源引用计数和自动释放。
- 多时间域、对象池、配置、版本化存档、音频、网络、日志与性能监控。
- SceneFlow、UI 路由、统一 `UILayer + order` 显示树。
- FairyGUI 运行时、`.bin` 依赖解析、双 Catalog 与 TypedFairyView。
- 可保存进 Scene、可编辑器预览、运行时自动加载销毁的 FairySceneNode。
- FairyGUI 与原生 Prefab 混合显示。
- 多分辨率和安全区适配。

## 空模板状态

- `assets/app/scripts/features/`：空，新增业务 Feature 的唯一位置。
- `assets/bundles/common/`：空公共 Asset Bundle。
- `assets/bundles/fairy-ui/`：空 FairyGUI Asset Bundle。
- `fairygui.config.json`：入口数组为空，首次同步前填写真实 Publish 路径和入口包。
- `assets/scenes/Boot.scene`：唯一场景和启动入口。

## 开始第一个 Feature

推荐顺序：

1. 在 `features/<feature-name>/` 定义用例、Presenter、View Binding 和公开入口。
2. 在 FairyGUI Editor 或 Cocos Prefab 中制作 UI。
3. 需要 FairyGUI 时配置 `fairygui.config.json` 并执行 `npm run fairy:sync -- ...`。
4. 通过 FeatureInstaller 注册 UI Route 和 SceneFlow Route。
5. 只在 `GameBootstrap.initialize()` 的组合边界安装 Feature 并启动首个流程。
6. 执行 `npm run fairy:validate`、TypeScript 检查和核心测试。

完整示例与约束：

- [框架使用手册](docs/使用手册.md)
- [FairyGUI 接入手册](docs/FairyGUI接入手册.md)
- [FairySceneNode 完整使用手册](docs/FairySceneNode完整使用手册.md)
- [FairyGUI 与原生 Prefab 混合使用手册](docs/FairyGUI与原生Prefab混合使用手册.md)
- [多分辨率适配手册](docs/多分辨率适配手册.md)

## 关键入口

- `assets/app/scripts/bootstrap/GameBootstrap.ts`
- `assets/app/scripts/bootstrap/AppContext.ts`
- `assets/app/scripts/bootstrap/GameDefinitions.ts`
- `assets/app/scripts/core/public.ts`
- `assets/app/scripts/presentation/fairy/TypedFairyView.ts`
- `assets/app/scripts/presentation/fairy/FairySceneNode.ts`
- `tools/sync-fairygui.mjs`
- `tests/core.spec.ts`

`build/`、`library/`、`temp/` 和 `local/` 是 Creator 本地生成目录，不属于模板源码。
