import {
	CallHandler,
	ExecutionContext,
	Injectable,
	NestInterceptor,
} from '@nestjs/common';

import { type Response } from 'express';
import { map } from 'rxjs/operators';

/** Wraps every successful result in the API envelope `{ success, statusCode, ...payload }`. */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
	intercept(context: ExecutionContext, next: CallHandler) {
		const response = context.switchToHttp().getResponse<Response>();

		return next.handle().pipe(
			map((payload) => {
				const statusCode = response.statusCode || 200;
				const body =
					payload && typeof payload === 'object' ? payload : { data: payload };
				return { success: statusCode < 400, statusCode, ...body };
			}),
		);
	}
}
