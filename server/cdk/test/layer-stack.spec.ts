import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { App } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { Code } from 'aws-cdk-lib/aws-lambda';

import { LayerStack } from '../lib/layer-stack.js';

// A layer cannot take inline code, so this is a tiny real folder standing in for `dist-layer/`.
const layerFolder = mkdtempSync(path.join(tmpdir(), 'exquis-layer-'));
mkdirSync(path.join(layerFolder, 'nodejs'));
writeFileSync(path.join(layerFolder, 'nodejs', 'package.json'), '{}');

const template = Template.fromStack(
	new LayerStack(new App(), 'exquis-hub-api-layer', {
		code: Code.fromAsset(layerFolder),
		env: { account: '123456789012', region: 'us-east-1' },
	}),
);

describe('LayerStack', () => {
	it('publishes the dependencies layer for Node 22 and 24 on both architectures', () => {
		template.hasResourceProperties('AWS::Lambda::LayerVersion', {
			LayerName: 'exquisHubApiLayer',
			CompatibleRuntimes: ['nodejs22.x', 'nodejs24.x'],
			CompatibleArchitectures: ['arm64', 'x86_64'],
		});
	});

	it('keeps old layer versions, which running Lambdas may still use', () => {
		template.hasResource('AWS::Lambda::LayerVersion', {
			DeletionPolicy: 'Retain',
		});
	});
});
