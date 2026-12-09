import { initSsmParameterClientWrapper } from '@incloodsolutions/node-toolkit/aws';

import { parameterFolderFor, REGION, type DeployedStage } from './constants.js';

/**
 * The Lambda's environment variables for one stage: every parameter directly under `/exquis-hub/<stage>/`, keyed
 * by its short name (`SERVER_SECRET_KEY`). Needs AWS credentials. Run at synth time, so a value changed in
 * Parameter Store reaches the Lambda on the next deploy.
 */
export async function readStageParameters(stage: DeployedStage) {
	const folder = parameterFolderFor(stage);
	const { getParametersByPath } = initSsmParameterClientWrapper({
		config: { region: REGION },
	});
	const parameters = await getParametersByPath({
		path: folder,
		recursive: false,
	});
	return Object.fromEntries(
		Object.entries(parameters).map(([fullName, value]) => [
			fullName.slice(folder.length),
			value,
		]),
	);
}
