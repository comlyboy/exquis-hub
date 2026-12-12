import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';

import {
	DefinedUserPermissionsArray,
	ResponseMessageEnum,
} from '../../constant/index.js';
import { RolesDaoService } from '../../daos/roles-dao.service.js';
import { UsersDaoService } from '../../daos/users-dao.service.js';
import { apiResult } from '../../utils/api-result.js';
import { type ICurrentUser } from '../users/entities/user.interface.js';
import { type CreateRoleDto, type UpdateRoleDto } from './dto/role.dto.js';

@Injectable()
export class RolesService {
	constructor(
		private readonly rolesDao: RolesDaoService,
		private readonly usersDao: UsersDaoService,
	) {}

	async getRoles(businessId: string) {
		const roles = await this.rolesDao.getAll(businessId);
		return apiResult({ data: { roles } });
	}

	async getRole(businessId: string, roleId: string) {
		const role = await this.findRole(businessId, roleId);
		return apiResult({ data: { role } });
	}

	/** Roles come before people: an owner builds the roles first, then invites people into them. */
	async createRole(
		businessId: string,
		currentUser: ICurrentUser,
		dto: CreateRoleDto,
	) {
		this.assertCanGrant(currentUser, dto.permissions);
		await this.assertNameIsFree(businessId, dto.name);
		const role = await this.rolesDao.create(businessId, {
			name: dto.name,
			...(dto.description ? { description: dto.description } : {}),
			permissions: dto.permissions as never,
			creatorUserId: currentUser.id,
		});
		return apiResult({ message: 'Role added!', data: { role } });
	}

	async updateRole(
		businessId: string,
		currentUser: ICurrentUser,
		roleId: string,
		dto: UpdateRoleDto,
	) {
		await this.findRole(businessId, roleId);
		this.assertCanGrant(currentUser, dto.permissions);
		await this.assertNameIsFree(businessId, dto.name, roleId);
		// A description that is no longer given is taken off the role, not kept as an empty string.
		await this.rolesDao.updateOne(
			roleId,
			{
				name: dto.name,
				...(dto.description ? { description: dto.description } : {}),
				permissions: dto.permissions as never,
				lastModifierUserId: currentUser.id,
			},
			dto.description ? [] : ['description'],
		);
		return apiResult({
			message: 'Role updated!',
			data: { role: await this.findRole(businessId, roleId) },
		});
	}

	async deleteRole(
		businessId: string,
		currentUser: ICurrentUser,
		roleId: string,
	) {
		await this.findRole(businessId, roleId);
		// Deleting a role someone still holds would quietly take their access away.
		const holders = (await this.usersDao.getAll(businessId)).filter((user) =>
			user.roleIds.includes(roleId),
		);
		if (holders.length) {
			throw new ConflictException(
				`${holders.length} ${holders.length === 1 ? 'person still has' : 'people still have'} this role. Give them another role first.`,
			);
		}
		await this.rolesDao.updateOne(roleId, {
			isDeleted: true,
			deletedAtDate: new Date().toISOString(),
			deletedByUserId: currentUser.id,
		});
		return apiResult({ message: 'Role deleted!' });
	}

	private async findRole(businessId: string, roleId: string) {
		const [role] = await this.rolesDao.getManyByIds(businessId, [roleId]);
		if (!role) throw new NotFoundException('Role does not exist!');
		return role;
	}

	/** Two roles in one business cannot share a name, whatever the letter case. */
	private async assertNameIsFree(
		businessId: string,
		name: string,
		exceptRoleId?: string,
	) {
		const wanted = name.trim().toLowerCase();
		const roles = await this.rolesDao.getAll(businessId);
		if (
			roles.some(
				(role) =>
					role.id !== exceptRoleId && role.name.trim().toLowerCase() === wanted,
			)
		) {
			throw new ConflictException('A role with that name already exists.');
		}
	}

	/** Only real permissions, and only ones the person holds: a role is a way to hand permissions to others. */
	private assertCanGrant(currentUser: ICurrentUser, permissions: string[]) {
		const known = new Set<string>(DefinedUserPermissionsArray());
		if (permissions.some((permission) => !known.has(permission))) {
			throw new BadRequestException('One of the permissions does not exist.');
		}
		if (
			!currentUser.isOwner &&
			permissions.some(
				(permission) => !currentUser.permissions.includes(permission as never),
			)
		) {
			throw new ForbiddenException(ResponseMessageEnum.ROLE_MISMACHED);
		}
	}
}
