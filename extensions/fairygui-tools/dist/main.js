"use strict";

const { existsSync, readFileSync } = require("node:fs");
const { join, resolve } = require("node:path");
const { spawn } = require("node:child_process");

let running = false;

function projectPath() {
    if (globalThis.Editor && Editor.Project && Editor.Project.path) {
        return Editor.Project.path;
    }
    return process.cwd();
}

function readConfig() {
    const root = projectPath();
    const path = join(root, "fairygui.config.json");
    if (!existsSync(path)) {
        throw new Error(`Missing FairyGUI config: ${path}`);
    }
    const config = JSON.parse(readFileSync(path, "utf8"));
    if (config.schemaVersion !== 2) {
        throw new Error("fairygui.config.json schemaVersion must be 2.");
    }
    if (typeof config.source !== "string" || config.source.trim() === "") {
        throw new Error("fairygui.config.json must contain a non-empty source.");
    }
    if (!Array.isArray(config.entries)
        || config.entries.some((entry) => typeof entry !== "string")) {
        throw new Error("fairygui.config.json entries must be a string array.");
    }
    const source = resolve(root, config.source);
    return {
        root,
        path,
        source,
        publish: join(source, "publish"),
        code: join(source, "code"),
        entries: config.entries,
    };
}

function execute(label, args) {
    if (running) {
        throw new Error("A FairyGUI synchronization task is already running.");
    }
    const config = readConfig();
    const script = join(config.root, "tools", "sync-fairygui.mjs");
    if (!existsSync(script)) {
        throw new Error(`Missing FairyGUI synchronization tool: ${script}`);
    }

    running = true;
    console.info(`[FairyGUI Tools] ${label} started.`);
    return new Promise((resolvePromise, rejectPromise) => {
        const child = spawn("node", [script, ...args(config)], {
            cwd: config.root,
            env: process.env,
            windowsHide: true,
        });
        let output = "";
        let errorOutput = "";
        child.stdout.setEncoding("utf8");
        child.stderr.setEncoding("utf8");
        child.stdout.on("data", (chunk) => {
            output += chunk;
        });
        child.stderr.on("data", (chunk) => {
            errorOutput += chunk;
        });
        child.on("error", (error) => {
            running = false;
            console.error(`[FairyGUI Tools] ${label} failed.`, error);
            rejectPromise(error);
        });
        child.on("close", (code) => {
            running = false;
            const details = [output.trim(), errorOutput.trim()]
                .filter(Boolean)
                .join("\n");
            if (code === 0) {
                console.info(
                    `[FairyGUI Tools] ${label} completed.${details ? `\n${details}` : ""}`,
                );
                resolvePromise(details);
                return;
            }
            const error = new Error(
                `${label} exited with code ${code}.${details ? `\n${details}` : ""}`,
            );
            console.error("[FairyGUI Tools]", error);
            rejectPromise(error);
        });
    });
}

function executeScene(method, args = []) {
    return Editor.Message.request("scene", "execute-scene-script", {
        name: "fairygui-tools",
        method,
        args,
    });
}

exports.methods = {
    sync() {
        return execute("FairyGUI sync", () => []);
    },

    validate() {
        return execute("FairyGUI validation", () => ["--check"]);
    },

    showConfig() {
        const config = readConfig();
        const summary = {
            config: config.path,
            source: config.source,
            publish: config.publish,
            code: config.code,
            entries: config.entries,
        };
        console.info("[FairyGUI Tools] Current configuration:", summary);
        return summary;
    },

    async createSceneNode() {
        const selected = Editor.Selection.getSelected("node");
        const result = await executeScene(
            "createFairySceneNode",
            [selected[0] || ""],
        );
        if (result?.uuid) {
            Editor.Selection.select("node", result.uuid);
        }
        return result;
    },

    refreshPreviews() {
        return executeScene("refreshPreviews");
    },

    clearPreviews() {
        return executeScene("clearPreviews");
    },
};

exports.load = function load() {
    console.info("[FairyGUI Tools] Extension loaded.");
};

exports.unload = function unload() {
    running = false;
};
