# FairyGUI 接入手册

需要把 FairyGUI Component 作为可保存的 Cocos Scene 节点使用时，参阅
[FairySceneNode 完整使用手册](FairySceneNode完整使用手册.md)。

## 1. 当前接入状态

工程已经完成 FairyGUI 运行层接入：

- 固定依赖：`fairygui-cc@1.2.2`。
- `GRoot` 由 `FairyGUIService` 唯一创建并延迟初始化。
- FairyGUI Package 通过 `FairyPackageService` 加载和引用计数。
- Package 使用的 Asset Bundle 继续由 `AssetService` 管理。
- FairyGUI View 通过 `UIService` 的路由、分层、模态和 Scope 打开。
- 已建立 `fairy-ui` Asset Bundle，作为 FairyGUI Editor 的发布目录。
- `.bin` 中的 Package、导出 Component 和依赖由同步工具自动解析。
- 自动生成 Package Catalog、Screen Catalog，并同步编辑器导出的两个 `.d.ts`。
- Feature 使用 `TypedFairyView`，子控件、控制器、页面和动效名称受类型约束。
- 已加入 Package、Package 引用数和 View 数量性能指标。

当前是零业务包模板：`fairy-ui`、两个 Catalog 和入口列表均为空。首次接入 UI 时执行
本手册的发布与同步流程，不需要手工创建 Package 依赖。

## 2. 架构边界

```text
Feature / Presenter
        |
        v
FeatureInstaller + TypedFairyView
        |
        v
UIService + UIRoute
        |
        v
createFairyRoute
        |
        v
FairyGUIService
   |            |
   v            v
GRoot/Layers  FairyPackageService
                    |
                    v
                AssetService
```

职责约束：

- 业务代码只使用 `UIService.open/close`，不要直接操作 `GRoot`。
- Feature 可以访问生成的 FairyGUI 组件类型，但领域逻辑不能依赖 `fairygui-cc`。
- 禁止 Feature 直接调用 `UIPackage.loadPackage/removePackage`。
- Package、组件、事件和 UIHandle 必须绑定 `LifetimeScope`。
- FairyGUI 只负责表现，场景流程、存档、网络和业务状态仍由现有服务负责。

## 3. FairyGUI Editor 发布设置

在 FairyGUI Editor 中：

1. 创建 Cocos Creator 类型的 UI 工程。
2. 打开“发布设置”。
3. 使用二进制描述格式。
4. 将发布目录设置到独立的 Publish 目录，例如：

```text
D:/GameUI/Publish
```

5. 发布后执行同步命令，只指定业务入口 Package：

```powershell
npm run fairy:sync -- "D:\GameUI\Publish" "MainMenu"
```

工具会自动：

- 解析入口 `.bin` 的内部 Package ID、导出 Component 和依赖；
- 递归补齐依赖 Package 及图集、声音等资源；
- 校验缺失依赖、ID 冲突、循环依赖和资源缺失；
- 同步 `GComponentGen_UIProject.d.ts`；
- 同步 `FairyGUIGen_UIProject.d.ts`；
- 生成 `FairyPackageCatalog.generated.ts`；
- 生成 `FairyScreenCatalog.generated.ts`。

CI 或提交前执行只读校验：

```powershell
npm run fairy:validate
```

禁止手工修改 `generated/fairy` 下的文件。发布内容变化后重新执行同步命令。

生成目录：

```text
assets/app/scripts/generated/fairy/
├── FairyPackageCatalog.generated.ts
├── FairyScreenCatalog.generated.ts
└── editor/
    ├── FairyContractBase.d.ts
    ├── GComponentGen_<Project>.d.ts
    └── FairyGUIGen_<Project>.d.ts
```

## 4. 定义 Package

Feature 只声明入口 Package，路径来自生成目录：

