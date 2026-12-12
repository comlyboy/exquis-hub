import { Duration } from 'aws-cdk-lib';

export const APP_NAME = 'exquis-hub';
export const API_STACK_NAME = 'exquis-hub-api';
export const REGION = 'us-east-1';

/** The deployed stages. Development is the developer machine and is never deployed. */
export type DeployedStage = 'staging' | 'production';

export const LAYER_STACK_NAME = `${API_STACK_NAME}-layer`;
export const stackNameFor = (stage: DeployedStage) =>
	`${API_STACK_NAME}-${stage}`;
export const allStackNames = [
	LAYER_STACK_NAME,
	stackNameFor('staging'),
	stackNameFor('production'),
];

export const LAMBDA_LAYER_NAME = 'exquisHubApiLayer';
/** Raise this after publishing a new layer version. */
export const LAMBDA_LAYER_VERSION = 1;

/** API Gateway answers the browser's preflight itself and takes exact origins only. */
export const corsOriginsByStage: Record<DeployedStage, string[]> = {
	staging: ['https://staging.hub.exquisappfactory.com'],
	production: ['https://hub.exquisappfactory.com'],
};

/** The headers the frontend sends. `business_id` names the business a request is for. */
export const allowedRequestHeaders = [
	'Authorization',
	'Content-Type',
	'Accept',
	'business_id',
];

/** Production has its own table; every other stage shares the development one. Mirrors `databaseTableName` in src/configuration. */
export const tableNameFor = (stage: DeployedStage) =>
	`exquis-hub-db-${stage === 'production' ? 'production' : 'development'}`;

/** Where each stage's environment variables live: Parameter Store, so a deploy never removes them. */
export const parameterFolderFor = (stage: DeployedStage) =>
	`/${APP_NAME}/${stage}/`;

export const functionTimeoutFor = (stage: DeployedStage) =>
	Duration.seconds(stage === 'production' ? 30 : 15);
