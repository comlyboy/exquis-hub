export type SubscriptionStatus = 'Active' | 'Cancelled';
export type BillingCycle = 'Monthly' | 'Yearly' | 'Usage based';

export interface ISubscriptionCharge {
	id: string;
	/** The month billed, such as 2026-11. */
	month: string;
	amount: number;
	invoiceReference: string;
}

export interface ISubscription {
	id: string;
	vendor: string;
	/** The plan, such as Team or Pro. */
	name: string;
	category: string;
	billingCycle: BillingCycle;
	currency: string;
	/** The fixed price each cycle. Usage based bills have none; they use charges. */
	amount: number | null;
	seatsBought: number;
	seatEmails: string[];
	ownerEmail: string;
	renewalDate: string;
	autoRenew: boolean;
	status: SubscriptionStatus;
	/** A label only, such as "Company Visa ending 4417". Never a card number. */
	paymentMethod: string;
	/** Where the vendor's admin page lives. Never store a password. */
	adminUrl: string;
	charges: ISubscriptionCharge[];
}

export const subscriptionCategories = [
	'Cloud',
	'AI tools',
	'Dev tools',
	'Design',
	'Other',
];

export const billingCycles: BillingCycle[] = [
	'Monthly',
	'Yearly',
	'Usage based',
];

/** The company is US based with a Nigerian subsidiary, so each subscription picks its own currency. */
export const currencies = [
	{ code: 'USD', label: 'USD, US dollar' },
	{ code: 'NGN', label: 'NGN, Nigerian naira' },
	{ code: 'EUR', label: 'EUR, euro' },
	{ code: 'GBP', label: 'GBP, pound sterling' },
];

const email = (name: string) => `${name}@exquisappfactory.com`;

export const dummySubscriptions: ISubscription[] = [
	{
		id: 'SUB-001',
		vendor: 'AWS',
		name: 'Production account',
		category: 'Cloud',
		billingCycle: 'Usage based',
		currency: 'USD',
		amount: null,
		seatsBought: 3,
		seatEmails: [email('cornelius.okeke'), email('david')],
		ownerEmail: email('cornelius.okeke'),
		renewalDate: '2027-01-01',
		autoRenew: true,
		status: 'Active',
		paymentMethod: 'Company Visa ending 4417',
		adminUrl: 'https://console.aws.amazon.com',
		charges: [
			{
				id: 'CHG-003',
				month: '2026-11',
				amount: 1284.6,
				invoiceReference: 'AWS-INV-2026-11',
			},
			{
				id: 'CHG-002',
				month: '2026-10',
				amount: 1192.15,
				invoiceReference: 'AWS-INV-2026-10',
			},
			{
				id: 'CHG-001',
				month: '2026-09',
				amount: 1103.4,
				invoiceReference: 'AWS-INV-2026-09',
			},
		],
	},
	{
		id: 'SUB-002',
		vendor: 'Anthropic',
		name: 'Claude Code, Max',
		category: 'AI tools',
		billingCycle: 'Monthly',
		currency: 'USD',
		amount: 200,
		seatsBought: 4,
		seatEmails: [email('cornelius.okeke'), email('ada'), email('david')],
		ownerEmail: email('cornelius.okeke'),
		renewalDate: '2026-12-18',
		autoRenew: true,
		status: 'Active',
		paymentMethod: 'Company Visa ending 4417',
		adminUrl: 'https://console.anthropic.com',
		charges: [],
	},
	{
		id: 'SUB-003',
		vendor: 'Cursor',
		name: 'Teams',
		category: 'Dev tools',
		billingCycle: 'Monthly',
		currency: 'USD',
		amount: 40,
		seatsBought: 5,
		seatEmails: [email('david'), email('grace')],
		ownerEmail: email('david'),
		renewalDate: '2026-12-27',
		autoRenew: true,
		status: 'Active',
		paymentMethod: 'Company Visa ending 4417',
		adminUrl: 'https://cursor.com/dashboard',
		charges: [],
	},
	{
		id: 'SUB-004',
		vendor: 'OpenAI',
		name: 'ChatGPT Team',
		category: 'AI tools',
		billingCycle: 'Monthly',
		currency: 'USD',
		amount: 30,
		seatsBought: 6,
		seatEmails: [email('ada'), email('grace')],
		ownerEmail: email('ada'),
		renewalDate: '2027-01-09',
		autoRenew: true,
		status: 'Active',
		paymentMethod: 'Company Visa ending 4417',
		adminUrl: 'https://chatgpt.com/admin',
		charges: [],
	},
	{
		id: 'SUB-005',
		vendor: 'Figma',
		name: 'Professional',
		category: 'Design',
		billingCycle: 'Yearly',
		currency: 'USD',
		amount: 1800,
		seatsBought: 4,
		seatEmails: [email('ada')],
		ownerEmail: email('ada'),
		renewalDate: '2027-03-14',
		autoRenew: false,
		status: 'Active',
		paymentMethod: 'Company Visa ending 4417',
		adminUrl: 'https://www.figma.com/files',
		charges: [],
	},
	{
		id: 'SUB-006',
		vendor: 'MTN Business',
		name: 'Office internet, Lagos',
		category: 'Other',
		billingCycle: 'Monthly',
		currency: 'NGN',
		amount: 185000,
		seatsBought: 1,
		seatEmails: [],
		ownerEmail: email('david'),
		renewalDate: '2026-12-31',
		autoRenew: true,
		status: 'Active',
		paymentMethod: 'Nigeria subsidiary account',
		adminUrl: '',
		charges: [],
	},
];
