"use strict";

const {
    existsSync,
    readFileSync,
} = require("node:fs");
const { join } = require("node:path");

function readJson(path) {
    return JSON.parse(readFileSync(path, "utf8"));
}

function loadEditorCatalog(root) {
    const catalogPath = join(root, "fairygui.editor.generated.json");
    if (!existsSync(catalogPath)) {
        throw new Error(
            `Missing ${catalogPath}. Run FairyGUI/同步发布资源并生成目录 first.`,
        );
    }
    const raw = readJson(catalogPath);
    if (raw.schemaVersion !== 1 || !Array.isArray(raw.packages)) {
        throw new Error(`Unsupported FairyGUI editor catalog: ${catalogPath}`);
    }

    return {
        ...raw,
        packages: raw.packages.map((pkg) => {
            const assets = pkg.assets.map((path) => {
                const metaPath = join(
                    root,
                    "assets",
                    "bundles",
                    raw.bundle,
                    ...path.split("/"),
                ) + ".meta";
                if (!existsSync(metaPath)) {
                    throw new Error(
                        `Missing FairyGUI asset meta: ${metaPath}`,
                    );
                }
                const meta = readJson(metaPath);
                return {
                    path,
                    sourceUuid: meta.uuid,
                    uuid: meta.uuid,
                    redirectUuid: meta.userData?.redirect || "",
                };
            });
            return {
                ...pkg,
                binUuid: assets[0]?.sourceUuid || "",
                assets,
            };
        }),
    };
}

function findPackageByBinUuid(catalog, uuid) {
    return catalog.packages.find((pkg) => pkg.binUuid === uuid);
}

exports.loadEditorCatalog = loadEditorCatalog;
exports.findPackageByBinUuid = findPackageByBinUuid;
