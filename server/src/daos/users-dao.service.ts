import { Injectable } from '@nestjs/common';

import { initDynamoDbClientWrapper } from '@incloodsolutions/node-toolkit/aws-sdk/dynamo-db';

import { databaseTableName, enableDebug } from '../configuration/index.js';
import { DatabaseGsiNameEnum } from '../constant/index.js';
import { type IUser } from '../core/users/entities/user.interface.js';
import { UserSchema } from '../core/users/entities/user.schema.js';
import { type DatabaseGsiNameType } from '../types/index.js';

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

	async create(userData: Partial<IUser>) {
		return this.dynamoDbInstance.put({ data: userData });
	}

	async getById(id: string) {
		return this.dynamoDbInstance.getOne({ key: { id } });
	}

	/** Not a scan: the email is the partition key of its own index. */
	async getByEmail(email: string) {
		const { data } = await this.dynamoDbInstance.query({
			conditions: { email: email.trim().toLowerCase() },
			filter: { entityName: 'user' },
			indexName: DatabaseGsiNameEnum.GET_USER_BY_EMAIL_GSI,
		});
		return data.at(0);
	}

	/** Every user, oldest first, from the entity index. */
	async getAll() {
		const { data } = await this.dynamoDbInstance.query({
			conditions: { entityName: 'user' },
			filter: {},
			indexName: DatabaseGsiNameEnum.GET_BY_ENTITY_NAME_CREATED_DATE_GSI,
			returnAll: true,
		});
		return data;
	}

	/** A plain patch of the given fields. */
	async updateOne(userId: string, data: Partial<IUser>) {
		return this.dynamoDbInstance.updateOne({
			key: { id: userId },
			data: { ...data, lastModifiedAtDate: new Date().toISOString() },
		});
	}
}
