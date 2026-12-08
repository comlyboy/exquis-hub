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
		body: 'Thank you for a strong year. In January we focus on onboarding our new colleagues and opening the learning programme to everyone.',
		author: 'David Kalu',
		date: '2026-12-07',
		art: 'people',
	},
	{
		id: 'learning-programme',
		title: 'Our learning programme for 2027',
		summary: 'New courses each quarter, with time set aside to take them.',
		body: 'Everyone gets two hours a month for learning. Required courses come first; after that, choose what helps your work.',
		author: 'People Operations',
		date: '2026-12-04',
		art: 'desk',
	},
	{
		id: 'maintenance',
		title: 'System maintenance this weekend',
		summary: 'Email and the file server will be unavailable for a short while.',
		body: 'Maintenance starts on Saturday at 20:00. Save your work and sign out before you leave on Friday.',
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
		body: 'Book the most practical option, keep every receipt, and submit claims within 30 days.',
		art: 'route',
	},
	{
		id: 'managers',
		title: "Manager's guide",
		owner: 'People Operations',
		body: 'Hold regular one to ones, answer leave and expense requests within two working days, and plan onboarding before a new starter arrives.',
		art: 'desk',
	},
	{
		id: 'security',
		title: 'Information security',
		owner: 'IT Support',
		body: 'Lock your screen, use a password manager, and report anything suspicious straight away.',
		art: 'people',
	},
	{
		id: 'remote-work',
		title: 'Remote work',
		owner: 'People Operations',
		body: 'Agree your remote days with your manager and keep your calendar up to date.',
		art: 'desk',
	},
];

export const dummyManager = { name: 'David Kalu', role: 'Chief executive' };

export const dummyTeam = [
	{ name: 'Femi Ade', role: 'Product designer' },
	{ name: 'Ngozi Ali', role: 'Designer' },
	{ name: 'Kemi Obi', role: 'Researcher' },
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
