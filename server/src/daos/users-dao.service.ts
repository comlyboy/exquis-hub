import { Injectable } from '@nestjs/common';

import { databaseTableName, enableDebug } from '../configuration/index.js';
import { DatabaseGsiNameEnum, EntityNameEnum } from '../constant/index.js';
import { type IUser } from '../core/users/entities/user.interface.js';
import { UserSchema } from '../core/users/entities/user.schema.js';
import { businessKey } from '../helper/business-key.js';
import { type DatabaseGsiNameType } from '../types/index.js';
import { initDynamoDbClientWrapper } from '../utils/dynamo-db.js';

@Injectable()
export class UsersDaoService {
	private readonly dynamoDbInstance = initDynamoDbClientWrapper<
		IUser,
		DatabaseGsiNameType
	>({
		tableName: databaseTableName,
		schema: UserSchema,
		options: { debugContext: UsersDaoService.name, enableDebug },
	});

	async create(userData: Omit<Partial<IUser>, 'businessId'>) {
		return this.dynamoDbInstance.put({
			data: { ...userData, businessId: businessKey(EntityNameEnum.USER) },
		});
	}

	async getById(id: string) {
		return this.dynamoDbInstance.getOne({ key: { id } });
	}

	/**
	 * Not a scan: the email is the partition key of its own index. The same email can exist in more than one business
	 * once the table is shared, so only this business's person is returned.
	 */
	async getByEmail(email: string) {
		const { data } = await this.dynamoDbInstance.query({
			conditions: { email: email.trim().toLowerCase() },
			filter: { businessId: businessKey(EntityNameEnum.USER) },
			indexName: DatabaseGsiNameEnum.GET_USER_BY_EMAIL_GSI,
		});
		return data.at(0);
	}

	/** Every user of this business, oldest first, from the business index. */
	async getAll() {
		const { data } = await this.dynamoDbInstance.query({
			conditions: { businessId: businessKey(EntityNameEnum.USER) },
			filter: {},
			indexName:
				DatabaseGsiNameEnum.GET_BY_ENTITY_NAME_BUSINESS_nd_CREATED_DATE_GSI,
			returnAll: true,
		});
		return data;
	}

	/** Removes a person for good. Only for an owner who never verified their email. */
	async deleteOne(userId: string) {
		return this.dynamoDbInstance.delete({ key: { id: userId } });
	}

	/** A plain patch of the given fields. */
	async updateOne(userId: string, data: Partial<IUser>) {
		return this.dynamoDbInstance.updateOne({
			key: { id: userId },
			data: { ...data, lastModifiedAtDate: new Date().toISOString() },
		});
	}
}
