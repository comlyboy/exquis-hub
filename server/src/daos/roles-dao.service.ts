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
import { businessKey, roleItemId } from '../helper/business-key.js';
import { type DatabaseGsiNameType } from '../types/index.js';
import { initDynamoDbClientWrapper } from '../utils/dynamo-db.js';

/** A stored role as the rest of the app sees it: named by its slug. */
function toRole(stored: IStoredRole): IRole {
	return {
		id: stored.slug,
		name: stored.name,
		description: stored.description,
		permissions: stored.permissions,
		...(stored.isOwner ? { isOwner: true } : {}),
	};
}

/** Roles are kept per business, so every method takes the business it is for. */
@Injectable()
export class RolesDaoService {
	private readonly dynamoDbInstance = initDynamoDbClientWrapper<
		IStoredRole,
		DatabaseGsiNameType
	>({
		tableName: databaseTableName,
		schema: RoleSchema,
		// Roles are keyed by slug and business, so the wrapper must not make up an id.
		compositePrimaryKeyOptions: { primaryKeyIdType: 'none' },
		options: { debugContext: RolesDaoService.name, enableDebug },
	});

	async create(businessId: string, role: IRole) {
		const stored = await this.dynamoDbInstance.put({
			data: {
				id: roleItemId(role.id, businessId),
				slug: role.id,
				entityName: 'role',
				businessId: businessKey(EntityNameEnum.ROLE, businessId),
				name: role.name,
				description: role.description,
				permissions: role.permissions,
				...(role.isOwner ? { isOwner: true } : {}),
			},
		});
		return toRole(stored);
	}

	/** Gives a business its own copy of each default role it does not have yet. */
	async ensureDefaults(businessId: string) {
		const existing = new Set(
			(
				await this.getManyByIds(
					businessId,
					defaultRoles.map((role) => role.id),
				)
			).map((role) => role.id),
		);
		// In parallel: each write is a round trip to DynamoDB, and doing the eight one after another took seconds.
		await Promise.all(
			defaultRoles
				.filter((role) => !existing.has(role.id))
				.map((role) => this.create(businessId, role)),
		);
	}

	/** Patches the given fields of one role. */
	async updateOne(
		businessId: string,
		slug: string,
		data: Partial<Pick<IRole, 'name' | 'description' | 'permissions'>>,
	) {
		return this.dynamoDbInstance.updateOne({
			key: { id: roleItemId(slug, businessId) },
			data: { ...data, lastModifiedAtDate: new Date().toISOString() },
		});
	}

	async getManyByIds(businessId: string, slugs: string[]) {
		if (!slugs.length) return [];
		const { data } = await this.dynamoDbInstance.getMany({
			keys: slugs.map((slug) => ({ id: roleItemId(slug, businessId) })),
		});
		return data.map(toRole);
	}

	async getAll(businessId: string) {
		const { data } = await this.dynamoDbInstance.query({
			conditions: { businessId: businessKey(EntityNameEnum.ROLE, businessId) },
			filter: {},
			indexName:
				DatabaseGsiNameEnum.GET_BY_ENTITY_NAME_BUSINESS_nd_CREATED_DATE_GSI,
			returnAll: true,
		});
		return data.map(toRole);
	}
}
