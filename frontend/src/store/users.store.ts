import { create } from 'zustand';

import { dummyUsers, type IUser } from '@/data/users';

interface IUsersStore {
	users: IUser[];
	invite: (user: Omit<IUser, 'status'>) => void;
	setRoles: (email: string, roleIds: string[]) => void;
}

export const useUsersStore = create<IUsersStore>((set) => ({
	users: dummyUsers,
	invite: (user) =>
		set(({ users }) => ({ users: [...users, { ...user, status: 'Invited' }] })),
	setRoles: (email, roleIds) =>
		set(({ users }) => ({
			users: users.map((user) =>
				user.email === email ? { ...user, roleIds } : user,
			),
		})),
}));
