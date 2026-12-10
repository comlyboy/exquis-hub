import {
	GetParametersByPathCommand,
	SSMClient,
	type SSMClientConfig,
} from '@aws-sdk/client-ssm';

/** Reads Parameter Store values. Only what the CDK needs at synth time. */
export function initSsmParameterClientWrapper({
	config,
}: { config?: SSMClientConfig } = {}) {
	const ssmInstance = new SSMClient({
		...config,
		region: config?.region || 'us-east-1',
	});

	return {
		/** Every parameter under `path`, as `{ fullName: value }`, following pages until the last. */
		getParametersByPath: async ({
			path,
			recursive = true,
			withDecryption = true,
		}: {
			path: string;
			recursive?: boolean;
			withDecryption?: boolean;
		}) => {
			const values: Record<string, string> = {};
			let nextToken: string | undefined;
			do {
				const response = await ssmInstance.send(
					new GetParametersByPathCommand({
						Path: path,
						Recursive: recursive,
						WithDecryption: withDecryption,
						NextToken: nextToken,
					}),
				);
				for (const parameter of response.Parameters ?? []) {
					if (parameter.Name && parameter.Value !== undefined) {
						values[parameter.Name] = parameter.Value;
					}
				}
				nextToken = response.NextToken;
			} while (nextToken);
			return values;
		},
	};
}
