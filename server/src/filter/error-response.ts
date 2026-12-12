import { type ArgumentsHost } from '@nestjs/common';

import { type Request, type Response } from 'express';

/** What a caller is told when something unexpected broke. The real cause goes to the log, never to the caller. */
export const GENERIC_ERROR_MESSAGE = 'Internal server error!';

/**
 * Sends the one error shape every failure uses, so the filters cannot drift apart:
 * `{ success: false, statusCode, message, error: { statusCode, message, method, path, timestamp } }`. Nothing is
 * sent when the response has already started, since a second write would throw inside the error handler itself.
 */
export function sendErrorResponse(
	host: ArgumentsHost,
	statusCode: number,
	message: string | string[],
) {
	const http = host.switchToHttp();
	const { method, url } = http.getRequest<Request>();
	const response = http.getResponse<Response>();
	if (response.headersSent) return;
	response.status(statusCode).json({
		success: false,
		statusCode,
		message,
		error: {
			statusCode,
			message,
			method,
			path: url,
			timestamp: new Date().toISOString(),
		},
	});
}

/** The method and path of the request, for a log line. */
export function describeRequest(host: ArgumentsHost) {
	const { method, url } = host.switchToHttp().getRequest<Request>();
	return `${method} ${url}`;
}
