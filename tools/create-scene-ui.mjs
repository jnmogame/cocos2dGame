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
        'Missing scene UI name. Example: npm run scene-ui:new -- MainMenu/MainMenu',
    );
}

const request = parseFairyRequest(requestedName);
const sceneUIName = request.scaffoldName;
const symbol = toPascalCase(sceneUIName);
const fairyScreen = findFairyScreen(request);
if (!fairyScreen) {
    throw new Error(
        `No generated FairyGUI component matches "${requestedName}". `
        + 'Run npm run fairy:sync first, or pass Component or Package/Component.',
    );
}

const target = resolve(
    projectRoot,
    'assets',
    'app',
    'scripts',
    'features',
    sceneUIName,
);
const targetMeta = `${target}.meta`;

if (dryRun) {
    console.log(JSON.stringify({
        sceneUIName,
        requestedName,
        symbol,
        fairyScreen,
        target,
    }, null, 2));
    process.exit(0);
}

if (existsSync(target) || existsSync(targetMeta)) {
    throw new Error(`Scene UI already exists: ${target}`);
}

mkdirSync(target, { recursive: true });
try {
    const files = [
        join(target, `${symbol}Controller.ts`),
        join(target, `${symbol}UI.ts`),
        join(target, 'index.ts'),
    ];
    writeText(
        join(target, `${symbol}UI.ts`),
        createSceneUITypeSource({ symbol, screen: fairyScreen }),
    );
    writeText(
        join(target, `${symbol}Controller.ts`),
        createSceneControllerSource({
            symbol,
            screen: fairyScreen,
        }),
    );
    writeText(
        join(target, 'index.ts'),
        `export * from './${symbol}Controller';\n`
        + `export * from './${symbol}UI';\n`,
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
    for (const file of files) {
        writeMeta(`${file}.meta`, typescriptMeta());
    }
    console.log(`Created Scene UI "${sceneUIName}" at ${target}`);
} catch (error) {
    if (existsSync(target)) {
        rmSync(target, { recursive: true, force: true });
    }
    if (existsSync(targetMeta)) {
        rmSync(targetMeta, { force: true });
    }
    throw error;
}

function createSceneUITypeSource({
    symbol,
    screen,
}) {
    const generatedViewType = `Generated${symbol}View`;
    return `import type ${generatedViewType} from '../../generated/fairy/code/${screen.packageName}/UI_${screen.componentName}';\n`
        + `import { FAIRY } from '../../generated/fairy/FairyCatalog.generated';\n\n`
        + `export const ${toConstantCase(symbol)}_SCREEN = FAIRY[${JSON.stringify(screen.packageName)}][${JSON.stringify(screen.componentName)}];\n`
        + `export type ${symbol}View = ${generatedViewType};\n`;
}

function createSceneControllerSource({
    symbol,
}) {
    const screenConstant = `${toConstantCase(symbol)}_SCREEN`;
    return `import {\n`
        + `    _decorator,\n`
        + `} from 'cc';\n`
        + `import type { AppContext } from '../../bootstrap/AppContext';\n`
        + `import { AppSceneController } from '../../bootstrap/AppSceneController';\n`
        + `import type { LifetimeScope } from '../../core/lifecycle/LifetimeScope';\n`
        + `import {\n`
        + `    FairySceneNode,\n`
        + `    FairyViewScope,\n`
        + `} from '../../presentation/fairy';\n`
        + `import {\n`
        + `    ${screenConstant},\n`
        + `    type ${symbol}View,\n`
        + `} from './${symbol}UI';\n\n`
        + `const {\n`
        + `    ccclass,\n`
        + `    property,\n`
        + `} = _decorator;\n\n`
        + `@ccclass('${symbol}Controller')\n`
        + `export class ${symbol}Controller extends AppSceneController {\n`
        + `    @property({\n`
        + `        type: FairySceneNode,\n`
        + `        displayName: '${symbol} Fairy Node',\n`
        + `        tooltip: 'Scene-authored FairySceneNode for ${symbol}.',\n`
        + `    })\n`
        + `    public fairyNode: FairySceneNode | null = null;\n\n`
        + `    public override initialize(\n`
        + `        context: AppContext,\n`
        + `        sceneScope: LifetimeScope,\n`
        + `    ): void {\n`
        + `        const fairyNode = this.resolveFairyNode();\n`
        + `        sceneScope.own(fairyNode.onReady(\n`
        + `            ${screenConstant},\n`
        + `            (view, viewScope) => {\n`
        + `                this.bind${symbol}(\n`
        + `                    context,\n`
        + `                    view,\n`
        + `                    new FairyViewScope(viewScope),\n`
        + `                );\n`
        + `            },\n`
        + `        ));\n`
        + `    }\n\n`
        + `    private bind${symbol}(\n`
        + `        _context: AppContext,\n`
        + `        _view: ${symbol}View,\n`
        + `        _viewScope: FairyViewScope,\n`
        + `    ): void {\n`
        + `    }\n\n`
        + `    private resolveFairyNode(): FairySceneNode {\n`
        + `        if (this.fairyNode) {\n`
        + `            return this.fairyNode;\n`
        + `        }\n`
        + `        const fairyNode = this.getComponent(FairySceneNode)\n`
        + `            ?? this.getComponentInChildren(FairySceneNode);\n`
        + `        if (!fairyNode) {\n`
        + `            throw new Error(\n`
        + `                '${symbol}Controller requires a FairySceneNode reference.',\n`
        + `            );\n`
        + `        }\n`
        + `        this.fairyNode = fairyNode;\n`
        + `        return fairyNode;\n`
        + `    }\n`
        + `}\n`;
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
        throw new Error(`Cannot derive a Scene UI name from "${value}".`);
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
    return toKebabCase(value)
        .replaceAll('-', '_')
        .toLocaleUpperCase('en-US');
}
