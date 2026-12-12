import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	NotFoundException,
} from '@nestjs/common';

import { type IRole } from '../../constant/index.js';
import { type RolesDaoService } from '../../daos/roles-dao.service.js';
import { type UsersDaoService } from '../../daos/users-dao.service.js';
import { type ICurrentUser } from '../users/entities/user.interface.js';
import { RolesService } from './roles.service.js';

const owner = {
	id: 'owner-1',
	isOwner: true,
	permissions: [],
	businessId: 'user:::biz1',
} as unknown as ICurrentUser;
const manager = {
	id: 'manager-1',
	isOwner: false,
	permissions: ['role:add', 'role:edit', 'ticket:view'],
	businessId: 'user:::biz1',
} as unknown as ICurrentUser;

function setup(holders: string[][] = []) {
	let counter = 0;
	const stored = new Map<string, IRole & { isDeleted?: boolean }>([
		[
			'owner-role',
			{
				id: 'owner-role',
				name: 'Super admin',
				description: '',
				permissions: [],
				isOwner: true,
			},
		],
	]);
	const live = () => [...stored.values()].filter((role) => !role.isDeleted);
	const rolesDao = {
		getAll: async () => live(),
		getManyByIds: async (_businessId: string, ids: string[]) =>
			live().filter((role) => ids.includes(role.id)),
		create: async (_businessId: string, role: Omit<IRole, 'id'>) => {
			const created = { ...role, id: `role-${++counter}` };
			stored.set(created.id, created);
			return created;
		},
		updateOne: async (id: string, data: Partial<IRole>) => {
			stored.set(id, { ...stored.get(id)!, ...data });
		},
	};
	const usersDao = {
		getAll: async () => holders.map((roleIds) => ({ roleIds })),
	};
	const service = new RolesService(
		rolesDao as unknown as RolesDaoService,
		usersDao as unknown as UsersDaoService,
	);
	return { service, stored };
}

describe('RolesService', () => {
	it('lets an owner add a role before there are any other people', async () => {
		const { service, stored } = setup();
		const result = await service.createRole(owner, {
			name: 'Support lead',
			permissions: ['ticket:view', 'ticket:add'],
		});
		const id = result.data?.role.id as string;
		expect(stored.get(id)?.name).toBe('Support lead');
	});

	it('gives a role its own generated id, not one made from its name', async () => {
		const { service } = setup();
		const result = await service.createRole(owner, {
			name: 'Support lead',
			permissions: ['ticket:view'],
		});
		expect(result.data?.role.id).toBe('role-1');
	});

	it('refuses a second role with the same name, whatever the letter case', async () => {
		const { service } = setup();
		await service.createRole(owner, {
			name: 'Support lead',
			permissions: ['ticket:view'],
		});
		await expect(
			service.createRole(owner, {
				name: ' support LEAD ',
				permissions: ['ticket:view'],
			}),
		).rejects.toThrow(ConflictException);
	});

	it('refuses a permission that does not exist', async () => {
		const { service } = setup();
		await expect(
			service.createRole(owner, { name: 'Odd', permissions: ['made:up'] }),
		).rejects.toThrow(BadRequestException);
	});

	it('only lets someone grant permissions they hold themselves', async () => {
		const { service } = setup();
		await expect(
			service.createRole(manager, {
				name: 'Sneaky',
				permissions: ['ticket:view', 'user:add'],
			}),
		).rejects.toThrow(ForbiddenException);
		await expect(
			service.createRole(manager, {
				name: 'Fine',
				permissions: ['ticket:view'],
			}),
		).resolves.toBeDefined();
	});

	it('keeps the owner role as it is', async () => {
		const { service } = setup();
		await expect(
			service.updateRole(owner, 'owner-role', {
				name: 'Renamed',
				permissions: ['ticket:view'],
			}),
		).rejects.toThrow(ForbiddenException);
		await expect(service.deleteRole(owner, 'owner-role')).rejects.toThrow(
			ForbiddenException,
		);
	});

	it('updates a role, keeping its id, and lets it keep its own name', async () => {
		const { service, stored } = setup();
		const { data } = await service.createRole(owner, {
			name: 'Support lead',
			permissions: ['ticket:view'],
		});
		const id = data?.role.id as string;
		await service.updateRole(owner, id, {
			name: 'Support lead',
			permissions: ['ticket:view', 'ticket:add'],
		});
		expect(stored.get(id)?.permissions).toEqual(['ticket:view', 'ticket:add']);
	});

	it('will not delete a role someone still holds', async () => {
		const { service, stored } = setup([['role-1']]);
		const { data } = await service.createRole(owner, {
			name: 'Support lead',
			permissions: ['ticket:view'],
		});
		const id = data?.role.id as string;
		await expect(service.deleteRole(owner, id)).rejects.toThrow(
			ConflictException,
		);
		expect(stored.get(id)?.isDeleted).toBeUndefined();
	});

	it('soft deletes a role nobody holds, and then cannot find it', async () => {
		const { service, stored } = setup();
		const { data } = await service.createRole(owner, {
			name: 'Support lead',
			permissions: ['ticket:view'],
		});
		const id = data?.role.id as string;
		await service.deleteRole(owner, id);
		expect(stored.get(id)?.isDeleted).toBe(true);
		await expect(service.getRole(owner, id)).rejects.toThrow(NotFoundException);
	});

	it('needs a business first', async () => {
		const { service } = setup();
		await expect(
			service.getRoles({ isOwner: true, permissions: [] } as never),
		).rejects.toThrow(BadRequestException);
	});
});
