import {
	ArgumentsHost,
	Catch,
	ExceptionFilter,
	HttpException,
	HttpStatus,
} from '@nestjs/common';

import { initCustomLogger } from '../utils/logger.js';
import {
	describeRequest,
	GENERIC_ERROR_MESSAGE,
	sendErrorResponse,
} from './error-response.js';

/** Errors from the token library, which are not `HttpException`s: a bad token is the caller's problem, not a crash. */
const tokenErrors: Record<string, string> = {
	'invalid signature': 'Invalid token signature!',
	'jwt malformed': 'Invalid verification token!',
	'jwt must be provided': 'Invalid verification token!',
	'jwt expired': 'Token is expired!',
};

/**
 * The net under `HttpExceptionFilter`: whatever else is thrown, so no failure ever leaves the app without the API's
 * error shape or leaks a stack to the caller. Unexpected errors are logged in full and answered with a generic message.
 */
@Catch()
export class AllExceptionFilter implements ExceptionFilter {
	private readonly logger = initCustomLogger(AllExceptionFilter.name);

	catch(exception: unknown, host: ArgumentsHost) {
		// Nest hands `HttpException`s to the more specific filter; this stays correct if it is ever asked about one.
		if (exception instanceof HttpException) {
			sendErrorResponse(
				host,
				exception.getStatus(),
				exception.message || GENERIC_ERROR_MESSAGE,
			);
			return;
		}

		const detail = exception as {
			message?: string;
			stack?: string;
			status?: number;
			statusCode?: number;
			type?: string;
		} | null;

		const tokenMessage = detail?.message && tokenErrors[detail.message];
		if (tokenMessage) {
			sendErrorResponse(host, HttpStatus.UNPROCESSABLE_ENTITY, tokenMessage);
			return;
		}

		// A request the body parser refused (broken JSON, a body that is too large) carries its own 4xx status.
		const clientStatus = detail?.status ?? detail?.statusCode;
		if (
			typeof detail?.type === 'string' &&
			typeof clientStatus === 'number' &&
			clientStatus >= 400 &&
			clientStatus < 500
		) {
			sendErrorResponse(
				host,
				clientStatus,
				clientStatus === HttpStatus.PAYLOAD_TOO_LARGE
					? 'The request is too large.'
					: 'The request could not be read.',
			);
			return;
		}

		this.logger.error(
			`Unhandled error on ${describeRequest(host)}: ${
				exception instanceof Error
					? (exception.stack ?? exception.message)
					: String(exception)
			}`,
		);
		sendErrorResponse(
			host,
			HttpStatus.INTERNAL_SERVER_ERROR,
			GENERIC_ERROR_MESSAGE,
		);
	}
}
