# Cocos Creator 3.8.8 企业级 2D 游戏空模板

这是一个不包含业务逻辑和演示玩法的可运行项目模板。项目保留 `Boot.scene`、一个使用
`FairySceneNode` 的 `MainMenu.scene`、应用组合根以及可复用的企业级基础设施，可以直接
从第一个 Feature 开始开发。

团队规则、研发流水线和 Definition of Done 见
[当前框架使用规范](docs/当前框架使用规范.md)。
从零开始开发正式项目见 [企业级量产指南](docs/企业级量产指南.md)。

## 快速验证

1. 使用 Cocos Creator 3.8.8 打开项目。
2. 打开 `assets/scenes/Boot.scene`。
3. 点击预览。
4. 控制台出现 `Application is ready.` 即表示框架启动成功。

`GameBootstrap` 会创建持久化 Canvas、UIRoot、UICamera、AudioRoot 和 AppContext，
并自动注册生成的 Creator Scene Catalog；业务配置、存档、动态 UI Route 和 Scene
安装逻辑仍由 Feature 提供。

## 当前保留能力

- 生命周期作用域、强类型事件和 FeatureInstaller。
- Asset Bundle、资源引用计数和自动释放。
- 多时间域、对象池、配置、版本化存档、音频、网络、日志与性能监控。
- SceneFlow、UI 路由、统一 `UILayer + order` 显示树。
- FairyGUI `publish + code` 一键同步、自动 Binder、UI/Scene/原生资源 Catalog。
- 强类型 `UIContract + ScopedUI`，支持 `inventoryUI.open(params)` / `close(result)`。
- Creator Scene Catalog 自动注册，Feature 只配置有业务安装逻辑的 Scene。
- Feature 脚手架与自动 Feature Catalog，无需手改 `GameFeatures.ts`。
- Creator FairyGUI 配置面板；同步后自动刷新 AssetDB、脚本编译和 Scene 预览。
- 可保存进 Scene、可编辑器预览、运行时自动加载销毁的 FairySceneNode。
- FairyGUI 与原生 Prefab 混合显示。
- 多分辨率和安全区适配。

## 当前模板状态

- `assets/app/scripts/features/`：空，新增业务 Feature 的唯一位置。
- `assets/bundles/common/`：空公共 Asset Bundle。
- `assets/bundles/fairy-ui/`：已同步 `MainMenu` Package。
- `fairygui.config.json`：指向 `../../SGOLUIProject`，入口为 `MainMenu`。
- `generated/fairy/FairyCatalog.generated.ts`：FairyGUI 组件与默认 UI Route ID。
- `generated/fairy/SceneCatalog.generated.ts`：Creator Scene 与 Scene Route ID。
- `generated/NativeAssetCatalog.generated.ts`：Prefab、图片、音频、JSON 等原生资源键。
- `generated/FeatureCatalog.generated.ts`：自动发现的 FeatureInstaller。
- `assets/scenes/Boot.scene`：启动入口。
- `assets/scenes/MainMenu.scene`：首个业务 Scene 模板。

## 开始第一个 Feature

推荐顺序：

1. 动态 UI 执行 `npm.cmd run feature:new -- Package/Component`；Scene 常驻 UI 执行
   `npm.cmd run scene-ui:new -- Package/Component`。
2. 在 FairyGUI Editor 或 Cocos Prefab 中制作 UI。
3. FairyGUI 发布后从 Creator 菜单同步，或执行 `npm run fairy:sync`。
4. 动态 UI 在 Installer 中注册强类型 UIContract；Scene 只用 `sceneFlow.configure()` 补充
   预加载和安装逻辑。
5. `FeatureCatalog.generated.ts` 自动接入 Installer，不修改 `GameFeatures.ts` 或
   `GameBootstrap.ts`。
6. 执行 `npm run fairy:validate` 和 `npm run verify`。

所有权规则：同一个 FairyGUI Component 只能由一种方式创建。`MainMenu/MainMenu` 已由
`MainMenu.scene` 内的 `FairySceneNode` 持有，禁止再注册成动态 FairyRoute，否则会重影。

完整示例与约束：

- [框架使用手册](docs/使用手册.md)
- [企业级量产指南](docs/企业级量产指南.md)
- [FairyGUI 接入手册](docs/FairyGUI接入手册.md)
- [FairySceneNode 完整使用手册](docs/FairySceneNode完整使用手册.md)
- [FairyGUI 与原生 Prefab 混合使用手册](docs/FairyGUI与原生Prefab混合使用手册.md)
- [多分辨率适配手册](docs/多分辨率适配手册.md)

## 关键入口

- `assets/app/scripts/bootstrap/GameBootstrap.ts`
- `assets/app/scripts/bootstrap/AppContext.ts`
- `assets/app/scripts/bootstrap/GameDefinitions.ts`
- `assets/app/scripts/bootstrap/GameFeatures.ts`
- `assets/app/scripts/core/public.ts`
- `assets/app/scripts/presentation/fairy/FairyScreen.ts`
- `assets/app/scripts/presentation/fairy/FairySceneNode.ts`
- `assets/app/scripts/generated/fairy/FairyCatalog.generated.ts`
- `assets/app/scripts/generated/fairy/SceneCatalog.generated.ts`
- `tools/sync-fairygui.mjs`
- `tests/core.spec.ts`

`build/`、`library/`、`temp/` 和 `local/` 是 Creator 本地生成目录，不属于模板源码。
