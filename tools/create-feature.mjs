import {
    existsSync,
    mkdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from 'node:fs';
import { randomUUID } from 'node:crypto';
import {
    join,
    resolve,
} from 'node:path';
import { spawnSync } from 'node:child_process';

const projectRoot = process.cwd();
const argumentsList = process.argv.slice(2);
const dryRun = argumentsList.includes('--dry-run');
const optionNames = new Set(['--dry-run']);
const requestedName = (argumentsList
    .find((argument) => !argument.startsWith('--'))
    ?? argumentsList
        .find((argument) => /^--[A-Za-z0-9]/u.test(argument)
            && !optionNames.has(argument))
        ?.replace(/^-+/u, ''))
    ?.trim();
if (!requestedName) {
    throw new Error(
        'Missing feature name. Example: npm run feature:new -- Common/Dialog',
    );
}

const request = parseFairyRequest(requestedName);
const featureName = request.scaffoldName;
const symbol = toPascalCase(featureName);
const constant = `${toConstantCase(featureName)}_FEATURE`;
const uiConstant = `${toConstantCase(featureName)}_UI`;
const fairyScreen = findFairyScreen(request);
const target = resolve(
    projectRoot,
    'assets',
    'app',
    'scripts',
    'features',
    featureName,
);
const targetMeta = `${target}.meta`;

if (dryRun) {
    console.log(JSON.stringify({
        featureName,
        requestedName,
        symbol,
        constant,
        fairyScreen,
        target,
    }, null, 2));
    process.exit(0);
}

if (existsSync(target) || existsSync(targetMeta)) {
    throw new Error(`Feature already exists: ${target}`);
}

mkdirSync(target, { recursive: true });
try {
    const createdFiles = [
        join(target, `${symbol}Feature.ts`),
        join(target, 'index.ts'),
    ];
    if (fairyScreen) {
        const uiFile = join(target, `${symbol}UI.ts`);
        createdFiles.push(uiFile);
        writeText(
            uiFile,
            createFairyUIContractSource({
                symbol,
                uiConstant,
                screen: fairyScreen,
            }),
        );
    }
    writeText(
        join(target, `${symbol}Feature.ts`),
        fairyScreen
            ? createFairyFeatureSource({
                featureName,
                symbol,
                constant,
                uiConstant,
            })
            : createPlainFeatureSource({
                featureName,
                constant,
            }),
    );
    writeText(
        join(target, 'index.ts'),
        `export {\n`
        + `    ${constant} as default,\n`
        + `    ${constant},\n`
        + `} from './${symbol}Feature';\n`
        + (fairyScreen
            ? `export * from './${symbol}UI';\n`
            : ''),
    );
    writeMeta(
        targetMeta,
        {
            ver: '1.2.0',
            importer: 'directory',
            imported: true,
            uuid: randomUUID(),
            files: [],
            subMetas: {},
            userData: {},
        },
    );
    for (const file of createdFiles) {
        writeMeta(`${file}.meta`, typescriptMeta());
    }

    const generator = join(projectRoot, 'tools', 'generate-feature-catalog.mjs');
    const result = spawnSync(process.execPath, [generator], {
        cwd: projectRoot,
        encoding: 'utf8',
    });
    if (result.error || result.status !== 0) {
        throw result.error ?? new Error(
            [result.stdout, result.stderr].filter(Boolean).join('\n'),
        );
    }
    process.stdout.write(result.stdout);
    console.log(`Created Feature "${featureName}" at ${target}`);
} catch (error) {
    if (existsSync(target)) {
        rmSync(target, { recursive: true, force: true });
    }
    if (existsSync(targetMeta)) {
        rmSync(targetMeta, { force: true });
    }
    throw error;
}

function writeText(path, content) {
    writeFileSync(path, content, 'utf8');
}

function writeMeta(path, value) {
    writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function typescriptMeta() {
    return {
        ver: '4.0.24',
        importer: 'typescript',
        imported: true,
        uuid: randomUUID(),
        files: [],
        subMetas: {},
        userData: {},
    };
}

function createPlainFeatureSource({
    featureName,
    constant,
}) {
    return `import type { AppContext } from '../../bootstrap/AppContext';\n`
        + `import { defineFeatureInstaller } from '../../core/public';\n\n`
        + `export const ${constant} = defineFeatureInstaller<AppContext>({\n`
        + `    id: ${JSON.stringify(`feature/${featureName}`)},\n\n`
        + `    install(_context, _scope): void {\n`
        + `        // Register this Feature's contracts, routes and presenters here.\n`
        + `    },\n`
        + `});\n`;
}

function createFairyFeatureSource({
    featureName,
    symbol,
    constant,
    uiConstant,
}) {
    const hooksConstant = `${toConstantCase(featureName)}_HOOKS`;
    return `import type { AppContext } from '../../bootstrap/AppContext';\n`
        + `import { defineFeatureInstaller } from '../../core/public';\n`
        + `import {\n`
        + `    createFairyRoute,\n`
        + `    type FairyViewScope,\n`
        + `} from '../../presentation/fairy';\n`
        + `import {\n`
        + `    ${uiConstant},\n`
        + `    type ${symbol}Params,\n`
        + `    type ${symbol}View,\n`
        + `} from './${symbol}UI';\n\n`
        + `function onCreate(\n`
        + `    _view: ${symbol}View,\n`
        + `    _viewScope: FairyViewScope,\n`
        + `): void {\n`
        + `}\n\n`
        + `function onOpen(\n`
        + `    _view: ${symbol}View,\n`
        + `    _params: ${symbol}Params,\n`
        + `): void {\n`
        + `}\n\n`
        + `const ${hooksConstant} = Object.freeze({\n`
        + `    onCreate,\n`
        + `    onOpen,\n`
        + `});\n\n`
        + `export const ${constant} = defineFeatureInstaller<AppContext>({\n`
        + `    id: ${JSON.stringify(`feature/${featureName}`)},\n\n`
        + `    install(context, scope): void {\n`
        + `        context.ui.register(\n`
        + `            createFairyRoute(context.fairy, {\n`
        + `                ...${uiConstant},\n`
        + `                hooks: ${hooksConstant},\n`
        + `            }),\n`
        + `            scope,\n`
        + `        );\n`
        + `    },\n`
        + `});\n`;
}

function createFairyUIContractSource({
    symbol,
    uiConstant,
    screen,
}) {
    const generatedViewType = `Generated${symbol}View`;
    return `import { UILayer } from '../../core/public';\n`
        + `import type ${generatedViewType} from '../../generated/fairy/code/${screen.packageName}/UI_${screen.componentName}';\n`
        + `import { FAIRY } from '../../generated/fairy/FairyCatalog.generated';\n`
        + `import { defineFairyUIContract } from '../../presentation/fairy';\n\n`
        + `export type ${symbol}View = ${generatedViewType};\n\n`
        + `export interface ${symbol}Params {\n`
        + `}\n\n`
        + `export type ${symbol}Result = void;\n\n`
        + `export const ${uiConstant} = defineFairyUIContract<\n`
        + `    ${symbol}Params,\n`
        + `    ${symbol}Result,\n`
        + `    ${symbol}View\n`
        + `>({\n`
        + `    screen: FAIRY[${JSON.stringify(screen.packageName)}][${JSON.stringify(screen.componentName)}],\n`
        + `    layer: UILayer.Popup,\n`
        + `    mode: 'singleton',\n`
        + `    cache: 'instance',\n`
        + `    modal: true,\n`
        + `    layout: 'center',\n`
        + `});\n`;
}

function parseFairyRequest(value) {
    const normalized = value.replaceAll('\\', '/').trim();
    const parts = normalized
        .split('/')
        .map((part) => part.trim())
        .filter(Boolean);
    if (parts.length > 2) {
        throw new Error(
            `Invalid FairyGUI component reference "${value}". `
            + 'Use Component or Package/Component.',
        );
    }
    if (parts.length === 2) {
        return {
            packageName: toKebabCase(parts[0]),
            componentName: toKebabCase(parts[1]),
            scaffoldName: createScaffoldName(parts[0], parts[1]),
            exact: true,
        };
    }
    return {
        componentName: toKebabCase(parts[0]),
        scaffoldName: toKebabCase(parts[0]),
        exact: false,
    };
}

function findFairyScreen(request) {
    const catalogPath = resolve(
        projectRoot,
        'assets',
        'app',
        'scripts',
        'generated',
        'fairy',
        'FairyCatalog.generated.ts',
    );
    if (!existsSync(catalogPath)) {
        return undefined;
    }

    const content = readFileSync(catalogPath, 'utf8');
    const matches = [...content.matchAll(
        /defineFairyScreen\(\{\s*[\s\S]*?packageName:\s*"(?<packageName>[^"]+)"[\s\S]*?componentName:\s*"(?<componentName>[^"]+)"/gu,
    )]
        .map((match) => ({
            packageName: match.groups.packageName,
            componentName: match.groups.componentName,
        }))
        .filter((screen) => {
            const componentMatches = toKebabCase(screen.componentName)
                === request.componentName;
            if (!request.exact) {
                return componentMatches;
            }
            return componentMatches
                && toKebabCase(screen.packageName) === request.packageName;
        });

    if (matches.length > 1) {
        const candidates = matches
            .map((screen) => `${screen.packageName}/${screen.componentName}`)
            .join(', ');
        throw new Error(
            `Multiple FairyGUI components match "${request.componentName}": `
            + `${candidates}. Use Package/Component for an exact match.`,
        );
    }
    return matches[0];
}

function toKebabCase(value) {
    const result = value
        .normalize('NFKC')
        .replace(/([a-z0-9])([A-Z])/gu, '$1-$2')
        .replace(/[\s_]+/gu, '-')
        .replace(/[^A-Za-z0-9-]+/gu, '-')
        .replace(/-+/gu, '-')
        .replace(/^-|-$/gu, '')
        .toLocaleLowerCase('en-US');
    if (!result) {
        throw new Error(`Cannot derive a Feature name from "${value}".`);
    }
    return result;
}

function createScaffoldName(packageName, componentName) {
    const packagePart = toKebabCase(packageName);
    const componentPart = toKebabCase(componentName);
    if (packagePart === componentPart) {
        return componentPart;
    }
    return `${packagePart}-${componentPart}`;
}

function toPascalCase(value) {
    return value
        .split('-')
        .map((segment) => (
            segment.charAt(0).toLocaleUpperCase('en-US') + segment.slice(1)
        ))
        .join('');
}

function toConstantCase(value) {
    return value.replaceAll('-', '_').toLocaleUpperCase('en-US');
}
