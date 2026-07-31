"use strict";

const {
    existsSync,
    readFileSync,
    readdirSync,
    statSync,
    writeFileSync,
} = require("node:fs");
const {
    basename,
    extname,
    join,
    relative,
    resolve,
} = require("node:path");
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
        rawSource: config.source,
        source,
        publish: join(source, "publish"),
        code: join(source, "code"),
        entries: config.entries,
    };
}

function writeConfig(value) {
    if (!value || typeof value.source !== "string" || !value.source.trim()) {
        throw new Error("FairyGUI source directory cannot be empty.");
    }
    const entries = Array.isArray(value.entries)
        ? value.entries.map((entry) => String(entry).trim()).filter(Boolean)
        : [];
    if (new Set(entries).size !== entries.length) {
        throw new Error("FairyGUI entry Packages cannot be duplicated.");
    }
    const root = projectPath();
    const path = join(root, "fairygui.config.json");
    const source = resolve(root, value.source.trim());
    if (!existsSync(join(source, "publish"))) {
        throw new Error(`Missing FairyGUI publish directory: ${join(source, "publish")}`);
    }
    if (!existsSync(join(source, "code"))) {
        throw new Error(`Missing FairyGUI code directory: ${join(source, "code")}`);
    }
    const config = {
        schemaVersion: 2,
        source: value.source.trim(),
        entries,
    };
    writeFileSync(path, `${JSON.stringify(config, null, 2)}\n`, "utf8");
    return readConfig();
}

function walkFiles(root) {
    const result = [];
    if (!existsSync(root) || !statSync(root).isDirectory()) {
        return result;
    }
    for (const entry of readdirSync(root, { withFileTypes: true })) {
        const path = join(root, entry.name);
        if (entry.isDirectory()) {
            result.push(...walkFiles(path));
        } else {
            result.push(path);
        }
    }
    return result;
}

function discoverPackages(config = readConfig()) {
    const candidates = [
        join(config.publish, "assets", "resources", "fgui"),
        config.publish,
    ];
    const publishRoot = candidates.find((candidate) => (
        walkFiles(candidate).some((file) => extname(file) === ".bin")
    ));
    if (!publishRoot) {
        throw new Error(`No FairyGUI .bin files found under ${config.publish}.`);
    }
    return walkFiles(publishRoot)
        .filter((file) => extname(file) === ".bin")
        .map((file) => ({
            name: basename(file, ".bin"),
            path: relative(publishRoot, file)
                .replaceAll("\\", "/")
                .replace(/\.bin$/u, ""),
        }))
        .sort((left, right) => left.path.localeCompare(right.path, "zh-CN"));
}

function readConfigForPanel() {
    let config;
    try {
        config = readConfig();
    } catch (error) {
        return {
            source: "",
            resolvedSource: "",
            entries: [],
            packages: [],
            warning: error instanceof Error ? error.message : String(error),
        };
    }
    try {
        return {
            source: config.rawSource,
            resolvedSource: config.source,
            entries: config.entries,
            packages: discoverPackages(config),
            warning: "",
        };
    } catch (error) {
        return {
            source: config.rawSource,
            resolvedSource: config.source,
            entries: config.entries,
            packages: [],
            warning: error instanceof Error ? error.message : String(error),
        };
    }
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

function wait(milliseconds) {
    return new Promise((resolvePromise) => setTimeout(resolvePromise, milliseconds));
}

async function refreshAfterSync() {
    await Editor.Message.request("asset-db", "refresh-asset", "db://assets");
    let lastError;
    for (let attempt = 0; attempt < 12; attempt += 1) {
        try {
            return await executeScene("refreshPreviews");
        } catch (error) {
            lastError = error;
            await wait(Math.min(250 * (attempt + 1), 1000));
        }
    }
    throw new Error(
        "Creator AssetDB was refreshed, but Scene preview could not be "
        + `refreshed after script compilation retries: ${lastError}`,
    );
}

exports.methods = {
    async sync() {
        const result = await execute("FairyGUI sync", () => []);
        const preview = await refreshAfterSync();
        console.info("[FairyGUI Tools] AssetDB and Scene previews refreshed.", preview);
        return result;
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

    getConfig() {
        return readConfigForPanel();
    },

    saveConfig(value) {
        const config = writeConfig(value);
        return {
            source: config.rawSource,
            resolvedSource: config.source,
            entries: config.entries,
            packages: discoverPackages(),
            warning: "",
        };
    },

    scanPackages(source) {
        const root = projectPath();
        let current;
        try {
            current = readConfig();
        } catch {
            current = {
                root,
                source: root,
            };
        }
        const nextSource = typeof source === "string" && source.trim()
            ? resolve(root, source.trim())
            : current.source;
        return discoverPackages({
            ...current,
            source: nextSource,
            publish: join(nextSource, "publish"),
        });
    },

    openConfig() {
        return Editor.Panel.open("fairygui-tools.config");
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
