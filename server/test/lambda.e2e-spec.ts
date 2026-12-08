import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';

import { handler } from '../src/lambda.js';

function apiGatewayEvent(path: string, headers: Record<string, string> = {}) {
	return {
		version: '2.0',
		routeKey: '$default',
		rawPath: path,
		rawQueryString: '',
		headers: { host: 'localhost', ...headers },
		requestContext: {
			http: {
				method: 'GET',
				path,
				sourceIp: '127.0.0.1',
				protocol: 'HTTP/1.1',
			},
		},
		isBase64Encoded: false,
	} as unknown as APIGatewayProxyEventV2;
}

describe('Lambda handler', () => {
	it('serves an API Gateway request through the Nest app', async () => {
		const result = await handler(apiGatewayEvent('/v1'), {} as Context);

		expect(result.statusCode).toBe(200);
		expect(JSON.parse(result.body)).toEqual({
			success: true,
			statusCode: 200,
			data: 'Hello World!',
		});
	});

	it('refuses a browser request from another site', async () => {
		const result = await handler(
			apiGatewayEvent('/v1', { origin: 'https://example.com' }),
			{} as Context,
		);

		expect(result.statusCode).toBe(403);
	});
});
