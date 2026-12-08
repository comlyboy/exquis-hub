// @ts-check
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { analyzeMetafile, build } from 'esbuild';

/**
 * Builds the Lambda bundle (dist/lambda.mjs).
 *
 * 1. `tsc` compiles with full type information, so `emitDecoratorMetadata` is correct. esbuild cannot do that.
 * 2. esbuild bundles the result into one minified ES module. Runtime dependencies stay external because
 *    they ship in the Lambda layer.
 */
const compiledFolder = 'build';
const outputFolder = 'dist';

rmSync(compiledFolder, { recursive: true, force: true });
rmSync(outputFolder, { recursive: true, force: true });

execFileSync(
	'npx',
	['tsc', '-p', 'tsconfig.build.json', '--outDir', compiledFolder, '--incremental', 'false', '--declaration', 'false', '--sourceMap', 'false'],
	{ stdio: 'inherit' },
);

const buildResult = await build({
	color: true,
	bundle: true,
	minify: true,
	// NestJS reads real class names; without this, minification silently drops routes.
	keepNames: true,
	format: 'esm',
	metafile: true,
	outdir: outputFolder,
	sourcemap: true,
	platform: 'node',
	target: 'node24',
	treeShaking: true,
	packages: 'external',
	legalComments: 'linked',
	// .mjs so Lambda loads the output as an ES module regardless of the nearest package.json.
	outExtension: { '.js': '.mjs' },
	entryPoints: [{ out: 'lambda', in: `${compiledFolder}/lambda.js` }],
}).catch((error) => {
	console.error(error);
	process.exit(1);
});

rmSync(compiledFolder, { recursive: true, force: true });

if (buildResult?.metafile) {
	console.log(await analyzeMetafile(buildResult.metafile, { color: true }));
}
