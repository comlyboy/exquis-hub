import { closeSync, openSync } from 'node:fs';
import path from 'node:path';

import { initEnvironmentVariables } from '@incloodsolutions/node-toolkit/config';
import { AppEnvironmentEnum } from '@incloodsolutions/toolkit/interface';

export interface IEnvironmentVariable {
	NODE_ENV: string;
	ENABLE_DEBUG: string;
}

// Deployed stages get their variables from the Lambda's environment; only a developer machine reads .env.
if (
	process.env.NODE_ENV !== 'production' &&
	process.env.NODE_ENV !== 'staging'
) {
	closeSync(openSync(path.resolve(process.cwd(), '.env'), 'a'));
	process.loadEnvFile('.env');
}

export const EnvironmentVariables =
	initEnvironmentVariables<IEnvironmentVariable>({
		NODE_ENV: { required: false, defaultValue: 'development' },
		ENABLE_DEBUG: { required: false, defaultValue: 'false' },
	});

export const isDeployed =
	EnvironmentVariables.NODE_ENV === AppEnvironmentEnum.PRODUCTION ||
	EnvironmentVariables.NODE_ENV === AppEnvironmentEnum.STAGING;

/** Production has its own table; every other stage shares the development one. */
export const databaseTableName = `exquis-hub-database-${
	EnvironmentVariables.NODE_ENV === AppEnvironmentEnum.PRODUCTION
		? AppEnvironmentEnum.PRODUCTION
		: AppEnvironmentEnum.DEVELOPMENT
}`;

export const enableDebug = EnvironmentVariables.ENABLE_DEBUG === 'true';
