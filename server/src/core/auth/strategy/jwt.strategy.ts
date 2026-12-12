import {
	ForbiddenException,
	Injectable,
	UnauthorizedException,
} from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';

import { ExtractJwt, Strategy } from 'passport-jwt';

import { EnvironmentVariables } from '../../../configuration/index.js';
import { ResponseMessageEnum } from '../../../constant/index.js';
import { UsersDaoService } from '../../../daos/users-dao.service.js';
import { UserStatusEnum } from '../../users/entities/user.interface.js';
import { type UserJwtPayload } from '../entities/auth.interface.js';
import { AuthHelper } from '../helper/auth.helper.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(
		private readonly authHelper: AuthHelper,
		private readonly usersDao: UsersDaoService,
	) {
		super({
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			ignoreExpiration: false,
			secretOrKey: EnvironmentVariables.SERVER_SECRET_KEY,
		});
	}

	/** Runs on every protected request, so a deactivated person is turned away at once, not when their token ends. */
	async validate(jwtToken: { payload?: UserJwtPayload & { kind?: string } }) {
		const payload = jwtToken?.payload;
		// Refresh tokens are signed with the same secret: this is what stops one being used as an access token.
		if (!payload?.userId || payload.kind === 'refresh') {
			throw new UnauthorizedException(ResponseMessageEnum.UNAUTHENTICATED);
		}
		const user = await this.usersDao.getById(payload.userId);
		if (!user) {
			throw new UnauthorizedException(ResponseMessageEnum.NO_USER_EXIST);
		}
		// An invited person is let in; the permission guard keeps them to setting their own password.
		if (
			user.status !== UserStatusEnum.ACTIVE &&
			user.status !== UserStatusEnum.INVITED
		) {
			throw new ForbiddenException(ResponseMessageEnum.ACCOUNT_DEACTIVATED);
		}
		return this.authHelper.toCurrentUser(user);
	}
}
