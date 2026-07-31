# FairyGUI 与原生 Prefab 混合使用手册

## 1. 已实现的能力

工程现在支持：

- Creator 3.8.8 项目内 FairyGUI 工具扩展；
- FairyGUI 页面和原生 Creator Prefab 共用八个语义层；
- 同一语义层内通过整数 `order` 精确排序；
- UI 打开后通过 `UIHandle.setOrder()` 动态换层序；
- 战斗系统通过 `createNativeHost()` 批量挂载单位、投射物和特效；
- 原生 UI Prefab 通过 `createNativePrefabRoute()` 接入统一路由、资源和生命周期；
- FairyGUI 与原生节点都跟随 `LifetimeScope` 自动释放。

实际显示顺序为：

```text
UILayer.Scene
  ├─ order -1000
  ├─ order 0       <- 原生战斗单位
  └─ order 1000
UILayer.HUD
  └─ order 0       <- FairyGUI HUD
UILayer.Window
UILayer.Popup
UILayer.Guide
UILayer.Toast
UILayer.Loading
UILayer.System
```

先比较 `UILayer`，再比较同一层内的 `order`。同一层且同一 `order` 时，后挂载或
调用 `bringToFront()` 的对象显示在前面。

## 2. 启用 Creator 扩展

扩展位于：

```text
extensions/fairygui-tools
```

首次加入工程后：

1. 回到 Cocos Creator。
2. 打开“扩展 -> 扩展管理器”。
3. 选择“项目”分类。
4. 启用 `FairyGUI Tools`；如果没有立即出现，刷新扩展或重启 Creator。
5. 从“开发者 -> FairyGUI”使用三个命令：
   - “同步发布资源并生成目录”；
   - “校验 FairyGUI 生成物”；
   - “显示当前配置”。

同步日志输出到 Creator 控制台。扩展不会实现 FairyGUI 编辑器的可视化编辑功能；
界面仍在 FairyGUI Editor 中制作，它负责把发布、同步、依赖解析和生成目录接入
Creator 的日常开发流程。

扩展读取项目根目录配置：

```json
{
  "schemaVersion": 2,
  "source": "../../SGOLUIProject",
  "entries": ["MainMenu"]
}
```

`source` 指向同时包含 `code` 和 `publish` 的 FairyGUI 工程根目录。更换 FairyGUI
工程或入口包时只修改 `fairygui.config.json`。命令行与插件使用同一工具：

```powershell
npm run fairy:sync
npm run fairy:validate
```

## 3. 推荐的战斗结构

不要给每个战斗单位创建一个桥接层。一个战斗 Feature 创建少量稳定 Host，然后把大量
Prefab 实例放到 Host 下：

```ts
import { instantiate } from 'cc';
import {
    IAssetService,
    IUIService,
    LifetimeScope,
    UILayer,
    UIOrder,
} from '../core/public';
import { NATIVE } from '../generated/NativeAssetCatalog.generated';

async function installBattle(
    ui: IUIService,
    assets: IAssetService,
    scope: LifetimeScope,
): Promise<void> {
    const units = ui.createNativeHost({
        name: 'BattleUnits',
        layer: UILayer.Scene,
        order: UIOrder.Default,
    }, scope);

    const heroAsset = await assets.acquire(
        NATIVE.Battle.Units.Hero,
        scope,
    );
    const hero = instantiate(heroAsset.asset);
    units.add(hero);
}
```

推荐的原生战斗 Host：

| Host | Layer | order | 用途 |
| --- | --- | ---: | --- |
| BattleGround | Scene | -1000 | 地图、地表 |
| BattleUnits | Scene | 0 | 角色、怪物 |
| BattleEffects | Scene | 1000 | 技能表现 |
| WorldHints | HUD | -1000 | 血条、伤害数字 |

高频对象继续使用 `PoolService`。Host 只负责渲染归属和层级，不负责单位状态、AI、
碰撞或对象池。通过 `host.add(node)` 挂载实例，Host 会把整个 Prefab 子树切换到
UI Camera 使用的 Layer；不要绕过 Host 把新实例挂到 `GRoot` 内部节点。

## 4. FairyGUI HUD

HUD 仍然注册普通 Fairy 路由，但对业务公开强类型入口：

