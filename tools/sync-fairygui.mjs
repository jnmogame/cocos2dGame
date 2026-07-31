import {
    copyFileSync,
    existsSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    statSync,
    unlinkSync,
    writeFileSync,
} from 'node:fs';
import {
    basename,
    dirname,
    extname,
    join,
    relative,
    resolve,
} from 'node:path';
import { createHash } from 'node:crypto';

const argv = process.argv.slice(2);
const cli = parseArguments(argv);
const checkOnly = cli.checkOnly;
const generatedOnly = cli.generatedOnly;
const projectRoot = process.cwd();
const syncConfig = readSyncConfig(projectRoot);
const sourceRoot = resolve(
    projectRoot,
    cli.source ?? syncConfig.source,
);
const entries = cli.entries.length > 0
    ? cli.entries
    : syncConfig.entries;
const bundleRoot = join(projectRoot, 'assets', 'bundles', 'fairy-ui');
const generatedRoot = join(
    projectRoot,
    'assets',
    'app',
    'scripts',
    'generated',
    'fairy',
);
const generatedCodeRoot = join(generatedRoot, 'code');
const fairyCatalogPath = join(generatedRoot, 'FairyCatalog.generated.ts');
const sceneCatalogPath = join(generatedRoot, 'SceneCatalog.generated.ts');
const editorCatalogPath = join(
    projectRoot,
    'fairygui.editor.generated.json',
);
const nativeCatalogPath = join(
    projectRoot,
    'assets',
    'app',
    'scripts',
    'generated',
    'NativeAssetCatalog.generated.ts',
);

function main() {
    if (!generatedOnly) {
        syncFromProject(sourceRoot, checkOnly);
    }

    const packages = loadPackages(bundleRoot);
    validateDependencyClosure(packages);
    validateUniquePackageNames(packages);
    validateUniqueFairyRouteIds(packages);
    const bindings = loadGeneratedBindings(packages, generatedCodeRoot);
    const scenes = loadScenes(join(projectRoot, 'assets'));
    const nativeAssets = loadNativeAssets(
        join(projectRoot, 'assets', 'bundles'),
    );
    const fairyCatalog = createFairyCatalog(packages, bindings);
    const sceneCatalog = createSceneCatalog(scenes);
    const nativeCatalog = createNativeAssetCatalog(nativeAssets);
    const editorCatalog = createEditorCatalog(packages);

    if (checkOnly) {
        assertGeneratedFile(fairyCatalogPath, fairyCatalog);
        assertGeneratedFile(sceneCatalogPath, sceneCatalog);
        assertGeneratedFile(nativeCatalogPath, nativeCatalog);
        assertGeneratedFile(editorCatalogPath, editorCatalog);
    } else {
        mkdirSync(dirname(fairyCatalogPath), { recursive: true });
        writeFileSync(fairyCatalogPath, fairyCatalog, 'utf8');
        writeFileSync(sceneCatalogPath, sceneCatalog, 'utf8');
        writeFileSync(nativeCatalogPath, nativeCatalog, 'utf8');
        writeFileSync(editorCatalogPath, editorCatalog, 'utf8');
    }

    console.log(
        `FairyGUI ${generatedOnly
            ? 'offline generated validation'
            : checkOnly ? 'validation' : 'sync'} passed: `
        + `${packages.length} packages, ${countDependencies(packages)} dependency edges, `
        + `${countGeneratedComponents(bindings)} generated components, `
        + `${scenes.length} Creator scenes, `
        + `${nativeAssets.length} native assets.`,
    );
}

function syncFromProject(uiProjectRoot, validateOnly) {
    const publishRoot = join(uiProjectRoot, 'publish');
    const codeRoot = join(uiProjectRoot, 'code');
    const sourceBundle = resolveSourceBundle(publishRoot);
    const sourcePackages = loadPackages(sourceBundle);
    const selected = selectPackageClosure(sourcePackages, entries);
    validateDependencyClosure(selected);
    validateUniquePackageNames(selected);

    const packageFiles = collectPackageArtifacts(selected, sourceBundle);
    const generatedFiles = collectGeneratedCode(selected, codeRoot);
    if (validateOnly) {
        assertManagedFiles(bundleRoot, packageFiles);
        assertManagedFiles(generatedCodeRoot, generatedFiles);
        return;
    }
    syncManagedFiles(bundleRoot, packageFiles);
    syncManagedFiles(generatedCodeRoot, generatedFiles);
}

function resolveSourceBundle(publishRoot) {
    const candidates = [
        join(publishRoot, 'assets', 'resources', 'fgui'),
        publishRoot,
    ];
    const result = candidates.find((candidate) => (
        existsSync(candidate)
        && statSync(candidate).isDirectory()
        && walkFiles(candidate).some((file) => extname(file) === '.bin')
    ));
    if (!result) {
        fail(`Cannot find FairyGUI .bin files under ${publishRoot}`);
    }
    return result;
}

function loadPackages(root) {
    if (!existsSync(root)) {
        fail(`FairyGUI bundle directory does not exist: ${root}`);
    }
    return walkFiles(root)
        .filter((file) => extname(file) === '.bin')
        .map((file) => parsePackage(file, root))
        .sort((left, right) => left.path.localeCompare(right.path, 'zh-CN'));
}

