import { Injectable } from '@nestjs/common';

import { databaseTableName, enableDebug } from '../configuration/index.js';
import { EntityNameEnum } from '../constant/index.js';
import { type IBusiness } from '../core/business/entities/business.interface.js';
import { BusinessSchema } from '../core/business/entities/business.schema.js';
import { businessKey } from '../helper/business-key.js';
import { type DatabaseGsiNameType } from '../types/index.js';
import { initDynamoDbClientWrapper } from '../utils/dynamo-db.js';

/** The one business of this deployment. It is read by its key and carries no `businessId`, so no index holds it. */
@Injectable()
export class BusinessesDaoService {
	private readonly dynamoDbInstance = initDynamoDbClientWrapper<
		IBusiness,
		DatabaseGsiNameType
	>({
		tableName: databaseTableName,
		schema: BusinessSchema,
		// The key is fixed, so the wrapper must not make up an id.
		compositePrimaryKeyOptions: { primaryKeyIdType: 'none' },
		options: { debugContext: BusinessesDaoService.name, enableDebug },
	});

	private readonly id = businessKey(EntityNameEnum.BUSINESS);

	/** Undefined until the owner has registered. */
	async get() {
		return this.dynamoDbInstance.getOne({ key: { id: this.id } });
	}

	/** Creates the business, or replaces it while its owner has not yet verified their email. */
	async save(business: Pick<IBusiness, 'name' | 'emailDomain' | 'ownerEmail'>) {
		return this.dynamoDbInstance.put({
			data: { ...business, id: this.id, entityName: 'business' },
		});
	}
}
