import { create } from 'zustand';

import { dummyUsers, type IUser } from '@/data/users';

interface IUsersStore {
	users: IUser[];
	invite: (user: Omit<IUser, 'status'>) => void;
	updateUser: (email: string, changes: Partial<Omit<IUser, 'email'>>) => void;
}

export const useUsersStore = create<IUsersStore>((set) => ({
	users: dummyUsers,
	invite: (user) =>
		set(({ users }) => ({ users: [...users, { ...user, status: 'Invited' }] })),
	updateUser: (email, changes) =>
		set(({ users }) => ({
			users: users.map((user) =>
				user.email === email ? { ...user, ...changes } : user,
			),
		})),
}));
