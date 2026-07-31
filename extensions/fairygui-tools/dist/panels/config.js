"use strict";

const template = `
<div class="root">
    <ui-label class="title">FairyGUI 项目配置</ui-label>
    <ui-label>工程目录（相对项目或绝对路径）</ui-label>
    <ui-input class="source"></ui-input>
    <ui-label>入口 Package（每行一个；依赖会自动补齐）</ui-label>
    <ui-textarea class="entries"></ui-textarea>
    <div class="actions">
        <ui-button class="scan">扫描 Package</ui-button>
        <ui-button class="use-all">全部设为入口</ui-button>
        <ui-button class="save">保存配置</ui-button>
        <ui-button class="sync">保存并同步</ui-button>
    </div>
    <ui-label class="status"></ui-label>
    <ui-textarea class="packages" readonly></ui-textarea>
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
.entries {
    min-height: 100px;
}
.packages {
    flex: 1;
    min-height: 120px;
}
.actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}
`;

const selectors = {
    source: ".source",
    entries: ".entries",
    scan: ".scan",
    useAll: ".use-all",
    save: ".save",
    sync: ".sync",
    status: ".status",
    packages: ".packages",
};

function entryLines(value) {
    return String(value || "")
        .split(/\r?\n|,/gu)
        .map((entry) => entry.trim())
        .filter(Boolean);
}

function render(panel, config) {
    panel.config = config;
    panel.$.source.value = config.source || "";
    panel.$.entries.value = (config.entries || []).join("\n");
    panel.$.packages.value = (config.packages || [])
        .map((pkg) => pkg.path)
        .join("\n");
    panel.$.status.value = config.warning
        ? `配置需要修正：${config.warning}`
        : `发现 ${config.packages?.length || 0} 个 Package`;
}

async function request(method, ...args) {
    return Editor.Message.request("fairygui-tools", method, ...args);
}

async function save(panel) {
    const config = await request("save-config", {
        source: panel.$.source.value,
        entries: entryLines(panel.$.entries.value),
    });
    render(panel, config);
    panel.$.status.value = "配置已保存";
}

module.exports = Editor.Panel.define({
    template,
    style,
    $: selectors,

    ready() {
        this.$.scan.addEventListener("confirm", async () => {
            try {
                const packages = await request(
                    "scan-packages",
                    this.$.source.value,
                );
                this.config = { ...this.config, packages };
                this.$.packages.value = packages
                    .map((pkg) => pkg.path)
                    .join("\n");
                this.$.status.value = `发现 ${packages.length} 个 Package`;
            } catch (error) {
                this.$.status.value = `扫描失败：${error.message || error}`;
            }
        });
        this.$.useAll.addEventListener("confirm", () => {
            this.$.entries.value = (this.config?.packages || [])
                .map((pkg) => pkg.path)
                .join("\n");
        });
        this.$.save.addEventListener("confirm", async () => {
            try {
                await save(this);
            } catch (error) {
                this.$.status.value = `保存失败：${error.message || error}`;
            }
        });
        this.$.sync.addEventListener("confirm", async () => {
            try {
                await save(this);
                this.$.status.value = "正在同步并刷新 Creator…";
                await request("sync");
                this.$.status.value = "同步、资源导入和 Scene 预览已完成";
            } catch (error) {
                this.$.status.value = `同步失败：${error.message || error}`;
            }
        });
        void request("get-config").then(
            (config) => render(this, config),
            (error) => {
                this.$.status.value = `读取配置失败：${error.message || error}`;
            },
        );
    },
});
