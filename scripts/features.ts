import type { Page } from 'playwright';

export type Viewport = 'desktop' | 'phone';

export interface Run {
	page: Page;
	viewport: Viewport;
	check: (name: string, pass: boolean, detail?: string) => void;
	shot: (name: string) => Promise<void>;
}

export interface Feature {
	name: string;
	path: string;
	files: string[];
	viewports: Viewport[];
	run: (run: Run) => Promise<void>;
}

const DAY = 24 * 60 * 60 * 1000;
const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');

function spokenDate(isoDay: string) {
	const [year, month, day] = isoDay.split('-').map(Number);
	return `${MONTHS[month - 1]} ${day}, ${year}`;
}

function daysBefore(isoDay: string, days: number) {
	return new Date(Date.parse(isoDay) - days * DAY).toISOString().slice(0, 10);
}

async function waitForScrollToSettle(page: Page) {
	let previous = Number.NaN;
	let steady = 0;
	for (let reading = 0; reading < 70 && steady < 4; reading++) {
		await page.waitForTimeout(150);
		const scrollY = await page.evaluate(() => window.scrollY);
		steady = scrollY === previous ? steady + 1 : 0;
		previous = scrollY;
	}
}

async function checkLandedOn(page: Page, id: string, check: Run['check']) {
	await waitForScrollToSettle(page);
	const top = await page.evaluate(
		(target) => document.getElementById(target)?.getBoundingClientRect().top,
		id,
	);
	check(
		'heading lands near the top',
		top !== undefined && top >= 0 && top <= 120,
		`top = ${top}px`,
	);
	const hash = await page.evaluate(() => location.hash);
	check('URL hash names the heading', hash === `#${id}`, hash);
}

const POST = '/thoughts/react-under-the-hood';
const PIECES = ['snakegame', 'keyboard', 'gliding tooltip', 'calendar'];

function piece(page: Page, name: string) {
	return page.locator('main section').filter({
		has: page.getByRole('heading', { name, exact: true }),
	});
}

