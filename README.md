# Cocos Creator 3.8.8 企业级 2D 游戏骨架

第一阶段已实现，并提供可直接运行的 `Boot → Login → Lobby` 示例。

## 运行

1. 使用 Cocos Creator 3.8.8 打开项目。
2. 打开 `assets/scenes/Boot.scene`。
3. 点击预览。
4. 点击 `Enter Lobby` 和 `Back to Login` 验证场景作用域切换。

Boot 场景只包含一个持久化 `App` 节点。Canvas、UI Camera、UI 分层以及示例界面均由
`GameBootstrap` 组装，项目不依赖示例美术资源。

## 模块

| 模块 | 职责 |
| --- | --- |
| `LifetimeScope` | 统一拥有资源、定时器、事件订阅、UI 和子作用域 |
| `ServiceRegistry` | 仅供 Bootstrap 使用的依赖组装容器 |
| `AssetService` | Bundle 加载合并、资源加载合并、句柄引用和安全释放 |
| `TimeService` | Real/Game/UI/Fixed/Server 多时间域及作用域定时器 |
| `UIService` | 强类型路由、八层 UI、窗口栈、模态和异步生命周期 |
| `SceneFlowService` | 串行场景状态机、预加载以及 SceneScope 切换 |
| `TypedEventBus` | 强类型、可自动退订的跨模块通知 |

依赖只在 `assets/app/scripts/bootstrap/AppContext.ts` 内组装。业务代码不得自行创建全局
Manager，也不应直接调用 `assetManager.releaseAsset()`。

## 生命周期

```text
AppScope
├─ UIServiceScope
└─ SceneScope
   └─ UIScope
```

离开 Login 时，Login 的 UIHandle 被 SceneScope 释放，随后 UI 节点、按钮监听和 UI 定时器
全部自动释放。业务功能应将所有短生命周期对象绑定到其收到的 Scope。

## 动态资源

```ts
import { Prefab } from 'cc';
import { assetKey } from './core/public';

const PANEL = assetKey('lobby', 'ui/profile-panel', Prefab);
const handle = await context.assets.acquire(PANEL, featureScope);
// handle.asset
// 无需手动释放；featureScope.dispose() 会释放句柄。
```

资源路径使用 Bundle 内相对路径且不带扩展名。由编辑器直接序列化引用的场景资源不应再通过
`AssetService` 手动释放。

## 新增 UI

1. 实现 `UIView<TParams>`，只管理页面自身节点和表现。
2. 在 Feature 安装入口注册 `UIRoute<TParams, TResult>`。
3. 由 UseCase 或 SceneFlow 调用 `ui.open()`。
4. 将返回的 UIHandle 绑定到 Feature/Scene Scope。

View 不直接发协议、不修改其他页面节点，也不直接访问 Creator 的资源释放 API。

## 时间

- 战斗规则使用 `Game` 或 `Fixed`。
- UI 动效和 UI 倒计时使用 `UI`。
- 网络超时使用 `Real`。
- 活动截止时间保存服务器绝对时间，通过 `Server` 时钟比较，不创建逐秒递减的真值。
- `Component.schedule` 只用于组件内部的短暂表现。

## 验证

当前代码启用了 TypeScript `strict`。`tests/core.spec.ts` 覆盖：

- 父子 Scope 的逆序、幂等释放；
- EventBus 随 Scope 自动退订；
- GameTime 暂停和恢复后的定时器行为。

验证时使用 Creator 3.8.8 自带 TypeScript 编译器完成严格类型检查，并通过
Creator Web Desktop 构建。`build/`、`library/` 和 `temp/` 是生成目录，不进入版本控制。

## 第一阶段边界

已包含框架骨架与可运行示例。网络、存档、音频、配置表、对象池、性能监控和真实业务 Asset
Bundle 属于第二阶段；它们应通过 Application Port 接入，不改变现有 Domain 和 UI 契约。
