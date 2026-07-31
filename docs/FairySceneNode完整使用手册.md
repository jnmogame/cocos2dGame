# FairySceneNode 完整使用手册

适用版本：

- Cocos Creator 3.8.8
- `fairygui-cc@1.2.2`
- 本工程的 `AssetService`、`FairyPackageService`、`FairyGUIService`
- 项目扩展 `extensions/fairygui-tools`

## 1. 已实现能力

`FairySceneNode` 是一个真正的 Cocos Component，可以挂在普通 Node 上并保存进
`.scene` 或 `.prefab`。它提供：

- Inspector 中选择 FairyGUI `.bin`；
- 从所选 Package 的导出组件中选择 Component；
- 在 Cocos Scene 面板中预览 FairyGUI 组件；
- 配置 `UILayer` 和同层 `order`；
- 配置 `designed`、`full-screen`、`safe-area`、`center` 布局；
- 配置模态输入；
- 运行时自动加载 Package 及其全部依赖；
- Node 禁用、销毁或 Scene 卸载时自动销毁 View、减少引用并释放资源；
- 与 FairyGUI 路由、原生 UI Prefab、战斗单位 Prefab 共用同一套显示层级。

Scene 只保存选择结果和布局配置。编辑器中展开的 FairyGUI 预览节点带有
`DontSave` 标记，不会写入 Scene，也不会进入构建。

> Cocos 中的预览用于摆放、构图和层级验证。FairyGUI 内部控件、关联、控制器和动效
> 仍然在 FairyGUI Editor 中制作，Cocos 不会替代 FairyGUI Editor。

## 2. 架构与生命周期

```text
FairySceneNode（Scene 序列化配置）
        |
        v
FairySceneRuntimeRegistry（延迟登记，不暴露 AppContext）
        |
        v
FairySceneRuntime
        |
        v
FairyGUIService（GRoot、UILayer、order、布局）
        |
        v
FairyPackageService（Package、依赖闭包、引用计数）
        |
        v
AssetService（Asset Bundle 和资源句柄）
```

运行时创建顺序：

```text
Node onEnable
→ 登记 FairySceneNode
→ 获取目标 Package
→ 自动递归获取依赖 Package
→ 创建 GComponent
→ 挂到 UILayer/order
→ designed 模式同步 Cocos Node Transform
```

运行时释放顺序：

```text
Node onDisable / onDestroy / Scene 卸载
→ Fairy View dispose
→ 目标 Package 引用 -1
→ 依赖 Package 引用 -1
→ 最后一个引用释放时 UIPackage.removePackage
→ AssetService 归还 Bundle 句柄
```

组件不持有 `AppContext`，也不直接调用 `assetManager` 或
`UIPackage.loadPackage/removePackage`。Cocos 负责创建组件，组合根只安装一个窄接口
运行时桥接，因此没有把 Service Locator 扩散到业务代码。

## 3. 第一次启用

1. 使用 Cocos Creator 3.8.8 打开工程。
2. 等待脚本编译完成。
3. 打开“扩展 → 扩展管理器”。
4. 在“项目”分类中启用 `FairyGUI Tools`。
5. 若已经启用，刷新扩展；首次加入 Scene 脚本后建议重启一次 Creator。
6. 确认开发者菜单中出现 `FairyGUI` 子菜单。

菜单包含：

```text
开发者 → FairyGUI
├─ 同步发布资源并生成目录
├─ 校验 FairyGUI 生成物
├─ 显示当前配置
├─ 项目配置
├─ 创建 FairyGUI Scene 节点
├─ 刷新 Scene 预览
└─ 清除 Scene 预览
```

## 4. FairyGUI 资源同步

项目根目录的配置文件：

```json
{
  "schemaVersion": 2,
  "source": "../../SGOLUIProject",
  "entries": ["MainMenu"]
}
```

