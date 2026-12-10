import { CustomException } from './custom-exception.js';
import { type IBaseEnableDebug, type ObjectType } from './types.js';

const cachedEnvironmentVariables: ObjectType = {};

/**
 * Reads the listed variables from `process.env`, with defaults. A required one that is missing (and has no
 * default) stops the server at startup with a clear message.
 */
export function initEnvironmentVariables<TSchema extends ObjectType = any>(
	schema: {
		[key in keyof Partial<TSchema>]: {
			required?: boolean;
			defaultValue?: number | string | boolean;
		};
	},
	options?: { includeAllVariables?: boolean } & Partial<IBaseEnableDebug>,
) {
	Object.entries(schema).forEach(([key, config]) => {
		const { required, defaultValue } = config as {
			required?: boolean;
			defaultValue?: number | string | boolean;
		};
		const envValue = process?.env[key];
		if (!envValue && required && !defaultValue) {
			throw new CustomException(
				`[ENV Error] Environment variable "${key}" cannot be null/undefined!`,
			);
		}
		const finalValue = envValue || defaultValue;
		cachedEnvironmentVariables[key] = finalValue;

		if (options?.enableDebug && process?.env?.NODE_ENV !== 'production') {
			const source = envValue !== undefined ? 'process.env' : 'defaultValue';
			console.log(
				`[ENV] ${key.padEnd(20)} | Value: ${String(finalValue)} | Source: ${source}`,
			);
		}
	});
	return {
		...(options?.includeAllVariables ? process?.env : {}),
		...cachedEnvironmentVariables,
	} as TSchema & ObjectType;
}
