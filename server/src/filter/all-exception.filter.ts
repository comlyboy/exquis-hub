import {
	ArgumentsHost,
	Catch,
	ExceptionFilter,
	HttpException,
	HttpStatus,
	Logger,
} from '@nestjs/common';

import { type Request, type Response } from 'express';

/** One error shape for every failure. Unexpected errors are logged and never described to the caller. */
@Catch()
export class AllExceptionFilter implements ExceptionFilter {
	private readonly logger = new Logger(AllExceptionFilter.name);

	catch(exception: unknown, host: ArgumentsHost) {
		const http = host.switchToHttp();
		const { method, url } = http.getRequest<Request>();
		const response = http.getResponse<Response>();

		const statusCode =
			exception instanceof HttpException
				? exception.getStatus()
				: HttpStatus.INTERNAL_SERVER_ERROR;
		let message: string | string[] = 'Internal server error!';
		if (exception instanceof HttpException) {
			const body = exception.getResponse() as
				string | { message?: string | string[] };
			message =
				typeof body === 'string' ? body : (body.message ?? exception.message);
		} else {
			// `console` so it reaches CloudWatch even where Nest's logger is switched off.
			console.error('Unhandled error', { method, url, exception });
			this.logger.error(exception);
		}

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
}