```ts
import { defineFairyPackage } from '../../presentation/fairy';
import { FAIRY_PACKAGE_CATALOG } from
    '../../generated/fairy/FairyPackageCatalog.generated';

const mainMenuPackage = FAIRY_PACKAGE_CATALOG.MainMenu;

export const FAIRY_MAIN_MENU = defineFairyPackage({
    id: 'fairy/main-menu',
    bundle: 'fairy-ui',
    path: mainMenuPackage.path,
});
```

配置建议：

- 业务代码只定义要打开的入口 Package，不要手写依赖列表。
- 服务读取入口 `.bin` 的依赖表，按 FairyGUI 内部 Package ID 去重并递归加载。
- 依赖 Package 必须和入口 Package 位于同一个 Asset Bundle、同一级目录。例如
  `main-menu/MainMenu.bin` 依赖 `Common` 时，文件应为
  `main-menu/Common.bin`。
- 公共字体、通用图标和全局弹窗若要独立预加载，可以另建入口定义并设置
  `resident: true`。
- 普通功能页面不要常驻；最后一个引用释放后自动卸载。
- Package ID、FairyGUI 内部 Package ID 和 Package 名称必须全局唯一。
- 禁止循环依赖；服务在递归加载时检测并拒绝。

业务代码只需要声明入口定义。框架会从入口 `.bin` 自动发现所有直接和间接依赖；
业务代码不需要为依赖包逐一创建定义。

## 5. Screen Catalog 与 TypedFairyView

```ts
import { GButton, GComponent } from 'fairygui-cc';
import { TypedFairyView } from '../../presentation/fairy';
import { FAIRY_SCREEN_CATALOG } from
    '../../generated/fairy/FairyScreenCatalog.generated';

const MAIN_MENU_URL = 'ui://MainMenu/Main' as const;
const MAIN_MENU_SCREEN = FAIRY_SCREEN_CATALOG[MAIN_MENU_URL];

class MainMenuBinding extends TypedFairyView<typeof MAIN_MENU_URL> {
    public constructor(component: GComponent) {
        super(MAIN_MENU_URL, component);
    }

    public startButton(): GButton {
        return this.child('按钮_开始游戏', GButton);
    }

    public showLoading(): void {
        this.setControllerPage('状态', '加载中');
    }
}
```

`TypedFairyView` 把两个生成来源组合起来：

- `FairyScreenCatalog.generated.ts` 保证目标 URL 确实存在于已同步 `.bin`；
- `IGComponentGen`/`FairyGUIGen` 保证子路径、控制器名、页面名和 Transition 名合法；
- 运行时仍会检查对象是否存在以及是否为期望的 `GButton/GList/GTextField` 类型。

## 6. FeatureInstaller

每个 Feature 只有一个组合入口：

```ts
export const MAIN_MENU_FEATURE_INSTALLER =
    defineFeatureInstaller<MainMenuFeatureContext>({
        id: 'feature/main-menu',
        install: (context) => {
            // 注册 MainMenu UI Route、Presenter 和 SceneFlow Route
        },
    });
```

`GameBootstrap` 不应知道 Feature 的 Package、组件名、控件或 Presenter，只注入基础设施
和跨 Feature 用例：

```ts
MAIN_MENU_FEATURE_INSTALLER.install({
    fairy: context.fairy,
    ui: context.ui,
    sceneFlow: context.sceneFlow,
    logger: context.logger,
    startGame: {
        execute: () => context.sceneFlow.go('gameplay'),
    },
});
```

## 7. 布局模式

路由支持四种布局：

| 模式 | 用途 |
| --- | --- |
| `full-screen` | 主菜单、HUD、全屏功能页；自动填满当前 Fairy 层 |
| `safe-area` | 页面整体限制在刘海、圆角和 Home Indicator 以内 |
| `center` | 确认框、设置弹窗；保持设计尺寸并居中 |
| `designed` | 完全使用 FairyGUI Editor 中的位置和尺寸 |

模态路由会同时启用：

- FairyGUI 容器的 `opaque` 命中和 InputProcessor 事件吞噬；
- UIService 的窗口栈和焦点规则。