function parsePackage(file, root) {
    const reader = new BinaryReader(readFileSync(file));
    if (reader.readUint() !== 0x46475549) {
        fail(`Invalid FairyGUI package format: ${file}`);
    }
    const version = reader.readInt();
    reader.readByte();
    const id = reader.readString();
    const name = reader.readString();
    reader.skip(20);
    const indexTablePosition = reader.position;

    reader.seek(indexTablePosition, 4);
    let count = reader.readInt();
    reader.stringTable = Array.from(
        { length: count },
        () => reader.readString(),
    );
    if (reader.seek(indexTablePosition, 5)) {
        count = reader.readInt();
        for (let index = 0; index < count; index += 1) {
            const stringIndex = reader.readUshort();
            const length = reader.readInt();
            reader.stringTable[stringIndex] = reader.readString(length);
        }
    }

    reader.seek(indexTablePosition, 0);
    count = reader.readShort();
    const dependencies = Array.from({ length: count }, () => ({
        id: reader.readS(),
        name: reader.readS(),
    }));
    const artifacts = [];
    const components = [];
    if (reader.seek(indexTablePosition, 1)) {
        count = reader.readShort();
        for (let index = 0; index < count; index += 1) {
            const nextPosition = reader.readInt() + reader.position;
            const type = reader.readByte();
            const itemId = reader.readS();
            const itemName = reader.readS();
            reader.readS();
            const artifact = reader.readS();
            const exported = reader.readByte() === 1;
            if (type === 3 && exported && itemId && itemName) {
                components.push({
                    id: itemId,
                    name: itemName,
                    url: `ui://${id}${itemId}`,
                });
            }
            if (artifact && [2, 4, 7].includes(type)) {
                artifacts.push(`${basename(file, '.bin')}_${basename(artifact)}`);
            } else if (artifact && [9, 10].includes(type)) {
                artifacts.push(basename(artifact));
            }
            reader.position = nextPosition;
        }
    }
    return {
        file,
        id,
        name,
        version,
        dependencies,
        artifacts: Array.from(new Set(artifacts)),
        components: Array.from(
            new Map(components.map((component) => [
                component.id,
                component,
            ])).values(),
        )
            .map((component) => ({
                ...component,
                routeId: createFairyRouteId(name, component.name),
            }))
            .sort((left, right) => left.name.localeCompare(right.name, 'zh-CN')),
        path: toPosix(relative(root, file)).replace(/\.bin$/u, ''),
    };
}

function selectPackageClosure(packages, selectedEntries) {
    if (selectedEntries.length === 0) {
        return packages;
    }
    const byPath = new Map(packages.map((pkg) => [pkg.path, pkg]));
    const byName = new Map();
    for (const pkg of packages) {
        const matches = byName.get(pkg.name) ?? [];
        matches.push(pkg);
        byName.set(pkg.name, matches);
    }
    const selected = new Map();
    const visit = (pkg) => {
        if (selected.has(pkg.id)) {
            return;
        }
        selected.set(pkg.id, pkg);
        for (const dependency of pkg.dependencies) {
            const path = dependencyPath(pkg, dependency.name);
            const target = byPath.get(path);
            if (!target) {
                fail(
                    `Package "${pkg.name}" requires missing package `
                    + `"${dependency.name}" at "${path}.bin".`,
                );
            }
            visit(target);
        }
    };
    for (const entry of selectedEntries) {
        const normalized = toPosix(entry).replace(/\.bin$/u, '');
        const pathMatch = byPath.get(normalized);
        const nameMatches = byName.get(entry) ?? [];
        if (!pathMatch && nameMatches.length === 0) {
            fail(`Entry package "${entry}" does not exist in the Publish output.`);
        }
        if (!pathMatch && nameMatches.length > 1) {
            fail(
                `Entry package name "${entry}" is ambiguous. Pass its relative `
                + 'path with --entry.',
            );
        }
        visit(pathMatch ?? nameMatches[0]);
    }
    return Array.from(selected.values());
}

function collectPackageArtifacts(packages, sourceRoot) {
    return packages.flatMap((pkg) => packageArtifactFiles(pkg, sourceRoot));
}

function packageArtifactFiles(pkg, sourceRoot) {
    const sourceDirectory = dirname(pkg.file);
    const packageFileName = basename(pkg.file, '.bin');
    const relativeDirectory = relative(sourceRoot, sourceDirectory);
    const artifacts = [`${packageFileName}.bin`, ...pkg.artifacts];
    return artifacts.map((artifact) => {
        const source = join(sourceDirectory, artifact);
        if (!existsSync(source)) {
            fail(`Package "${pkg.name}" references missing artifact "${source}".`);
        }
        return {
            source,
            relativePath: toPosix(join(relativeDirectory, artifact)),
        };
    });
}

function collectGeneratedCode(packages, sourceRoot) {
    if (!existsSync(sourceRoot) || !statSync(sourceRoot).isDirectory()) {
        fail(`Cannot find FairyGUI generated code directory: ${sourceRoot}`);
    }
    const files = [];
    for (const pkg of packages) {
        if (pkg.components.length === 0) {
            continue;
        }
        const packageCodeRoot = findPackageCodeDirectory(sourceRoot, pkg);
        if (!packageCodeRoot) {
            fail(
                `Package "${pkg.name}" exports ${pkg.components.length} component(s) `
                + `but has no generated code directory under ${sourceRoot}.`,
            );
        }
        const packageFiles = walkFiles(packageCodeRoot)
            .filter((file) => extname(file) === '.ts')
            .sort()
            .map((file) => ({
                content: normalizeGeneratedCode(
                    readFileSync(file, 'utf8'),
                    file,
                ),
                relativePath: toPosix(join(
                    pkg.path,
                    relative(packageCodeRoot, file),
                )),
            }));
        if (packageFiles.length === 0) {
            fail(`Generated code directory is empty: ${packageCodeRoot}`);
        }
        parseGeneratedBinding(pkg, packageFiles, packageCodeRoot);
        files.push(...packageFiles);
    }
    return files;
}

