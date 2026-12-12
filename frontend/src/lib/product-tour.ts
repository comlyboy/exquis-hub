import { driver, type Driver, type DriveStep } from 'driver.js';

import 'driver.js/dist/driver.css';

interface ITourStep {
	/** The page the step belongs to. The tour opens it first when the person is somewhere else. */
	path: string;
	/** What the step points at, found by its `data-tour` attribute or by a selector. Without one the popup sits in the middle. */
	selector?: string;
	/** Dropped, instead of shown in the middle, when the target is not on screen (the sidebar on a phone, say). */
	isOptional?: boolean;
	title: string;
	description: string;
}

/** The whole tour, in order. A step on another page than the one before it opens that page when the person moves on. */
const tourSteps: ITourStep[] = [
	{
		path: '/',
		title: 'Welcome to Exquis Hub',
		description:
			'Here is a short walk through the places you will use most. It takes about a minute, and you can close it at any time.',
	},
	{
		path: '/',
		selector: '[data-tour="sidebar-nav"]',
		isOptional: true,
		title: 'Your modules',
		description:
			'Everything you can use is listed here, each with its own colour. You only see what your role allows.',
	},
	{
		path: '/',
		selector: '[data-tour="menu-button"]',
		isOptional: true,
		title: 'The menu',
		description: 'Open the menu to move between the modules.',
	},
	{
		path: '/',
		selector: '[data-tour="page-actions"]',
		title: 'Quick actions',
		description:
			'The top of each page has the actions you need most there, such as raising a ticket or requesting leave.',
	},
	{
		path: '/',
		selector: '[data-tour="notifications"]',
		isOptional: true,
		title: 'Notifications',
		description:
			'Things that need you, such as approvals and ticket changes, show up under the bell.',
	},
	{
		path: '/help-desk',
		selector: '[data-tour="ticket-board"]',
		isOptional: true,
		title: 'Help desk',
		description:
			'Raise a ticket for IT or anyone else. Drag a card to another column, or use its Move to menu, to change its status.',
	},
	{
		path: '/hr',
		selector: '[data-tour="leave-balance"]',
		isOptional: true,
		title: 'Your leave',
		description:
			'The days you have left of each allowance, and your next time off. Request leave from the button at the top.',
	},
	{
		path: '/hr',
		selector: '[data-tour="leave-calendar"]',
		isOptional: true,
		title: 'The calendar',
		description:
			'Who is off and when, with the company holidays. Managers see their team, and HR sees everyone.',
	},
	{
		path: '/expenses',
		selector: '[data-tour="expense-list"]',
		isOptional: true,
		title: 'Expenses',
		description:
			'Claim what you spent and follow it from pending to paid. Pick a claim to see its details.',
	},
	{
		path: '/assets',
		selector: '[data-tour="asset-cards"]',
		isOptional: true,
		title: 'Assets',
		description:
			'The equipment the company owns and who holds it. Subscriptions the company pays for are on the other tab.',
	},
	{
		path: '/users',
		selector: '[data-tour="users-list"]',
		isOptional: true,
		title: 'Users',
		description:
			'Invite people, set who they report to and give them roles. Roles decide what each person can see and do.',
	},
	{
		path: '/profile',
		selector: '[data-tour="appearance"]',
		isOptional: true,
		title: 'Make it yours',
		description:
			'Choose a light or dark look here, and keep your profile details up to date. Your choices follow you.',
	},
	{
		path: '/profile',
		selector: '[data-tour="take-tour"]',
		isOptional: true,
		title: 'Come back any time',
		description: 'You can replay this tour from here whenever you like.',
	},
];

/** The close icon the app's dialogs use, as markup for the popup's close button. */
const closeIconMarkup =
	'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

/** How long to wait for a page to load and draw what a step points at. */
const WAIT_AFTER_NAVIGATING_MS = 4000;
/** On a page that is already open there is nothing to load, so a target that is not there is not coming. */
const WAIT_ON_OPEN_PAGE_MS = 400;
const POLL_INTERVAL_MS = 100;

let isTourRunning = false;

function isOnScreen(element: Element) {
	const box = element.getBoundingClientRect();
	return box.width > 0 && box.height > 0;
}

/** The first match that is actually shown: the same target can exist twice, one hidden at this screen size. */
function findElement(step: ITourStep): Element | null {
	if (!step.selector) return null;
	return [...document.querySelectorAll(step.selector)].find(isOnScreen) ?? null;
}

