import * as serverlessExpressModule from '@codegenie/serverless-express';
import type {
	APIGatewayProxyEventV2,
	APIGatewayProxyHandlerV2,
	Context,
} from 'aws-lambda';
import { type Express } from 'express';

// The package is CommonJS: its function is the default export, and `getCurrentInvoke` hangs off the module.
const { default: serverlessExpress, getCurrentInvoke } =
	serverlessExpressModule as unknown as {
		default: (options: { app: Express }) => APIGatewayProxyHandlerV2;
		getCurrentInvoke: () => unknown;
	};

let lambdaInstance: APIGatewayProxyHandlerV2;

/** True when running inside AWS Lambda. */
export function isLambdaEnvironment() {
	return Boolean(
		process.env?.LAMBDA_TASK_ROOT && process.env?.AWS_LAMBDA_FUNCTION_NAME,
	);
}

/** Hands an API Gateway event to the Express app. The adapter is built once and reused while the container is warm. */
export async function initLambdaFunctionHandler({
	app,
	event,
	context,
}: {
	app: Express;
	event: APIGatewayProxyEventV2;
	context: Context;
}): Promise<any> {
	// Respond as soon as the handler finishes, not when the event loop is empty.
	context.callbackWaitsForEmptyEventLoop = false;
	if (!lambdaInstance) {
		lambdaInstance = serverlessExpress({ app });
	}
	return lambdaInstance(event, context, undefined as never);
}

/** The event and context of the invocation being handled right now. */
export function getCurrentLambdaInvocation() {
	return getCurrentInvoke() as {
		context: Context;
		event: APIGatewayProxyEventV2;
	};
}
