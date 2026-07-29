"use strict";

const { join } = require("node:path");
const {
    loadEditorCatalog,
} = require("./catalog");

module.paths.push(join(Editor.App.path, "node_modules"));

function visit(node, action) {
    action(node);
    for (const child of node.children) {
        visit(child, action);
    }
}

function sceneRoot() {
    const { director } = require("cc");
    const scene = director.getScene();
    if (!scene) {
        throw new Error("No Cocos Scene is currently open.");
    }
    return scene;
}

function findNode(uuid) {
    let result;
    visit(sceneRoot(), (node) => {
        if (!result && node.uuid === uuid) {
            result = node;
        }
    });
    return result;
}

function fairyComponents() {
    const components = [];
    visit(sceneRoot(), (node) => {
        const component = node.getComponent("FairySceneNode");
        if (component) {
            components.push(component);
        }
    });
    return components;
}

async function refreshAll() {
    const catalog = loadEditorCatalog(Editor.Project.path);
    for (const component of fairyComponents()) {
        await component.refreshEditorPreview(catalog);
    }
    return {
        nodes: fairyComponents().length,
        revision: catalog.revision,
    };
}

exports.methods = {
    async createFairySceneNode(parentUuid) {
        const {
            js,
            Node,
            UITransform,
        } = require("cc");
        const FairySceneNode = js.getClassByName("FairySceneNode");
        if (!FairySceneNode) {
            throw new Error(
                "FairySceneNode script is not compiled yet. "
                + "Wait for Cocos script compilation and retry.",
            );
        }

        const parent = parentUuid ? findNode(parentUuid) : undefined;
        const node = new Node("FairyGUI");
        (parent || sceneRoot()).addChild(node);
        const transform = node.addComponent(UITransform);
        transform.setContentSize(100, 100);
        node.addComponent(FairySceneNode);
        await refreshAll();
        return { uuid: node.uuid };
    },

    refreshPreviews() {
        return refreshAll();
    },

    clearPreviews() {
        const components = fairyComponents();
        for (const component of components) {
            component.clearEditorPreview();
        }
        components[0]?.disposeEditorPreviewRuntime();
        return { nodes: components.length };
    },
};

exports.load = function load() {
    setTimeout(() => {
        refreshAll().catch((error) => {
            console.warn("[FairyGUI Tools] Initial Scene preview skipped.", error);
        });
    }, 500);
};

exports.unload = function unload() {
    try {
        for (const component of fairyComponents()) {
            component.clearEditorPreview();
        }
    } catch {
        // The Scene process may already have closed the active Scene.
    }
};
