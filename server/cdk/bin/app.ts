import { App } from 'aws-cdk-lib';
import { Code } from 'aws-cdk-lib/aws-lambda';

import { ApiStack } from '../lib/api-stack.js';
import {
	allStackNames,
	LAYER_STACK_NAME,
	stackNameFor,
	type DeployedStage,
} from '../lib/constants.js';
import { LayerStack } from '../lib/layer-stack.js';
import { readStageParameters } from '../lib/parameters.js';

/**
 * Only the requested stack is built: `cdk synth|deploy -c cdk_stack=<name>`. Each stack's code folder (`dist/` or
 * `dist-layer/`) exists only in the job that built it, so constructing the others would fail.
 */
const app = new App();
const requestedStack = (app.node.tryGetContext('cdk_stack') as string) || null;

if (requestedStack && !allStackNames.includes(requestedStack)) {
	console.error(
		`Invalid cdk_stack: '${requestedStack}'. Valid stacks: ${allStackNames.join(', ')}`,
	);
	process.exit(1);
}

if (requestedStack === LAYER_STACK_NAME) {
	new LayerStack(app, LAYER_STACK_NAME, { code: Code.fromAsset('dist-layer') });
}

for (const stage of ['staging', 'production'] as DeployedStage[]) {
	if (requestedStack === stackNameFor(stage)) {
		new ApiStack(app, stackNameFor(stage), {
			stage,
			environment: await readStageParameters(stage),
			code: Code.fromAsset('dist'),
		});
	}
}
