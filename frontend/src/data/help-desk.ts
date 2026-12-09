import { daysFromNow, hoursFromNow } from '@/lib/dates';

const email = (name: string) => `${name}@exquisappfactory.com`;

export const ticketStatuses = [
	'To do',
	'In progress',
	'In review',
	'Done',
] as const;
export type TicketStatus = (typeof ticketStatuses)[number];

export const ticketPriorities = ['Low', 'Medium', 'High', 'Urgent'] as const;
export type TicketPriority = (typeof ticketPriorities)[number];

export const ticketTypes = ['Task', 'Access request', 'Bug', 'Other'] as const;
export type TicketType = (typeof ticketTypes)[number];

export interface ITicketEvent {
	id: string;
	at: string;
	byEmail: string;
	kind: 'created' | 'status' | 'comment' | 'access';
	text: string;
}

export interface ITicket {
	id: string;
	title: string;
	details: string;
	type: TicketType;
	priority: TicketPriority;
	/** Optional, `YYYY-MM-DD`. */
	dueDate?: string;
	/** The assigner: the only person who can mark it Done. */
	creatorEmail: string;
	assigneeEmail: string;
	status: TicketStatus;
	/** Comments and history together, oldest first. */
	events: ITicketEvent[];
}

const created = (id: string, hours: number, byEmail: string, to: string) => ({
	id: `${id}-created`,
	at: hoursFromNow(hours),
	byEmail,
	kind: 'created' as const,
	text: `Created the ticket and assigned it to ${to}`,
});

export const dummyTickets: ITicket[] = [
	{
		id: 'TKT-1',
		title: 'Access to the design repo',
		details:
			'I need to push to exquis/design-system for the new component library.',
		type: 'Access request',
		priority: 'High',
		dueDate: daysFromNow(2),
		creatorEmail: email('femi'),
		assigneeEmail: email('mary'),
		status: 'To do',
		events: [created('TKT-1', -30, email('femi'), 'Mary Eze')],
	},
	{
		id: 'TKT-2',
		title: 'Prepare the brand refresh brief',
		details: 'Pull together the examples we discussed and outline the scope.',
		type: 'Task',
		priority: 'Medium',
		dueDate: daysFromNow(5),
		creatorEmail: email('ada'),
		assigneeEmail: email('femi'),
		status: 'In progress',
		events: [
			created('TKT-2', -72, email('ada'), 'Femi Ade'),
			{
				id: 'TKT-2-s1',
				at: hoursFromNow(-48),
				byEmail: email('femi'),
				kind: 'status',
				text: 'Moved the ticket from To do to In progress',
			},
			{
				id: 'TKT-2-c1',
				at: hoursFromNow(-20),
				byEmail: email('femi'),
				kind: 'comment',
				text: 'First outline is in the shared folder. Still collecting examples.',
			},
		],
	},
	{
		id: 'TKT-3',
		title: 'Fix the spacing on the pricing page',
		details: 'The cards touch on tablets. Please check the breakpoints.',
		type: 'Bug',
		priority: 'Low',
		creatorEmail: email('femi'),
		assigneeEmail: email('ada'),
		status: 'In review',
		events: [
			created('TKT-3', -96, email('femi'), 'Ada Okafor'),
			{
				id: 'TKT-3-s1',
				at: hoursFromNow(-6),
				byEmail: email('ada'),
				kind: 'status',
				text: 'Moved the ticket from In progress to In review',
			},
		],
	},
	{
		id: 'TKT-4',
		title: 'Renew the design software licences',
		details: 'Three seats expire at the end of the month.',
		type: 'Task',
		priority: 'Urgent',
		dueDate: daysFromNow(-1),
		creatorEmail: email('ada'),
		assigneeEmail: email('mary'),
		status: 'In review',
		events: [
			created('TKT-4', -120, email('ada'), 'Mary Eze'),
			{
				id: 'TKT-4-s1',
				at: hoursFromNow(-3),
				byEmail: email('mary'),
				kind: 'status',
				text: 'Moved the ticket from In progress to In review',
			},
			{
				id: 'TKT-4-c1',
				at: hoursFromNow(-3),
				byEmail: email('mary'),
				kind: 'comment',
				text: 'Renewed all three. Receipts are in the finance folder.',
			},
		],
	},
	{
		id: 'TKT-5',
		title: 'Book the team offsite venue',
		details: 'Shortlist three venues and send prices.',
		type: 'Other',
		priority: 'Medium',
		dueDate: daysFromNow(9),
		creatorEmail: email('mary'),
		assigneeEmail: email('ada'),
		status: 'To do',
		events: [created('TKT-5', -10, email('mary'), 'Ada Okafor')],
	},
	{
		id: 'TKT-6',
		title: 'Update the onboarding checklist',
		details: 'Add the new laptop setup steps.',
		type: 'Task',
		priority: 'Low',
		creatorEmail: email('grace'),
		assigneeEmail: email('femi'),
		status: 'To do',
		events: [created('TKT-6', -5, email('grace'), 'Femi Ade')],
	},
];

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
	email('femi'),
	email('mary'),
	email('grace'),
	email('david'),
];

