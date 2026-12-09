/* Sample posts and company information for the home page. */

export type ArtName = 'people' | 'route' | 'desk';

export interface IPost {
	id: string;
	title: string;
	summary: string;
	body: string;
	author: string;
	date: string;
	art: ArtName;
}

export interface IGuideline {
	id: string;
	title: string;
	owner: string;
	body: string;
	art: ArtName;
}

export const dummyPosts: IPost[] = [
	{
		id: 'year-end',
		title: 'Year-end company update',
		summary: 'What we shipped this year, and what comes first in January.',
		body: `Thank you for a strong year. Together we shipped more than we planned, welcomed new colleagues, and kept our clients happy through a busy autumn.

## What we shipped

- The new company hub, where requests, learning and equipment now live in one place.
- A refreshed design system used across every product.
- Faster releases, with staging and production deployed the same way every time.

## What comes first in January

1. **Onboarding.** Several new colleagues join, and every one of them gets a laptop, access and a buddy before day one.
2. **The learning programme.** It opens to everyone, with time set aside each month. See the learning programme post.
3. **Planning.** We agree the goals for the first quarter at the all hands meeting.

> Take your leave. Rest well, and come back ready for a good start.

Thank you again, and happy holidays.`,
		author: 'David Kalu',
		date: '2026-12-07',
		art: 'people',
	},
	{
		id: 'learning-programme',
		title: 'Our learning programme for 2027',
		summary: 'New courses each quarter, with time set aside to take them.',
		body: `From January everyone gets **two hours a month** for learning, and managers are asked to protect that time.

## How it works

1. Open **Upskill** and take the short skill interview.
2. We build a learning plan from your answers, and your manager approves it.
3. Check in on your progress every week or two. Required courses come first, and after that you choose what helps your work.

## What is new in 2027

- New courses each quarter, chosen from what you tell us you need.
- Courses can be assigned by HR when they are required for everyone, such as data protection.
- Your manager sees how the team is doing, so help arrives early.

Questions? Ask People Operations, or search the Knowledge base.`,
		author: 'People Operations',
		date: '2026-12-04',
		art: 'desk',
	},
	{
		id: 'maintenance',
		title: 'System maintenance this weekend',
		summary: 'Email and the file server will be unavailable for a short while.',
		body: `Email and the file server will be unavailable for a short while this weekend while we update them.

## When

Saturday from **20:00**. We expect it to take about two hours.

## What to do

- Save your work and sign out before you leave on Friday.
- Do not rely on email or shared files on Saturday evening.
- Everything else, including this hub, stays available.

If something is not working on Monday morning, raise a ticket in the Help desk and we will look at it first.`,
		author: 'IT Support',
		date: '2026-12-01',
		art: 'route',
	},
];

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