原生 Cocos View 仍由 UIService 添加 `BlockInputEvents`。Fairy View 声明
`handlesModalInput`，禁止在 Fairy 容器上添加该组件，否则触摸事件会在到达 GRoot 前被截断。

全屏页面建议在 FairyGUI Editor 中使用与项目设计分辨率一致的画布。项目的固定宽高切换、
运行时 resize 和安全区规则见[多分辨率适配手册](多分辨率适配手册.md)。

## 8. 生命周期顺序

打开：

```text
创建 UIScope
→ 获取依赖 Package
→ 获取目标 Package
→ 创建 Fairy 组件
→ 挂载到对应 Fairy Layer
→ onCreate
→ onOpen
→ onFocus
```

关闭：

```text
onBlur
→ onClose
→ Fairy 容器和组件 dispose
→ 释放 Package 引用
→ 最后一个引用释放时 removePackage
→ 归还 Asset Bundle Handle
```

因此事件、计时器、网络请求等必须注册到传入的 `scope`。不要在组件销毁后保留
`GComponent/GButton/GList` 引用。

## 9. 新 Feature 标准流程

1. 在 FairyGUI Editor 创建 Package 和导出 Component。
2. 发布二进制资源及两个 TypeScript 声明文件。
3. 执行 `fairy:sync -- "<Publish目录>" "<入口 Package>"`。
4. 从 Package Catalog 定义入口 `FairyPackageDefinition`。
5. 从 Screen Catalog 选取 Screen URL。
6. 继承 `TypedFairyView` 实现表现层 Binding。
7. Presenter 只依赖 View Port 和 UseCase，不依赖 `fairygui-cc`。
8. 使用 `defineFeatureInstaller` 集中注册 UI Route 和 SceneFlow Route。
9. Bootstrap 只安装 Feature 并注入跨 Feature UseCase。

迁移期间可以保留原生 UI，也可以在同一功能中组合 FairyGUI 和原生 Prefab。两种后端已经接入
同一套 `UILayer + order` 渲染树；详细规则、战斗单位和 HUD 示例见
[FairyGUI 与原生 Prefab 混合使用手册](FairyGUI与原生Prefab混合使用手册.md)。

## 10. 发布前检查

- Creator 编辑器预览无 Package 路径错误。
- Web、目标原生平台和小游戏平台均能构建。
- 主菜单连续打开、关闭 100 次，无事件重复触发。
- 场景切换过程中快速返回，不产生延迟出现的旧窗口。
- 非常驻 Package 关闭后，`fairy.packageReferences` 回到 0。
- 常驻 Package 数量符合设计，没有把所有页面设置为常驻。
- 多语言字体、动态字体和缺字回退正常。
- 刘海屏和安全区域适配正常。
- 大列表使用虚拟列表并检查滚动时 GC。
- FairyGUI Editor 的工程源文件纳入版本控制，`.objs` 不纳入版本控制。
- `npm run fairy:validate` 通过，两个 Catalog 与 `.bin` 完全一致。

## 11. 常见错误

### Package 加载失败

检查：

- `bundle` 是否为 `fairy-ui`。
- `path` 是否不带 `.bin`。
- 发布文件是否已被 Creator 导入。
- 错误中提到的依赖 `.bin`、图集和字体是否与入口 Package 一起发布到同一目录。

### 找不到组件

`component` 必须填写 FairyGUI 组件资源名，不是导出 TypeScript 类名。

### 组件不是 GComponent

UIService 路由的根对象必须是 FairyGUI Component。图片、文本等资源不能直接作为路由根对象。

### 关闭页面后纹理丢失

不要手动调用 `UIPackage.removePackage` 或 `assetManager.releaseAsset`。只释放 UIHandle 或对应
`LifetimeScope`。

### GRoot 已经存在

项目只允许 `FairyGUIService` 创建 GRoot。删除其他脚本中的 `GRoot.create()`。
