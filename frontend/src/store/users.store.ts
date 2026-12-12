import { create } from 'zustand';

import { dummyUsers, type IUser } from '@/data/users';
import { sendHttpRequest } from '@/lib/http';
import { useAlertStore } from '@/store/alert.store';

interface IUsersStore {
	users: IUser[];
	/** Creates the account on the server with a temporary password, emailed to the person, who sets their own at first sign in. Resolves false when refused. */
	invite: (user: Omit<IUser, 'status'>) => Promise<boolean>;
	updateUser: (email: string, changes: Partial<Omit<IUser, 'email'>>) => void;
}

export const useUsersStore = create<IUsersStore>((set) => ({
	users: dummyUsers,
	invite: async (user) => {
		try {
			const { message } = await sendHttpRequest({
				url: '/users',
				method: 'POST',
				data: {
					name: user.name,
					email: user.email,
					jobTitle: user.jobTitle,
					department: user.department,
					managerEmail: user.managerEmail,
					roleIds: user.roleIds,
				},
			});
			set(({ users }) => ({
				users: [...users, { ...user, status: 'Invited' }],
			}));
			useAlertStore
				.getState()
				.showSuccess(
					typeof message === 'string' ? message : 'Invitation sent!',
				);
			return true;
		} catch (error) {
			useAlertStore.getState().showError(error, 'Could not invite them.');
			return false;
		}
	},
	updateUser: (email, changes) =>
		set(({ users }) => ({
			users: users.map((user) =>
				user.email === email ? { ...user, ...changes } : user,
			),
		})),
}));
