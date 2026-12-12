import { Injectable } from '@nestjs/common';

import { databaseTableName, enableDebug } from '../configuration/index.js';
import { DatabaseGsiNameEnum, EntityNameEnum } from '../constant/index.js';
import { type IBusiness } from '../core/business/entities/business.interface.js';
import { BusinessSchema } from '../core/business/entities/business.schema.js';
import { businessKey } from '../helper/business-key.js';
import { type DatabaseGsiNameType } from '../types/index.js';
import { initDynamoDbClientWrapper } from '../utils/dynamo-db.js';

/** The businesses on this deployment, read by id, or listed for one owner from the business index. */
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
			data: {
				...business,
				entityName: 'business',
				businessId: businessKey(EntityNameEnum.BUSINESS, business.ownerId),
			},
		});
	}

	async getById(id: string) {
		return this.dynamoDbInstance.getOne({ key: { id } });
	}

	/** Every business an owner has, oldest first. A paused one is still listed: the owner can bring it back. */
	async getManyByOwner(ownerId: string) {
		const { data } = await this.dynamoDbInstance.query({
			conditions: {
				businessId: businessKey(EntityNameEnum.BUSINESS, ownerId),
			},
			filter: {},
			indexName:
				DatabaseGsiNameEnum.GET_BY_ENTITY_NAME_BUSINESS_nd_CREATED_DATE_GSI,
			returnAll: true,
		});
		return data;
	}
}
