# FairyGUI Tools

完整的 Scene 节点、Inspector 选择、编辑器预览、运行时资源生命周期和混合层级流程见：

`docs/FairySceneNode完整使用手册.md`

Creator 3.8.8 项目扩展，复用项目根目录的
`tools/sync-fairygui.mjs`、`tools/create-feature.mjs`、`tools/create-scene-ui.mjs`
和 `fairygui.config.json`。

启用后菜单位于：

```text
开发者 -> FairyGUI
├─ 同步发布资源并生成目录
├─ 校验 FairyGUI 生成物
├─ 显示当前配置
├─ 项目配置
├─ 新建 Feature
├─ 新建 Scene UI
├─ 创建 FairyGUI Scene 节点
├─ 刷新 Scene 预览
└─ 清除 Scene 预览
```

同步日志输出到 Creator 控制台。`fairygui.config.json` 的 `source` 指向同时包含
`code` 和 `publish` 的 FairyGUI 工程根目录。同步会复制资源、规范化生成类和
Binder，并生成 Fairy、Scene 和原生资源 Catalog。同步成功后扩展会刷新 AssetDB，等待
脚本编译并自动刷新当前 Scene 预览；不要修改扩展代码或 generated 文件。

“项目配置”面板支持选择/填写 FairyGUI 工程根目录、扫描 `.bin` Package、设置入口并
“保存并同步”。

“新建 Feature / 新建 Scene UI”打开业务脚手架面板，等价于：

```text
npm.cmd run feature:new -- Package/Component
npm.cmd run scene-ui:new -- Package/Component
```

可从已同步的 Fairy Catalog 选择组件，创建后会刷新 AssetDB。第一次更新扩展后需要在
扩展管理器刷新扩展，必要时重启 Creator。
