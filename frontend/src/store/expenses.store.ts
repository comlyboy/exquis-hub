import { create } from 'zustand';

import { dummyClaims, type ClaimStatus, type IClaim } from '@/data/expenses';

interface IExpensesStore {
	claims: IClaim[];
	submitClaim: (claim: Omit<IClaim, 'id' | 'status'>) => void;
	setStatus: (id: string, status: ClaimStatus) => void;
}

export const useExpensesStore = create<IExpensesStore>((set) => ({
	claims: dummyClaims,
	submitClaim: (claim) =>
		set(({ claims }) => ({
			claims: [
				{
					...claim,
					id: `EXP-${String(67 + claims.length).padStart(3, '0')}`,
					status: 'Pending',
				},
				...claims,
			],
		})),
	setStatus: (id, status) =>
		set(({ claims }) => ({
			claims: claims.map((claim) =>
				claim.id === id ? { ...claim, status } : claim,
			),
		})),
}));
