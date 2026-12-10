/** The names a stage can have. Used as `NODE_ENV` and as the deploy stage. */
export const AppEnvironmentEnum = {
	QA: 'qa',
	TEST: 'test',
	LOCAL: 'local',
	STAGING: 'staging',
	PRODUCTION: 'production',
	DEVELOPMENT: 'development',
} as const;
