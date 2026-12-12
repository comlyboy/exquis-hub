import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { Code } from 'aws-cdk-lib/aws-lambda';

import { ApiStack } from '../lib/api-stack.js';
import { type DeployedStage } from '../lib/constants.js';

const synth = (
	stage: DeployedStage,
	environment: Record<string, string> = {},
) =>
	Template.fromStack(
		new ApiStack(new App(), `exquis-hub-api-${stage}`, {
			stage,
			environment,
			// A stand-in: the real bundle only exists after `npm run build:dist`.
			code: Code.fromInline('exports.handler = async () => ({})'),
			env: { account: '123456789012', region: 'us-east-1' },
		}),
	);

describe('ApiStack', () => {
	it('runs the API on an ARM Node 24 Lambda with the layer attached', () => {
		synth('staging').hasResourceProperties('AWS::Lambda::Function', {
			FunctionName: 'exquis-hub-api-staging',
			Runtime: 'nodejs24.x',
			Architectures: ['arm64'],
			Handler: 'lambda.handler',
			MemorySize: 1024,
			Layers: [
				'arn:aws:lambda:us-east-1:123456789012:layer:exquisHubApiLayer:1',
			],
		});
	});

	it('gives the Lambda its stage, the parameters and nothing else', () => {
		synth('staging', {
			SERVER_SECRET_KEY: 'secret-from-ssm',
		}).hasResourceProperties('AWS::Lambda::Function', {
			Environment: {
				Variables: {
					NODE_ENV: 'staging',
					SERVER_SECRET_KEY: 'secret-from-ssm',
					NODE_OPTIONS: '--enable-source-maps',
					AWS_NODEJS_CONNECTION_REUSE_ENABLED: '1',
				},
			},
		});
	});

	it('refuses a parameter that would override one the stack sets', () => {
		expect(() => synth('staging', { NODE_ENV: 'production' })).toThrow(
			/NODE_ENV/,
		);
	});

	it('allows production a longer timeout than staging', () => {
		synth('production').hasResourceProperties('AWS::Lambda::Function', {
			Timeout: 30,
		});
		synth('staging').hasResourceProperties('AWS::Lambda::Function', {
			Timeout: 15,
		});
	});

	it('points staging at the development table and production at its own', () => {
		const tableResources = (template: Template) =>
			JSON.stringify(template.findResources('AWS::IAM::Policy'));
		expect(tableResources(synth('staging'))).toContain(
			'table/exquis-hub-db-development',
		);
		expect(tableResources(synth('production'))).toContain(
			'table/exquis-hub-db-production',
		);
		expect(tableResources(synth('production'))).not.toContain(
			'exquis-hub-db-development',
		);
	});

	it('lets the Lambda use the table and its indexes, and send mail, and nothing more', () => {
		synth('production').hasResourceProperties('AWS::IAM::Policy', {
			PolicyDocument: {
				Statement: Match.arrayWith([
					Match.objectLike({
						Action: Match.arrayWith(['dynamodb:Query', 'dynamodb:UpdateItem']),
						Resource: [
							'arn:aws:dynamodb:us-east-1:123456789012:table/exquis-hub-db-production',
							'arn:aws:dynamodb:us-east-1:123456789012:table/exquis-hub-db-production/index/*',
						],
					}),
					Match.objectLike({ Action: ['ses:SendEmail', 'ses:SendRawEmail'] }),
				]),
			},
		});
		// No scan, no table management.
		expect(JSON.stringify(synth('production').toJSON())).not.toContain(
			'dynamodb:Scan',
		);
	});

	it('answers preflight for its own frontend origin only', () => {
		synth('production').hasResourceProperties('AWS::ApiGatewayV2::Api', {
			ProtocolType: 'HTTP',
			CorsConfiguration: Match.objectLike({
				AllowOrigins: ['https://hub.exquisappfactory.com'],
				AllowHeaders: Match.arrayWith([
					'Authorization',
					'Content-Type',
					'business_id',
				]),
				MaxAge: 3600,
			}),
		});
		synth('staging').hasResourceProperties('AWS::ApiGatewayV2::Api', {
			CorsConfiguration: Match.objectLike({
				AllowOrigins: ['https://staging.hub.exquisappfactory.com'],
			}),
		});
	});

	it('sends every path and method to the Lambda', () => {
		const template = synth('staging');
		template.hasResourceProperties('AWS::ApiGatewayV2::Route', {
			RouteKey: 'ANY /{proxy+}',
		});
		template.resourceCountIs('AWS::ApiGatewayV2::Integration', 1);
	});

	it('keeps a week of logs', () => {
		synth('staging').hasResourceProperties('AWS::Logs::LogGroup', {
			LogGroupName: '/aws/lambda/exquis-hub-api-staging',
			RetentionInDays: 7,
		});
	});
});
