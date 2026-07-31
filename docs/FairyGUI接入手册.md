# FairyGUI 简化接入手册

## 1. 核心工作流

使用者只需要完成三步：

```text
FairyGUI Editor 点击发布
→ Creator“项目配置”面板点击“保存并同步”
→ 使用 FAIRY.<Package>.<Component>
```

当前 UI 工程：

```text
I:/aiWorkpace/SGOLUIProject/
├─ publish/    # .bin、图集、声音、字体
└─ code/       # UI_<Component>.ts、<Package>Binder.ts
```

`publish` 和 `code` 缺一不可。前者是运行时资源，后者提供生成组件类型和 Binder。

## 2. FairyGUI 发布设置

FairyGUI 工程类型为 `CocosCreator`，发布设置必须启用：

- 二进制描述；
- 生成代码；
- 程序使用的根组件设置为导出；
- Package、Component 和成员使用稳定英文名称。

当前发布结果示例：

```text
publish/
├─ MainMenu.bin
└─ MainMenu_atlas0.png

code/MainMenu/
├─ MainMenuBinder.ts
└─ UI_MainMenu.ts
```

FairyGUI Editor 生成的 Cocos 代码使用全局 `fgui`。同步工具在复制到 Cocos 时会自动补充
`fairygui-cc` 模块导入和严格属性初始化标记。禁止手工修改源 `code` 或 Cocos 中的生成文件。

## 3. 一键同步

项目根目录只配置 UI 工程根目录和入口 Package：

```json
{
  "schemaVersion": 2,
  "source": "../../SGOLUIProject",
  "entries": [
    "MainMenu"
  ]
}
```

命令行：

```powershell
npm.cmd run fairy:sync
```

或在 Creator 中执行：

```text
开发者 → FairyGUI → 项目配置
```

面板可以填写 FairyGUI 工程根目录、扫描全部 `.bin` Package、选择入口并“保存并同步”。
配置已稳定时，也可直接执行“同步发布资源并生成目录”。

同步自动完成：

1. 从 `publish` 解析入口 Package 和递归依赖；
2. 复制 `.bin`、图集、声音和字体到 `fairy-ui` Bundle；
3. 从 `code` 镜像复制生成类和 Binder；
4. 自动转换为 `fairygui-cc` 模块代码；
5. 校验 `.bin` Component、生成类 URL 和 Binder 注册是否一致；
6. 删除已失效的旧生成资源和代码；
7. 生成统一的 `FairyCatalog.generated.ts`；
8. 生成 `SceneCatalog.generated.ts` 和 `NativeAssetCatalog.generated.ts`；
9. 生成 Creator Inspector 使用的 `fairygui.editor.generated.json`；
10. 从 Creator 扩展执行时刷新 AssetDB、等待脚本编译并刷新当前 Scene 预览。

提交前执行：

```powershell
npm.cmd run fairy:validate
npm.cmd run verify
```

`fairy:validate` 会同时对比外部 `code/publish` 和 Cocos 生成物；UI 已重新发布但尚未
同步时，校验会直接失败。

## 4. 生成目录

```text
assets/
├─ bundles/fairy-ui/
│  ├─ MainMenu.bin
│  └─ MainMenu_atlas0.png
└─ app/scripts/generated/fairy/
   ├─ FairyCatalog.generated.ts
   ├─ SceneCatalog.generated.ts
   └─ code/MainMenu/
      ├─ MainMenuBinder.ts
      └─ UI_MainMenu.ts

assets/app/scripts/generated/
└─ NativeAssetCatalog.generated.ts
```

业务代码只导入：

```ts
import { FAIRY } from
    '../../generated/fairy/FairyCatalog.generated';
import { SCENE } from
    '../../generated/fairy/SceneCatalog.generated';
```

不需要手写 Package 路径、Component 名、URL、生成类、Binder、UI Route ID 或 Scene
Route ID。

### 脚手架与命名匹配

新增动态 FairyGUI UI 时，优先使用 Package/Component 精确匹配：

```powershell
npm.cmd run fairy:sync
npm.cmd run feature:new -- Common/Dialog
```

如果 Component 名在全项目唯一，也可以只写组件名：

```powershell
npm.cmd run feature:new -- Dialog
```