可在“项目配置”面板填写 `source`、扫描 `.bin` Package、选择入口，然后点击“保存并同步”。
`source` 指向 FairyGUI 工程根目录，目录内同时包含 `code` 和 `publish`。
在 FairyGUI Editor 重新发布后，也可直接执行：

```powershell
npm run fairy:sync
```

Windows PowerShell 若禁止执行 `npm.ps1`，可使用：

```powershell
npm.cmd run fairy:sync
```

也可以直接使用 Node：

```powershell
node tools/sync-fairygui.mjs
```

同步会自动完成：

- 读取入口 `.bin`；
- 递归补齐所有 Package 依赖；
- 复制 `.bin`、图集和声音；
- 同步并规范化 FairyGUI 导出的组件类和 Binder；
- 生成统一的 `FairyCatalog.generated.ts`；
- 生成 `fairygui.editor.generated.json`；
- 校验缺失资源、重复 Package ID、依赖 ID、组件 URL 和 Binder 注册关系。

不要手工修改上述 generated 文件。Package 或 Component 发生变化后重新同步。

提交前校验：

```powershell
npm.cmd run fairy:validate
```

## 5. 在 Scene 中创建 FairyGUI 节点

推荐流程：

1. 在层级管理器中选择希望作为父级的 Node。
2. 执行“开发者 → FairyGUI → 创建 FairyGUI Scene 节点”。
3. 插件会创建名为 `FairyGUI` 的 Node，并添加：
   - `UITransform`
   - `FairySceneNode`
4. 在 Inspector 的 `Package (.bin)` 中选择
   `assets/bundles/fairy-ui` 下的目标 `.bin`。
5. 插件会自动解析 Package，并在 `Component` 下拉框中列出所有导出的
   `GComponent`。
6. 选择 Component。
7. 如预览没有立即更新，点击“应用选择并刷新预览”。
8. 配置 Layer、Order、Layout 和 Modal Input。
9. 保存 Scene。

也可以手工创建普通 Node，然后通过“添加组件 →
FairyGUI/Fairy Scene Node”添加组件。两种方式保存出的内容完全相同。

### Scene 中实际保存什么

保存的是：

- `bundleName`
- FairyGUI 内部 Package ID
- Package 名称和 Bundle 相对路径
- Component 名称
- Layer、Order、Layout、Modal

Inspector 的 `.bin` 引用是 `editorOnly`，构建时不作为 Scene 的直接资源依赖。
运行时仍按 Bundle 路径交给 `AssetService` 加载，避免 Cocos 因 Scene 强引用把动态
Bundle 资源搬进主包。

## 6. Inspector 属性说明

| 属性 | 说明 |
| --- | --- |
| Package (.bin) | 选择 `fairy-ui` Bundle 内的 Package 描述文件 |
| Component | 只显示该 Package 中已导出的 `GComponent` |
| UI Layer | 八个语义 UI 层之一 |
| Order | 同一个 Layer 内的顺序，越大越靠前，范围 `-10000..10000` |
| Layout | 运行时的尺寸和定位策略 |
| Modal Input | 是否吞掉容器后方的输入 |
| Preview In Editor | 是否在 Cocos Scene 面板显示编辑器预览 |

Layer 的固定前后顺序：

```text
Scene
→ HUD
→ Window
→ Popup
→ Guide
→ Toast
→ Loading
→ System
```

Layer 永远优先于 Order。例如 `HUD/-1000` 仍在 `Scene/10000` 前面。

## 7. Layout 选择

### Designed

适用于：

- 场景内固定位置的 HUD；
- 头顶提示、引导标记；
- 需要在 Cocos Scene 面板摆放的设计尺寸组件。

运行时使用 FairyGUI 设计尺寸，并同步 `FairySceneNode` 所在 Cocos Node 的位置、
缩放和 Z 旋转。Cocos Node 的位置对应 FairyGUI 组件左上角。

这是唯一跟随 Scene Node Transform 的模式。

### FullScreen

组件填满当前 FairyGUI Layer。适合主菜单、全屏 HUD 和全屏背景。
该模式忽略 Scene Node Transform。

