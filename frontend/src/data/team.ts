import { hoursFromNow } from '@/lib/dates';

const email = (name: string) => `${name}@exquisappfactory.com`;
/** The person building the hub, who also uses it: most of the sample activity involves them. */
const owner = email('cornelius.okeke');

export type ChatKind = 'direct' | 'group';

export interface IChatMessage {
	id: string;
	senderEmail: string;
	text: string;
	at: string;
}

export interface IChat {
	id: string;
	kind: ChatKind;
	name?: string;
	creatorEmail: string;
	memberEmails: string[];
	messages: IChatMessage[];
	/** How many messages each member has seen. */
	readCounts: Record<string, number>;
}

/** Everyone in a group, at most. */
export const maxChatMembers = 50;

/** Who shows as online. The server will report this live. */
export const dummyOnlineEmails = [
	email('ada'),
	email('femi'),
	email('mary'),
	email('grace'),
	email('david'),
];

const baseChats: IChat[] = [
	{
		id: 'chat-1',
		kind: 'direct',
		creatorEmail: email('femi'),
		memberEmails: [email('femi'), email('ada')],
		readCounts: { [email('femi')]: 2, [email('ada')]: 1 },
		messages: [
			{
				id: 'm1',
				senderEmail: email('ada'),
				text: 'How is the brief coming along?',
				at: hoursFromNow(-21),
			},
			{
				id: 'm2',
				senderEmail: email('femi'),
				text: 'Nearly there. I will share the outline this afternoon.',
				at: hoursFromNow(-20),
			},
		],
	},
	{
		id: 'chat-2',
		kind: 'group',
		name: 'Design team',
		creatorEmail: email('ada'),
		memberEmails: [email('ada'), email('femi'), email('ngozi'), email('mary')],
		readCounts: { [email('ada')]: 1 },
		messages: [
			{
				id: 'm3',
				senderEmail: email('ada'),
				text: 'Welcome to the design team chat.',
				at: hoursFromNow(-48),
			},
			{
				id: 'm4',
				senderEmail: email('mary'),
				text: 'Reminder: laptops get updated on Friday.',
				at: hoursFromNow(-4),
			},
		],
	},
];

const message = (
	id: string,
	hours: number,
	senderEmail: string,
	text: string,
) => ({
	id,
	senderEmail,
	text,
	at: hoursFromNow(hours),
});

const moreChats: IChat[] = [
	{
		id: 'chat-3',
		kind: 'direct',
		creatorEmail: email('ada'),
		memberEmails: [owner, email('ada')],
		readCounts: { [owner]: 2, [email('ada')]: 4 },
		messages: [
			message('c3-1', -30, email('ada'), 'Did you see the agency quote?'),
			message(
				'c3-2',
				-29,
				owner,
				'Yes. The second phase is the part I want to talk about.',
			),
			message(
				'c3-3',
				-3,
				email('ada'),
				'Can we do ten minutes tomorrow morning before stand-up?',
			),
			message('c3-4', -1, email('ada'), 'I will bring the numbers.'),
		],
	},
	{
		id: 'chat-4',
		kind: 'direct',
		creatorEmail: email('mary'),
		memberEmails: [owner, email('mary')],
		readCounts: { [owner]: 1, [email('mary')]: 4 },
		messages: [
			message('c4-1', -6, owner, 'How is the MFA rollout going?'),
			message(
				'c4-2',
				-5,
				email('mary'),
				'GitHub is done. Two AWS accounts left.',
			),
			message(
				'c4-3',
				-2,
				email('mary'),
				'One of them is a contractor. I need your say on whether to disable it.',
			),
			message(
				'c4-4',
				-2,
				email('mary'),
				'The other one answered, so just the one now.',
			),
		],
	},
	{
		id: 'chat-5',
		kind: 'group',
		name: 'Leadership',
		creatorEmail: owner,
		memberEmails: [owner, email('ada'), email('grace'), email('david')],
		readCounts: { [owner]: 5 },
		messages: [
			message(
				'c5-1',
				-72,
				owner,
				'Agenda for Thursday: the learning programme, the Q1 budget, hiring.',
			),
			message(
				'c5-2',
				-70,
				email('david'),
				'Budget numbers will be ready Wednesday evening.',
			),
			message(
				'c5-3',
				-69,
				email('grace'),
				'Three offers are out. Two accepted.',
			),
			message(
				'c5-4',
				-48,
				email('ada'),
				'I added the design hiring plan to the folder.',
			),
			message('c5-5', -47, owner, 'Thanks all. Read before Thursday please.'),
		],
	},
	{
		id: 'chat-6',
		kind: 'group',
		name: 'IT announcements',
		creatorEmail: email('mary'),
		memberEmails: [
			email('mary'),
			owner,
			email('femi'),
			email('grace'),
			email('ada'),
			email('ngozi'),
		],
		readCounts: { [owner]: 1 },
		messages: [
			message(
				'c6-1',
				-96,
				email('mary'),
				'Laptop updates run this Friday evening. Save your work.',
			),
			message(
				'c6-2',
				-20,
				email('mary'),
				'Reminder: two-step verification is now required for all admin accounts.',
			),
			message(
				'c6-3',
				-4,
				email('mary'),
				'The VPN will be down for ten minutes at 18:00 today.',
			),
		],
	},
];

export const dummyChatList: IChat[] = [...moreChats, ...baseChats];
