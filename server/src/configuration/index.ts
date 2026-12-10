import { closeSync, openSync } from 'node:fs';
import path from 'node:path';

import { initEnvironmentVariables } from '@incloodsolutions/node-toolkit/config';
import { AppEnvironmentEnum } from '@incloodsolutions/toolkit/interface';

export interface IEnvironmentVariable {
	NODE_ENV: string;
	ENABLE_DEBUG: string;
	/** Signs access tokens, refresh tokens and reset codes. Kept in Parameter Store, never in code. */
	SERVER_SECRET_KEY: string;
	/** The "From" address for app email, such as `Exquis Hub <noreply@mail.exquisappfactory.com>`. Its domain must be a verified SES identity. */
	MAIL_SENDER?: string;
	/** `true` switches rate limits off for local development and browser tests. Ignored once deployed. */
	DISABLE_RATE_LIMIT?: string;
	/**
	 * Which company this deployment belongs to, such as `exquis`. Part of every list pointer (`user:::exquis`), so one
	 * table could later hold several companies. Set once and never change it after data exists.
	 */
	COMPANY_ID?: string;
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
		MAIL_SENDER: { required: false },
		DISABLE_RATE_LIMIT: { required: false },
		COMPANY_ID: { required: false, defaultValue: 'exquis' },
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

/** Lowercase letters, digits and hyphens only, so it is safe inside a key. */
export const companyId = EnvironmentVariables.COMPANY_ID ?? 'exquis';
if (!/^[a-z0-9][a-z0-9-]{1,30}$/.test(companyId)) {
	throw new Error(
		`COMPANY_ID "${companyId}" is not valid: use 2 to 31 lowercase letters, digits or hyphens.`,
	);
}

export const isRateLimitDisabled =
	!isDeployed && EnvironmentVariables.DISABLE_RATE_LIMIT === 'true';

export const enableDebug = EnvironmentVariables.ENABLE_DEBUG === 'true';