### SafeArea

组件填充设备安全区。适合刘海屏、圆角屏和 Home Indicator 上方的主要交互区。
该模式忽略 Scene Node Transform。

### Center

保持 FairyGUI 设计尺寸并居中。适合确认框和固定尺寸窗口。
该模式忽略 Scene Node Transform。

## 8. 编辑器预览

预览使用插件从 `fairygui.editor.generated.json` 读取：

- Package 和 Component；
- Package 依赖；
- `.bin`、图集和声音的 AssetDB UUID。

插件通过 Scene 脚本调用 Cocos 引擎 API加载这些 UUID。预览对象：

- 不写入 Scene；
- 不进入构建；
- 不进入运行时 `AssetService` 引用计数；
- 修改 Package 或 Component 后可随时重建；
- 清除预览不会清除 `FairySceneNode` 的序列化配置；
- `Designed` 模式下拖动、缩放、旋转或改变父节点时，预览实时跟随作者节点。

预览内部使用带 `DontSave` 的镜像 Host 监听作者节点的 Transform、Parent 和 Layer。
FairyGUI 自身仍维护组件内部的局部变换，两套 Transform 不会相互覆盖。

刷新方法：

- 点击 Inspector 中“应用选择并刷新预览”；
- 执行“开发者 → FairyGUI → 刷新 Scene 预览”；
- 重新打开 Scene；
- 重新加载扩展。

清除方法：

- 取消 `Preview In Editor`；
- 禁用 `FairySceneNode`；
- 执行“清除 Scene 预览”。

Scene 预览只验证视觉内容和本地 Transform。最终跨后端的 Layer/Order、模态输入、
Safe Area 和分辨率适配以运行预览或目标平台为准。

## 9. 与 UIService 路由的使用边界

`FairySceneNode` 和 `UIService` 都使用同一个 `FairyGUIService`，但承担不同职责。

使用 `FairySceneNode`：

- 跟随 Scene 常驻；
- Scene 打开即存在；
- Scene 关闭即销毁；
- 设计师希望在 Cocos 场景中看见并摆放；
- 例如战斗常驻 HUD、场景名称、固定引导层。

使用 `UIService + FairyRoute`：

- 按业务事件动态打开或关闭；
- 需要返回结果、窗口栈、焦点、缓存或多实例；
- 生命周期属于 Feature/UIScope；
- 例如背包、设置、确认框、商店和临时弹窗。

禁止同一个界面同时由 `FairySceneNode` 和 UI Route 创建。否则会出现两个实例、
重复事件和两套生命周期。

推荐组合：

```text
Battle.scene
├─ WorldRoot                    原生战斗世界
├─ BattleUnits                 原生 Prefab / Pool
├─ BattleEffects               原生 Prefab / Pool
├─ BattleHUD                   FairySceneNode, HUD, order 0
└─ BattleGuide                 FairySceneNode, Guide, order 0

运行时动态打开：
├─ Inventory                   FairyRoute, Window
├─ ItemDetail                  FairyRoute, Popup
└─ NetworkLoading              FairyRoute, Loading
```

## 10. 与原生 Prefab 混合及显示层级

原生战斗单位仍使用 `createNativeHost()`，不要为每个单位创建一个 Fairy 桥接层：

```ts
const units = context.ui.createNativeHost({
    name: 'BattleUnits',
    layer: UILayer.Scene,
    order: 0,
}, battleScope);

units.add(heroNode);
```

推荐层级：

| 内容 | 后端 | Layer | Order |
| --- | --- | --- | ---: |
| 地图和地表 | Native Prefab | Scene | -1000 |
| 战斗单位 | Native Prefab | Scene | 0 |
| 世界特效 | Native Prefab | Scene | 1000 |
| 常驻战斗 HUD | FairySceneNode | HUD | 0 |
| 动态背包 | FairyRoute | Window | 0 |
| 新手引导 | FairySceneNode/FairyRoute | Guide | 0 |

