import { hoursFromNow } from '@/lib/dates';

const email = (name: string) => `${name}@exquisappfactory.com`;

export type ArticleStatus = 'Draft' | 'Published';

export interface IArticle {
	id: string;
	title: string;
	/** One line shown in lists and search results. */
	summary: string;
	/** Markdown. Raw HTML is never rendered. */
	body: string;
	category: string;
	tags: string[];
	/** Roles that may read it. Empty means every signed-in colleague. */
	audienceRoleIds: string[];
	status: ArticleStatus;
	authorEmail: string;
	updatedByEmail: string;
	createdAt: string;
	updatedAt: string;
}

export interface ICategory {
	name: string;
	description: string;
}

export const dummyCategories: ICategory[] = [
	{
		name: 'Getting started',
		description: 'Your first days and where things live.',
	},
	{
		name: 'IT and security',
		description: 'Accounts, devices and staying safe.',
	},
	{ name: 'HR and leave', description: 'Time off, onboarding and policies.' },
	{ name: 'Finance', description: 'Expenses, claims and payments.' },
	{ name: 'Engineering', description: 'How we build and ship.' },
];

export const dummyArticles: IArticle[] = [
	{
		id: 'kb-1',
		title: 'Welcome to Exquis App Factory',
		summary:
			'What the hub is for, and the five things to do in your first week.',
		body: `# Welcome

The **Exquis Hub** is where we run the company. Everything you need is in the top bar.

## Your first week

1. Sign in and set your profile picture and job title.
2. Open **Upskill** and take the skill interview, so we can build your learning plan.
3. Read the guidelines on the home page.
4. Meet your manager, shown on the home page.
5. If something is not working, raise a ticket in **Help desk**.

> Not sure where to start? Search this knowledge base, or ask in chat.`,
		category: 'Getting started',
		tags: ['onboarding', 'hub'],
		audienceRoleIds: [],
		status: 'Published',
		authorEmail: email('grace'),
		updatedByEmail: email('grace'),
		createdAt: hoursFromNow(-24 * 40),
		updatedAt: hoursFromNow(-24 * 6),
	},
	{
		id: 'kb-2',
		title: 'Set up two-step verification',
		summary: 'Protect your account in five minutes with an authenticator app.',
		body: `Two-step verification stops most account takeovers, even if your password leaks.

## Set it up

1. Install an authenticator app on your phone.
2. Open your account settings and choose **Two-step verification**.
3. Scan the code and enter the 6 digit number shown.
4. Save the **recovery codes** somewhere safe, away from your phone.

## If you lose your phone

Raise a ticket of type **Access request** and name it "Reset two-step verification". IT will confirm it is you before resetting.`,
		category: 'IT and security',
		tags: ['security', 'account', 'password'],
		audienceRoleIds: [],
		status: 'Published',
		authorEmail: email('mary'),
		updatedByEmail: email('mary'),
		createdAt: hoursFromNow(-24 * 30),
		updatedAt: hoursFromNow(-24 * 3),
	},
	{
		id: 'kb-3',
		title: 'Request access to GitHub or AWS',
		summary: 'How to ask for tool access and what happens next.',
		body: `Access is given per tool, per repository or account, at a level that matches the work.

## Before you ask

Add your username under **Help desk, My access**. Without it nobody can grant you anything.

## Ask

Open **Help desk** and choose **Request access**. Say what you need and why. The ticket goes to a grantor, who grants it from inside the ticket.

| Tool | Levels |
| --- | --- |
| GitHub | Read, Triage, Write, Admin |
| AWS | ReadOnly, PowerUser, Admin |

GitHub access shows as **Invited** until you accept the invitation in GitHub.`,
		category: 'IT and security',
		tags: ['access', 'github', 'aws'],
		audienceRoleIds: [],
		status: 'Published',
		authorEmail: email('mary'),
		updatedByEmail: email('mary'),
		createdAt: hoursFromNow(-24 * 20),
		updatedAt: hoursFromNow(-24 * 2),
	},
	{
		id: 'kb-4',
		title: 'How to request leave',
		summary: 'Types of leave, how to ask, and who approves it.',
		body: `Open **HR** and choose **Request leave**. Pick the type and the first and last day. Your manager gets a notification and approves or declines.

- **Annual leave**: ask at least two weeks ahead where you can.
- **Sick leave**: tell your manager the same day, then record it in HR.
- **Parental and other leave**: speak to People Operations first.`,
		category: 'HR and leave',
		tags: ['leave', 'time off', 'holiday'],
		audienceRoleIds: [],
		status: 'Published',
		authorEmail: email('grace'),
		updatedByEmail: email('grace'),
		createdAt: hoursFromNow(-24 * 25),
		updatedAt: hoursFromNow(-24 * 10),
	},
	{
		id: 'kb-5',
		title: 'Claim an expense',
		summary: 'What you can claim, the receipt rules, and when you are paid.',
		body: `Open **Expenses** and choose **New claim**. Add the purpose, the amount and a receipt.

## Rules

- Keep the receipt. No receipt, no payment.
- Claim within 30 days of spending.
- Travel and tools for work are covered. Personal items are not.

Finance reviews claims weekly and pays approved ones with the next payment run.`,
		category: 'Finance',
		tags: ['expenses', 'receipts', 'travel'],
		audienceRoleIds: [],
		status: 'Published',
		authorEmail: email('david'),
		updatedByEmail: email('david'),
		createdAt: hoursFromNow(-24 * 18),
		updatedAt: hoursFromNow(-24 * 12),
	},
	{
		id: 'kb-6',
		title: 'Running a leave dispute meeting',
		summary: 'A checklist for HR when a leave decision is challenged.',
		body: `For HR only.

1. Read the request and the manager's decision.
2. Meet both people separately first.
3. Check the policy before you decide anything.
4. Write the outcome down in the request notes.`,
		category: 'HR and leave',
		tags: ['hr', 'policy'],
		audienceRoleIds: ['hr'],
		status: 'Published',
		authorEmail: email('grace'),
		updatedByEmail: email('grace'),
		createdAt: hoursFromNow(-24 * 15),
		updatedAt: hoursFromNow(-24 * 15),
	},
	{
		id: 'kb-7',
		title: 'Onboarding a new laptop',
		summary: 'IT runbook: image, enrol, hand over.',
		body: `For IT support.

1. Image the device and enrol it in device management.
2. Install the standard tools and the company VPN profile.
3. Record the asset tag under **Assets**.
4. Hand over and have the person sign in once while you watch.

\`\`\`
asset tag format: EAF-LT-0001
\`\`\``,
		category: 'IT and security',
		tags: ['runbook', 'laptop', 'assets'],
		audienceRoleIds: ['it-support'],
		status: 'Published',
		authorEmail: email('mary'),
		updatedByEmail: email('mary'),
		createdAt: hoursFromNow(-24 * 9),
		updatedAt: hoursFromNow(-24 * 9),
	},
	{
		id: 'kb-8',
		title: 'Pull request and release checklist',
		summary: 'How we review, merge and ship.',
		body: `- Keep pull requests small and linked to a ticket.
- At least one review before merging.
- Tests and lint pass.
- Deploy to staging first, then production.`,
		category: 'Engineering',
		tags: ['git', 'release'],
		audienceRoleIds: [],
		status: 'Draft',
		authorEmail: email('mary'),
		updatedByEmail: email('mary'),
		createdAt: hoursFromNow(-24),
		updatedAt: hoursFromNow(-5),
	},
];
