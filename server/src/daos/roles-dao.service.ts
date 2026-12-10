import { Injectable } from '@nestjs/common';

import { initDynamoDbClientWrapper } from '@incloodsolutions/node-toolkit/aws-sdk/dynamo-db';

import { databaseTableName, enableDebug } from '../configuration/index.js';
import { DatabaseGsiNameEnum, EntityNameEnum } from '../constant/index.js';
import { type IStoredRole } from '../core/roles/entities/role.interface.js';
import { RoleSchema } from '../core/roles/entities/role.schema.js';
import { companyKey } from '../helper/company-key.js';
import { type DatabaseGsiNameType } from '../types/index.js';

@Injectable()
export class RolesDaoService {
	private readonly dynamoDbInstance = initDynamoDbClientWrapper<
		IStoredRole,
		DatabaseGsiNameType
	>({
		tableName: databaseTableName,
		schema: RoleSchema,
		// Roles are keyed by their slug, so the wrapper must not make up an id.
		compositePrimaryKeyOptions: { primaryKeyIdType: 'none' },
		options: { debugContext: RolesDaoService.name, enableDebug },
	});

	async create(role: Omit<Partial<IStoredRole>, 'companyId'>) {
		return this.dynamoDbInstance.put({
			data: { ...role, companyId: companyKey(EntityNameEnum.ROLE) },
		});
	}

	/** Patches the given fields of one role. */
	async updateOne(id: string, data: Partial<IStoredRole>) {
		return this.dynamoDbInstance.updateOne({
			key: { id },
			data: { ...data, lastModifiedAtDate: new Date().toISOString() },
		});
	}

	async getManyByIds(ids: string[]) {
		if (!ids.length) return [];
		const { data } = await this.dynamoDbInstance.getMany({
			keys: ids.map((id) => ({ id })),
		});
		return data;
	}

	async getAll() {
		const { data } = await this.dynamoDbInstance.query({
			conditions: { companyId: companyKey(EntityNameEnum.ROLE) },
			filter: {},
			indexName:
				DatabaseGsiNameEnum.GET_BY_ENTITY_NAME_COMPANY_nd_CREATED_DATE_GSI,
			returnAll: true,
		});
		return data;
	}
}