/** Resolves with the step's target once it is on screen, or with null if it never shows up. */
function waitForElement(
	step: ITourStep,
	timeoutMs: number = WAIT_AFTER_NAVIGATING_MS,
): Promise<Element | null> {
	return new Promise((resolve) => {
		if (!step.selector) return resolve(null);
		const startedAt = Date.now();
		const check = () => {
			const element = findElement(step);
			if (element) return resolve(element);
			if (Date.now() - startedAt >= timeoutMs) return resolve(null);
			setTimeout(check, POLL_INTERVAL_MS);
		};
		check();
	});
}

interface IStartProductTourOptions {
	/** Opens another page of the app, for steps that belong to a different one. */
	navigate: (path: string) => void;
	/** False for a page this person may not open, so its steps are left out. */
	canVisit: (path: string) => boolean;
	/**
	 * Runs only when the person gets to the end and presses Done. Closing the tour early does not count: it is meant to
	 * come back, on the next load, until it has been finished.
	 */
	onFinished?: () => void;
}

/**
 * Starts the welcome tour across the pages. Moving to a step on another page opens that page, waits for what
 * the step points at to appear, then shows the step. Optional steps whose target never appears are skipped, and
 * so are the steps of pages the person may not open. When the tour ends they are brought back to Home.
 */
export async function startProductTour({
	navigate,
	canVisit,
	onFinished,
}: IStartProductTourOptions) {
	if (isTourRunning) return;
	isTourRunning = true;

	const steps = tourSteps.filter((step) => canVisit(step.path));
	let tour: Driver | null = null;
	let currentIndex = 0;
	let isMoving = false;
	// Set only by reaching the end. Closing early (the close button, Escape, a click outside) leaves it false.
	let hasFinished = false;

	/** Shows the step at `index`, opening its page first, and walks past optional steps that can't be shown. */
	const showStep = async (index: number, direction: 1 | -1) => {
		let nextIndex = index;
		while (nextIndex >= 0 && nextIndex < steps.length) {
			const step = steps[nextIndex];
			const isOpeningPage = window.location.pathname !== step.path;
			if (isOpeningPage) navigate(step.path);
			const element = await waitForElement(
				step,
				isOpeningPage ? WAIT_AFTER_NAVIGATING_MS : WAIT_ON_OPEN_PAGE_MS,
			);
			if (element || !step.selector || !step.isOptional) {
				currentIndex = nextIndex;
				tour?.moveTo(nextIndex);
				return;
			}
			nextIndex += direction;
		}
		// Ran out of steps in that direction: finish at the end, stay put at the start.
		if (direction === 1) {
			hasFinished = true;
			tour?.destroy();
		}
	};

	const move = async (direction: 1 | -1) => {
		if (isMoving) return;
		isMoving = true;
		try {
			await showStep(currentIndex + direction, direction);
		} finally {
			isMoving = false;
		}
	};

	// Begin on the first page of the tour, with what its first pointed-at step needs on screen.
	const firstStep = steps[0];
	if (!firstStep) {
		isTourRunning = false;
		return;
	}
	if (window.location.pathname !== firstStep.path) navigate(firstStep.path);
	const firstPointedStep = steps.find((step) => step.selector);
	if (firstPointedStep) await waitForElement(firstPointedStep);

	const driverSteps: DriveStep[] = steps.map((step) => ({
		element: step.selector
			? () => findElement(step) ?? document.body
			: undefined,
		popover: { title: step.title, description: step.description },
	}));

	tour = driver({
		steps: driverSteps,
		showProgress: true,
		// Hooks the app's own look (index.css) onto the popup.
		popoverClass: 'exquis-tour',
		onPopoverRender: (popover) => {
			popover.closeButton.setAttribute('aria-label', 'Close');
			popover.closeButton.innerHTML = closeIconMarkup;
		},
		allowClose: true,
		nextBtnText: 'Next',
		prevBtnText: 'Back',
		doneBtnText: 'Done',
		stageRadius: 14,
		stagePadding: 6,
		overlayOpacity: 0.55,
		// Moving on or back goes through `move`, because the next step may be on another page.
		onNextClick: () => {
			if (currentIndex >= steps.length - 1) {
				hasFinished = true;
				tour?.destroy();
			} else void move(1);
		},
		onPrevClick: () => {
			if (currentIndex > 0) void move(-1);
		},
		onDestroyed: () => {
			isTourRunning = false;
			if (window.location.pathname !== '/') navigate('/');
			if (hasFinished) onFinished?.();
		},
	});
	tour.drive();
}
