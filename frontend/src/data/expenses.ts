export type ClaimStatus = 'Pending' | 'Approved' | 'Paid' | 'Rejected';

export interface IClaim {
	id: string;
	purpose: string;
	submittedBy: string;
	category: string;
	amount: number;
	date: string;
	status: ClaimStatus;
}

export const expenseCategories = [
	'Transport',
	'Meals',
	'Software',
	'Equipment',
];

export const dummyClaims: IClaim[] = [
	{
		id: 'EXP-071',
		purpose: 'Taxi to client meeting',
		submittedBy: 'Femi Ade',
		category: 'Transport',
		amount: 12500,
		date: '2026-12-05',
		status: 'Pending',
	},
	{
		id: 'EXP-070',
		purpose: 'Design tool subscription',
		submittedBy: 'Ngozi Ali',
		category: 'Software',
		amount: 38000,
		date: '2026-12-04',
		status: 'Pending',
	},
	{
		id: 'EXP-068',
		purpose: 'Team lunch',
		submittedBy: 'Ada Okafor',
		category: 'Meals',
		amount: 54200,
		date: '2026-11-28',
		status: 'Approved',
	},
	{
		id: 'EXP-065',
		purpose: 'Replacement keyboard',
		submittedBy: 'Bola Ojo',
		category: 'Equipment',
		amount: 21000,
		date: '2026-11-20',
		status: 'Paid',
	},
	{
		id: 'EXP-061',
		purpose: 'Airport parking',
		submittedBy: 'David Kalu',
		category: 'Transport',
		amount: 6000,
		date: '2026-11-12',
		status: 'Rejected',
	},
];
