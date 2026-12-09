import { daysFromNow } from '@/lib/dates';

export type PlanStage =
	'Draft' | 'Waiting for approval' | 'Sent back' | 'Active' | 'History';
export type CheckInRhythm = 'Daily' | 'Weekly' | 'Every two weeks';
export type AssignmentStatus = 'Not started' | 'In progress' | 'Completed';

export const rhythms: CheckInRhythm[] = ['Daily', 'Weekly', 'Every two weeks'];
export const skillLevels = ['Beginner', 'Intermediate', 'Advanced'];

export interface IMilestone {
	week: number;
	title: string;
	isDone: boolean;
}

export interface IPlan {
	id: string;
	ownerEmail: string;
	title: string;
	rhythm: CheckInRhythm;
	stage: PlanStage;
	milestones: IMilestone[];
	resources: string[];
	/** The manager's note when the plan was sent back. */
	comment?: string;
	approvedAt?: string;
}

export interface ICheckIn {
	id: string;
	ownerEmail: string;
	/** A plan or an assigned course. */
	targetId: string;
	targetTitle: string;
	progress: string;
	blockers: string;
	nextSteps: string;
	link?: string;
	fileName?: string;
	createdAt: string;
}

export interface IAssignment {
	id: string;
	assigneeEmail: string;
	title: string;
	description: string;
	link: string;
	deadline: string;
	status: AssignmentStatus;
}

const email = (name: string) => `${name}@exquisappfactory.com`;
const milestones = (titles: string[], doneCount: number): IMilestone[] =>
	titles.map((title, index) => ({
		week: index + 1,
		title,
		isDone: index < doneCount,
	}));

export const dummyPlans: IPlan[] = [
	{
		id: 'plan-ada',
		ownerEmail: email('ada'),
		title: 'Grow into design leadership',
		rhythm: 'Weekly',
		stage: 'Active',
		milestones: milestones(
			[
				'Run better one to ones',
				'Give useful feedback',
				'Plan the team roadmap',
				'Coach a designer',
			],
			2,
		),
		resources: [
			'Giving useful feedback (course)',
			'Reading list for new leads',
		],
		approvedAt: daysFromNow(-20),
	},
	{
		id: 'plan-ada-old',
		ownerEmail: email('ada'),
		title: 'Accessible design',
		rhythm: 'Weekly',
		stage: 'History',
		milestones: milestones(['Learn the guidelines', 'Audit one product'], 2),
		resources: ['Web accessibility guidelines'],
		approvedAt: daysFromNow(-120),
	},
	{
		id: 'plan-femi',
		ownerEmail: email('femi'),
		title: 'Become a stronger product designer',
		rhythm: 'Weekly',
		stage: 'Active',
		milestones: milestones(
			['Research basics', 'Prototype and test', 'Present findings'],
			1,
		),
		resources: ['User research primer'],
		approvedAt: daysFromNow(-30),
	},
	{
		id: 'plan-ngozi',
		ownerEmail: email('ngozi'),
		title: 'Learn design systems',
		rhythm: 'Every two weeks',
		stage: 'Waiting for approval',
		milestones: milestones(
			['Study our components', 'Document one pattern', 'Contribute a fix'],
			0,
		),
		resources: ['Design system handbook'],
	},
];

export const dummyCheckIns: ICheckIn[] = [
	{
		id: 'check-1',
		ownerEmail: email('ada'),
		targetId: 'plan-ada',
		targetTitle: 'Grow into design leadership',
		progress: 'Ran two one to ones with an agenda.',
		blockers: '',
		nextSteps: 'Draft feedback notes.',
		createdAt: daysFromNow(-4),
	},
	{
		id: 'check-2',
		ownerEmail: email('femi'),
		targetId: 'plan-femi',
		targetTitle: 'Become a stronger product designer',
		progress: 'Finished the research reading.',
		blockers: 'Need users to test with.',
		nextSteps: 'Recruit three people.',
		createdAt: daysFromNow(-16),
	},
];

export const dummyAssignments: IAssignment[] = [
	{
		id: 'as-1',
		assigneeEmail: email('ada'),
		title: 'Information security basics',
		description: 'Required for everyone. Passwords, phishing and reporting.',
		link: 'https://example.com/security-basics',
		deadline: daysFromNow(3),
		status: 'In progress',
	},
	{
		id: 'as-2',
		assigneeEmail: email('ada'),
		title: 'Code of conduct',
		description: 'How we work with each other.',
		link: 'https://example.com/code-of-conduct',
		deadline: daysFromNow(-10),
		status: 'Completed',
	},
	{
		id: 'as-3',
		assigneeEmail: email('femi'),
		title: 'Information security basics',
		description: 'Required for everyone. Passwords, phishing and reporting.',
		link: 'https://example.com/security-basics',
		deadline: daysFromNow(-2),
		status: 'Not started',
	},
	{
		id: 'as-4',
		assigneeEmail: email('ngozi'),
		title: 'Code of conduct',
		description: 'How we work with each other.',
		link: 'https://example.com/code-of-conduct',
		deadline: daysFromNow(12),
		status: 'Not started',
	},
];
