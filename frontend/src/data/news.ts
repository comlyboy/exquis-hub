import { type ArtName } from '@/data/home';
import { daysFromNow } from '@/lib/dates';

export const newsCategories = [
	'Announcement',
	'Company',
	'People',
	'IT notice',
	'Finance',
] as const;
export type NewsCategory = (typeof newsCategories)[number];

export interface INewsItem {
	id: string;
	title: string;
	/** The standfirst: one or two sentences under the headline. */
	summary: string;
	/** Markdown. Raw HTML is never rendered. */
	body: string;
	category: NewsCategory;
	author: string;
	/** `YYYY-MM-DD`. */
	date: string;
	art: ArtName;
}

/** Sample company news, newest first. Dates are relative to today so the page never looks stale. */
export const dummyNews: INewsItem[] = [
	{
		id: 'all-hands',
		title: 'All hands meeting this Thursday',
		summary:
			'We meet at 11:00 in the main room and online to look back at the year and ahead to January.',
		body: `Everyone is invited to the all hands meeting on **Thursday at 11:00**, in the main room and online.

## On the agenda

1. A look back at the year, and what we are proud of.
2. The plan for the first quarter.
3. The learning programme for 2027.
4. Questions, which you can also send ahead in chat.

The recording will be shared afterwards for anyone who cannot join.`,
		category: 'Announcement',
		author: 'Leadership',
		date: daysFromNow(-1),
		art: 'people',
	},
	{
		id: 'mfa-required',
		title: 'Two-step verification is now required for admin accounts',
		summary:
			'From this week every administrator account must use two-step verification.',
		body: `To protect company systems, **two-step verification is now required** on every admin account in GitHub and AWS.

## What you need to do

1. Open your account settings in each tool and turn on two-step verification.
2. Save the recovery codes somewhere safe, away from your phone.
3. If you cannot, tell IT in chat today so we can help.

Everyone else is strongly encouraged to turn it on too. The Knowledge base has a short guide.`,
		category: 'IT notice',
		author: 'IT Support',
		date: daysFromNow(-2),
		art: 'route',
	},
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
		category: 'Company',
		author: 'David Kalu',
		date: daysFromNow(-3),
		art: 'people',
	},
	{
		id: 'holiday-hours',
		title: 'Office hours over the holidays',
		summary:
			'The office is closed from 24 December to 1 January. Support stays on call.',
		body: `The office will be **closed from 24 December to 1 January**.

## While we are away

- IT support stays on call for urgent problems. Raise a ticket and mark it urgent.
- Leave already approved stays as it is. Please request any other days off in HR before the break.
- Nobody is expected to read email or chat during the closure.

Thank you for a good year. Rest well.`,
		category: 'Announcement',
		author: 'People Operations',
		date: daysFromNow(-5),
		art: 'desk',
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
		category: 'People',
		author: 'People Operations',
		date: daysFromNow(-6),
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
		category: 'IT notice',
		author: 'IT Support',
		date: daysFromNow(-8),
		art: 'route',
	},
	{
		id: 'new-colleagues',
		title: 'Welcome to our new colleagues',
		summary:
			'Several people join us in January. Here is how to help them settle in.',
		body: `We are glad to welcome new colleagues across the company in January.

## How you can help

- Say hello in chat, and add them to the right group.
- If you are their manager or buddy, check that their laptop and access are ready before the first day.
- Point them to the **Knowledge** base, which has a first-week guide.

A good start makes a big difference, so thank you in advance.`,
		category: 'People',
		author: 'People Operations',
		date: daysFromNow(-9),
		art: 'people',
	},
	{
		id: 'expense-claims',
		title: 'Expense claims: a reminder about the 30-day limit',
		summary:
			'Claims must be submitted within 30 days of spending, with a receipt.',
		body: `A reminder from Finance about expense claims.

## The rules

- Submit a claim within **30 days** of the spend.
- Attach the receipt. Claims without one cannot be paid.
- Travel and tools for work are covered. Personal items are not.

Approved claims are paid with the next weekly payment run. You can follow the status of every claim under **Expenses**.`,
		category: 'Finance',
		author: 'Finance',
		date: daysFromNow(-11),
		art: 'route',
	},
];
