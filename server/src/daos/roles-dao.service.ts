import { Injectable } from '@nestjs/common';

import { databaseTableName, enableDebug } from '../configuration/index.js';
import {
	DatabaseGsiNameEnum,
	defaultRoles,
	EntityNameEnum,
	type IRole,
} from '../constant/index.js';
import { type IStoredRole } from '../core/roles/entities/role.interface.js';
import { RoleSchema } from '../core/roles/entities/role.schema.js';
import { businessKey } from '../helper/business-key.js';
import { type DatabaseGsiNameType } from '../types/index.js';
import { initDynamoDbClientWrapper } from '../utils/dynamo-db.js';

/** A stored role as the rest of the app sees it: no pointer, no bookkeeping. */
function toRole(stored: IStoredRole): IRole {
	return {
		id: stored.id,
		name: stored.name,
		description: stored.description,
		permissions: stored.permissions,
		...(stored.isOwner ? { isOwner: true } : {}),
	};
}

/**
 * Roles are items like any other: the database makes their id, and each belongs to one business through its
 * pointer. Ids are global, so every read checks the role is in the business that asked.
 */
@Injectable()
export class RolesDaoService {
	private readonly dynamoDbInstance = initDynamoDbClientWrapper<
		IStoredRole,
		DatabaseGsiNameType
	>({
		tableName: databaseTableName,
		schema: RoleSchema,
		options: { debugContext: RolesDaoService.name, enableDebug },
	});

	async create(
		businessId: string,
		role: Omit<IRole, 'id'> & { creatorUserId?: string },
	) {
		const stored = await this.dynamoDbInstance.put({
			data: {
				entityName: 'role',
				businessId: businessKey(EntityNameEnum.ROLE, businessId),
				name: role.name,
				description: role.description,
				permissions: role.permissions,
				...(role.isOwner ? { isOwner: true } : {}),
				...(role.creatorUserId ? { creatorUserId: role.creatorUserId } : {}),
			},
		});
		return toRole(stored);
	}

	/**
	 * Gives a business its own copy of each default role it does not have yet (matched by name), and returns the
	 * business's roles. The ones to add are written in parallel: each is a round trip to DynamoDB.
	 */
	async ensureDefaults(businessId: string) {
		const existing = await this.getAll(businessId);
		const names = new Set(existing.map((role) => role.name.toLowerCase()));
		const created = await Promise.all(
			defaultRoles
				.filter((role) => !names.has(role.name.toLowerCase()))
				.map(({ id: _sampleId, ...role }) => this.create(businessId, role)),
		);
		return [...existing, ...created];
	}

	/** Patches the given fields of one role. */
	async updateOne(
		roleId: string,
		data: Partial<
			Pick<
				IStoredRole,
				| 'name'
				| 'description'
				| 'permissions'
				| 'lastModifierUserId'
				| 'isDeleted'
				| 'deletedAtDate'
				| 'deletedByUserId'
			>
		>,
	) {
		return this.dynamoDbInstance.updateOne({
			key: { id: roleId },
			data: { ...data, lastModifiedAtDate: new Date().toISOString() },
		});
	}

	/** The roles of a business with these ids. Deleted ones, and ones from another business, are left out. */
	async getManyByIds(businessId: string, roleIds: string[]) {
		const ids = [...new Set(roleIds)];
		if (!ids.length) return [];
		const { data } = await this.dynamoDbInstance.getMany({
			keys: ids.map((id) => ({ id })),
		});
		return data.filter((stored) => this.isLive(stored, businessId)).map(toRole);
	}

	/** Every role of a business, oldest first. Roles are soft deleted, so deleted ones are filtered out here. */
	async getAll(businessId: string) {
		const { data } = await this.dynamoDbInstance.query({
			conditions: { businessId: businessKey(EntityNameEnum.ROLE, businessId) },
			filter: {},
			indexName:
				DatabaseGsiNameEnum.GET_BY_ENTITY_NAME_BUSINESS_nd_CREATED_DATE_GSI,
			returnAll: true,
		});
		return data.filter((stored) => !stored.isDeleted).map(toRole);
	}

	private isLive(stored: IStoredRole, businessId: string) {
		return (
			!stored.isDeleted &&
			stored.businessId === businessKey(EntityNameEnum.ROLE, businessId)
		);
	}
}
