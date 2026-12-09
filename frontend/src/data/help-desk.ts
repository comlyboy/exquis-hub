import { daysFromNow, hoursFromNow } from '@/lib/dates';

const email = (name: string) => `${name}@exquisappfactory.com`;
/** The person building the hub, who also uses it: most of the sample activity below involves them. */
const owner = email('cornelius.okeke');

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

const baseTickets: ITicket[] = [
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

const baseGrants: IAccessGrant[] = [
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
const baseUsernames: Record<string, Record<string, string>> = {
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

const baseAudit: IAuditEntry[] = [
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

// ---------------------------------------------------------------------------------------------------------------
// More sample activity, so every screen has something on it. Times are relative to now.

const event = (
	id: string,
	hours: number,
	byEmail: string,
	kind: ITicketEvent['kind'],
	text: string,
): ITicketEvent => ({ id, at: hoursFromNow(hours), byEmail, kind, text });

const moved = (
	id: string,
	hours: number,
	byEmail: string,
	from: string,
	to: string,
) =>
	event(id, hours, byEmail, 'status', `Moved the ticket from ${from} to ${to}`);

const moreTickets: ITicket[] = [
	{
		id: 'TKT-7',
		title: 'Turn on MFA for every admin account',
		details:
			'All admin accounts in GitHub and AWS must use two-step verification before the audit next month. List any account that cannot.',
		type: 'Task',
		priority: 'High',
		dueDate: daysFromNow(3),
		creatorEmail: owner,
		assigneeEmail: email('mary'),
		status: 'In progress',
		events: [
			created('TKT-7', -80, owner, 'Mary Eze'),
			moved('TKT-7-s1', -70, email('mary'), 'To do', 'In progress'),
			event(
				'TKT-7-c1',
				-52,
				email('mary'),
				'comment',
				'GitHub is done for everyone. AWS has two accounts left, waiting on their owners.',
			),
			event(
				'TKT-7-c2',
				-50,
				owner,
				'comment',
				'Thanks. Please chase them today and tell me who it is.',
			),
		],
	},
	{
		id: 'TKT-8',
		title: 'Approve the AWS budget alert threshold',
		details:
			'Proposal: alert at 80% of the monthly budget and again at 100%. Reply with a yes or a different number.',
		type: 'Task',
		priority: 'Medium',
		dueDate: daysFromNow(1),
		creatorEmail: email('mary'),
		assigneeEmail: owner,
		status: 'To do',
		events: [created('TKT-8', -9, email('mary'), 'Cornelius Okeke')],
	},
	{
		id: 'TKT-9',
		title: 'Sign off the brand refresh budget',
		details:
			'The agency quote is attached to the brief. I need your decision before we brief them.',
		type: 'Task',
		priority: 'High',
		dueDate: daysFromNow(4),
		creatorEmail: email('ada'),
		assigneeEmail: owner,
		status: 'In progress',
		events: [
			created('TKT-9', -60, email('ada'), 'Cornelius Okeke'),
			moved('TKT-9-s1', -40, owner, 'To do', 'In progress'),
			event(
				'TKT-9-c1',
				-38,
				owner,
				'comment',
				'Reading the quote now. The second phase looks heavy.',
			),
		],
	},
	{
		id: 'TKT-10',
		title: 'Draft the Q1 design roadmap',
		details:
			'One page: three goals, what ships when, and what we are not doing.',
		type: 'Task',
		priority: 'Medium',
		dueDate: daysFromNow(10),
		creatorEmail: owner,
		assigneeEmail: email('ada'),
		status: 'To do',
		events: [created('TKT-10', -22, owner, 'Ada Okafor')],
	},
	{
		id: 'TKT-11',
		title: 'Fix the login button contrast in the dark theme',
		details:
			'The orange button text fails the contrast check on the sign in page.',
		type: 'Bug',
		priority: 'High',
		dueDate: daysFromNow(2),
		creatorEmail: owner,
		assigneeEmail: email('femi'),
		status: 'In review',
		events: [
			created('TKT-11', -50, owner, 'Femi Ade'),
			moved('TKT-11-s1', -44, email('femi'), 'To do', 'In progress'),
			moved('TKT-11-s2', -5, email('femi'), 'In progress', 'In review'),
			event(
				'TKT-11-c1',
				-5,
				email('femi'),
				'comment',
				'Changed the button text to white and checked every page. Ready for you.',
			),
		],
	},
	{
		id: 'TKT-12',
		title: 'Update the leave section of the employee handbook',
		details: 'Reflect the new carry-over rule agreed in November.',
		type: 'Task',
		priority: 'Low',
		creatorEmail: owner,
		assigneeEmail: email('grace'),
		status: 'In review',
		events: [
			created('TKT-12', -120, owner, 'Grace Ibe'),
			moved('TKT-12-s1', -100, email('grace'), 'To do', 'In progress'),
			moved('TKT-12-s2', -26, email('grace'), 'In progress', 'In review'),
		],
	},
	{
		id: 'TKT-13',
		title: 'Access to the production AWS account',
		details:
			'I need PowerUser on Production to look at the failed deploy from Friday.',
		type: 'Access request',
		priority: 'High',
		dueDate: daysFromNow(1),
		creatorEmail: email('femi'),
		assigneeEmail: owner,
		status: 'To do',
		events: [created('TKT-13', -7, email('femi'), 'Cornelius Okeke')],
	},
	{
		id: 'TKT-14',
		title: 'Access to the exquis/design-system repository',
		details: 'Please give me Write so I can add the new tokens.',
		type: 'Access request',
		priority: 'Medium',
		creatorEmail: email('grace'),
		assigneeEmail: owner,
		status: 'In progress',
		events: [
			created('TKT-14', -30, email('grace'), 'Cornelius Okeke'),
			moved('TKT-14-s1', -28, owner, 'To do', 'In progress'),
			event(
				'TKT-14-c1',
				-28,
				owner,
				'comment',
				'Please add your GitHub username under My access first.',
			),
		],
	},
	{
		id: 'TKT-15',
		title: 'Review the cloud vendor contract',
		details:
			'Renewal is due. Check the notice period and the price rise clause.',
		type: 'Other',
		priority: 'Medium',
		dueDate: daysFromNow(-2),
		creatorEmail: owner,
		assigneeEmail: email('david'),
		status: 'In progress',
		events: [
			created('TKT-15', -170, owner, 'David Kalu'),
			moved('TKT-15-s1', -150, email('david'), 'To do', 'In progress'),
			event(
				'TKT-15-c1',
				-96,
				email('david'),
				'comment',
				'Legal has the draft. I will have notes by the end of the week.',
			),
		],
	},
	{
		id: 'TKT-16',
		title: 'Send the monthly infrastructure cost summary',
		details:
			'The usual one page: spend by service and the three biggest changes.',
		type: 'Task',
		priority: 'Medium',
		creatorEmail: email('david'),
		assigneeEmail: owner,
		status: 'Done',
		events: [
			created('TKT-16', -240, email('david'), 'Cornelius Okeke'),
			moved('TKT-16-s1', -200, owner, 'To do', 'In progress'),
			moved('TKT-16-s2', -150, owner, 'In progress', 'In review'),
			moved('TKT-16-s3', -140, email('david'), 'In review', 'Done'),
			event(
				'TKT-16-c1',
				-140,
				email('david'),
				'comment',
				'Received, thank you.',
			),
		],
	},
	{
		id: 'TKT-17',
		title: 'Renew the SSL certificates',
		details: 'Three certificates expire this month.',
		type: 'Task',
		priority: 'Urgent',
		dueDate: daysFromNow(-1),
		creatorEmail: owner,
		assigneeEmail: email('mary'),
		status: 'Done',
		events: [
			created('TKT-17', -300, owner, 'Mary Eze'),
			moved('TKT-17-s1', -290, email('mary'), 'To do', 'In progress'),
			moved('TKT-17-s2', -250, email('mary'), 'In progress', 'In review'),
			moved('TKT-17-s3', -240, owner, 'In review', 'Done'),
		],
	},
	{
		id: 'TKT-18',
		title: 'Plan the January all-hands',
		details: 'Agenda, the room, and who presents. Keep it to an hour.',
		type: 'Other',
		priority: 'Low',
		dueDate: daysFromNow(21),
		creatorEmail: owner,
		assigneeEmail: email('grace'),
		status: 'To do',
		events: [created('TKT-18', -3, owner, 'Grace Ibe')],
	},
	{
		id: 'TKT-19',
		title: 'Review the new onboarding illustrations',
		details: 'Three options in the shared folder. Pick one.',
		type: 'Task',
		priority: 'Low',
		creatorEmail: email('femi'),
		assigneeEmail: email('ada'),
		status: 'To do',
		events: [created('TKT-19', -14, email('femi'), 'Ada Okafor')],
	},
	{
		id: 'TKT-20',
		title: 'Laptop for the new hire starting Monday',
		details:
			'Standard design spec. Needs to be ready and enrolled before Friday.',
		type: 'Task',
		priority: 'High',
		dueDate: daysFromNow(4),
		creatorEmail: email('grace'),
		assigneeEmail: email('mary'),
		status: 'In progress',
		events: [
			created('TKT-20', -48, email('grace'), 'Mary Eze'),
			moved('TKT-20-s1', -30, email('mary'), 'To do', 'In progress'),
		],
	},
];

export const dummyTickets: ITicket[] = [...moreTickets, ...baseTickets];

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

const moreGrants: IAccessGrant[] = [
	{
		id: 'grant-4',
		toolId: 'github',
		email: owner,
		resource: 'exquis/web',
		level: 'Admin',
		status: 'Active',
		grantedByEmail: owner,
		at: hoursFromNow(-900),
	},
	{
		id: 'grant-5',
		toolId: 'github',
		email: owner,
		resource: 'exquis/infrastructure',
		level: 'Admin',
		status: 'Active',
		grantedByEmail: owner,
		at: hoursFromNow(-900),
	},
	{
		id: 'grant-6',
		toolId: 'aws',
		email: owner,
		resource: 'Production',
		level: 'Admin',
		status: 'Active',
		grantedByEmail: owner,
		at: hoursFromNow(-900),
	},
	{
		id: 'grant-7',
		toolId: 'aws',
		email: email('femi'),
		resource: 'Staging',
		level: 'PowerUser',
		status: 'Active',
		grantedByEmail: email('mary'),
		at: hoursFromNow(-200),
	},
	{
		id: 'grant-8',
		toolId: 'github',
		email: email('grace'),
		resource: 'exquis/web',
		level: 'Read',
		status: 'Invited',
		grantedByEmail: email('mary'),
		at: hoursFromNow(-26),
	},
	{
		id: 'grant-9',
		toolId: 'github',
		email: email('mary'),
		resource: 'exquis/infrastructure',
		level: 'Admin',
		status: 'Active',
		grantedByEmail: owner,
		at: hoursFromNow(-500),
	},
	{
		id: 'grant-10',
		toolId: 'aws',
		email: email('ada'),
		resource: 'Production',
		level: 'ReadOnly',
		status: 'Active',
		grantedByEmail: owner,
		at: hoursFromNow(-160),
	},
	{
		id: 'grant-11',
		toolId: 'github',
		email: email('ada'),
		resource: 'exquis/design-system',
		level: 'Write',
		status: 'Active',
		grantedByEmail: email('mary'),
		at: hoursFromNow(-130),
	},
];

export const dummyGrants: IAccessGrant[] = [...moreGrants, ...baseGrants];

export const dummyUsernames: Record<string, Record<string, string>> = {
	...baseUsernames,
	[owner]: { github: 'cornelius-okeke', aws: 'cornelius.okeke' },
	[email('grace')]: { github: 'grace-ibe' },
};

export const dummyOwnServices: Record<string, IOwnService[]> = {
	[owner]: [
		{ id: 'svc-1', name: 'Notion', note: 'Meeting notes and planning' },
		{ id: 'svc-2', name: 'Figma', note: 'Design review' },
		{ id: 'svc-3', name: '1Password', note: 'Shared team vault' },
	],
};

const moreAudit: IAuditEntry[] = [
	{
		id: 'audit-3',
		at: hoursFromNow(-200),
		byEmail: email('mary'),
		action: 'Granted access',
		detail: 'PowerUser on Staging in AWS for Femi Ade',
		result: 'Succeeded',
	},
	{
		id: 'audit-4',
		at: hoursFromNow(-160),
		byEmail: owner,
		action: 'Granted access',
		detail: 'ReadOnly on Production in AWS for Ada Okafor',
		result: 'Succeeded',
	},
	{
		id: 'audit-5',
		at: hoursFromNow(-130),
		byEmail: email('mary'),
		action: 'Granted access',
		detail: 'Write on exquis/design-system in GitHub for Ada Okafor',
		result: 'Succeeded',
	},
	{
		id: 'audit-6',
		at: hoursFromNow(-48),
		byEmail: email('mary'),
		action: 'Granted access',
		detail: 'Read on exquis/web in GitHub for Grace Ibe',
		result: 'Failed',
		reason: 'Grace Ibe has not added a GitHub username yet.',
	},
	{
		id: 'audit-7',
		at: hoursFromNow(-26),
		byEmail: email('mary'),
		action: 'Granted access',
		detail: 'Read on exquis/web in GitHub for Grace Ibe',
		result: 'Succeeded',
	},
	{
		id: 'audit-8',
		at: hoursFromNow(-80),
		byEmail: owner,
		action: 'Removed access',
		detail: 'Write on exquis/web in GitHub for Peter Ekpo',
		result: 'Succeeded',
	},
	{
		id: 'audit-9',
		at: hoursFromNow(-20),
		byEmail: email('mary'),
		action: 'Granted access',
		detail: 'Admin on Production in AWS for Mary Eze',
		result: 'Failed',
		reason: 'Only an admin can change their own access.',
	},
	{
		id: 'audit-10',
		at: hoursFromNow(-700),
		byEmail: owner,
		action: 'Connected a tool',
		detail: 'AWS key saved',
		result: 'Succeeded',
	},
	{
		id: 'audit-11',
		at: hoursFromNow(-710),
		byEmail: owner,
		action: 'Connected a tool',
		detail: 'GitHub key saved',
		result: 'Succeeded',
	},
];

export const dummyAudit: IAuditEntry[] = [...moreAudit, ...baseAudit].sort(
	(a, b) => b.at.localeCompare(a.at),
);

/** Unread bell items for the owner, so the bell has something in it. */
export const dummyNotices: INotice[] = [
	{
		id: 'n-1',
		recipientEmail: owner,
		kind: 'ticket',
		title: 'New ticket for you',
		detail: 'Access to the production AWS account, from Femi Ade',
		to: '/help-desk/tickets/TKT-13',
		at: hoursFromNow(-7),
		isRead: false,
	},
	{
		id: 'n-2',
		recipientEmail: owner,
		kind: 'ticket',
		title: 'Ticket moved to In review',
		detail: 'Fix the login button contrast in the dark theme, by Femi Ade',
		to: '/help-desk/tickets/TKT-11',
		at: hoursFromNow(-5),
		isRead: false,
	},
	{
		id: 'n-3',
		recipientEmail: owner,
		kind: 'chat',
		title: 'New message from Mary Eze',
		detail:
			'IT announcements: The VPN will be down for ten minutes at 18:00 today.',
		to: '/help-desk/chat?chat=chat-6',
		at: hoursFromNow(-4),
		isRead: false,
	},
	{
		id: 'n-4',
		recipientEmail: owner,
		kind: 'ticket',
		title: 'New comment',
		detail: 'Turn on MFA for every admin account, from Mary Eze',
		to: '/help-desk/tickets/TKT-7',
		at: hoursFromNow(-52),
		isRead: true,
	},
];