function findPackageCodeDirectory(root, pkg) {
    const candidates = Array.from(new Set([
        join(root, pkg.name),
        join(root, basename(pkg.path)),
    ]));
    return candidates.find((candidate) => (
        existsSync(candidate) && statSync(candidate).isDirectory()
    ));
}

function normalizeGeneratedCode(content, file) {
    let result = content.replaceAll('\r\n', '\n');
    if (/\bfgui\./u.test(result)
        && !/from\s+['"]fairygui-cc['"]/u.test(result)) {
        const importLine = "import * as fgui from 'fairygui-cc';\n";
        const commentEnd = result.startsWith('/**')
            ? result.indexOf('**/')
            : -1;
        if (commentEnd >= 0) {
            const insertion = commentEnd + 3;
            result = `${result.slice(0, insertion)}\n\n`
                + `${importLine}\n`
                + result.slice(insertion).replace(/^\s*/u, '');
        } else {
            result = `${importLine}\n${result}`;
        }
    }
    // FairyGUI emits nested component fields as custom class types
    // (e.g. `public m_title:UI_title;`), not only `fgui.*`. Strict TS needs `!`.
    result = result.replace(
        /^(\s*(?:public|protected|private)\s+(?!static\b)[A-Za-z_$][\w$]*)(!?)(\s*:\s*)([^;=\n]+;)\s*$/gmu,
        (_match, name, _bang, colon, type) => `${name}!${colon}${type}`,
    );
    if (/\bfgui\./u.test(result)
        && !/from\s+['"]fairygui-cc['"]/u.test(result)) {
        fail(`Cannot normalize FairyGUI module import in ${file}`);
    }
    return `${result.trimEnd()}\n`;
}

function syncManagedFiles(root, files) {
    mkdirSync(root, { recursive: true });
    const desired = new Set();
    for (const file of files) {
        const relativePath = normalizeManagedPath(file.relativePath);
        desired.add(relativePath);
        const destination = join(root, ...relativePath.split('/'));
        mkdirSync(dirname(destination), { recursive: true });
        if (typeof file.content === 'string') {
            writeFileSync(destination, file.content, 'utf8');
        } else {
            copyFileSync(file.source, destination);
        }
    }

    for (const file of walkFiles(root)) {
        const relativePath = toPosix(relative(root, file));
        if (relativePath === '.gitkeep'
            || desired.has(relativePath)
            || isMetaForDesiredPath(relativePath, desired)) {
            continue;
        }
        unlinkSync(file);
    }
}

function assertManagedFiles(root, files) {
    if (!existsSync(root) || !statSync(root).isDirectory()) {
        fail(
            `FairyGUI generated directory does not exist: ${root}. `
            + 'Run npm run fairy:sync.',
        );
    }
    const desired = new Set();
    for (const file of files) {
        const relativePath = normalizeManagedPath(file.relativePath);
        desired.add(relativePath);
        const destination = join(root, ...relativePath.split('/'));
        if (!existsSync(destination) || !statSync(destination).isFile()) {
            fail(
                `FairyGUI generated file is missing: ${destination}. `
                + 'Run npm run fairy:sync.',
            );
        }
        const expected = typeof file.content === 'string'
            ? Buffer.from(file.content, 'utf8')
            : readFileSync(file.source);
        if (!readFileSync(destination).equals(expected)) {
            fail(
                `FairyGUI generated file is stale: ${destination}. `
                + 'Run npm run fairy:sync.',
            );
        }
    }

    for (const file of walkFiles(root)) {
        const relativePath = toPosix(relative(root, file));
        if (relativePath === '.gitkeep'
            || desired.has(relativePath)
            || isMetaForDesiredPath(relativePath, desired)) {
            continue;
        }
        fail(
            `Unexpected stale FairyGUI generated file: ${file}. `
            + 'Run npm run fairy:sync.',
        );
    }
}

function normalizeManagedPath(path) {
    const normalized = toPosix(path).replace(/^\.\/+/u, '');
    if (!normalized
        || normalized === '..'
        || normalized.startsWith('../')
        || normalized.includes('/../')) {
        fail(`Managed FairyGUI output path escapes its root: ${path}`);
    }
    return normalized;
}

function isMetaForDesiredPath(path, desired) {
    if (!path.endsWith('.meta')) {
        return false;
    }
    const owner = path.slice(0, -'.meta'.length);
    if (desired.has(owner)) {
        return true;
    }
    for (const desiredPath of desired) {
        if (desiredPath.startsWith(`${owner}/`)) {
            return true;
        }
    }
    return false;
}

function validateDependencyClosure(packages) {
    const byId = new Map();
    const byLocation = new Map(
        packages.map((pkg) => [packageLocation(pkg), pkg]),
    );
    for (const pkg of packages) {
        const duplicate = byId.get(pkg.id);
        if (duplicate) {
            fail(
                `Duplicate FairyGUI package id "${pkg.id}": `
                + `${duplicate.path} and ${pkg.path}`,
            );
        }
        byId.set(pkg.id, pkg);
    }

    for (const pkg of packages) {
        for (const dependency of pkg.dependencies) {
            const expectedPath = dependencyPath(pkg, dependency.name);
            const target = byLocation.get(expectedPath);
            if (!target) {
                fail(
                    `Package "${pkg.name}" requires missing dependency `
                    + `"${dependency.name}" at "${expectedPath}.bin".`,
                );
            }
            if (target.id !== dependency.id) {
                fail(
                    `Dependency id mismatch for "${pkg.name}" -> `
                    + `"${dependency.name}": expected "${dependency.id}", `
                    + `received "${target.id}".`,
                );
            }
        }
    }
    assertNoCycles(packages, byId);
}

function validateUniquePackageNames(packages) {
    const names = new Map();
    for (const pkg of packages) {
        const existing = names.get(pkg.name);
        if (existing) {
            fail(
                `FairyGUI Package name "${pkg.name}" is duplicated at `
                + `"${existing.path}" and "${pkg.path}". Package names must be `
                + 'unique for the generated FAIRY catalog.',
            );
        }
        names.set(pkg.name, pkg);
    }
}

function validateUniqueFairyRouteIds(packages) {
    const routes = new Map();
    for (const pkg of packages) {
        for (const component of pkg.components) {
            const existing = routes.get(component.routeId);
            if (existing) {
                fail(
                    `Generated FairyGUI route id "${component.routeId}" collides: `
                    + `"${existing}" and "${pkg.name}/${component.name}". Rename `
                    + 'one Package or exported Component.',
                );
            }
            routes.set(
                component.routeId,
                `${pkg.name}/${component.name}`,
            );
        }
    }
}

function assertNoCycles(packages, byId) {
    const visiting = new Set();
    const visited = new Set();
    const visit = (pkg, chain) => {
        if (visiting.has(pkg.id)) {
            fail(`Circular FairyGUI dependency: ${[...chain, pkg.name].join(' -> ')}`);
        }
        if (visited.has(pkg.id)) {
            return;
        }
        visiting.add(pkg.id);
        for (const dependency of pkg.dependencies) {
            visit(byId.get(dependency.id), [...chain, pkg.name]);
        }
        visiting.delete(pkg.id);
        visited.add(pkg.id);
    };
    for (const pkg of packages) {
        visit(pkg, []);
    }
}

function loadGeneratedBindings(packages, root) {
    const result = new Map();
    for (const pkg of packages) {
        if (pkg.components.length === 0) {
            continue;
        }
        const packageRoot = join(root, ...pkg.path.split('/'));
        if (!existsSync(packageRoot) || !statSync(packageRoot).isDirectory()) {
            fail(
                `Package "${pkg.name}" has no synchronized generated code at `
                + `${packageRoot}. Run npm run fairy:sync.`,
            );
        }
        const files = walkFiles(packageRoot)
            .filter((file) => extname(file) === '.ts')
            .sort()
            .map((file) => ({
                content: readFileSync(file, 'utf8'),
                relativePath: toPosix(relative(root, file)),
            }));
        result.set(pkg.id, parseGeneratedBinding(pkg, files, packageRoot));
    }
    return result;
}

function parseGeneratedBinding(pkg, files, location) {
    const generatedComponents = new Map();
    const binderCandidates = [];
    for (const file of files) {
        const classMatch = file.content.match(
            /export\s+default\s+class\s+([A-Za-z_$][\w$]*)\s+extends\s+fgui\.[A-Za-z_$][\w$]*/u,
        );
        const urlMatch = file.content.match(
            /static\s+URL\s*:\s*string\s*=\s*["']([^"']+)["']/u,
        );
        const createMatch = file.content.match(
            /fgui\.UIPackage\.createObject\(\s*["']([^"']+)["']\s*,\s*["']([^"']+)["']\s*\)/u,
        );
        if (classMatch && urlMatch && createMatch) {
            if (createMatch[1] !== pkg.name) {
                fail(
                    `Generated class "${classMatch[1]}" creates package `
                    + `"${createMatch[1]}" instead of "${pkg.name}" in ${location}.`,
                );
            }
            if (generatedComponents.has(createMatch[2])) {
                fail(
                    `Duplicate generated component "${pkg.name}/`
                    + `${createMatch[2]}" in ${location}.`,
                );
            }
            generatedComponents.set(createMatch[2], {
                className: classMatch[1],
                componentName: createMatch[2],
                relativePath: file.relativePath,
                url: urlMatch[1],
            });
        }

        if (/fgui\.UIObjectFactory\.setExtension/u.test(file.content)) {
            const binderClass = file.content.match(
                /export\s+default\s+class\s+([A-Za-z_$][\w$]*Binder)\b/u,
            );
            if (!binderClass) {
                fail(`Cannot find Binder class declaration in ${file.relativePath}.`);
            }
            const registrations = new Set();
            const expression =
                /setExtension\(\s*([A-Za-z_$][\w$]*)\.URL\s*,\s*\1\s*\)/gu;
            for (const match of file.content.matchAll(expression)) {
                registrations.add(match[1]);
            }
            binderCandidates.push({
                className: binderClass[1],
                registrations,
                relativePath: file.relativePath,
            });
        }
    }

    if (binderCandidates.length !== 1) {
        fail(
            `Package "${pkg.name}" must contain exactly one generated Binder; `
            + `received ${binderCandidates.length} in ${location}.`,
        );
    }
    const binder = binderCandidates[0];
    for (const component of pkg.components) {
        const generated = generatedComponents.get(component.name);
        if (!generated) {
            fail(
                `FairyGUI component "${pkg.name}/${component.name}" exists in `
                + '.bin but has no generated UI class.',
            );
        }
        if (generated.url !== component.url) {
            fail(
                `Generated URL mismatch for "${pkg.name}/${component.name}": `
                + `expected "${component.url}", received "${generated.url}".`,
            );
        }
        if (!binder.registrations.has(generated.className)) {
            fail(
                `Binder "${binder.className}" does not register generated class `
                + `"${generated.className}".`,
            );
        }
    }
    return {
        binder,
        components: generatedComponents,
    };
}

function createFairyCatalog(packages, bindings) {
    const packageIndexById = new Map(
        packages.map((pkg, index) => [pkg.id, index]),
    );
    const imports = [
        'import {',
        '    bindFairyOnce,',
        '    defineFairyScreen,',
        "} from '../../presentation/fairy/FairyScreen';",
        'import {',
        '    defineFairyPackage,',
        "} from '../../presentation/fairy/FairyPackageService';",
    ];

    for (let packageIndex = 0; packageIndex < packages.length; packageIndex += 1) {
        const binding = bindings.get(packages[packageIndex].id);
        if (!binding) {
            continue;
        }
        imports.push(
            `import BINDER_${packageIndex} from `
            + `${JSON.stringify(toGeneratedImport(binding.binder.relativePath))};`,
        );
        let componentIndex = 0;
        for (const component of packages[packageIndex].components) {
            const generated = binding.components.get(component.name);
            imports.push(
                `import COMPONENT_${packageIndex}_${componentIndex} from `
                + `${JSON.stringify(toGeneratedImport(generated.relativePath))};`,
            );
            componentIndex += 1;
        }
    }

    const residentPackages = new Set(syncConfig.residentPackages ?? []);
    const definitions = [];
    for (let packageIndex = 0; packageIndex < packages.length; packageIndex += 1) {
        const pkg = packages[packageIndex];
        const resident = residentPackages.has(pkg.name)
            || residentPackages.has(pkg.path);
        definitions.push(
            `const PACKAGE_${packageIndex} = defineFairyPackage({`,
            `    id: ${JSON.stringify(`fairy:generated:${pkg.id}`)},`,
            "    bundle: 'fairy-ui',",
            `    path: ${JSON.stringify(pkg.path)},`,
            ...(resident ? ['    resident: true,'] : []),
            '});',
            '',
        );
    }
    for (let packageIndex = 0; packageIndex < packages.length; packageIndex += 1) {
        const pkg = packages[packageIndex];
        const dependencyBinders = pkg.dependencies.map((dependency) => {
            const dependencyIndex = packageIndexById.get(dependency.id);
            if (dependencyIndex === undefined) {
                fail(
                    `Cannot generate Binder closure for missing package `
                    + `"${dependency.name}" (${dependency.id}).`,
                );
            }
            return `    BIND_${dependencyIndex}();`;
        });
        const ownBinder = bindings.has(pkg.id)
            ? [`    BINDER_${packageIndex}.bindAll();`]
            : [];
        definitions.push(
            `const BIND_${packageIndex} = bindFairyOnce(() => {`,
            ...dependencyBinders,
            ...ownBinder,
            '});',
            '',
        );
    }

    const catalogLines = ['export const FAIRY = {'];
    const indexLines = ['export const FAIRY_SCREEN_INDEX = {'];
    for (let packageIndex = 0; packageIndex < packages.length; packageIndex += 1) {
        const pkg = packages[packageIndex];
        const binding = bindings.get(pkg.id);
        catalogLines.push(`    ${JSON.stringify(pkg.name)}: {`);
        let componentIndex = 0;
        for (const component of pkg.components) {
            const generated = binding?.components.get(component.name);
            catalogLines.push(
                `        ${JSON.stringify(component.name)}: defineFairyScreen({`,
                `            package: PACKAGE_${packageIndex},`,
                `            packageId: ${JSON.stringify(pkg.id)},`,
                `            packageName: ${JSON.stringify(pkg.name)},`,
                `            componentName: ${JSON.stringify(component.name)},`,
                `            routeId: ${JSON.stringify(component.routeId)},`,
                `            url: ${JSON.stringify(component.url)},`,
            );
            if (generated) {
                catalogLines.push(
                    `            componentClass: COMPONENT_${packageIndex}_${componentIndex},`,
                );
            }
            catalogLines.push(
                `            bind: BIND_${packageIndex},`,
                '        }),',
            );
            indexLines.push(
                `    ${JSON.stringify(`${pkg.id}/${component.name}`)}: `
                + `FAIRY[${JSON.stringify(pkg.name)}]`
                + `[${JSON.stringify(component.name)}],`,
            );
            componentIndex += 1;
        }
        catalogLines.push('    },');
    }
    catalogLines.push('} as const;', '');
    indexLines.push('} as const;', '');

    return [
        '// This file is generated by tools/sync-fairygui.mjs. Do not edit.',
        '',
        ...imports,
        '',
        ...definitions,
        ...catalogLines,
        ...indexLines,
        'export type FairyCatalog = typeof FAIRY;',
        '',
    ].join('\n');
}

const NATIVE_ASSET_TYPE_BY_EXTENSION = new Map([
    ['.prefab', { type: 'Prefab', route: true }],
    ['.mp3', { type: 'AudioClip' }],
    ['.wav', { type: 'AudioClip' }],
    ['.ogg', { type: 'AudioClip' }],
    ['.json', { type: 'JsonAsset' }],
    ['.txt', { type: 'TextAsset' }],
    ['.bin', { type: 'BufferAsset' }],
    ['.png', { type: 'SpriteFrame', suffix: '/spriteFrame' }],
    ['.jpg', { type: 'SpriteFrame', suffix: '/spriteFrame' }],
    ['.jpeg', { type: 'SpriteFrame', suffix: '/spriteFrame' }],
    ['.webp', { type: 'SpriteFrame', suffix: '/spriteFrame' }],
]);

function loadNativeAssets(bundlesRoot) {
    if (!existsSync(bundlesRoot)) {
        return [];
    }
    const assets = [];
    for (const entry of readdirSync(bundlesRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) {
            continue;
        }
        const directory = join(bundlesRoot, entry.name);
        const metaPath = `${directory}.meta`;
        if (!existsSync(metaPath)) {
            continue;
        }
        let meta;
        try {
            meta = JSON.parse(readFileSync(metaPath, 'utf8'));
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            fail(`Invalid Creator Bundle meta "${metaPath}": ${reason}`);
        }
        if (meta?.userData?.isBundle !== true) {
            continue;
        }
        const bundle = typeof meta.userData.bundleName === 'string'
            && meta.userData.bundleName.trim()
            ? meta.userData.bundleName
            : entry.name;
        if (bundle === 'fairy-ui') {
            continue;
        }
        for (const file of walkFiles(directory)) {
            const extension = extname(file).toLocaleLowerCase('en-US');
            const mapping = NATIVE_ASSET_TYPE_BY_EXTENSION.get(extension);
            if (!mapping) {
                continue;
            }
            const sourcePath = toPosix(relative(directory, file));
            const pathWithoutExtension = sourcePath.slice(
                0,
                sourcePath.length - extension.length,
            );
            assets.push({
                bundle,
                sourcePath,
                path: `${pathWithoutExtension}${mapping.suffix ?? ''}`,
                catalogPath: pathWithoutExtension,
                type: mapping.type,
                routeId: mapping.route
                    ? createNativePrefabRouteId(bundle, pathWithoutExtension)
                    : undefined,
            });
        }
    }
    return assets.sort((left, right) => (
        `${left.bundle}/${left.catalogPath}`
            .localeCompare(
                `${right.bundle}/${right.catalogPath}`,
                'zh-CN',
            )
    ));
}

function createNativeAssetCatalog(assets) {
    if (assets.length === 0) {
        return [
            '// This file is generated by tools/sync-fairygui.mjs. Do not edit.',
            '',
            'export const NATIVE = {} as const;',
            '',
            'export type NativeAssetCatalog = typeof NATIVE;',
            '',
        ].join('\n');
    }

    const types = Array.from(new Set(assets.map((asset) => asset.type))).sort();
    const needsRoute = assets.some((asset) => asset.routeId);
    const root = { children: new Map() };
    for (const asset of assets) {
        const segments = [
            asset.bundle,
            ...asset.catalogPath.split('/'),
        ].map(toCatalogSegment);
        let current = root;
        for (let index = 0; index < segments.length; index += 1) {
            const segment = segments[index];
            const leaf = index === segments.length - 1;
            const existing = current.children.get(segment);
            if (leaf) {
                if (existing) {
                    fail(
                        `Native asset catalog key collision at "`
                        + `${segments.join('.')}": ${asset.sourcePath}.`,
                    );
                }
                current.children.set(segment, { asset });
                continue;
            }
            if (existing?.asset) {
                fail(
                    `Native asset catalog path collides with an asset at "`
                    + `${segments.slice(0, index + 1).join('.')}".`,
                );
            }
            const next = existing ?? { children: new Map() };
            current.children.set(segment, next);
            current = next;
        }
    }

    const lines = [
        '// This file is generated by tools/sync-fairygui.mjs. Do not edit.',
        '',
        'import {',
        ...types.map((type) => `    ${type},`),
        "} from 'cc';",
        'import {',
        '    assetKey,',
        ...(needsRoute ? ['    routedAssetKey,'] : []),
        "} from '../core/assets/AssetTypes';",
        '',
        `export const NATIVE = ${renderNativeCatalogNode(root, 0)} as const;`,
        '',
        'export type NativeAssetCatalog = typeof NATIVE;',
        '',
    ];
    return lines.join('\n');
}

function renderNativeCatalogNode(node, depth) {
    const indent = '    '.repeat(depth);
    const childIndent = '    '.repeat(depth + 1);
    const lines = ['{'];
    for (const [name, child] of node.children) {
        if (child.asset) {
            const asset = child.asset;
            const key = `assetKey(${JSON.stringify(asset.bundle)}, `
                + `${JSON.stringify(asset.path)}, ${asset.type})`;
            const expression = asset.routeId
                ? `routedAssetKey(${key}, ${JSON.stringify(asset.routeId)})`
                : key;
            lines.push(
                `${childIndent}${JSON.stringify(name)}: ${expression},`,
            );
        } else {
            const nested = renderNativeCatalogNode(child, depth + 1);
            lines.push(
                `${childIndent}${JSON.stringify(name)}: ${nested},`,
            );
        }
    }
    lines.push(`${indent}}`);
    return lines.join('\n');
}

function toCatalogSegment(value) {
    const normalized = toRouteSegment(value);
    const result = normalized
        .split('-')
        .filter(Boolean)
        .map((segment) => (
            segment.charAt(0).toLocaleUpperCase('en-US') + segment.slice(1)
        ))
        .join('');
    return /^\p{N}/u.test(result) ? `_${result}` : result;
}

function createNativePrefabRouteId(bundle, path) {
    return [
        'ui',
        'native',
        toRouteSegment(bundle),
        ...path.split('/').map(toRouteSegment),
    ].join('/');
}

function loadScenes(assetsRoot) {
    const scenes = walkFiles(assetsRoot)
        .filter((file) => extname(file) === '.scene')
        .map((file) => {
            const sceneName = basename(file, '.scene');
            const bundle = findOwningBundle(file, assetsRoot);
            return {
                id: `scene/${toRouteSegment(sceneName)}`,
                sceneName,
                bundle,
                path: toPosix(relative(assetsRoot, file)),
            };
        })
        .sort((left, right) => left.path.localeCompare(right.path, 'zh-CN'));

    const names = new Map();
    const ids = new Map();
    for (const scene of scenes) {
        const sameName = names.get(scene.sceneName);
        if (sameName) {
            fail(
                `Creator Scene name "${scene.sceneName}" is duplicated at `
                + `"${sameName.path}" and "${scene.path}". Scene names must be `
                + 'unique because director.loadScene resolves them by name.',
            );
        }
        const sameId = ids.get(scene.id);
        if (sameId) {
            fail(
                `Generated Scene route id "${scene.id}" collides: `
                + `"${sameId.path}" and "${scene.path}". Rename one Scene.`,
            );
        }
        names.set(scene.sceneName, scene);
        ids.set(scene.id, scene);
    }
    return scenes;
}

function findOwningBundle(file, assetsRoot) {
    let directory = dirname(file);
    while (directory !== assetsRoot) {
        const metaPath = `${directory}.meta`;
        if (existsSync(metaPath)) {
            let meta;
            try {
                meta = JSON.parse(readFileSync(metaPath, 'utf8'));
            } catch (error) {
                const reason = error instanceof Error
                    ? error.message
                    : String(error);
                fail(`Invalid Creator directory meta "${metaPath}": ${reason}`);
            }
            if (meta?.userData?.isBundle === true) {
                const bundleName = meta.userData.bundleName;
                return typeof bundleName === 'string' && bundleName.trim()
                    ? bundleName
                    : basename(directory);
            }
        }
        const parent = dirname(directory);
        if (parent === directory) {
            break;
        }
        directory = parent;
    }
    return undefined;
}

function createSceneCatalog(scenes) {
    const lines = [
        '// This file is generated by tools/sync-fairygui.mjs. Do not edit.',
        '',
        'export const SCENE = {',
    ];
    for (const scene of scenes) {
        lines.push(
            `    ${JSON.stringify(scene.sceneName)}: {`,
            `        id: ${JSON.stringify(scene.id)},`,
            `        sceneName: ${JSON.stringify(scene.sceneName)},`,
        );
        if (scene.bundle) {
            lines.push(`        bundle: ${JSON.stringify(scene.bundle)},`);
        }
        lines.push('    },');
    }
    lines.push(
        '} as const;',
        '',
        'export const SCENE_ROUTES = [',
    );
    for (const scene of scenes) {
        lines.push(`    SCENE[${JSON.stringify(scene.sceneName)}],`);
    }
    lines.push(
        '] as const;',
        '',
        'export type SceneCatalog = typeof SCENE;',
        'export type SceneId = SceneCatalog[keyof SceneCatalog][\'id\'];',
        '',
    );
    return lines.join('\n');
}

function toGeneratedImport(relativePath) {
    return `./code/${toPosix(relativePath).replace(/\.ts$/u, '')}`;
}

function createEditorCatalog(packages) {
    const catalogPackages = packages.map((pkg) => {
        const packageDirectory = dirname(pkg.path);
        const inPackageDirectory = (name) => toPosix(
            packageDirectory === '.'
                ? name
                : join(packageDirectory, name),
        );
        return {
            id: pkg.id,
            name: pkg.name,
            path: pkg.path,
            dependencies: pkg.dependencies,
            components: pkg.components.map((component) => component.name),
            assets: [
                `${pkg.path}.bin`,
                ...pkg.artifacts.map(inPackageDirectory),
            ],
        };
    });
    const revision = createHash('sha256')
        .update(JSON.stringify(catalogPackages))
        .digest('hex')
        .slice(0, 16);
    return `${JSON.stringify({
        schemaVersion: 1,
        revision,
        bundle: 'fairy-ui',
        packages: catalogPackages,
    }, null, 2)}\n`;
}

function assertGeneratedFile(path, expected) {
    if (!existsSync(path)) {
        fail(`Generated catalog does not exist: ${path}`);
    }
    if (readFileSync(path, 'utf8') !== expected) {
        fail(
            `FairyGUI generated catalog is stale: ${path}. `
            + 'Run npm run fairy:sync.',
        );
    }
}

function dependencyPath(pkg, dependencyName) {
    const slash = pkg.path.lastIndexOf('/');
    return `${slash >= 0 ? pkg.path.slice(0, slash + 1) : ''}${dependencyName}`;
}

function packageLocation(pkg) {
    return pkg.path;
}

function walkFiles(root) {
    const result = [];
    const visit = (directory) => {
        for (const entry of readdirSync(directory, { withFileTypes: true })) {
            const path = join(directory, entry.name);
            if (entry.isDirectory()) {
                visit(path);
            } else {
                result.push(path);
            }
        }
    };
    visit(root);
    return result;
}

function countDependencies(packages) {
    return packages.reduce(
        (total, pkg) => total + pkg.dependencies.length,
        0,
    );
}

function countGeneratedComponents(bindings) {
    let count = 0;
    for (const binding of bindings.values()) {
        count += binding.components.size;
    }
    return count;
}

function createFairyRouteId(packageName, componentName) {
    const packageSegment = toRouteSegment(packageName);
    const componentSegment = toRouteSegment(componentName);
    return packageSegment === componentSegment
        ? `ui/${componentSegment}`
        : `ui/${packageSegment}/${componentSegment}`;
}

function toRouteSegment(value) {
    const segment = value
        .normalize('NFKC')
        .replace(/([A-Z]+)([A-Z][a-z])/gu, '$1-$2')
        .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1-$2')
        .replace(/[\s_]+/gu, '-')
        .replace(/[^\p{L}\p{N}-]+/gu, '-')
        .replace(/-+/gu, '-')
        .replace(/^-|-$/gu, '')
        .toLocaleLowerCase('en-US');
    if (!segment) {
        fail(`Cannot generate a route id from "${value}".`);
    }
    return segment;
}

function readSyncConfig(root) {
    const path = join(root, 'fairygui.config.json');
    if (!existsSync(path)) {
        fail(`Missing FairyGUI configuration: ${path}`);
    }
    let config;
    try {
        config = JSON.parse(readFileSync(path, 'utf8'));
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        fail(`Invalid FairyGUI configuration "${path}": ${reason}`);
    }
    if (config.schemaVersion !== 2) {
        fail('fairygui.config.json schemaVersion must be 2.');
    }
    if (typeof config.source !== 'string' || !config.source.trim()) {
        fail('fairygui.config.json must contain a non-empty source.');
    }
    if (!Array.isArray(config.entries)
        || config.entries.some((entry) => (
            typeof entry !== 'string' || !entry.trim()
        ))) {
        fail('fairygui.config.json entries must be non-empty strings.');
    }
    const residentPackages = Array.isArray(config.residentPackages)
        ? config.residentPackages
        : [];
    if (residentPackages.some((entry) => (
        typeof entry !== 'string' || !entry.trim()
    ))) {
        fail('fairygui.config.json residentPackages must be non-empty strings.');
    }
    return {
        source: config.source,
        entries: config.entries,
        residentPackages: residentPackages.map((entry) => entry.trim()),
    };
}

function parseArguments(args) {
    let check = false;
    let generatedOnly = false;
    let source;
    const namedEntries = [];
    const positional = [];
    for (let index = 0; index < args.length; index += 1) {
        const argument = args[index];
        if (argument === '--check') {
            check = true;
        } else if (argument === '--check-generated') {
            check = true;
            generatedOnly = true;
        } else if (argument === '--source' || argument === '--entry') {
            const value = args[index + 1];
            if (!value || value.startsWith('--')) {
                fail(`Argument "${argument}" requires a value.`);
            }
            if (argument === '--source') {
                source = value;
            } else {
                namedEntries.push(value);
            }
            index += 1;
        } else if (argument.startsWith('--')) {
            fail(`Unknown argument "${argument}".`);
        } else {
            positional.push(argument);
        }
    }

    source ??= positional.shift();
    return {
        checkOnly: check,
        generatedOnly,
        source,
        entries: [...namedEntries, ...positional],
    };
}

function toPosix(path) {
    return path.replaceAll('\\', '/');
}

function fail(message) {
    throw new Error(message);
}

class BinaryReader {
    position = 0;
    stringTable = [];

    constructor(buffer) {
        this.buffer = buffer;
    }

    skip(count) {
        this.position += count;
    }

    readByte() {
        const value = this.buffer.readUInt8(this.position);
        this.position += 1;
        return value;
    }

    readShort() {
        const value = this.buffer.readInt16BE(this.position);
        this.position += 2;
        return value;
    }

    readUshort() {
        const value = this.buffer.readUInt16BE(this.position);
        this.position += 2;
        return value;
    }

    readInt() {
        const value = this.buffer.readInt32BE(this.position);
        this.position += 4;
        return value;
    }

    readUint() {
        const value = this.buffer.readUInt32BE(this.position);
        this.position += 4;
        return value;
    }

    readString(length = this.readUshort()) {
        const value = this.buffer.toString(
            'utf8',
            this.position,
            this.position + length,
        );
        this.position += length;
        return value;
    }

    readS() {
        const index = this.readUshort();
        if (index === 65534) {
            return null;
        }
        if (index === 65533) {
            return '';
        }
        return this.stringTable[index];
    }

    seek(indexTablePosition, blockIndex) {
        const previous = this.position;
        this.position = indexTablePosition;
        const segmentCount = this.readByte();
        if (blockIndex >= segmentCount) {
            this.position = previous;
            return false;
        }
        const useShort = this.readByte() === 1;
        this.position += blockIndex * (useShort ? 2 : 4);
        const offset = useShort ? this.readUshort() : this.readUint();
        if (offset === 0) {
            this.position = previous;
            return false;
        }
        this.position = indexTablePosition + offset;
        return true;
    }
}

main();
