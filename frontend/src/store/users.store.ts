import { create } from 'zustand';

import { dummyModuleRoles, dummyUsers, type IUser } from '@/data/users';

interface IUsersStore {
	users: IUser[];
	moduleRoles: Record<string, string[]>;
	invite: (user: Omit<IUser, 'status'>) => void;
	toggleModuleRole: (moduleName: string, role: string) => void;
}

export const useUsersStore = create<IUsersStore>((set) => ({
	users: dummyUsers,
	moduleRoles: dummyModuleRoles,
	invite: (user) =>
		set(({ users }) => ({ users: [...users, { ...user, status: 'Invited' }] })),
	toggleModuleRole: (moduleName, role) =>
		set(({ moduleRoles }) => {
			const current = moduleRoles[moduleName] ?? [];
			return {
				moduleRoles: {
					...moduleRoles,
					[moduleName]: current.includes(role)
						? current.filter((item) => item !== role)
						: [...current, role],
				},
			};
		}),
}));
