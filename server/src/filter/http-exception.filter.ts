import {
	ArgumentsHost,
	Catch,
	ExceptionFilter,
	HttpException,
	HttpStatus,
} from '@nestjs/common';

import { ResponseMessageEnum } from '../constant/index.js';
import { initCustomLogger } from '../utils/logger.js';
import {
	describeRequest,
	GENERIC_ERROR_MESSAGE,
	sendErrorResponse,
} from './error-response.js';

/**
 * Every error the app raises on purpose (`NotFoundException`, `ForbiddenException`, a failed validation...), put in
 * the API's one error shape. A bare 401 reads as an ended session, which is what the frontend acts on, and a server
 * error is logged with its stack and never described to the caller.
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
	private readonly logger = initCustomLogger(HttpExceptionFilter.name);

	catch(exception: HttpException, host: ArgumentsHost) {
		const statusCode = exception.getStatus();
		const body = exception.getResponse() as
			string | { message?: string | string[] };
		let message: string | string[] =
			(typeof body === 'string' ? body : body?.message) ||
			exception.message ||
			GENERIC_ERROR_MESSAGE;

		if (message === 'Unauthorized' && statusCode === HttpStatus.UNAUTHORIZED) {
			message = ResponseMessageEnum.LOGIN_SESSION_EXPIRED;
		}

		if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
			this.logger.error(
				`${statusCode} on ${describeRequest(host)}: ${exception.stack ?? exception.message}`,
			);
			message = GENERIC_ERROR_MESSAGE;
		}

		sendErrorResponse(host, statusCode, message);
	}
}
