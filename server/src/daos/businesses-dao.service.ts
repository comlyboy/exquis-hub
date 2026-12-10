import { Injectable } from '@nestjs/common';

import { databaseTableName, enableDebug } from '../configuration/index.js';
import { type IBusiness } from '../core/business/entities/business.interface.js';
import { BusinessSchema } from '../core/business/entities/business.schema.js';
import { type DatabaseGsiNameType } from '../types/index.js';
import { initDynamoDbClientWrapper } from '../utils/dynamo-db.js';

/**
 * The businesses on this deployment. A business is read by its id and never listed: it carries no `businessId`
 * pointer, so no index holds it.
 */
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

	async create(business: Pick<IBusiness, 'name' | 'ownerEmail'>) {
		return this.dynamoDbInstance.put({
			data: { ...business, entityName: 'business' },
		});
	}

	async getById(id: string) {
		return this.dynamoDbInstance.getOne({ key: { id } });
	}

	/** Removes a business for good. Only for one whose owner never verified their email. */
	async deleteOne(id: string) {
		return this.dynamoDbInstance.delete({ key: { id } });
	}
}
