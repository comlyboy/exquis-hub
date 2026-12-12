import { create } from 'zustand';

import { dummyUsers, type IUser, type UserStatus } from '@/data/users';
import { sendHttpRequest } from '@/lib/http';
import { useAlertStore } from '@/store/alert.store';

/** A person of the business, as the server lists them. */
export interface IMember {
	id: string;
	email: string;
	name: string;
	department: string;
	jobTitle: string;
	managerEmail?: string;
	/** The ids of the person's roles. The owner holds every permission without one, so has none. */
	roles?: string[];
	/** The owner holds every permission without a role. */
	type: 'owner' | 'user';
	status: UserStatus;
}

interface IInvitePayload {
	name: string;
	email: string;
	jobTitle: string;
	department: string;
	managerEmail?: string;
	roles: string[];
}

interface IUsersStore {
	/** The people of the business, from the server. What the Users screens use. */
	members: IMember[];
	isLoadingMembers: boolean;
	/** When the list last loaded, as an ISO date. Null means it has not yet (or needs to again). */
	membersFetchedAt: string | null;
	/** Skipped once loaded, unless `force`. */
	fetchMembers: (force?: boolean) => Promise<void>;
	/** Creates the account on the server with a temporary password, emailed to the person, who sets their own at first sign in. Resolves false when refused. */
	invite: (payload: IInvitePayload) => Promise<boolean>;
	/** Forgets what was loaded, when someone signs out. */
	reset: () => void;

	/** Sample people the other modules still read, until each of them is connected to the server. */
	users: IUser[];
	updateUser: (email: string, changes: Partial<Omit<IUser, 'email'>>) => void;
}

export const useUsersStore = create<IUsersStore>((set, get) => ({
	members: [],
	isLoadingMembers: false,
	membersFetchedAt: null,

	fetchMembers: async (force = false) => {
		if (!force && get().membersFetchedAt) return;
		set({ isLoadingMembers: true });
		try {
			const { data } = await sendHttpRequest<{ users: IMember[] }>({
				url: '/users',
			});
			set({
				members: data?.users ?? [],
				membersFetchedAt: new Date().toISOString(),
			});
		} catch (error) {
			set({ members: [] });
			useAlertStore.getState().showError(error, 'Could not load people.');
		} finally {
			set({ isLoadingMembers: false });
		}
	},

	invite: async (payload) => {
		try {
			const { message } = await sendHttpRequest({
				url: '/users',
				method: 'POST',
				data: payload,
			});
			useAlertStore
				.getState()
				.showSuccess(
					typeof message === 'string' ? message : 'Invitation sent!',
				);
			await get().fetchMembers(true);
			return true;
		} catch (error) {
			useAlertStore.getState().showError(error, 'Could not invite them.');
			return false;
		}
	},

	reset: () =>
		set({ members: [], isLoadingMembers: false, membersFetchedAt: null }),

	users: dummyUsers,
	updateUser: (email, changes) =>
		set(({ users }) => ({
			users: users.map((user) =>
				user.email === email ? { ...user, ...changes } : user,
			),
		})),
}));
