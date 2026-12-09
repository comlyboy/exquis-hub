import {
	CfnOutput,
	DefaultStackSynthesizer,
	Duration,
	RemovalPolicy,
	Stack,
	Tags,
	type StackProps,
} from 'aws-cdk-lib';
import {
	CorsHttpMethod,
	HttpApi,
	HttpMethod,
} from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import {
	Architecture,
	Function as LambdaFunction,
	LayerVersion,
	Runtime,
	type Code,
} from 'aws-cdk-lib/aws-lambda';
import { LogGroup, RetentionDays } from 'aws-cdk-lib/aws-logs';
import { type Construct } from 'constructs';

import {
	allowedRequestHeaders,
	APP_NAME,
	corsOriginsByStage,
	functionTimeoutFor,
	LAMBDA_LAYER_NAME,
	LAMBDA_LAYER_VERSION,
	REGION,
	tableNameFor,
	type DeployedStage,
} from './constants.js';

interface IApiStackProps extends Pick<StackProps, 'env'> {
	stage: DeployedStage;
	/** The Lambda's environment variables from Parameter Store. The stack adds `NODE_ENV` and two others itself. */
	environment: Record<string, string>;
	/** The bundled API, from `npm run build:dist` (`dist/`). */
	code: Code;
}

/**
 * One stage of the API: a Lambda running the NestJS app behind an HTTP API (API Gateway v2), with the permissions
 * to reach DynamoDB and send mail through SES. Every request path goes to the one Lambda.
 */
export class ApiStack extends Stack {
	readonly function: LambdaFunction;
	readonly api: HttpApi;

	constructor(scope: Construct, id: string, props: IApiStackProps) {
		const { stage } = props;
		super(scope, id, {
			stackName: id,
			description: `Exquis Hub API (${stage})`,
			env: props.env ?? {
				region: REGION,
				account: process.env.CDK_DEFAULT_ACCOUNT,
			},
			synthesizer: new DefaultStackSynthesizer({
				bucketPrefix: `lambdas/${stage}/${new Date().toISOString()}/`,
			}),
		});
		Tags.of(this).add(APP_NAME, APP_NAME);
		Tags.of(this).add('stackName', id);

		const fixedEnvironment = {
			NODE_ENV: stage,
			NODE_OPTIONS: '--enable-source-maps',
			AWS_NODEJS_CONNECTION_REUSE_ENABLED: '1',
		};
		const clashes = Object.keys(fixedEnvironment).filter(
			(name) => name in props.environment,
		);
		if (clashes.length) {
			throw new Error(
				`Parameter Store must not define ${clashes.join(', ')}: the stack sets ${clashes.length > 1 ? 'them' : 'it'}.`,
			);
		}

		// The layer is published by its own stack, ahead of this one.
		const layer = LayerVersion.fromLayerVersionArn(
			this,
			'Layer',
			`arn:aws:lambda:${this.region}:${this.account}:layer:${LAMBDA_LAYER_NAME}:${LAMBDA_LAYER_VERSION}`,
		);

		this.function = new LambdaFunction(this, 'Function', {
			functionName: id,
			description: `Exquis Hub API (${stage})`,
			runtime: Runtime.NODEJS_24_X,
			architecture: Architecture.ARM_64,
			handler: 'lambda.handler',
			code: props.code,
			layers: [layer],
			memorySize: 1024,
			timeout: functionTimeoutFor(stage),
			environment: { ...props.environment, ...fixedEnvironment },
			logGroup: new LogGroup(this, 'LogGroup', {
				logGroupName: `/aws/lambda/${id}`,
				retention: RetentionDays.ONE_WEEK,
				removalPolicy: RemovalPolicy.DESTROY,
			}),
		});

		const tableArn = `arn:aws:dynamodb:${this.region}:${this.account}:table/${tableNameFor(stage)}`;
		this.function.addToRolePolicy(
			new PolicyStatement({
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
		);
		// Reset and invite codes go out through SES. The sender's domain must be a verified SES identity.
		this.function.addToRolePolicy(
			new PolicyStatement({
				actions: ['ses:SendEmail', 'ses:SendRawEmail'],
				resources: ['*'],
			}),
		);

		this.api = new HttpApi(this, 'HttpApi', {
			apiName: id,
			description: `Exquis Hub API (${stage})`,
			corsPreflight: {
				allowOrigins: corsOriginsByStage[stage],
				allowMethods: [CorsHttpMethod.ANY],
				allowHeaders: allowedRequestHeaders,
				maxAge: Duration.hours(1),
			},
		});
		this.api.addRoutes({
			path: '/{proxy+}',
			methods: [HttpMethod.ANY],
			integration: new HttpLambdaIntegration('Api', this.function),
		});

		new CfnOutput(this, 'ApiUrl', { value: this.api.url ?? '' });
		new CfnOutput(this, 'FunctionArn', { value: this.function.functionArn });
	}
}
