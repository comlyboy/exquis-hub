import morgan, { type Options } from 'morgan';

import { getCurrentLambdaInvocation, isLambdaEnvironment } from './lambda.js';

/**
 * Request logging middleware (morgan): `id | [invocation id] | method | status | url | time ms | length`.
 * In Lambda the id is the API Gateway request id and the invocation id is added.
 */
export function reqResLogger({
	formats = [],
	options,
}: {
	formats?: string[];
	options?: Options<any, any> & {
		ignoreRequestIdentity?: boolean;
		ignoreLambdaInvokeId?: boolean;
	};
} = {}) {
	let requestId = new Date().toUTCString();
	const extraFormats = formats.map((format) =>
		format.startsWith(':') ? format : `:${format}`,
	);
	const allFormats = [
		...(!options?.ignoreRequestIdentity ? [':id'] : []),
		...(isLambdaEnvironment() && !options?.ignoreLambdaInvokeId
			? [':invocationId']
			: []),
		':method',
		':status',
		':url',
		...extraFormats,
		':total-time ms',
		':res[content-length]',
	];

	if (isLambdaEnvironment() && !options?.ignoreLambdaInvokeId) {
		const { context, event } = getCurrentLambdaInvocation();
		requestId = event?.requestContext?.requestId || requestId;
		morgan.token('invocationId', () => context?.awsRequestId);
	}
	if (!options?.ignoreRequestIdentity) {
		morgan.token('id', () => requestId);
	}
	return morgan(allFormats.join(' | '), options);
}
