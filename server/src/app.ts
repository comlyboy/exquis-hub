import { LOG_LEVELS, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { type NestExpressApplication } from '@nestjs/platform-express';

import compression from 'compression';
import { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';

import { AppModule } from './app.module.js';
import { AllExceptionFilter } from './filter/all-exception.filter.js';
import { HttpExceptionFilter } from './filter/http-exception.filter.js';
import { ResponseInterceptor } from './interceptors/response.interceptor.js';
import {
	allowedOriginMiddleware,
	isAllowedOrigin,
} from './middleware/allowed-origin.middleware.js';
import { defaultRateLimiter } from './middleware/rate-limit.middleware.js';
import { isLambdaEnvironment } from './utils/lambda.js';
import { reqResLogger } from './utils/req-res-logger.js';

/** The setup shared by the local server (`main.ts`) and the Lambda (`lambda.ts`). */
export async function bootstrapApplication() {
	const application = await NestFactory.create<NestExpressApplication>(
		AppModule,
		{
			logger: isLambdaEnvironment() ? false : LOG_LEVELS,
		},
	);

	// Registered here, ahead of any async middleware. Nest would otherwise add the body parser during
	// `init()`, after serverless-express has already marked the Lambda request stream as read.
	application.useBodyParser('json');
	application.useBodyParser('urlencoded', { extended: true });

	application.enableVersioning({
		type: VersioningType.URI,
		defaultVersion: '1',
	});
	application.enableCors({
		origin: (origin, callback) =>
			callback(null, !origin || isAllowedOrigin(origin)),
	});

	application.use(allowedOriginMiddleware);
	application.use(helmet());
	// Nothing here is for search engines, whatever the response.
	application.use(
		(_request: Request, response: Response, next: NextFunction) => {
			response.setHeader(
				'X-Robots-Tag',
				'noindex, nofollow, noarchive, nosnippet, noimageindex',
			);
			next();
		},
	);
	application.use(compression());
	application.use(defaultRateLimiter);
	application.use(reqResLogger({ formats: [] }));

	application.useGlobalInterceptors(new ResponseInterceptor());
	// The last one registered is asked first: the specific filter for deliberate errors, then the net under it.
	application.useGlobalFilters(
		new AllExceptionFilter(),
		new HttpExceptionFilter(),
	);
	application.useGlobalPipes(
		new ValidationPipe({ whitelist: true, transform: true }),
	);

	return application;
}
