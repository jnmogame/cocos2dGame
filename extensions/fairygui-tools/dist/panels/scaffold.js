"use strict";

const template = `
<div class="root">
    <ui-label class="title">业务脚手架</ui-label>
    <ui-label>类型</ui-label>
    <div class="modes">
        <ui-button class="mode-feature">新建 Feature</ui-button>
        <ui-button class="mode-scene-ui">新建 Scene UI</ui-button>
    </div>
    <ui-label class="hint"></ui-label>
    <ui-label>Package/Component</ui-label>
    <ui-input class="name" placeholder="例如 Common/Dialog"></ui-input>
    <ui-label>已同步组件（点击填入）</ui-label>
    <ui-select class="screens"></ui-select>
    <div class="actions">
        <ui-button class="refresh">刷新组件列表</ui-button>
        <ui-button class="create">创建</ui-button>
    </div>
    <ui-label class="status"></ui-label>
    <ui-textarea class="output" readonly></ui-textarea>
</div>
`;

const style = `
.root {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 8px;
    height: 100%;
    padding: 12px;
}
.title {
    font-size: 16px;
    font-weight: bold;
}
.modes {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}
.actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}
.output {
    flex: 1;
    min-height: 120px;
}
`;

const selectors = {
    modeFeature: ".mode-feature",
    modeSceneUI: ".mode-scene-ui",
    hint: ".hint",
    name: ".name",
    screens: ".screens",
    refresh: ".refresh",
    create: ".create",
    status: ".status",
    output: ".output",
};

const HINTS = {
    feature: "动态窗口 / 弹窗：等价于 npm.cmd run feature:new -- Package/Component",
    "scene-ui": "Scene 常驻 UI：等价于 npm.cmd run scene-ui:new -- Package/Component",
};

async function request(method, ...args) {
    return Editor.Message.request("fairygui-tools", method, ...args);
}

function applyMode(panel, mode) {
    panel.mode = mode === "scene-ui" ? "scene-ui" : "feature";
    panel.$.hint.value = HINTS[panel.mode];
    panel.$.status.value = panel.mode === "feature"
        ? "将创建 Feature（含可选 Fairy UI 契约）"
        : "将创建 Scene UI（Controller + UI）";
}

function fillScreens(panel, screens) {
    panel.screens = screens || [];
    const select = panel.$.screens;
    const options = [
        `<option value="">${screens?.length
            ? "选择已同步组件…"
            : "暂无组件，请先执行 FairyGUI 同步"}</option>`,
        ...(panel.screens.map((screen) => (
            `<option value="${screen.id}">${screen.id}</option>`
        ))),
    ];
    select.innerHTML = options.join("");
    select.value = "";
}

function applySelectedScreen(panel) {
    const value = String(panel.$.screens.value || "").trim();
    if (value) {
        panel.$.name.value = value;
    }
}

async function loadState(panel) {
    const state = await request("get-scaffold-state");
    applyMode(panel, state.mode);
    fillScreens(panel, state.screens);
    panel.$.output.value = "";
}

async function create(panel) {
    const name = String(panel.$.name.value || "").trim();
    if (!name) {
        panel.$.status.value = "请填写 Package/Component";
        return;
    }
    panel.$.status.value = "正在创建…";
    panel.$.output.value = "";
    const method = panel.mode === "scene-ui" ? "create-scene-ui" : "create-feature";
    const result = await request(method, name);
    panel.$.output.value = String(result || "");
    panel.$.status.value = "创建完成，已刷新 AssetDB";
    const state = await request("get-scaffold-state");
    fillScreens(panel, state.screens);
}

module.exports = Editor.Panel.define({
    template,
    style,
    $: selectors,

    ready() {
        this.mode = "feature";
        this.$.modeFeature.addEventListener("confirm", () => {
            applyMode(this, "feature");
        });
        this.$.modeSceneUI.addEventListener("confirm", () => {
            applyMode(this, "scene-ui");
        });
        this.$.screens.addEventListener("change", () => {
            applySelectedScreen(this);
        });
        this.$.screens.addEventListener("confirm", () => {
            applySelectedScreen(this);
        });
        this.$.refresh.addEventListener("confirm", async () => {
            try {
                await loadState(this);
                this.$.status.value = `已加载 ${this.screens?.length || 0} 个组件`;
            } catch (error) {
                this.$.status.value = `刷新失败：${error.message || error}`;
            }
        });
        this.$.create.addEventListener("confirm", async () => {
            try {
                await create(this);
            } catch (error) {
                this.$.status.value = `创建失败：${error.message || error}`;
                this.$.output.value = String(error.message || error);
            }
        });
        void loadState(this).catch((error) => {
            this.$.status.value = `读取状态失败：${error.message || error}`;
        });
    },
});
