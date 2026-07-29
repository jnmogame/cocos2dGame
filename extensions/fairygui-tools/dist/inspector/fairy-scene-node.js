"use strict";

const {
    findPackageByBinUuid,
    loadEditorCatalog,
} = require("../catalog");

exports.template = `
<ui-prop type="dump" class="package-bin"></ui-prop>
<ui-prop>
    <ui-label slot="label">Component</ui-label>
    <ui-select slot="content" class="component-select"></ui-select>
</ui-prop>
<ui-button class="apply-selection" style="margin: 4px 0 4px 104px;">
    应用选择并刷新预览
</ui-button>
<ui-label class="package-info" style="margin: 4px 0 8px 104px;"></ui-label>
<ui-prop type="dump" class="ui-layer"></ui-prop>
<ui-prop type="dump" class="order"></ui-prop>
<ui-prop type="dump" class="layout"></ui-prop>
<ui-prop type="dump" class="modal"></ui-prop>
<ui-prop type="dump" class="preview"></ui-prop>
<ui-prop type="dump" class="component-dump" style="display:none"></ui-prop>
<ui-prop type="dump" class="bundle-dump" style="display:none"></ui-prop>
<ui-prop type="dump" class="package-id-dump" style="display:none"></ui-prop>
<ui-prop type="dump" class="package-name-dump" style="display:none"></ui-prop>
<ui-prop type="dump" class="package-path-dump" style="display:none"></ui-prop>
`;

exports.$ = {
    packageBin: ".package-bin",
    componentSelect: ".component-select",
    applySelection: ".apply-selection",
    packageInfo: ".package-info",
    uiLayer: ".ui-layer",
    order: ".order",
    layout: ".layout",
    modal: ".modal",
    preview: ".preview",
    componentDump: ".component-dump",
    bundleDump: ".bundle-dump",
    packageIdDump: ".package-id-dump",
    packageNameDump: ".package-name-dump",
    packagePathDump: ".package-path-dump",
};

function selectedUuid(dump) {
    const value = dump?.value?.packageBin?.value;
    if (typeof value === "string") {
        return value;
    }
    return value?.uuid || "";
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/gu, "&amp;")
        .replace(/"/gu, "&quot;")
        .replace(/</gu, "&lt;")
        .replace(/>/gu, "&gt;");
}

function renderComponentOptions(panel) {
    const pkg = findPackageByBinUuid(
        panel.catalog,
        selectedUuid(panel.dump),
    );
    const components = pkg?.components || [];
    panel.$.componentSelect.innerHTML = [
        '<option value="">请选择 Component</option>',
        ...components.map((name) => (
            `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`
        )),
    ].join("");
    panel.$.componentSelect.value = panel.dump.value.componentName.value || "";
    panel.$.componentSelect.disabled = !pkg;
    panel.$.packageInfo.value = pkg
        ? `${pkg.name} · ${pkg.path}.bin · ${components.length} components`
        : "请选择 fairygui.editor.generated.json 中登记的 .bin";
}

function setDump(panel, key, value) {
    const dump = panel.dump.value[key];
    if (dump.value === value) {
        return false;
    }
    dump.value = value;
    const helper = {
        componentName: panel.$.componentDump,
        bundleName: panel.$.bundleDump,
        packageId: panel.$.packageIdDump,
        packageName: panel.$.packageNameDump,
        packagePath: panel.$.packagePathDump,
    }[key];
    helper.dump = dump;
    helper.dispatch("change-dump");
    return true;
}

function syncPackageSelection(panel) {
    panel.catalog = loadEditorCatalog(Editor.Project.path);
    const pkg = findPackageByBinUuid(
        panel.catalog,
        selectedUuid(panel.dump),
    );
    setDump(panel, "bundleName", pkg ? panel.catalog.bundle : "");
    setDump(panel, "packageId", pkg?.id || "");
    setDump(panel, "packageName", pkg?.name || "");
    setDump(panel, "packagePath", pkg?.path || "");
    if (!pkg?.components.includes(panel.dump.value.componentName.value)) {
        setDump(panel, "componentName", pkg?.components[0] || "");
    }
    renderComponentOptions(panel);
}

function refreshScenePreview() {
    void Editor.Message.request("fairygui-tools", "refresh-previews")
        .catch((error) => console.error(
            "[FairyGUI Tools] Failed to refresh Scene previews.",
            error,
        ));
}

exports.update = function update(dump) {
    this.dump = dump;
    this.catalog = loadEditorCatalog(Editor.Project.path);
    this.$.packageBin.render(dump.value.packageBin);
    this.$.uiLayer.render(dump.value.uiLayer);
    this.$.order.render(dump.value.order);
    this.$.layout.render(dump.value.layout);
    this.$.modal.render(dump.value.modal);
    this.$.preview.render(dump.value.previewInEditor);
    this.$.componentDump.dump = dump.value.componentName;
    this.$.bundleDump.dump = dump.value.bundleName;
    this.$.packageIdDump.dump = dump.value.packageId;
    this.$.packageNameDump.dump = dump.value.packageName;
    this.$.packagePathDump.dump = dump.value.packagePath;
    renderComponentOptions(this);
    const pkg = findPackageByBinUuid(
        this.catalog,
        selectedUuid(this.dump),
    );
    if ((pkg?.path || "") !== dump.value.packagePath.value) {
        setTimeout(() => {
            syncPackageSelection(this);
            refreshScenePreview();
        }, 0);
    }
};

exports.ready = function ready() {
    this.$.packageBin.addEventListener("change-dump", () => {
        setTimeout(() => {
            syncPackageSelection(this);
            refreshScenePreview();
        }, 0);
    });
    this.$.componentSelect.addEventListener("confirm", () => {
        setDump(this, "componentName", this.$.componentSelect.value || "");
        refreshScenePreview();
    });
    this.$.applySelection.addEventListener("confirm", () => {
        syncPackageSelection(this);
        refreshScenePreview();
    });
    for (const element of [
        this.$.uiLayer,
        this.$.order,
        this.$.layout,
        this.$.modal,
        this.$.preview,
    ]) {
        element.addEventListener("change-dump", refreshScenePreview);
    }
};
