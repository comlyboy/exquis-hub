import { Injectable } from '@nestjs/common';

import { initDynamoDbClientWrapper } from '@incloodsolutions/node-toolkit/aws-sdk/dynamo-db';

import { databaseTableName, enableDebug } from '../configuration/index.js';
import { EntityNameEnum } from '../constant/index.js';
import { type ICompany } from '../core/company/entities/company.interface.js';
import { CompanySchema } from '../core/company/entities/company.schema.js';
import { companyKey } from '../helper/company-key.js';
import { type DatabaseGsiNameType } from '../types/index.js';

/** The one company of this deployment. It is read by its key and carries no `companyId`, so no index holds it. */
@Injectable()
export class CompaniesDaoService {
	private readonly dynamoDbInstance = initDynamoDbClientWrapper<
		ICompany,
		DatabaseGsiNameType
	>({
		tableName: databaseTableName,
		schema: CompanySchema,
		// The key is fixed, so the wrapper must not make up an id.
		compositePrimaryKeyOptions: { primaryKeyIdType: 'none' },
		options: { debugContext: CompaniesDaoService.name, enableDebug },
	});

	private readonly id = companyKey(EntityNameEnum.COMPANY);

	/** Undefined until the owner has registered. */
	async get() {
		return this.dynamoDbInstance.getOne({ key: { id: this.id } });
	}

	/** Creates the company, or replaces it while its owner has not yet verified their email. */
	async save(company: Pick<ICompany, 'name' | 'emailDomain' | 'ownerEmail'>) {
		return this.dynamoDbInstance.put({
			data: { ...company, id: this.id, entityName: 'company' },
		});
	}
}
