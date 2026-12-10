/** One log line, `LOG [context] message`, with optional data after it. */
export function consoleLog({
	context,
	message,
	data,
	options,
}: {
	context: string;
	message: string;
	data?: any;
	options?: { prettify?: boolean };
}) {
	const yellowColor = '\x1b[33m';
	const resetColor = '\x1b[0m';
	const greenColor = '\x1b[32m';

	const label = context
		? options?.prettify
			? `${yellowColor}[${context}]${resetColor} `
			: `[${context}] `
		: '';
	const logLabel = options?.prettify ? `${greenColor}LOG${resetColor}` : 'LOG';
	const logMessage = options?.prettify
		? `${greenColor}${message}${resetColor}`
		: message;

	console.log(`${logLabel} ${label}${logMessage}`, data || '');
}