export const features: Feature[] = [
	{
		name: 'calendar-tooltip',
		path: '/stats',
		files: [
			'app/components/github-contributions/calendar.tsx',
			'app/components/github-contributions/activity-tooltip.tsx',
		],
		viewports: ['desktop', 'phone'],
		async run({ page, viewport, check, shot }) {
			const days = page.locator('fieldset button');
			const last = days.last();
			await last.waitFor();
			const date = (await last.getAttribute('data-date')) ?? '';
			const label = (await last.getAttribute('aria-label')) ?? '';
			check(
				'day label says the day GitHub sent',
				label.endsWith(spokenDate(date)),
				`${date} → "${label}"`,
			);

			if (viewport === 'phone') await last.tap();
			else await last.hover();
			const tooltip = page.getByText(label, { exact: true });
			await tooltip.waitFor();
			await page.waitForTimeout(500);
			const box = await tooltip.boundingBox();
			const width = page.viewportSize()?.width ?? 0;
			check(
				'tooltip stays on screen',
				box !== null && box.x >= 0 && box.x + box.width <= width,
				box
					? `x ${Math.round(box.x)}–${Math.round(box.x + box.width)} of ${width}`
					: 'no box',
			);
			const day = await last.boundingBox();
			if (box && day) {
				const offCentre = box.x + box.width / 2 - (day.x + day.width / 2);
				const toEdge = Math.min(box.x, width - box.x - box.width);
				check(
					'tooltip is centred over the day, or 8px from the edge',
					Math.abs(offCentre) < 1 || Math.abs(toEdge - 8) < 1,
					`${offCentre.toFixed(1)}px off centre, ${toEdge.toFixed(1)}px from the edge`,
				);
			}
			await shot('last-day');

			if (viewport === 'desktop') await last.click();
			await page.keyboard.press('ArrowLeft');
			const focused = await page.evaluate(
				() => (document.activeElement as HTMLElement | null)?.dataset.date,
			);
			check(
				'ArrowLeft moves back a week',
				focused === daysBefore(date, 7),
				`${date} → ${focused}`,
			);
			const focusedLabel = await page
				.locator(`fieldset button[data-date="${focused}"]`)
				.getAttribute('aria-label');
			await page.getByText(focusedLabel ?? '', { exact: true }).waitFor();
			await shot('week-before');

			await page.keyboard.press('Home');
			const firstLabel = await days.first().getAttribute('aria-label');
			const firstTooltip = page.getByText(firstLabel ?? '', { exact: true });
			await firstTooltip.waitFor();
			await page.waitForTimeout(500);
			const firstBox = await firstTooltip.boundingBox();
			check(
				'Home moves to the first day, tooltip still on screen',
				firstBox !== null &&
					firstBox.x >= 7 &&
					firstBox.x + firstBox.width <= width,
				firstBox ? `x ${Math.round(firstBox.x)}` : 'no box',
			);
			await shot('first-day');

			await page.keyboard.press('Tab');
			await page.waitForTimeout(400);
			check(
				'tooltip hides when focus leaves',
				(await firstTooltip.count()) === 0,
			);
		},
	},
	{
		name: 'year-switch',
		path: '/stats',
		files: [
			'app/components/github-contributions/year-select.tsx',
			'app/components/github-contributions/years.ts',
			'app/api/github-contributions/route.ts',
		],
		viewports: ['desktop'],
		async run({ page, check, shot }) {
			const buttons = page.locator('button[aria-pressed]');
			await buttons.first().waitFor();
			const years = (await buttons.allInnerTexts()).map(Number);
			const today = new Date().toISOString().slice(0, 10);

			for (const [index, year] of years.entries()) {
				await buttons.nth(index).click();
				const [first, last] =
					index === 0
						? [daysBefore(today, 365), today]
						: [`${year}-01-01`, `${year}-12-31`];
				const loaded = await page
					.waitForFunction(
						(want) => {
							const days =
								document.querySelectorAll<HTMLElement>('fieldset button');
							return days[days.length - 1]?.dataset.date === want;
						},
						last,
						{ timeout: 15_000 },
					)
					.then(() => true)
					.catch(() => false);
				const shown = await page.evaluate(() => {
					const days =
						document.querySelectorAll<HTMLElement>('fieldset button');
					return [days[0]?.dataset.date, days[days.length - 1]?.dataset.date];
				});
				check(
					`${year} shows its own days`,
					loaded && (index === 0 ? shown[0] !== undefined : shown[0] === first),
					`${shown[0]} to ${shown[1]}`,
				);
			}
			await shot(`year-${years.at(-1)}`);
		},
	},
	{
		name: 'toc-mobile',
		path: POST,
		files: [
			'app/thoughts/[slug]/table-of-contents-mobile.tsx',
			'app/thoughts/[slug]/use-active-headings.ts',
		],
		viewports: ['phone'],
		async run({ page, check, shot }) {
			await page.evaluate(() => window.scrollTo(0, 900));
			const menu = page.locator('button[aria-controls="mobile-toc"]');
			await menu.tap();
			const link = page.locator('#mobile-toc a').nth(2);
			await link.waitFor();
			// #410 only shows once the menu has finished opening, as it has for a reader
			await page.waitForTimeout(500);
			await shot('menu-open');

			await page.keyboard.press('Tab');
			const inList = await page.evaluate(
				() => document.activeElement?.closest('#mobile-toc') !== null,
			);
			await page.keyboard.press('Escape');
			await page.waitForTimeout(300);
			const onButton = await menu.evaluate(
				(button) => button === document.activeElement,
			);
			check(
				'Escape closes the menu and focus returns to its button',
				inList &&
					onButton &&
					(await menu.getAttribute('aria-expanded')) === 'false',
				`focus was in the list: ${inList}, then on the button: ${onButton}`,
			);
			await menu.tap();
			await link.waitFor();
			await page.waitForTimeout(500);

			const id = ((await link.getAttribute('href')) ?? '').slice(1);
			await link.tap();
			await checkLandedOn(page, id, check);
			check(
				'closed menu links are out of the tab order',
				await page.evaluate(
					() =>
						document.querySelector<HTMLElement>('#mobile-toc')?.inert === true,
				),
			);
			await shot('landed');
		},
	},
	{
		name: 'toc-desktop',
		path: POST,
		files: [
			'app/thoughts/[slug]/table-of-contents.tsx',
			'app/thoughts/[slug]/use-active-headings.ts',
		],
		viewports: ['desktop'],
		async run({ page, check, shot }) {
			const link = page
				.getByRole('navigation', { name: 'Table of contents' })
				.locator('a')
				.nth(2);
			const id = ((await link.getAttribute('href')) ?? '').slice(1);
			await link.click();
			await checkLandedOn(page, id, check);
			check(
				'the clicked heading is marked current',
				(await link.getAttribute('aria-current')) === 'location',
			);
			await shot('landed');
		},
	},
	{
		name: 'play-page',
		path: '/play',
		files: [
			'app/play/page.tsx',
			'app/play/piece.tsx',
			'app/thoughts/tooltip-demo.tsx',
			'app/components/github-contributions/calendar.tsx',
		],
		viewports: ['desktop', 'phone'],
		async run({ page, viewport, check, shot }) {
			page.setDefaultTimeout(5_000);
			const heading = await page.locator('h1').innerText();
			check(
				'heading',
				heading === 'play. small things to poke at.',
				`"${heading}"`,
			);
			const names = await page.locator('main section h2').allInnerTexts();
			check(
				'pieces are in order',
				names.join() === PIECES.join(),
				names.join(', '),
			);
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth,
			);
			check('page fits the screen', overflow <= 0, `${overflow}px over`);
			const linkTops = await page
				.locator('footer nav a')
				.evaluateAll((links) =>
					links.map((link) => link.getBoundingClientRect().top),
				);
			check(
				'five footer links on one line',
				linkTops.length === 5 && new Set(linkTops).size === 1,
				linkTops.join(', '),
			);
			await shot('top');

			await page.getByRole('button', { name: 'tue, 12 commits' }).focus();
			const tooltip = page.getByText('12 commits', { exact: true });
			await tooltip.waitFor();
			await page.waitForTimeout(400);
			await shot('tooltip');

			const last = page.locator('button[data-date="2025-12-31"]');
			await last.focus();
			await page.keyboard.press('ArrowLeft');
			const focused = await page.evaluate(
				() => (document.activeElement as HTMLElement | null)?.dataset.date,
			);
			check(
				'ArrowLeft moves back a week',
				focused === '2025-12-24',
				focused ?? 'nothing focused',
			);
			if (viewport === 'desktop') {
				const hidden = await last.evaluate((day) => {
					const scroller = day.closest('.overflow-x-auto');
					return scroller
						? scroller.scrollWidth - scroller.clientWidth
						: Number.NaN;
				});
				check('a whole year fits', hidden === 0, `${hidden}px hidden`);
			}
			await page.waitForTimeout(400);
			await shot('calendar');
		},
	},
	{
		name: 'play-snake',
		path: '/play',
		files: [
			'app/play/snake/snake-game.tsx',
			'app/play/snake/game.ts',
			'app/play/toy-button.tsx',
		],
		viewports: ['desktop', 'phone'],
		async run({ page, viewport, check, shot }) {
			page.setDefaultTimeout(5_000);
			const snakegame = piece(page, 'snakegame');
			const board = snakegame.getByRole('button');
			const score = snakegame.locator('[data-score]');
			const drawing = () => board.locator('svg').innerHTML();
			const head = async () => {
				const cell = board.locator('[data-head]');
				return {
					x: Number(await cell.getAttribute('x')),
					y: Number(await cell.getAttribute('y')),
				};
			};
			const waitForLabel = (label: string) =>
				board
					.getByText(label, { exact: true })
					.waitFor()
					.then(
						() => true,
						() => false,
					);
			const labelIs = async (label: string) => {
				await page.waitForTimeout(50);
				return (await board.innerText()) === label;
			};
			const scrollY = () => page.evaluate(() => window.scrollY);

			const before = await drawing();
			await page.waitForTimeout(700);
			check(
				'nothing moves before start',
				(await waitForLabel('start')) && (await drawing()) === before,
			);
			await shot('ready');

			await board.click();
			const positions = await board.evaluate(
				(button) =>
					new Promise<number>((resolve) => {
						const seen = new Set<number>();
						const start = performance.now();
						const sample = () => {
							const cell = button.querySelector('[data-head]');
							if (cell) seen.add(cell.getBoundingClientRect().x);
							if (performance.now() - start < 600)
								requestAnimationFrame(sample);
							else resolve(seen.size);
						};
						sample();
					}),
			);
			check(
				'the snake glides between squares',
				positions > 15,
				`${positions} positions in 600ms`,
			);
			const ate = await page
				.waitForFunction(
					() => document.querySelector('[data-score]')?.textContent === '1',
				)
				.then(
					() => true,
					() => false,
				);
			check('the first food is straight ahead', ate, await score.innerText());
			await shot('playing');

			if (viewport === 'phone') {
				const box = await board.boundingBox();
				if (!box) throw new Error('no board');
				const x = box.x + box.width / 2;
				const y = box.y + 20;
				const from = { head: await head(), scrollY: await scrollY() };
				const touch = await page.context().newCDPSession(page);
				await touch.send('Input.dispatchTouchEvent', {
					type: 'touchStart',
					touchPoints: [{ x, y }],
				});
				for (const distance of [15, 30, 45, 60]) {
					await touch.send('Input.dispatchTouchEvent', {
						type: 'touchMove',
						touchPoints: [{ x, y: y + distance }],
					});
				}
				await touch.send('Input.dispatchTouchEvent', {
					type: 'touchEnd',
					touchPoints: [],
				});
				await page.waitForTimeout(250);
				const now = await head();
				check(
					'swiping down turns the snake down',
					now.y > from.head.y,
					`y ${from.head.y} → ${now.y}`,
				);
				check(
					'swiping while playing leaves the page still',
					(await scrollY()) === from.scrollY,
				);

				await touch.send('Input.dispatchTouchEvent', {
					type: 'touchStart',
					touchPoints: [{ x: x - 80, y, id: 0 }],
				});
				await touch.send('Input.dispatchTouchEvent', {
					type: 'touchStart',
					touchPoints: [
						{ x: x - 80, y, id: 0 },
						{ x: x + 80, y, id: 1 },
					],
				});
				const twoFingers = await head();
				await touch.send('Input.dispatchTouchEvent', {
					type: 'touchMove',
					touchPoints: [
						{ x: x - 77, y, id: 0 },
						{ x: x + 80, y, id: 1 },
					],
				});
				await page.waitForTimeout(250);
				check(
					'a second finger does not turn the snake',
					(await head()).x === twoFingers.x,
				);
				return;
			}

			await page.evaluate(() => window.scrollTo(0, 100));
			const headBefore = await head();
			await page.keyboard.press('ArrowDown');
			await page.waitForTimeout(250);
			const headAfter = await head();
			check(
				'ArrowDown turns the snake down',
				headAfter.y > headBefore.y,
				`y ${headBefore.y} → ${headAfter.y}`,
			);
			while (!(await board.innerText())) {
				await page.keyboard.press('ArrowDown');
				await page.waitForTimeout(50);
			}
			for (let press = 0; press < 4; press++) {
				await page.keyboard.press('ArrowDown');
			}
			check('hitting the wall ends the game', await waitForLabel('again'));
			check(
				'arrow keys pressed through a crash leave the page still',
				(await scrollY()) === 100,
				`scrollY = ${await scrollY()}`,
			);
			await shot('crashed');
			await page.waitForTimeout(1_000);
			await page.keyboard.press('ArrowDown');
			await page.waitForTimeout(300);
			check(
				'arrow keys scroll again once the game is over',
				(await scrollY()) > 100,
				`scrollY = ${await scrollY()}`,
			);

			await page.keyboard.press('Enter');
			await page.waitForTimeout(150);
			check(
				'Enter starts again from zero',
				(await score.innerText()) === '0' && !(await board.innerText()),
			);

			const newHead = await head();
			await page.keyboard.press('w');
			await page.waitForTimeout(250);
			check('W turns the snake up', (await head()).y < newHead.y);

			await page.keyboard.press('Escape');
			const paused = (await waitForLabel('resume')) && (await drawing());
			await page.waitForTimeout(300);
			check('Escape pauses', paused === (await drawing()));

			await page.keyboard.press('Enter');
			await board.evaluate((button) => button.blur());
			check('losing focus pauses', await labelIs('resume'));

			await board.focus();
			await page.keyboard.press('Enter');
			// Safari sends only this when you switch windows
			await page.evaluate(() => window.dispatchEvent(new Event('blur')));
			check('switching windows pauses', await labelIs('resume'));

			await page.evaluate(() => window.scrollTo(0, 0));
			await board.click();
			await page.evaluate(() =>
				window.scrollTo(0, document.documentElement.scrollHeight),
			);
			check('scrolling away pauses', await waitForLabel('resume'));

			await page.evaluate(() => window.scrollTo(0, 0));
			await board.click();
			const box = await board.boundingBox();
			if (!box) throw new Error('no board');
			await page.mouse.move(box.x + 40, box.y + 40);
			await page.mouse.down();
			await page.mouse.move(box.x + 50, box.y + 40);
			const crashed = await waitForLabel('again');
			await page.mouse.move(box.x + 40, box.y + 110, { steps: 4 });
			await page.mouse.up();
			check(
				'letting go after a crash does not start again',
				crashed && (await labelIs('again')),
			);
		},
	},
	{
		name: 'play-keyboard',
		path: '/play',
		files: [
			'app/play/keyboard/keyboard.tsx',
			'app/play/keyboard/keys.ts',
			'app/play/toy-button.tsx',
		],
		viewports: ['desktop', 'phone'],
		async run({ page, viewport, check, shot }) {
			page.setDefaultTimeout(5_000);
			const board = piece(page, 'keyboard').getByRole('button');
			const down = () =>
				board
					.locator('[data-down]')
					.evaluateAll((keys) =>
						keys.map((key) => (key as HTMLElement).dataset.code).join(),
					);
			const isFocused = () =>
				board.evaluate((button) => button === document.activeElement);
			await board.scrollIntoViewIfNeeded();

			if (viewport === 'phone') {
				const box = await board.locator('[data-code="KeyG"]').boundingBox();
				if (!box) throw new Error('no G key');
				const touch = await page.context().newCDPSession(page);
				await touch.send('Input.dispatchTouchEvent', {
					type: 'touchStart',
					touchPoints: [
						{ x: box.x + box.width / 2, y: box.y + box.height / 2 },
					],
				});
				await page.waitForTimeout(150);
				const held = await down();
				check('touching a key puts it down', held === 'KeyG', held);
				await shot('touched');
				await touch.send('Input.dispatchTouchEvent', {
					type: 'touchEnd',
					touchPoints: [],
				});
				await page.waitForTimeout(100);
				check('lifting releases it', (await down()) === '', await down());
				return;
			}

			await board.click();
			const scrollY = await page.evaluate(() => window.scrollY);
			await page.keyboard.down('KeyD');
			await page.keyboard.down('Space');
			await page.waitForTimeout(150);
			const held = await down();
			check('held keys are down', held === 'KeyD,Space', held);
			check(
				'Space does not scroll the page',
				(await page.evaluate(() => window.scrollY)) === scrollY,
			);
			await shot('held');
			await page.keyboard.up('KeyD');
			await page.keyboard.up('Space');
			check('released keys come up', (await down()) === '', await down());

			await page.keyboard.down('KeyD');
			await board.evaluate((button) => button.blur());
			check('leaving releases every key', (await down()) === '', await down());
			await page.keyboard.up('KeyD');

			await board.click();
			await page.keyboard.down('KeyD');
			// Safari sends only this when you switch windows
			await page.evaluate(() => window.dispatchEvent(new Event('blur')));
			await page.waitForTimeout(50);
			check(
				'switching windows releases every key',
				(await down()) === '',
				await down(),
			);
			await page.keyboard.up('KeyD');

			const f5 = await board.evaluate((button) =>
				button.dispatchEvent(
					new KeyboardEvent('keydown', {
						code: 'F5',
						key: 'F5',
						bubbles: true,
						cancelable: true,
					}),
				),
			);
			check('keys that are not on the board still work', f5);

			await page.evaluate(() => {
				window.addEventListener('keydown', (event) => {
					document.body.dataset.prevented = String(event.defaultPrevented);
				});
			});
			await page.keyboard.down('Meta');
			await page.keyboard.down('KeyC');
			const prevented = await page.evaluate(
				() => document.body.dataset.prevented,
			);
			check('Cmd shortcuts still work', prevented === 'false', prevented);
			await page.keyboard.up('Meta');
			check(
				'letting go of Cmd releases every key',
				(await down()) === '',
				await down(),
			);
			await page.keyboard.up('KeyC');

			await page.keyboard.press('Tab');
			check('Tab moves on', !(await isFocused()));
			await board.click();
			await page.keyboard.press('Escape');
			check('Escape leaves', !(await isFocused()));
		},
	},
];