FairyGUI 和原生 Prefab 最终都挂入 `FairyGUIService` 管理的统一显示树，所以可以按
`UILayer + order` 稳定穿插。

## 11. 标准企业工作流

### 新增 Scene 常驻 UI

1. UI 设计师在 FairyGUI Editor 创建 Package 和导出 Component。
2. 同时发布资源到 `publish`、生成代码到 `code`。
3. 程序执行 `npm.cmd run fairy:sync`，自动补齐依赖和生成目录。
4. 程序执行 `npm.cmd run scene-ui:new -- Package/Component`，例如
   `npm.cmd run scene-ui:new -- MainMenu/MainMenu`。
5. 场景设计师在 Creator 创建 `FairySceneNode`。
6. 选择 `.bin` 和 Component。
7. 在 Scene 节点上挂生成的 `MainMenuController`，并把 `FairySceneNode` 拖入属性。
8. 设置 Layer、Order 和 Layout。
9. 在 Cocos Scene 面板验证构图。
10. 在 Web Preview 验证输入、分辨率、安全区和真实层级。
11. 在目标平台验证构建、内存和 Scene 切换释放。

`scene-ui:new` 读取 `FairyCatalog.generated.ts`。推荐使用 `Package/Component`
精确匹配；只有 Component 名全项目唯一时才使用单名，例如
`npm.cmd run scene-ui:new -- MainMenu`。当 Package 和 Component 名不同，例如
`Battle/BattleHUD`，脚手架目录会使用 `battle-battle-hud`，避免不同 Package 的同名
Component 互相覆盖；`MainMenu/MainMenu` 仍生成 `main-menu`。

### FairyGUI 内容更新

1. FairyGUI Editor 重新发布。
2. 执行“同步发布资源并生成目录”。
3. 扩展自动刷新 AssetDB、等待脚本编译并刷新当前 Scene 预览。
4. 若自动预览刷新失败，可手工执行“刷新 Scene 预览”。
5. 若 Component 被删除或改名，重新在 Inspector 选择。
6. 执行 `fairy:validate`。

### Scene 切换

不需要写 Package 加载或销毁代码。Scene Node 禁用或被销毁时，组件自动解除运行时
绑定；所有资源继续遵守引用计数。同一个 Package 若仍被 Route 或其他
`FairySceneNode` 使用，不会提前卸载。

### Scene 脚本访问生成组件

把 Scene 中的 `FairySceneNode` 拖到业务组件属性后，通过同一个生成描述符订阅：

```ts
import { _decorator, Component } from 'cc';
import type { AppContext } from '../bootstrap/AppContext';
import type { LifetimeScope } from '../core/lifecycle/LifetimeScope';
import { FairySceneNode, FairyViewScope } from '../presentation/fairy';
import { MAIN_MENU_SCREEN, type MainMenuView } from './MainMenuUI';

const { ccclass, property } = _decorator;

@ccclass('MainMenuController')
export class MainMenuController extends Component {
    @property(FairySceneNode)
    private fairyNode!: FairySceneNode;

    public initialize(context: AppContext, sceneScope: LifetimeScope): void {
        sceneScope.own(this.fairyNode.onReady(
            MAIN_MENU_SCREEN,
            (view, scope) => {
                this.bindMainMenu(context, view, new FairyViewScope(scope));
            },
        ));
    }

    private bindMainMenu(
        context: AppContext,
        view: MainMenuView,
        viewScope: FairyViewScope,
    ): void {
        viewScope.onClick(view.m_startBtn, () => {
            void context.sceneFlow.go('scene/game');
        });
    }
}
```

`view` 自动推导为 FairyGUI Editor 生成的 `UI_MainMenu`；节点禁用、Scene 切换或
Package 重新装载时，绑定使用同一生命周期自动清理。

## 12. 常见问题

### Component 下拉框为空

检查：

