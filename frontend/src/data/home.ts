/* Sample guidelines and company information for the home page. News is in news.ts. */

export type ArtName = 'people' | 'route' | 'desk';

export interface IGuideline {
	id: string;
	title: string;
	owner: string;
	body: string;
	art: ArtName;
}

export const dummyGuidelines: IGuideline[] = [
	{
		id: 'travel',
		title: 'Travel and expense policy',
		owner: 'Finance',
		body: `Book the most practical option, keep every receipt, and submit claims within 30 days.

## Booking

- Choose the most practical fare, not the cheapest at any cost. A reasonable price and a sensible time is the aim.
- Book early where you can. Late bookings cost more.

## Claiming

1. Keep every receipt. No receipt, no payment.
2. Open **Expenses** and add a claim with the purpose and the amount.
3. Submit within 30 days of spending.

Finance reviews claims weekly and pays approved ones with the next payment run.`,
		art: 'route',
	},
	{
		id: 'managers',
		title: "Manager's guide",
		owner: 'People Operations',
		body: `Hold regular one to ones, answer leave and expense requests within two working days, and plan onboarding before a new starter arrives.

## Every week

- Check your notifications for leave, expenses and learning plans waiting for you.
- Keep one to ones going, even short ones.

## When someone joins

1. Ask IT to prepare a laptop and access at least a week ahead.
2. Plan their first week and name a buddy.
3. Set their learning plan with them in the first month.

If you are unsure about a policy, ask People Operations before you decide.`,
		art: 'desk',
	},
	{
		id: 'security',
		title: 'Information security',
		owner: 'IT Support',
		body: `Lock your screen, use a password manager, and report anything suspicious straight away.

## Every day

- Lock your screen whenever you step away.
- Use a password manager, and a different password for every service.
- Turn on two-step verification everywhere it is offered.

## If something looks wrong

Do not click the link or open the attachment. Raise a ticket in the Help desk, or message IT in chat, straight away. A quick report costs nothing; a missed one can cost a lot.`,
		art: 'people',
	},
	{
		id: 'remote-work',
		title: 'Remote work',
		owner: 'People Operations',
		body: `Agree your remote days with your manager and keep your calendar up to date.

## The basics

- Agree a pattern with your manager, and tell the team when it changes.
- Keep your calendar and chat status current so people know when to reach you.
- Be reachable during the core hours you agreed.

## Working well from home

Join calls on time, write things down so others can catch up, and use chat for quick questions and tickets for work that needs tracking.`,
		art: 'desk',
	},
];

export const dummyEvents = [
	{
		date: '2026-12-11',
		title: 'All hands meeting',
		detail: '11:00, main room and online',
	},
	{ date: '2026-12-25', title: 'Christmas Day', detail: 'Public holiday' },
];

export const dummyOutToday = [
	{ name: 'Tunde Bello', reason: 'Annual leave' },
	{ name: 'Mary Eze', reason: 'Working remotely' },
];