export const dummyChats: IChat[] = [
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

export interface IAccessResource {
	id: string;
	name: string;
}

export interface ITool {
	id: string;
	name: string;
	isConnected: boolean;
	/** What access is given on, such as a repository or an account. */
	resourceLabel: string;
	resources: IAccessResource[];
	levels: string[];
	/** Granting only sends an invitation the person accepts in the tool. */
	needsAcceptance: boolean;
}

export const dummyTools: ITool[] = [
	{
		id: 'github',
		name: 'GitHub',
		isConnected: true,
		resourceLabel: 'Repository',
		resources: [
			{ id: 'web', name: 'exquis/web' },
			{ id: 'design-system', name: 'exquis/design-system' },
			{ id: 'infrastructure', name: 'exquis/infrastructure' },
		],
		levels: ['Read', 'Triage', 'Write', 'Admin'],
		needsAcceptance: true,
	},
	{
		id: 'aws',
		name: 'AWS',
		isConnected: true,
		resourceLabel: 'Account',
		resources: [
			{ id: 'production', name: 'Production' },
			{ id: 'staging', name: 'Staging' },
		],
		levels: ['ReadOnly', 'PowerUser', 'Admin'],
		needsAcceptance: false,
	},
];

export type GrantStatus = 'Active' | 'Invited';

export interface IAccessGrant {
	id: string;
	toolId: string;
	email: string;
	resource: string;
	level: string;
	status: GrantStatus;
	grantedByEmail: string;
	at: string;
}

export const dummyGrants: IAccessGrant[] = [
	{
		id: 'grant-1',
		toolId: 'github',
		email: email('femi'),
		resource: 'exquis/web',
		level: 'Write',
		status: 'Active',
		grantedByEmail: email('mary'),
		at: hoursFromNow(-400),
	},
	{
		id: 'grant-2',
		toolId: 'aws',
		email: email('mary'),
		resource: 'Staging',
		level: 'PowerUser',
		status: 'Active',
		grantedByEmail: email('ada'),
		at: hoursFromNow(-300),
	},
	{
		id: 'grant-3',
		toolId: 'github',
		email: email('ada'),
		resource: 'exquis/infrastructure',
		level: 'Admin',
		status: 'Invited',
		grantedByEmail: email('ada'),
		at: hoursFromNow(-50),
	},
];

/** The usernames people gave for each tool. Without one, access cannot be granted. */
export const dummyUsernames: Record<string, Record<string, string>> = {
	[email('ada')]: { github: 'ada-okafor', aws: 'ada.okafor' },
	[email('femi')]: { github: 'femi-ade' },
	[email('mary')]: { github: 'mary-eze', aws: 'mary.eze' },
	[email('grace')]: {},
};

export interface IOwnService {
	id: string;
	name: string;
	note: string;
}

export interface IAuditEntry {
	id: string;
	at: string;
	byEmail: string;
	action: string;
	detail: string;
	result: 'Succeeded' | 'Failed';
	reason?: string;
}

export const dummyAudit: IAuditEntry[] = [
	{
		id: 'audit-1',
		at: hoursFromNow(-400),
		byEmail: email('mary'),
		action: 'Granted access',
		detail: 'Write on exquis/web in GitHub for Femi Ade',
		result: 'Succeeded',
	},
	{
		id: 'audit-2',
		at: hoursFromNow(-300),
		byEmail: email('ada'),
		action: 'Granted access',
		detail: 'PowerUser on Staging in AWS for Mary Eze',
		result: 'Succeeded',
	},
];

export type NoticeKind = 'ticket' | 'chat' | 'access';

export interface INotice {
	id: string;
	recipientEmail: string;
	kind: NoticeKind;
	title: string;
	detail: string;
	to: string;
	at: string;
	isRead: boolean;
}

export type DiscordMode = 'Tickets' | 'Chat' | 'Tickets and chat' | 'Off';

export interface IDiscordLink {
	username: string;
	mode: DiscordMode;
}
