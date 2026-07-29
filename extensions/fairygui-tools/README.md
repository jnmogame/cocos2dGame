# FairyGUI Tools

完整的 Scene 节点、Inspector 选择、编辑器预览、运行时资源生命周期和混合层级流程见：

`docs/FairySceneNode完整使用手册.md`

Creator 3.8.8 项目扩展，复用项目根目录的
`tools/sync-fairygui.mjs` 和 `fairygui.config.json`。

启用后菜单位于：

```text
开发者 -> FairyGUI
├─ 同步发布资源并生成目录
├─ 校验 FairyGUI 生成物
├─ 显示当前配置
├─ 创建 FairyGUI Scene 节点
├─ 刷新 Scene 预览
└─ 清除 Scene 预览
```

同步日志输出到 Creator 控制台。`fairygui.config.json` 的 `source` 指向同时包含
`code` 和 `publish` 的 FairyGUI 工程根目录。同步会复制资源、规范化生成类和
Binder，并生成统一的 `FairyCatalog.generated.ts`；不要修改扩展代码或 generated 文件。
