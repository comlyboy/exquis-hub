import {
	createParamDecorator,
	NotFoundException,
	type ExecutionContext,
} from '@nestjs/common';

import { type Request } from 'express';

import { ResponseMessageEnum } from '../constant/index.js';
import { type ICurrentUser } from '../core/users/entities/user.interface.js';

/** The signed-in person, as put on the request by the JWT strategy. */
export const CurrentUser = createParamDecorator(
	(data: keyof ICurrentUser | undefined, context: ExecutionContext) => {
		const currentUser = context.switchToHttp().getRequest<Request>().user as
			ICurrentUser | undefined;
		if (!currentUser) {
			throw new NotFoundException(ResponseMessageEnum.NO_USER_EXIST);
		}
		return data ? currentUser[data] : currentUser;
	},
);
