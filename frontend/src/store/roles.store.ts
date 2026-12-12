import { create } from 'zustand';

import { type IRole } from '@/data/roles';
import { sendHttpRequest } from '@/lib/http';
import { useAlertStore } from '@/store/alert.store';

interface IRolePayload {
	name: string;
	description?: string;
	permissions: string[];
}

interface IRolesStore {
	roles: IRole[];
	isLoading: boolean;
	/** When the list last loaded, as an ISO date. Null means it has not yet (or needs to again). */
	lastFetchedAt: string | null;
	/** One role's record by id, so revisiting its page does not ask again. */
	rolesById: Record<string, IRole>;

	/** Skipped once `lastFetchedAt` is set, unless `force`. */
	fetchRoles: (force?: boolean) => Promise<void>;
	/** One role for its page. Reuses the cached one unless `force`. Null when it cannot be loaded. */
	fetchRole: (roleId: string, force?: boolean) => Promise<IRole | null>;
	updateRole: (roleId: string, payload: IRolePayload) => Promise<boolean>;
	/** Resolves to the new role's id, or null if it failed. */
	createRole: (payload: IRolePayload) => Promise<string | null>;
	deleteRole: (roleId: string) => Promise<boolean>;
	/** Forgets everything, when someone signs out. */
	reset: () => void;
}

const emptyState = {
	roles: [],
	isLoading: false,
	lastFetchedAt: null,
	rolesById: {},
};

function withoutRole(rolesById: Record<string, IRole>, roleId: string) {
	return Object.fromEntries(
		Object.entries(rolesById).filter(([id]) => id !== roleId),
	);
}

export const useRolesStore = create<IRolesStore>((set, get) => ({
	...emptyState,

	fetchRoles: async (force = false) => {
		if (!force && get().lastFetchedAt) return;
		set({ isLoading: true });
		try {
			const { data } = await sendHttpRequest<{ roles: IRole[] }>({
				url: '/roles',
			});
			set({
				roles: data?.roles ?? [],
				lastFetchedAt: new Date().toISOString(),
			});
		} catch (error) {
			set({ roles: [] });
			useAlertStore.getState().showError(error, 'Could not load roles.');
		} finally {
			set({ isLoading: false });
		}
	},

	fetchRole: async (roleId, force = false) => {
		const cached = get().rolesById[roleId];
		if (!force && cached) return cached;
		try {
			const { data } = await sendHttpRequest<{ role: IRole }>({
				url: `/roles/${roleId}`,
			});
			const role = data?.role ?? null;
			if (role) {
				set((state) => ({ rolesById: { ...state.rolesById, [roleId]: role } }));
			}
			return role;
		} catch (error) {
			useAlertStore.getState().showError(error, 'Could not load this role.');
			return null;
		}
	},

	updateRole: async (roleId, payload) => {
		try {
			await sendHttpRequest({
				url: `/roles/${roleId}`,
				method: 'PATCH',
				data: payload,
			});
			useAlertStore.getState().showSuccess('Role updated.');
			set((state) => ({ rolesById: withoutRole(state.rolesById, roleId) }));
			await get().fetchRoles(true);
			return true;
		} catch (error) {
			useAlertStore
				.getState()
				.showError(error, 'Could not update the role. Please try again.');
			return false;
		}
	},

	createRole: async (payload) => {
		try {
			const { data } = await sendHttpRequest<{ role: { id: string } }>({
				url: '/roles',
				method: 'POST',
				data: payload,
			});
			useAlertStore.getState().showSuccess('Role created.');
			await get().fetchRoles(true);
			return data?.role.id ?? null;
		} catch (error) {
			useAlertStore
				.getState()
				.showError(error, 'Could not create the role. Please try again.');
			return null;
		}
	},

	deleteRole: async (roleId) => {
		try {
			await sendHttpRequest({ url: `/roles/${roleId}`, method: 'DELETE' });
			set((state) => ({
				roles: state.roles.filter((role) => role.id !== roleId),
				rolesById: withoutRole(state.rolesById, roleId),
			}));
			useAlertStore.getState().showSuccess('Role deleted.');
			return true;
		} catch (error) {
			useAlertStore
				.getState()
				.showError(error, 'Could not delete the role. Please try again.');
			return false;
		}
	},

	reset: () => set(emptyState),
}));