1. 选择的是 `assets/bundles/fairy-ui` 内的 `.bin`；
2. Component 在 FairyGUI Editor 中已勾选导出；
3. 发布后已执行同步；
4. `fairygui.editor.generated.json` 中存在该 Component；
5. Creator 已完成 `.meta` 导入。

然后点击“应用选择并刷新预览”。

### 提示缺少 editor catalog

执行：

```powershell
npm.cmd run fairy:sync
```

不要手工创建 JSON。

### Cocos Scene 面板没有预览

检查：

- `Preview In Editor` 已启用；
- Node 和 Component 均为 enabled；
- Package 和 Component 已选择；
- 控制台没有缺失 `.meta` 或依赖错误；
- 扩展已经刷新；
- 执行一次“刷新 Scene 预览”。

### 移动 FairySceneNode 时预览没有跟随

先确认 `Layout` 为 `Designed`；`FullScreen`、`SafeArea` 和 `Center` 在运行时按布局规则
定位，本来就不以 Scene Node Transform 作为最终位置。`Designed` 应实时同步位置、
缩放、Z 旋转、父节点和 Layer。若刚更新框架代码，等待 Creator 脚本编译后执行一次
“刷新 Scene 预览”；仍显示旧行为时重新加载 `FairyGUI Tools` 扩展或重启 Creator。

### 运行时提示没有 Package

Scene 中保存的是 Package 路径，不带 `.bin`。不要手工修改隐藏字段。重新选择 `.bin`
并点击“应用选择并刷新预览”，然后保存 Scene。

### 运行时对象不是 GComponent

`FairySceneNode` 根对象必须是 FairyGUI Component。图片、字体、Loader 资源和声音
不能直接选为 Scene 根对象。

### UI 能显示但不能点击

检查：

- UI Camera 的可见 Layer；
- Canvas 和持久化 UIRoot；
- FairyGUI `GRoot` 只由 `FairyGUIService` 创建；
- 不要在 FairyGUI 容器上增加原生 `BlockInputEvents`；
- FairyGUI 内部控件的 touchable/opaque 设置；
- 模态遮罩是否位于意外的 Layer/Order。

### Order 没有效果

Order 只比较同一个 Layer。先确认两个对象的 Layer 相同。跨 Layer 调整应修改语义层，
不要使用极端 Order 绕过层级。

### 保存后出现很多 FairyGUI 子节点

正常实现不会发生。预览节点名为 `__FairyScenePreviewHost__` 和
`__FairyScenePreview__`，带 `DontSave` 和 `HideInHierarchy`。如果 Scene 文件中出现
它们，先清除预览，确认没有手工移除这些标志，然后重新加载扩展。

## 13. 发布前验收

- `npm.cmd run fairy:validate` 通过；
- Creator 严格 TypeScript 检查通过；
- 所有 Scene 节点的 Package 和 Component 非空；
- Scene 反复进入/退出后 `fairy.packageReferences` 回到预期值；
- Package 同时被 Route 和 Scene Node 使用时不会提前卸载；
- FairyGUI HUD 与原生单位按 Layer/Order 正确显示；
- 横竖屏、设计分辨率、Safe Area 正常；
- Web Preview 可以点击；
- 目标原生平台或小游戏平台构建通过；
- 构建产物中的 `fairy-ui` Bundle 内容和版本 Hash 正确；
- Scene 文件中没有 `__FairyScenePreviewHost__` 或 `__FairyScenePreview__`。

## 14. 关键实现文件

```text
assets/app/scripts/presentation/fairy/
├─ FairySceneNode.ts
├─ FairySceneRuntime.ts
├─ FairySceneEditorPreview.ts
├─ FairyGUIService.ts
└─ FairyPackageService.ts

extensions/fairygui-tools/
├─ package.json
└─ dist/
   ├─ main.js
   ├─ scene.js
   ├─ catalog.js
   └─ inspector/fairy-scene-node.js

tools/sync-fairygui.mjs
fairygui.config.json
fairygui.editor.generated.json
```
