import 'reflect-metadata';

import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import type { Express } from 'express';

import { initLambdaFunctionHandler } from '@incloodsolutions/node-toolkit/aws-lambda';

import { bootstrapApplication } from './app.js';

let expressInstance: Express | null = null;

/** API Gateway (HTTP API) to Lambda. The Nest app is built once per container and reused while warm. */
export async function handler(event: APIGatewayProxyEventV2, context: Context) {
	if (!expressInstance) {
		console.log('LOG => Initializing new Lambda API instance');
		const application = await bootstrapApplication();
		await application.init();
		expressInstance = application.getHttpAdapter().getInstance();
	}

	return initLambdaFunctionHandler({ app: expressInstance, event, context });
}
