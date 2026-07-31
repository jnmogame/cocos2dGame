import {
    existsSync,
    readFileSync,
} from 'node:fs';
import {
    dirname,
    join,
    resolve,
} from 'node:path';
import vm from 'node:vm';

const projectRoot = process.cwd();
const extensionRoot = join(projectRoot, 'extensions', 'fairygui-tools');
const manifestPath = join(extensionRoot, 'package.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

const requiredMessages = [
    'sync',
    'get-config',
    'save-config',
    'scan-packages',
    'open-config',
    'open-feature-scaffold',
    'open-scene-ui-scaffold',
    'get-scaffold-state',
    'create-feature',
    'create-scene-ui',
    'create-scene-node',
    'refresh-previews',
];
for (const message of requiredMessages) {
    if (!manifest.contributions?.messages?.[message]) {
        throw new Error(`FairyGUI Tools is missing message "${message}".`);
    }
}

if (!manifest.panels?.config?.main) {
    throw new Error(
        'FairyGUI Tools must declare the config panel in top-level "panels".',
    );
}
if (!manifest.panels?.scaffold?.main) {
    throw new Error(
        'FairyGUI Tools must declare the scaffold panel in top-level "panels".',
    );
}

const scriptPaths = [
    manifest.main,
    manifest.contributions?.scene?.script,
    manifest.contributions?.inspector?.section?.node?.FairySceneNode,
    manifest.panels?.config?.main,
    manifest.panels?.scaffold?.main,
].filter(Boolean);

for (const relativePath of scriptPaths) {
    const path = resolve(extensionRoot, relativePath);
    if (!existsSync(path)) {
        throw new Error(`FairyGUI Tools script does not exist: ${path}`);
    }
    const source = readFileSync(path, 'utf8');
    new vm.Script(source, {
        filename: path,
    });
}

for (const panelName of ['config', 'scaffold']) {
    const panelPath = resolve(
        extensionRoot,
        manifest.panels[panelName].main,
    );
    if (dirname(panelPath) !== join(extensionRoot, 'dist', 'panels')) {
        throw new Error(
            `FairyGUI ${panelName} panel must live under dist/panels.`,
        );
    }
}

console.log(
    `FairyGUI Tools validation passed: ${scriptPaths.length} scripts, `
    + `${requiredMessages.length} public messages.`,
);