脚手架会读取 `FairyCatalog.generated.ts`，生成 `DialogUI.ts` 与
`DialogFeature.ts`。当多个 Package 存在同名 Component 时，单名匹配会失败，
必须使用 `Package/Component`，禁止手工猜 Package、URL、Binder 或生成类路径。
当 Package 和 Component 名不同，例如 `Common/Dialog`，脚手架目录会使用
`common-dialog`，避免不同 Package 的同名 Component 互相覆盖；`MainMenu/MainMenu`
仍生成 `main-menu`。

## 5. 动态 UI

动态窗口通过强类型 `UIContract + ScopedUI`。以下示例假设 FairyGUI 工程已经包含
`Inventory/Inventory`：

```ts
export interface InventoryParams {
    readonly category: string;
}

export interface SelectedItem {
    readonly id: string;
}

export const INVENTORY_UI =
    defineFairyUIContract<InventoryParams, SelectedItem>({
    screen: FAIRY.Inventory.Inventory,
    layer: UILayer.Window,
    mode: 'singleton',
    cache: 'none',
    modal: true,
    hooks: {
        onCreate: (view, scope) => {
            // view 自动推导为 UI_Inventory
            const onClose = () => inventoryUI.close();
            scope.onClick(view.m_closeBtn, onClose);
        },
    },
});

context.ui.register(
    createFairyRoute(context.fairy, INVENTORY_UI),
    featureScope,
);

const inventoryUI = context.ui
    .scoped(sceneScope)
    .bind(INVENTORY_UI);
const handle = await inventoryUI.open({ category: 'all' });
const selected = await handle.result;
```

默认 Route ID 已由同步工具写入
`FAIRY.Inventory.Inventory.routeId`（本例为 `ui/inventory`），不需要也不应该在
Feature 中再定义同名字符串。Creator Scene 导航直接使用生成的
`context.sceneFlow.go(SCENE.<SceneName>)`。

框架自动按以下顺序执行：

```text
AssetService 加载 Bundle
→ FairyPackageService 加载 Package 和依赖
→ Binder 闭包只注册一次
→ 创建生成组件 UI_Inventory
→ UIService 挂载并管理 Scope
```

业务代码禁止调用：

```ts
InventoryBinder.bindAll();
UI_Inventory.createInstance();
UIPackage.createObject();
UIPackage.loadPackage();
```

同一个 Component 只能由一种方式持有。当前模板的 `MainMenu/MainMenu` 已保存到
`MainMenu.scene` 的 `FairySceneNode`，禁止再次注册为动态 Route，否则会显示两份并产生
重复输入。

## 6. Scene 中的 UI

无需交互脚本时：

1. 创建 `FairySceneNode`；
2. 选择 `MainMenu.bin`；
3. 选择 `MainMenu` Component；
4. 配置 Layer、Order、Layout；
5. 保存 Scene。

运行时会从统一 Catalog 自动找到 Binder 和生成组件类型。

需要访问控件时：

```ts
this.readyHandle = this.fairyNode.onReady(
    MAIN_MENU_SCREEN,
    (view, scope) => {
        // view 自动推导为 UI_MainMenu
        const onStart = () => this.startGame();
        new FairyViewScope(scope).onClick(view.m_startBtn, onStart);
    },
);
```

`FairySceneNode` 与传入 Screen 不匹配时立即报错。Scene/节点销毁后，运行时 Scope 自动释放
Package、组件和事件。

## 7. Feature 边界

生成类属于表现层，Feature 的 View 代码可以直接使用：

```text
MainMenuPresenter / UseCase   不依赖 FairyGUI
MainMenu View 代码            使用 UI_MainMenu
UI_MainMenu / Binder          完全自动生成
```

不要为每一个生成字段再建立一层无意义 Wrapper。只有领域逻辑、跨 Feature 契约和可测试
Presenter 需要保持与 FairyGUI 无关。

## 8. 常见错误

### 找不到 `fgui`

说明使用了 UI 工程原始 `code`，没有经过同步工具。业务代码必须导入 Cocos
`generated/fairy/code` 下的结果。

### Binder 未注册

禁止手工补 `bindAll()`。重新执行 `npm run fairy:sync`，工具会检查 Binder 与组件 URL。

### Catalog 没有新组件

确认组件已设置为导出、Package 已加入 `entries`，然后重新发布和同步。

### Scene 预览存在但运行时类型不正确

执行 `fairy:validate`，并确认 Scene 保存的 Package/Component 与
`FAIRY.<Package>.<Component>` 一致。
