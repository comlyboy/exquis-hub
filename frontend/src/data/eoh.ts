export interface IResume {
	/** Whose resume it is: the same email the person signs in with. */
	email: string;
	/** What they do, in a line, such as "Product designer". */
	headline: string;
	text: string;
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
		updatedAt: '2026-11-18T09:00:00.000Z',
		updatedByEmail: email('grace'),
		text: `Design lead with nine years of experience in product design, design systems and user research. Leads a team of five designers and works closely with engineering and product. Built and maintains a design system in Figma used by four product teams. Runs usability testing, workshops and accessibility reviews. Strong in prototyping, interaction design, visual design, stakeholder management and mentoring. Previously designed fintech and logistics dashboards used by thousands of customers. Comfortable with HTML, CSS and design tokens, and with writing clear design documentation.`,
	},
	{
		email: email('femi'),
		headline: 'Product designer',
		updatedAt: '2026-12-02T14:30:00.000Z',
		updatedByEmail: email('femi'),
		text: `Product designer with four years of experience designing web and mobile applications. Skilled in Figma, user flows, wireframes, prototyping and usability testing. Worked on onboarding, payments and settings flows for a subscription product, improving sign up completion. Collaborates with developers on handoff and reviews builds for quality. Interested in design systems, accessibility and data informed design. Comfortable presenting work to stakeholders and gathering customer feedback through interviews and surveys.`,
	},
	{
		email: email('mary'),
		headline: 'IT support specialist',
		updatedAt: '2026-10-05T11:15:00.000Z',
		updatedByEmail: email('mary'),
		text: `IT support specialist with six years of experience supporting staff, laptops, networks and cloud accounts. Manages user accounts, access requests and multi factor authentication in Google Workspace and Microsoft 365. Sets up and secures devices, handles asset tracking, patching and backups, and writes clear troubleshooting guides. Experienced with ticketing systems, onboarding and offboarding, VPN, Wi-Fi and printers. Familiar with AWS basics, scripting in Bash and PowerShell, and information security practice. Calm under pressure and good at explaining technical problems simply.`,
	},
	{
		email: email('grace'),
		headline: 'People partner',
		updatedAt: '2026-09-21T08:45:00.000Z',
		updatedByEmail: email('grace'),
		text: `People partner with seven years in human resources across technology and services companies. Runs recruitment, interviews, onboarding, performance reviews and leave administration. Drafts job descriptions, manages applicant tracking, and coaches managers on feedback and difficult conversations. Knowledge of employment policy, payroll coordination and employee engagement surveys. Organised, discreet and fair, with strong written communication and spreadsheet skills.`,
	},
];
