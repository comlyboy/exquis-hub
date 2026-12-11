/** One job someone has held: what it was, when, and what they did in it. */
export interface IExperience {
	title: string;
	company: string;
	/** The month it started, such as 2021-03. */
	from: string;
	/** The month it ended. Empty means they still do it. */
	to: string;
	/** What they did and achieved, one point each. */
	bullets: string[];
}

export interface IEducation {
	qualification: string;
	institution: string;
	/** The year it was finished, or the years it ran. */
	year: string;
}

export interface IResume {
	/** Whose resume it is: the same email the person signs in with. */
	email: string;
	/** What they do, in a line, such as "Product designer". */
	headline: string;
	summary: string;
	skills: string[];
	/** Newest first. */
	experiences: IExperience[];
	education: IEducation[];
	updatedAt: string;
	/** Who last changed it, since HR may keep a resume for someone else. */
	updatedByEmail: string;
}

/** How one person's resume fits one job. */
export interface IPersonFit {
	email: string;
	/** 0 to 100. */
	score: number;
	verdict: 'Strong fit' | 'Good fit' | 'Partial fit' | 'Weak fit';
	matched: string[];
	missing: string[];
	advice: string[];
}

/** One job description checked against some people. Kept, so the answer can be read again. */
export interface IJobCheck {
	id: string;
	jobTitle: string;
	description: string;
	createdAt: string;
	createdByEmail: string;
	/** Best fit first. */
	results: IPersonFit[];
}

const email = (name: string) => `${name}@exquisappfactory.com`;

export const dummyResumes: IResume[] = [
	{
		email: email('ada'),
		headline: 'Design lead',
		summary:
			'Design lead with nine years of experience in product design, design systems and user research. Leads a team of five designers and works closely with engineering and product.',
		skills: [
			'Figma',
			'Design systems',
			'User research',
			'Prototyping',
			'Accessibility',
			'Mentoring',
		],
		experiences: [
			{
				title: 'Design lead',
				company: 'Exquis App Factory',
				from: '2023-02',
				to: '',
				bullets: [
					'Lead a team of five designers across four product teams.',
					'Built and maintain the design system in Figma used by every product team.',
					'Run usability testing, workshops and accessibility reviews each quarter.',
				],
			},
			{
				title: 'Senior product designer',
				company: 'Paystream',
				from: '2019-06',
				to: '2023-01',
				bullets: [
					'Designed fintech and logistics dashboards used by thousands of customers.',
					'Introduced design tokens and wrote clear design documentation for engineers.',
				],
			},
		],
		education: [
			{
				qualification: 'BSc Industrial Design',
				institution: 'University of Lagos',
				year: '2016',
			},
		],
		updatedAt: '2026-11-18T09:00:00.000Z',
		updatedByEmail: email('grace'),
	},
	{
		email: email('femi'),
		headline: 'Product designer',
		summary:
			'Product designer with four years of experience designing web and mobile applications. Interested in design systems, accessibility and data informed design.',
		skills: [
			'Figma',
			'Wireframes',
			'User flows',
			'Usability testing',
			'Prototyping',
		],
		experiences: [
			{
				title: 'Product designer',
				company: 'Exquis App Factory',
				from: '2024-01',
				to: '',
				bullets: [
					'Designed onboarding, payments and settings flows for a subscription product, improving sign up completion.',
					'Collaborate with developers on handoff and review builds for quality.',
				],
			},
			{
				title: 'Junior designer',
				company: 'Brightloop Studio',
				from: '2022-07',
				to: '2023-12',
				bullets: [
					'Produced wireframes and prototypes for web and mobile clients.',
					'Gathered customer feedback through interviews and surveys.',
				],
			},
		],
		education: [
			{
				qualification: 'BSc Computer Science',
				institution: 'Covenant University',
				year: '2021',
			},
		],
		updatedAt: '2026-12-02T14:30:00.000Z',
		updatedByEmail: email('femi'),
	},
	{
		email: email('mary'),
		headline: 'IT support specialist',
		summary:
			'IT support specialist with six years of experience supporting staff, laptops, networks and cloud accounts. Calm under pressure and good at explaining technical problems simply.',
		skills: [
			'Google Workspace',
			'Microsoft 365',
			'Multi factor authentication',
			'Asset tracking',
			'Bash',
			'PowerShell',
			'AWS basics',
		],
		experiences: [
			{
				title: 'IT support specialist',
				company: 'Exquis App Factory',
				from: '2022-04',
				to: '',
				bullets: [
					'Manage user accounts, access requests and multi factor authentication.',
					'Set up and secure devices, and handle patching, backups and asset tracking.',
					'Write clear troubleshooting guides used by the whole company.',
				],
			},
			{
				title: 'Helpdesk analyst',
				company: 'Northgate Services',
				from: '2020-09',
				to: '2022-03',
				bullets: [
					'Resolved tickets for networks, VPN, Wi-Fi and printers.',
					'Handled onboarding and offboarding of staff.',
				],
			},
		],
		education: [
			{
				qualification: 'HND Computer Engineering',
				institution: 'Yaba College of Technology',
				year: '2018',
			},
		],
		updatedAt: '2026-10-05T11:15:00.000Z',
		updatedByEmail: email('mary'),
	},
	{
		email: email('grace'),
		headline: 'People partner',
		summary:
			'People partner with seven years in human resources across technology and services companies. Organised, discreet and fair, with strong written communication.',
		skills: [
			'Recruitment',
			'Onboarding',
			'Performance reviews',
			'Employment policy',
			'Payroll coordination',
		],
		experiences: [
			{
				title: 'People partner',
				company: 'Exquis App Factory',
				from: '2023-05',
				to: '',
				bullets: [
					'Run recruitment, interviews, onboarding and leave administration.',
					'Coach managers on feedback and difficult conversations.',
				],
			},
			{
				title: 'HR officer',
				company: 'Kestrel Logistics',
				from: '2019-02',
				to: '2023-04',
				bullets: [
					'Drafted job descriptions and managed the applicant tracking system.',
					'Ran employee engagement surveys and reported the results.',
				],
			},
		],
		education: [
			{
				qualification: 'BA Human Resource Management',
				institution: 'University of Ibadan',
				year: '2017',
			},
		],
		updatedAt: '2026-09-21T08:45:00.000Z',
		updatedByEmail: email('grace'),
	},
];
