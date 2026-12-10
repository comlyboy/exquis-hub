/**
 * A minimal timestamped console logger, a replica of `initCustomLogger` in @incloodsolutions/node-toolkit.
 * Nest's own `Logger` is switched off in Lambda, so everything here goes straight to `console.log`, which
 * reaches CloudWatch.
 *
 * Each call prints `<ISO date> - <LEVEL> [context] <message>`.
 *
 * @example
 * const logger = initCustomLogger('Payments');
 * logger.info('charge succeeded');
 */
export function initCustomLogger(context?: string) {
	function logMessage(level: string, message: string) {
		const label = context ? `[${context}]` : '';
		const line = `${level.toUpperCase()} ${label} ${message}`;
		return console.log(line.trim());
	}

	return {
		log: (message: string) => logMessage('log', message),
		info: (message: string) => logMessage('info', message),
		debug: (message: string) => logMessage('debug', message),
		error: (message: string) => logMessage('error', message),
	};
}
