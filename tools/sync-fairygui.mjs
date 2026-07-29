import {
    copyFileSync,
    existsSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    statSync,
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
const sourceArg = cli.source;
const entries = cli.entries;
const projectRoot = process.cwd();
const bundleRoot = join(projectRoot, 'assets', 'bundles', 'fairy-ui');
const declarationRoot = join(
    projectRoot,
    'assets',
    'app',
    'scripts',
    'generated',
    'fairy',
    'editor',
);
const packageCatalogPath = join(
    projectRoot,
    'assets',
    'app',
    'scripts',
    'generated',
    'fairy',
    'FairyPackageCatalog.generated.ts',
);
const screenCatalogPath = join(
    projectRoot,
    'assets',
    'app',
    'scripts',
    'generated',
    'fairy',
    'FairyScreenCatalog.generated.ts',
);
const editorCatalogPath = join(
    projectRoot,
    'fairygui.editor.generated.json',
);

function main() {
    if (!checkOnly) {
        if (!sourceArg) {
            fail(
                'Missing FairyGUI Publish directory. Use positional arguments, '
                + 'for example: npm run fairy:sync -- "F:/game/Publish" "登录".',
            );
        }
        syncFromPublish(resolve(sourceArg));
    }

    const packages = loadPackages(bundleRoot);
    validateDependencyClosure(packages);
    validateDeclarations(packages, declarationRoot);
    const packageCatalog = createPackageCatalog(packages);
    const screenCatalog = createScreenCatalog(packages);
    const editorCatalog = createEditorCatalog(packages);

    if (checkOnly) {
        assertGeneratedFile(packageCatalogPath, packageCatalog);
        assertGeneratedFile(screenCatalogPath, screenCatalog);
        assertGeneratedFile(editorCatalogPath, editorCatalog);
    } else {
        mkdirSync(dirname(packageCatalogPath), { recursive: true });
        writeFileSync(packageCatalogPath, packageCatalog, 'utf8');
        writeFileSync(screenCatalogPath, screenCatalog, 'utf8');
        writeFileSync(editorCatalogPath, editorCatalog, 'utf8');
    }

    console.log(
        `FairyGUI ${checkOnly ? 'validation' : 'sync'} passed: `
        + `${packages.length} packages, ${countDependencies(packages)} dependency edges.`,
    );
}

function syncFromPublish(publishRoot) {
    const sourceBundle = resolveSourceBundle(publishRoot);
    const sourceDeclarations = resolveSourceDeclarations(publishRoot);
    const sourcePackages = loadPackages(sourceBundle);
    const selected = selectPackageClosure(sourcePackages, entries);
    validateDependencyClosure(selected);

    mkdirSync(bundleRoot, { recursive: true });
    for (const pkg of selected) {
        copyPackageArtifacts(pkg, sourceBundle, bundleRoot);
    }

    mkdirSync(declarationRoot, { recursive: true });
    const declarationFiles = readdirSync(sourceDeclarations)
        .filter((name) => (
            /^GComponentGen_.*\.d\.ts$/u.test(name)
            || /^FairyGUIGen_.*\.d\.ts$/u.test(name)
        ))
        .sort();
    if (declarationFiles.length === 0) {
        fail(`No FairyGUI declaration files found in ${sourceDeclarations}`);
    }
    for (const name of declarationFiles) {
        copyFileSync(
            join(sourceDeclarations, name),
            join(declarationRoot, name),
        );
    }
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

function resolveSourceDeclarations(publishRoot) {
    const candidates = [
        join(publishRoot, 'assets', 'script', 'declare'),
        join(publishRoot, 'script', 'declare'),
    ];
    const result = candidates.find((candidate) => (
        existsSync(candidate) && statSync(candidate).isDirectory()
    ));
    if (!result) {
        fail(`Cannot find FairyGUI declaration directory under ${publishRoot}`);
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
            reader.readS();
            const itemName = reader.readS();
            reader.readS();
            const artifact = reader.readS();
            const exported = reader.readByte() === 1;
            if (type === 3 && exported && itemName) {
                components.push(itemName);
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
        components: Array.from(new Set(components)).sort(
            (left, right) => left.localeCompare(right, 'zh-CN'),
        ),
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

function copyPackageArtifacts(pkg, sourceRoot, destinationRoot) {
    const sourceDirectory = dirname(pkg.file);
    const packageFileName = basename(pkg.file, '.bin');
    const relativeDirectory = relative(sourceRoot, sourceDirectory);
    const destinationDirectory = join(destinationRoot, relativeDirectory);
    mkdirSync(destinationDirectory, { recursive: true });

    const artifacts = [`${packageFileName}.bin`, ...pkg.artifacts];
    for (const artifact of artifacts) {
        const source = join(sourceDirectory, artifact);
        if (!existsSync(source)) {
            fail(`Package "${pkg.name}" references missing artifact "${source}".`);
        }
        copyFileSync(
            source,
            join(destinationDirectory, artifact),
        );
    }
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

function createPackageCatalog(packages) {
    const packageLines = packages.map((pkg) => (
        `    ${JSON.stringify(pkg.name)}: {\n`
        + `        id: ${JSON.stringify(pkg.id)},\n`
        + `        path: ${JSON.stringify(pkg.path)},\n`
        + `        dependencies: ${JSON.stringify(pkg.dependencies)},\n`
        + '    },'
    ));
    return [
        '// This file is generated by tools/sync-fairygui.mjs. Do not edit.',
        '',
        'export const FAIRY_PACKAGE_CATALOG = {',
        ...packageLines,
        '} as const;',
        '',
        'export type FairyPackageName = keyof typeof FAIRY_PACKAGE_CATALOG;',
        '',
    ].join('\n');
}

function createScreenCatalog(packages) {
    const screens = packages.flatMap((pkg) => (
        pkg.components.map((componentName) => ({
            url: `ui://${pkg.name}/${componentName}`,
            packageId: pkg.id,
            packageName: pkg.name,
            packagePath: pkg.path,
            componentName,
        }))
    )).sort((left, right) => left.url.localeCompare(right.url, 'zh-CN'));
    const screenLines = screens.map((screen) => (
        `    ${JSON.stringify(screen.url)}: {\n`
        + `        packageId: ${JSON.stringify(screen.packageId)},\n`
        + `        packageName: ${JSON.stringify(screen.packageName)},\n`
        + `        packagePath: ${JSON.stringify(screen.packagePath)},\n`
        + `        componentName: ${JSON.stringify(screen.componentName)},\n`
        + '    },'
    ));
    return [
        '// This file is generated by tools/sync-fairygui.mjs. Do not edit.',
        '',
        'export const FAIRY_SCREEN_CATALOG = {',
        ...screenLines,
        '} as const;',
        '',
        'export type FairyScreenUrl = keyof typeof FAIRY_SCREEN_CATALOG;',
        'export type FairyScreenDefinition<TUrl extends FairyScreenUrl> =',
        '    (typeof FAIRY_SCREEN_CATALOG)[TUrl];',
        '',
    ].join('\n');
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
            components: pkg.components,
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

function validateDeclarations(packages, directory) {
    const files = readdirSync(directory)
        .filter((name) => /^GComponentGen_.*\.d\.ts$/u.test(name));
    if (packages.length > 0 && files.length === 0) {
        fail(`No GComponentGen declaration found in ${directory}`);
    }
    const declaredUrls = new Set();
    const expression = /"ui:\/\/([^/"]+)\/([^"]+)"/gu;
    for (const file of files) {
        const content = readFileSync(join(directory, file), 'utf8');
        for (const match of content.matchAll(expression)) {
            declaredUrls.add(`ui://${match[1]}/${match[2]}`);
        }
    }
    for (const pkg of packages) {
        for (const component of pkg.components) {
            const url = `ui://${pkg.name}/${component}`;
            if (!declaredUrls.has(url)) {
                fail(
                    `FairyGUI component "${url}" exists in .bin but is missing `
                    + 'from GComponentGen declaration.',
                );
            }
        }
    }
}

function assertGeneratedFile(path, expected) {
    if (!existsSync(path)) {
        fail(`Generated catalog does not exist: ${path}`);
    }
    if (readFileSync(path, 'utf8') !== expected) {
        fail(
            `FairyGUI generated catalog is stale: ${path}. `
            + 'Run npm run fairy:sync with the Publish source.',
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

function parseArguments(args) {
    let check = false;
    let source;
    const namedEntries = [];
    const positional = [];
    for (let index = 0; index < args.length; index += 1) {
        const argument = args[index];
        if (argument === '--check') {
            check = true;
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
