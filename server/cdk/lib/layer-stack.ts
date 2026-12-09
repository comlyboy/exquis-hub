import {
	CfnOutput,
	DefaultStackSynthesizer,
	RemovalPolicy,
	Stack,
	Tags,
	type StackProps,
} from 'aws-cdk-lib';
import {
	Architecture,
	LayerVersion,
	Runtime,
	type Code,
} from 'aws-cdk-lib/aws-lambda';
import { type Construct } from 'constructs';

import { APP_NAME, LAMBDA_LAYER_NAME, REGION } from './constants.js';

interface ILayerStackProps extends Pick<StackProps, 'env'> {
	/** The runtime dependencies, from `npm run build:layer` (`dist-layer/`). */
	code: Code;
}

/**
 * The Lambda layer: the API's runtime dependencies (NestJS and the rest), kept out of the code bundle so the
 * bundle stays small and a code deploy is quick. Publish it before the API, and raise `LAMBDA_LAYER_VERSION`.
 */
export class LayerStack extends Stack {
	readonly layer: LayerVersion;

	constructor(scope: Construct, id: string, props: ILayerStackProps) {
		super(scope, id, {
			stackName: id,
			description: 'Runtime dependencies for the Exquis Hub API Lambda',
			env: props.env ?? {
				region: REGION,
				account: process.env.CDK_DEFAULT_ACCOUNT,
			},
			synthesizer: new DefaultStackSynthesizer({
				bucketPrefix: `layers/${new Date().toISOString()}/`,
			}),
		});
		Tags.of(this).add(APP_NAME, APP_NAME);
		Tags.of(this).add('stackName', id);

		this.layer = new LayerVersion(this, 'Layer', {
			layerVersionName: LAMBDA_LAYER_NAME,
			description: 'Node.js dependencies for the Exquis Hub API',
			code: props.code,
			compatibleArchitectures: [Architecture.ARM_64, Architecture.X86_64],
			compatibleRuntimes: [Runtime.NODEJS_22_X, Runtime.NODEJS_24_X],
			// Older versions stay while a deployed Lambda still points at one.
			removalPolicy: RemovalPolicy.RETAIN,
		});

		new CfnOutput(this, 'LayerArn', { value: this.layer.layerVersionArn });
	}
}
