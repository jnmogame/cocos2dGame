import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const toolRoot = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(toolRoot, '..');
const outputRoot = join(projectRoot, '.test-output');
const tsc = require.resolve('typescript/bin/tsc');

rmSync(outputRoot, { recursive: true, force: true });
try {
    run(process.execPath, [
        tsc,
        '--project',
        join(projectRoot, 'tsconfig.core-tests.json'),
    ]);
    installRuntimeMock('cc');
    installRuntimeMock('fairygui-cc');
    const runtimeEnvironment = {
        ...process.env,
        NODE_PATH: join(outputRoot, 'tests', 'runtime-mocks'),
    };
    run(process.execPath, [
        join(outputRoot, 'tests', 'core.spec.js'),
    ], runtimeEnvironment);
    run(process.execPath, [
        join(outputRoot, 'tests', 'asset-service.spec.js'),
    ], runtimeEnvironment);
    run(process.execPath, [
        join(outputRoot, 'tests', 'scene-flow.spec.js'),
    ], runtimeEnvironment);
    run(process.execPath, [
        join(outputRoot, 'tests', 'ui-service.spec.js'),
    ], runtimeEnvironment);
    run(process.execPath, [
        join(outputRoot, 'tests', 'fairy-package.spec.js'),
    ], runtimeEnvironment);
    run(process.execPath, [
        join(outputRoot, 'tests', 'bag-pack-service.spec.js'),
    ], runtimeEnvironment);
} finally {
    rmSync(outputRoot, { recursive: true, force: true });
}

function installRuntimeMock(packageName) {
    const target = join(outputRoot, 'node_modules', packageName, 'index.js');
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(
        join(
            outputRoot,
            'tests',
            'runtime-mocks',
            packageName,
            'index.js',
        ),
        target,
    );
}

function run(command, args, env = process.env) {
    const result = spawnSync(command, args, {
        cwd: projectRoot,
        stdio: 'inherit',
        env,
    });
    if (result.error) {
        throw result.error;
    }
    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}