```ts
export const BATTLE_HUD_UI =
    defineFairyUIContract<BattleHudParams>({
        screen: FAIRY.Battle.BattleHUD,
        layer: UILayer.HUD,
        order: UIOrder.Default,
        mode: 'singleton',
        cache: 'none',
        modal: false,
        layout: 'full-screen',
    });

context.ui.register(
    createFairyRoute(context.fairy, BATTLE_HUD_UI),
    featureScope,
);

const battleHudUI = context.ui
    .scoped(battleScope)
    .bind(BATTLE_HUD_UI);
await battleHudUI.open(hudParams);
```

因为 `HUD` 位于 `Scene` 之后，所以它天然显示在战斗单位上方。HUD 不需要知道单位
使用原生 Prefab，也不要从 HUD Binding 直接管理战斗单位节点；两者通过 Presenter、
UseCase 或类型化领域事件通信。

## 5. 原生 UI Prefab 路由

设置、背包或迁移中的旧页面可以保持原生 Prefab，并接入统一路由：

```ts
import { UILayer } from '../core/public';
import { NATIVE } from '../generated/NativeAssetCatalog.generated';
import { createNativePrefabRoute } from '../presentation/ui';

context.ui.register(createNativePrefabRoute(
    context.assets,
    {
        layer: UILayer.Window,
        order: 100,
        mode: 'singleton',
        cache: 'none',
        modal: true,
        prefab: NATIVE.Common.Ui.SettingsPanel,
        createHooks: (scope) => ({
            onCreate: (node) => {
                // 查找组件、绑定 Presenter；事件清理注册到 scope。
            },
        }),
    },
), featureScope);
```

Prefab 资源引用、实例销毁、模态输入和路由关闭都由 Scope 统一回收。业务代码不要直接
调用 `assetManager.releaseAsset()`。生成的 Prefab 键自带
`ui/native/<bundle>/<path>` Route ID，因此普通页面不再手写 `id`；只有工具无法扫描的
特殊运行时资源才允许显式定义。

## 6. 运行时调整顺序

调整已打开页面：

```ts
const handle = await battleHudUI.open(hudParams);

handle.setOrder(200);
```

调整原生 Host：

```ts
effectsHost.setOrder(500);
effectsHost.bringToFront();
```

`order` 范围为 `-10000` 到 `10000`，必须是整数。它只能改变同一 `UILayer` 内的顺序，
不会跨越语义层。需要从 `Scene` 移到 `HUD` 时，应创建正确层的 Host，而不是使用极大的
`order` 绕过分层。

## 7. 输入规则

- FairyGUI 模态页面由桥接容器的 `opaque` 处理。
- 原生模态 View 由 UIService 添加 `BlockInputEvents`。
- 不要给 FairyGUI View 容器手动添加 `BlockInputEvents`，否则事件无法到达 `GRoot`
  的 InputProcessor。
- 战斗单位 Host 通常使用 `modal: false`。
- 需要点击穿透的 HUD 元素，在 FairyGUI Editor 中正确设置触摸属性，不要靠改变渲染
  层级代替输入策略。

## 8. 企业级边界

- Feature 只声明需要的 Layer、order、Prefab 或 Fairy Package。
- `UIService` 管理路由、焦点、生命周期和后端无关的层级。
- `FairyGUIService` 是渲染桥，实现统一显示树，但不包含业务规则。
- `AssetService` 管理动态 Prefab 和 Package 的资源引用。
- `LifetimeScope` 是唯一释放边界。
- 战斗模拟不依赖 FairyGUI；HUD 只订阅模型快照或领域事件。
- 同一批高频单位共用 Host，避免为每个单位创建全屏 Fairy 容器。

## 9. 验收清单

1. 原生单位显示在 `Scene` 层。
2. FairyGUI HUD 显示在单位上方且可以点击。
3. 原生弹窗和 Fairy 弹窗在同一 `Window` 层按 `order` 正确穿插。
4. `setOrder()` 后顺序立即变化。
5. 关闭 Battle Scope 后，HUD、Host、Prefab、事件和资源引用全部释放。
6. 切换分辨率和横竖屏后，原生中心坐标与 Fairy 顶左坐标都保持正确。
7. `node tools/sync-fairygui.mjs --check` 通过。
8. Creator Web 预览与目标平台构建均通过。
