import { App, Aws, DefaultStackSynthesizer, Duration } from 'aws-cdk-lib';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { Code } from 'aws-cdk-lib/aws-lambda';

import {
	BaseLambdaApiStack,
	BaseLambdaLayerStack,
} from '@incloodsolutions/devkit/aws';
import { initSsmParameterClientWrapper } from '@incloodsolutions/node-toolkit/aws';
import {
	AppEnvironmentEnum,
	type AppEnvironmentType,
} from '@incloodsolutions/toolkit/interface';
import { generateISODate } from '@incloodsolutions/toolkit/utility';

import {
	ApplicationConstantEnum,
	LAMBDA_LAYER_NAME,
	LAMBDA_LAYER_VERSION,
} from './constants.js';

const app = new App();
const tags = {
	[ApplicationConstantEnum.APP_NAME]: ApplicationConstantEnum.APP_NAME,
};
const enableDebug = process.env.CDK_DEBUG === 'true';

const layerStackName = `${ApplicationConstantEnum.API_STACK_NAME}-layer`;
const stagingStackName = `${ApplicationConstantEnum.API_STACK_NAME}-${AppEnvironmentEnum.STAGING}`;
const productionStackName = `${ApplicationConstantEnum.API_STACK_NAME}-${AppEnvironmentEnum.PRODUCTION}`;

/** API Gateway answers preflight itself and takes exact origins only. */
const corsOriginsByStage: Record<string, string[]> = {
	[AppEnvironmentEnum.STAGING]: ['https://staging.hub.exquisappfactory.com'],
	[AppEnvironmentEnum.PRODUCTION]: ['https://hub.exquisappfactory.com'],
};

// Only the requested stack is constructed: each stack's code folder (dist/ or dist-layer/) exists only
// in the job that built it.
const requestedStack = (app.node.tryGetContext('cdk_stack') as string) || null;
const validStackNames = [layerStackName, stagingStackName, productionStackName];
if (requestedStack && !validStackNames.includes(requestedStack)) {
	console.error(
		`Invalid cdk_stack: '${requestedStack}'. Valid stacks: ${validStackNames.join(', ')}`,
	);
	process.exit(1);
}

async function createApiStack(stackName: string, stage: AppEnvironmentType) {
	const tableStage =
		stage === AppEnvironmentEnum.PRODUCTION
			? stage
			: AppEnvironmentEnum.DEVELOPMENT;
	const tableArn = `arn:aws:dynamodb:${Aws.REGION}:${Aws.ACCOUNT_ID}:table/exquis-hub-db-${tableStage}`;

	// Variables live in Parameter Store under /exquis-hub/<stage>/<NAME>, so a deploy never removes them.
	const { getParametersByPath } = initSsmParameterClientWrapper({
		config: { region: 'us-east-1' },
	});
	const folder = `/exquis-hub/${stage}/`;
	const parameters = await getParametersByPath({
		path: folder,
		recursive: false,
	});
	const environment = Object.fromEntries(
		Object.entries(parameters).map(([fullName, value]) => [
			fullName.slice(folder.length),
			value,
		]),
	);

	new BaseLambdaApiStack(app, stackName, {
		stackName,
		synthesizer: new DefaultStackSynthesizer({
			bucketPrefix: `lambdas/api/${stage}/${generateISODate()}/`,
		}),
		stackOptions: {
			enableDebug,
			stage,
			policies: [
				{
					principal: 'lambda',
					policy: new PolicyStatement({
						actions: [
							'dynamodb:BatchGetItem',
							'dynamodb:BatchWriteItem',
							'dynamodb:ConditionCheckItem',
							'dynamodb:DeleteItem',
							'dynamodb:GetItem',
							'dynamodb:PutItem',
							'dynamodb:Query',
							'dynamodb:TransactWriteItems',
							'dynamodb:UpdateItem',
						],
						resources: [tableArn, `${tableArn}/index/*`],
					}),
				},
				{
					// Reset and invite codes go out through SES. The sender's domain must be a verified identity.
					principal: 'lambda',
					policy: new PolicyStatement({
						actions: ['ses:SendEmail', 'ses:SendRawEmail'],
						resources: ['*'],
					}),
				},
			],
			lambdaOptions: {
				code: Code.fromAsset('dist'),
				environment,
				layers: [],
				extraLayers: [
					{ name: LAMBDA_LAYER_NAME, version: LAMBDA_LAYER_VERSION },
				],
			},
			triggers: {
				apiGatewayV2: {
					isEnabled: true,
					httpProps: {
						corsPreflight: {
							allowOrigins: corsOriginsByStage[stage] ?? [],
							maxAge: Duration.hours(1),
							allowHeaders: [],
						},
					},
					routeOptions: [],
				},
			},
		},
		tags,
	});
}

if (requestedStack === layerStackName) {
	new BaseLambdaLayerStack(app, layerStackName, {
		stackOptions: {
			stage: AppEnvironmentEnum.PRODUCTION,
			layerOptions: { layerVersionName: LAMBDA_LAYER_NAME },
		},
		tags,
	});
}
if (requestedStack === stagingStackName) {
	await createApiStack(stagingStackName, AppEnvironmentEnum.STAGING);
}
if (requestedStack === productionStackName) {
	await createApiStack(productionStackName, AppEnvironmentEnum.PRODUCTION);
}
