import { closeSync, openSync } from 'node:fs';
import path from 'node:path';

import { initEnvironmentVariables } from '../utils/env.js';
import { AppEnvironmentEnum } from '../utils/environment.js';

export interface IEnvironmentVariable {
	NODE_ENV: string;
	ENABLE_DEBUG: string;
	/** Signs access tokens, refresh tokens and reset codes. Kept in Parameter Store, never in code. */
	SERVER_SECRET_KEY: string;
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
		SERVER_SECRET_KEY: { required: true },
	});

export const isDeployed =
	EnvironmentVariables.NODE_ENV === AppEnvironmentEnum.PRODUCTION ||
	EnvironmentVariables.NODE_ENV === AppEnvironmentEnum.STAGING;

/** Production has its own table; every other stage shares the development one. */
export const databaseTableName = `exquis-hub-db-${
	EnvironmentVariables.NODE_ENV === AppEnvironmentEnum.PRODUCTION
		? AppEnvironmentEnum.PRODUCTION
		: AppEnvironmentEnum.DEVELOPMENT
}`;

export const enableDebug = EnvironmentVariables.ENABLE_DEBUG === 'true';

/** Where the web app lives, for the buttons in emails. A developer machine links to its own dev server. */
export const appUrl = isDeployed
	? 'https://hub.exquisappfactory.com'
	: 'http://localhost:5173';
