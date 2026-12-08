import { create } from 'zustand';

import { dummyRoles, type IRole } from '@/data/roles';

type RoleDetails = Pick<IRole, 'name' | 'description' | 'permissions'>;

interface IRolesStore {
	roles: IRole[];
	/** Returns the new role's id. */
	createRole: (details: RoleDetails) => string;
	updateRole: (roleId: string, details: RoleDetails) => void;
	deleteRole: (roleId: string) => void;
}

export const useRolesStore = create<IRolesStore>((set) => ({
	roles: dummyRoles,
	createRole: (details) => {
		const id = crypto.randomUUID();
		set(({ roles }) => ({ roles: [...roles, { ...details, id }] }));
		return id;
	},
	updateRole: (roleId, details) =>
		set(({ roles }) => ({
			roles: roles.map((role) =>
				role.id === roleId && !role.isOwner ? { ...role, ...details } : role,
			),
		})),
	deleteRole: (roleId) =>
		set(({ roles }) => ({
			roles: roles.filter((role) => role.id !== roleId || role.isOwner),
		})),
}));
