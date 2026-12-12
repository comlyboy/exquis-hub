import {
	createParamDecorator,
	UnprocessableEntityException,
	type ExecutionContext,
} from '@nestjs/common';

import { type Request } from 'express';

import { ResponseMessageEnum } from '../constant/index.js';
import { type IBusiness } from '../core/business/entities/business.interface.js';
import { type ICurrentUser } from '../core/users/entities/user.interface.js';

/**
 * The business the request is for: the one named in the `business_id` header (checked by the JWT strategy to be
 * the owner's own), or for a person invited into a business, that business.
 */
export const CurrentBusiness = createParamDecorator(
	(value: keyof IBusiness | undefined, context: ExecutionContext) => {
		const currentUser = context.switchToHttp().getRequest<Request>().user as
			ICurrentUser | undefined;
		const currentBusiness = currentUser?.business;
		if (!currentBusiness) {
			throw new UnprocessableEntityException(
				ResponseMessageEnum.NO_BUSINESS_FOUND,
			);
		}
		return value ? currentBusiness[value] : currentBusiness;
	},
);
