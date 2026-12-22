import { type ChildProcess, execSync, spawn } from 'node:child_process';
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import path from 'node:path';
import { type Browser, type BrowserContextOptions, chromium } from 'playwright';
import { type Feature, features, type Viewport } from './features';

const VIEWPORTS: Record<Viewport, BrowserContextOptions> = {
	desktop: {
		viewport: { width: 1440, height: 900 },
		timezoneId: 'Asia/Manila',
	},
	phone: {
		viewport: { width: 375, height: 812 },
		isMobile: true,
		hasTouch: true,
		timezoneId: 'America/Los_Angeles',
	},
};
const MOTIONS = ['no-preference', 'reduce'] as const;

interface Result {
	feature: string;
	viewport: Viewport;
	motion: (typeof MOTIONS)[number];
	checks: { name: string; pass: boolean; detail?: string }[];
	files: string[];
}

function parseArgs(argv: string[]) {
	const names: string[] = [];
	let baseUrl: string | undefined;
	let list = false;
	for (let i = 0; i < argv.length; i++) {
		if (argv[i] === '--base-url') baseUrl = argv[++i];
		else if (argv[i] === '--list') list = true;
		else names.push(argv[i]);
	}
	return { names, baseUrl, list };
}

function printList() {
	for (const feature of features) {
		console.log(
			`${feature.name.padEnd(18)} ${feature.path.padEnd(32)} ${feature.viewports.join(', ')}`,
		);
		for (const file of feature.files) console.log(`${''.padEnd(19)}${file}`);
	}
}

function freePort() {
	return new Promise<number>((resolve) => {
		const server = createServer();
		server.listen(0, '127.0.0.1', () => {
			const address = server.address();
			server.close(() =>
				resolve(typeof address === 'object' && address ? address.port : 0),
			);
		});
	});
}

async function startDevServer() {
	const port = await freePort();
	const server = spawn('bunx', ['next', 'dev', '-p', String(port)], {
		env: { ...process.env, STATS_FIXTURES: '1' },
		stdio: ['ignore', 'pipe', 'pipe'],
		detached: true,
	});
	let log = '';
	server.stdout?.on('data', (chunk) => {
		log += chunk;
	});
	server.stderr?.on('data', (chunk) => {
		log += chunk;
	});
	const baseUrl = `http://localhost:${port}`;
	for (let attempt = 0; attempt < 120; attempt++) {
		if (server.exitCode !== null) break;
		const up = await fetch(baseUrl).then(
			(response) => response.ok,
			() => false,
		);
		if (up) return { server, baseUrl };
		await Bun.sleep(500);
	}
	stopDevServer(server);
	throw new Error(`next dev did not start:\n${log}`);
}

function stopDevServer(server: ChildProcess) {
	if (server.pid && server.exitCode === null) process.kill(-server.pid);
}

function evidenceLabel(baseUrl: string | undefined) {
	if (baseUrl) return new URL(baseUrl).host;
	const sha = execSync('git rev-parse --short HEAD').toString().trim();
	const dirty = execSync('git status --porcelain').toString().trim() !== '';
	return dirty ? `${sha}-dirty` : sha;
}

async function canRecordVideo(browser: Browser, dir: string) {
	const context = await browser.newContext({ recordVideo: { dir } });
	try {
		await context.newPage();
		return true;
	} catch (error) {
		if (!String(error).includes('ffmpeg')) throw error;
		console.warn('ffmpeg is missing; skipping recordings');
		return false;
	} finally {
		await context.close();
		rmSync(dir, { recursive: true, force: true });
	}
}

async function runFeature(
	browser: Browser,
	baseUrl: string,
	feature: Feature,
	viewport: Viewport,
	motion: Result['motion'],
	outDir: string,
	canRecord: boolean,
): Promise<Result> {
	const dir = path.join(outDir, `${feature.name}-${viewport}-${motion}`);
	mkdirSync(dir, { recursive: true });
	const record = canRecord && motion === 'no-preference';
	const context = await browser.newContext({
		...VIEWPORTS[viewport],
		reducedMotion: motion,
		...(record && {
			recordVideo: { dir, size: VIEWPORTS[viewport].viewport ?? undefined },
		}),
	});
	const page = await context.newPage();
	page.setDefaultTimeout(60_000);
	const result: Result = {
		feature: feature.name,
		viewport,
		motion,
		checks: [],
		files: [],
	};
	const check = (name: string, pass: boolean, detail?: string) => {
		result.checks.push({ name, pass, detail });
	};
	const shot = async (name: string) => {
		const file = path.join(dir, `${name}.png`);
		await page.screenshot({ path: file });
		result.files.push(file);
	};

	try {
		await page.goto(new URL(feature.path, baseUrl).toString());
		// Input before hydration falls through to the browser's default behaviour
		await page.waitForFunction(() =>
			Object.keys(document.querySelector('main') ?? {}).some((key) =>
				key.startsWith('__reactProps'),
			),
		);
		await feature.run({ page, viewport, check, shot });
		check('ran to the end', true);
	} catch (error) {
		check('ran to the end', false, String(error).split('\n')[0]);
		await shot('error').catch(() => {});
	}

	const video = page.video();
	await context.close();
	if (video) {
		const file = path.join(dir, 'recording.webm');
		renameSync(await video.path(), file);
		result.files.push(file);
	}
	return result;
}

async function main() {
	const {
		names,
		baseUrl: givenBaseUrl,
		list,
	} = parseArgs(process.argv.slice(2));
	if (list) return printList();

	const unknown = names.filter(
		(name) => !features.some((f) => f.name === name),
	);
	if (unknown.length) {
		console.error(`Unknown feature: ${unknown.join(', ')}\n`);
		printList();
		process.exit(2);
	}
	const selected = names.length
		? features.filter((feature) => names.includes(feature.name))
		: features;

	const outDir = path.join('.evidence', evidenceLabel(givenBaseUrl));
	rmSync(outDir, { recursive: true, force: true });

	const dev = givenBaseUrl ? undefined : await startDevServer();
	const baseUrl = givenBaseUrl ?? dev?.baseUrl ?? '';
	const browser = await chromium.launch({
		channel: process.env.SHOOT_CHANNEL ?? 'chrome',
	});
	const results: Result[] = [];
	try {
		const canRecord = await canRecordVideo(
			browser,
			path.join(outDir, 'recording-probe'),
		);
		for (const feature of selected) {
			for (const viewport of feature.viewports) {
				for (const motion of MOTIONS) {
					const result = await runFeature(
						browser,
						baseUrl,
						feature,
						viewport,
						motion,
						outDir,
						canRecord,
					);
					results.push(result);
					for (const { name, pass, detail } of result.checks) {
						console.log(
							`${pass ? 'pass' : 'FAIL'}  ${feature.name} ${viewport} ${motion}  ${name}${detail ? `  (${detail})` : ''}`,
						);
					}
				}
			}
		}
	} finally {
		await browser.close();
		if (dev) stopDevServer(dev.server);
	}

	const commit = execSync('git rev-parse HEAD').toString().trim();
	writeFileSync(
		path.join(outDir, 'manifest.json'),
		`${JSON.stringify({ baseUrl, commit, results }, null, 2)}\n`,
	);
	const failed = results.flatMap((result) =>
		result.checks.filter((check) => !check.pass),
	);
	console.log(
		`\n${failed.length ? `${failed.length} failed` : 'all passed'}, evidence in ${outDir}`,
	);
	process.exit(failed.length ? 1 : 0);
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
