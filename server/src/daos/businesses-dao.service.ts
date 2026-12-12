import { Injectable } from '@nestjs/common';

import { databaseTableName, enableDebug } from '../configuration/index.js';
import { DatabaseGsiNameEnum } from '../constant/index.js';
import { type IBusiness } from '../core/business/entities/business.interface.js';
import { BusinessSchema } from '../core/business/entities/business.schema.js';
import { type DatabaseGsiNameType } from '../types/index.js';
import { initDynamoDbClientWrapper } from '../utils/dynamo-db.js';

/** The businesses on this deployment, read by id, or listed for one owner from the owner index. */
@Injectable()
export class BusinessesDaoService {
	private readonly dynamoDbInstance = initDynamoDbClientWrapper<
		IBusiness,
		DatabaseGsiNameType
	>({
		tableName: databaseTableName,
		schema: BusinessSchema,
		options: { debugContext: BusinessesDaoService.name, enableDebug },
	});

	async create(
		business: Pick<IBusiness, 'name' | 'address' | 'ownerId' | 'settings'>,
	) {
		return this.dynamoDbInstance.put({
			data: { ...business, entityName: 'business' },
		});
	}

	async getById(id: string) {
		return this.dynamoDbInstance.getOne({ key: { id } });
	}

	/** Every business an owner has, oldest first. A paused one is still listed: the owner can bring it back. */
	async getManyByOwner(ownerId: string) {
		const { data } = await this.dynamoDbInstance.query({
			conditions: { ownerId },
			filter: {},
			indexName: DatabaseGsiNameEnum.GET_BUSINESSES_BY_OWNER_GSI,
			returnAll: true,
		});
		return data;
	}
}
