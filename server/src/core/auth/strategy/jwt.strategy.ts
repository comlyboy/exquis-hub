import {
	ForbiddenException,
	Injectable,
	UnauthorizedException,
} from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';

import { type Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { EnvironmentVariables } from '../../../configuration/index.js';
import { ResponseMessageEnum } from '../../../constant/index.js';
import { UsersDaoService } from '../../../daos/users-dao.service.js';
import { UserStatusEnum } from '../../users/entities/user.interface.js';
import { type UserJwtPayload } from '../entities/auth.interface.js';
import { AuthHelper } from '../helper/auth.helper.js';

/** The only routes an invited user can reach before they have set their own password. */
const ACTIVATION_ROUTES = ['/users/me/activation', '/users/me'];

/** The only routes an owner can reach before they have verified their email: enough to verify and set up the business. */
const UNVERIFIED_ROUTES = [
	'/auth/verify-email',
	'/auth/resend-verification',
	'/businesses',
	'/users/me',
];

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(
		private readonly authHelper: AuthHelper,
		private readonly usersDao: UsersDaoService,
	) {
		super({
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			ignoreExpiration: false,
			passReqToCallback: true,
			secretOrKey: EnvironmentVariables.SERVER_SECRET_KEY,
		});
	}

	/** Runs on every protected request, so a deactivated person is turned away at once, not when their token ends. */
	async validate(
		request: Request,
		jwtToken: { payload?: UserJwtPayload & { kind?: string } },
	) {
		const payload = jwtToken?.payload;
		// Refresh tokens are signed with the same secret: this is what stops one being used as an access token.
		if (!payload?.userId || payload.kind === 'refresh') {
			throw new UnauthorizedException(ResponseMessageEnum.UNAUTHENTICATED);
		}
		const user = await this.usersDao.getById(payload.userId);
		if (!user) {
			throw new UnauthorizedException(ResponseMessageEnum.NO_USER_EXIST);
		}
		if (user.status === UserStatusEnum.DEACTIVATED) {
			throw new ForbiddenException(ResponseMessageEnum.ACCOUNT_DEACTIVATED);
		}
		// An owner who has not entered the emailed code can only verify and create their business.
		if (
			user.status === UserStatusEnum.PENDING_VERIFICATION &&
			!UNVERIFIED_ROUTES.some((route) => request.path.endsWith(route))
		) {
			throw new ForbiddenException(ResponseMessageEnum.EMAIL_NOT_VERIFIED);
		}
		// An invited person holds a token from the temporary password. It only opens the activation routes until
		// they have set their own password.
		if (
			user.status === UserStatusEnum.INVITED &&
			!ACTIVATION_ROUTES.some((route) => request.path.endsWith(route))
		) {
			throw new ForbiddenException(ResponseMessageEnum.ACTIVATION_REQUIRED);
		}
		return this.authHelper.findUserForRequest(
			user,
			request.header('business_id') || null,
		);
	}
}
