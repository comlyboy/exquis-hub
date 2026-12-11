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

/** One job description checked against some people: best fit first. Shown once, not kept. */
export interface IJobMatch {
	jobTitle: string;
	results: IPersonFit[];
}

const email = (name: string) => `${name}@exquisappfactory.com`;

export const dummyResumes: IResume[] = [
	{
		email: email('babatunde'),
		headline: 'Senior full stack engineer',
		summary:
			'Senior full stack engineer with nine years of experience building and running web platforms in TypeScript. Strongest in React, NestJS and serverless AWS, with a record of shipping payment and reporting products used by thousands of customers. Mentors engineers and leads technical design.',
		skills: [
			'TypeScript',
			'React',
			'Next.js',
			'NestJS',
			'Node.js',
			'AWS Lambda',
			'DynamoDB',
			'PostgreSQL',
			'GraphQL',
			'CI/CD',
			'Terraform',
		],
		experiences: [
			{
				title: 'Senior full stack engineer',
				company: 'Exquis App Factory',
				from: '2022-03',
				to: '',
				bullets: [
					'Lead the design and delivery of customer products across a React front end and a NestJS back end on AWS Lambda.',
					'Cut average API response time by 40 percent by moving hot paths to DynamoDB single table designs.',
					'Set up CI/CD pipelines with automated tests, linting and preview deployments for every pull request.',
					'Mentor four engineers and run weekly code reviews and design sessions.',
				],
			},
			{
				title: 'Full stack engineer',
				company: 'Paystream',
				from: '2019-01',
				to: '2022-02',
				bullets: [
					'Built a merchant dashboard in React and Node.js that processed payouts for more than 3,000 businesses.',
					'Designed a reconciliation service in PostgreSQL that removed a manual weekly finance process.',
					'Introduced contract tests between services, reducing release incidents.',
				],
			},
			{
				title: 'Software engineer',
				company: 'Brightloop Studio',
				from: '2017-06',
				to: '2018-12',
				bullets: [
					'Delivered client web applications in Angular and Express, from first prototype to production.',
				],
			},
		],
		education: [
			{
				qualification: 'BSc Computer Science',
				institution: 'Obafemi Awolowo University',
				year: '2016',
			},
		],
		updatedAt: '2026-12-05T10:20:00.000Z',
		updatedByEmail: email('grace'),
	},
	{
		email: email('damola'),
		headline: 'Senior full stack engineer',
		summary:
			'Senior full stack engineer with eight years of experience across e-commerce and logistics. Comfortable owning a feature from database schema to user interface, with deep experience in React, Node.js and PostgreSQL, and a focus on performance, accessibility and clear documentation.',
		skills: [
			'React',
			'TypeScript',
			'Node.js',
			'Express',
			'PostgreSQL',
			'Redis',
			'Docker',
			'Kubernetes',
			'AWS',
			'Playwright',
			'Accessibility',
		],
		experiences: [
			{
				title: 'Senior full stack engineer',
				company: 'Exquis App Factory',
				from: '2023-01',
				to: '',
				bullets: [
					'Own the order and fulfilment modules, from PostgreSQL schema to the React interface.',
					'Improved page load time by 35 percent with code splitting, caching in Redis and image optimisation.',
					'Introduced Playwright end to end tests that now guard every release.',
				],
			},
			{
				title: 'Full stack engineer',
				company: 'Kestrel Logistics',
				from: '2019-04',
				to: '2022-12',
				bullets: [
					'Built a live shipment tracking application used by dispatchers and customers.',
					'Containerised services with Docker and ran them on Kubernetes, simplifying deployments.',
					'Led the move from a monolith to services for billing and notifications.',
				],
			},
			{
				title: 'Frontend developer',
				company: 'Shoplane',
				from: '2017-02',
				to: '2019-03',
				bullets: [
					'Built storefront components in React and improved accessibility to meet WCAG guidelines.',
				],
			},
		],
		education: [
			{
				qualification: 'BEng Electrical and Electronics Engineering',
				institution: 'University of Ibadan',
				year: '2015',
			},
		],
		updatedAt: '2026-11-27T15:05:00.000Z',
		updatedByEmail: email('damola'),
	},
	{
		email: email('adeleke'),
		headline: 'Senior full stack engineer',
		summary:
			'Senior full stack engineer with seven years of experience in mobile and web products. Builds with React, React Native and Node.js on GraphQL APIs, and has led small teams through product launches. Strong in data modelling, testing and cloud cost control.',
		skills: [
			'React',
			'React Native',
			'TypeScript',
			'Node.js',
			'GraphQL',
			'MongoDB',
			'Google Cloud',
			'Jest',
			'Firebase',
			'Agile delivery',
		],
		experiences: [
			{
				title: 'Senior full stack engineer',
				company: 'Exquis App Factory',
				from: '2023-08',
				to: '',
				bullets: [
					'Build the company mobile app in React Native, sharing most logic with the web front end.',
					'Designed the GraphQL API that serves web and mobile, with schema review and automated tests.',
					'Reduced cloud spend by 25 percent through right sizing and caching.',
				],
			},
			{
				title: 'Full stack engineer',
				company: 'Northgate Services',
				from: '2020-05',
				to: '2023-07',
				bullets: [
					'Led a team of three to launch a customer self service portal in React and Node.js.',
					'Modelled customer and billing data in MongoDB and wrote Jest tests for critical flows.',
				],
			},
			{
				title: 'Junior software developer',
				company: 'Tidewater Digital',
				from: '2019-02',
				to: '2020-04',
				bullets: [
					'Maintained internal tools in JavaScript and fixed production issues with the support team.',
				],
			},
		],
		education: [
			{
				qualification: 'BSc Software Engineering',
				institution: 'Covenant University',
				year: '2018',
			},
		],
		updatedAt: '2026-12-08T09:40:00.000Z',
		updatedByEmail: email('adeleke'),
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
