import {
	ForbiddenException,
	Injectable,
	UnauthorizedException,
} from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';

import { EnvironmentVariables } from '../../../configuration/index.js';
import {
	DefinedUserPermissionsArray,
	ResponseMessageEnum,
	type UserPermissionType,
} from '../../../constant/index.js';
import { BusinessesDaoService } from '../../../daos/businesses-dao.service.js';
import { RolesDaoService } from '../../../daos/roles-dao.service.js';
import { UsersDaoService } from '../../../daos/users-dao.service.js';
import { parseBusinessId } from '../../../helper/business-key.js';
import { generateCustomUUID } from '../../../utils/id.js';
import { type IBusiness } from '../../business/entities/business.interface.js';
import {
	UserStatusEnum,
	UserTypeEnum,
	type ICurrentUser,
	type IUser,
} from '../../users/entities/user.interface.js';
import {
	type RefreshJwtPayload,
	type UserJwtPayload,
} from '../entities/auth.interface.js';

/** How long an access token works. Short, because a stolen one cannot be taken back; the refresh token renews it. */
const ACCESS_TOKEN_LIFETIME = '15m';
/** How long someone stays signed in without typing their password again. */
const REFRESH_TOKEN_LIFETIME = '7d';
/** Devices signed in at once per user. Signing in on one more drops the oldest. */
const MAX_SIGNED_IN_DEVICES = 5;

@Injectable()
export class AuthHelper {
	constructor(
		private readonly jwtService: JwtService,
		private readonly usersDao: UsersDaoService,
		private readonly rolesDao: RolesDaoService,
		private readonly businessesDao: BusinessesDaoService,
	) {}

	async generateJWTToken<TPayload>({
		payload,
		expiresIn = '7d',
	}: {
		payload: TPayload;
		expiresIn?: string;
	}) {
		return this.jwtService.signAsync(
			{ payload },
			{
				secret: EnvironmentVariables.SERVER_SECRET_KEY,
				expiresIn: expiresIn as JwtSignOptions['expiresIn'],
			},
		);
	}

	async verifyJWTToken<TPayload>(token: string) {
		const { payload } = await this.jwtService.verifyAsync<{
			payload: TPayload;
		}>(token, { secret: EnvironmentVariables.SERVER_SECRET_KEY });
		return payload;
	}

	/** A new sign-in: a short-lived access token and a refresh token. The refresh token's id is saved on the user, which is what lets it be revoked. */
	async generateSessionTokens(user: IUser) {
		const tokenId = generateCustomUUID();
		const [token, refreshToken] = await Promise.all([
			this.generateJWTToken<UserJwtPayload>({
				payload: { userId: user.id },
				expiresIn: ACCESS_TOKEN_LIFETIME,
			}),
			this.generateJWTToken<RefreshJwtPayload>({
				payload: { userId: user.id, tokenId, kind: 'refresh' },
				expiresIn: REFRESH_TOKEN_LIFETIME,
			}),
		]);
		await this.usersDao.updateOne(user.id, {
			refreshTokenIds: [...(user.refreshTokenIds ?? []), tokenId].slice(
				-MAX_SIGNED_IN_DEVICES,
			),
			lastSignInAtDate: new Date().toISOString(),
		});
		return { token, refreshToken };
	}

	/**
	 * A new access token for someone holding a valid, un-revoked refresh token, with their current roles and
	 * permissions, so a change made elsewhere reaches an already signed in session the next time it refreshes.
	 */
	async refreshAccessToken(refreshToken: string) {
		const payload = await this.verifyJWTToken<RefreshJwtPayload>(
			refreshToken,
		).catch(() => null);
		const user =
			payload?.kind === 'refresh'
				? await this.usersDao.getById(payload.userId)
				: undefined;
		if (
			!payload ||
			!user ||
			user.status === UserStatusEnum.DEACTIVATED ||
			!user.refreshTokenIds?.includes(payload.tokenId)
		) {
			throw new UnauthorizedException(
				ResponseMessageEnum.LOGIN_SESSION_EXPIRED,
			);
		}
		const token = await this.generateJWTToken<UserJwtPayload>({
			payload: { userId: user.id },
			expiresIn: ACCESS_TOKEN_LIFETIME,
		});
		return {
			token,
			user: await this.toCurrentUser(user),
			businesses: await this.getBusinessesOf(user),
		};
	}

	/** Signs one device out: its refresh token stops working at once. A token that is invalid or already gone is ignored. */
	async revokeRefreshToken(refreshToken: string) {
		const payload = await this.verifyJWTToken<RefreshJwtPayload>(
			refreshToken,
		).catch(() => null);
		if (payload?.kind !== 'refresh') return;
		const user = await this.usersDao.getById(payload.userId);
		if (!user?.refreshTokenIds?.includes(payload.tokenId)) return;
		await this.usersDao.updateOne(user.id, {
			refreshTokenIds: user.refreshTokenIds.filter(
				(tokenId) => tokenId !== payload.tokenId,
			),
		});
	}

	/**
	 * The person as every route sees them: no secrets, with the permissions they hold in `business`. The owner holds
	 * every permission, with no roles. Everyone else holds what the roles they were given add up to; a role that was
	 * deleted gives nothing, even while the person still holds its id.
	 */
	async toCurrentUser(
		user: IUser,
		business?: IBusiness,
	): Promise<ICurrentUser> {
		const isOwner = user.type === UserTypeEnum.OWNER;
		// Secrets stay in the database: they are never part of what a route or a response sees.
		const safeUser: Partial<IUser> = { ...user };
		delete safeUser.password;
		delete safeUser.verificationCode;
		delete safeUser.refreshTokenIds;
		return {
			...(safeUser as ICurrentUser),
			isOwner,
			...(business ? { business } : {}),
			permissions: isOwner
				? DefinedUserPermissionsArray()
				: await this.resolveStaffPermissions(user),
		};
	}

	/** The businesses this person works in: an owner's own, or the one they were invited into. */
	async getBusinessesOf(user: Pick<IUser, 'id' | 'type' | 'businessId'>) {
		if (user.type === UserTypeEnum.OWNER) {
			return this.businessesDao.getManyByOwner(user.id);
		}
		if (!user.businessId) return [];
		const business = await this.businessesDao.getById(
			parseBusinessId(user.businessId),
		);
		return business ? [business] : [];
	}

	/**
	 * The person for one request, as the JWT strategy puts them on it, working in the business named by the
	 * `business_id` header. An owner may only name a business they own, and a person invited into a business only
	 * their own; anything else would reach another business's data. With no header, an invited person works in their
	 * own business, and an owner in none yet.
	 */
	async findUserForRequest(user: IUser, businessId: string | null) {
		let business: IBusiness | undefined;
		if (user.type === UserTypeEnum.OWNER) {
			if (businessId) {
				const found = await this.businessesDao.getById(businessId);
				if (!found || found.ownerId !== user.id) {
					throw new ForbiddenException(
						'You do not have access to this business.',
					);
				}
				business = found;
			}
		} else if (user.businessId) {
			const ownId = parseBusinessId(user.businessId);
			if (businessId && businessId !== ownId) {
				throw new ForbiddenException(
					'You do not have access to this business.',
				);
			}
			business = await this.businessesDao.getById(ownId);
			if (business?.deactivatedAtDate) {
				throw new ForbiddenException('This business is deactivated.');
			}
		}
		return this.toCurrentUser(user, business);
	}

	private async resolveStaffPermissions(user: IUser) {
		if (!user.businessId) return [];
		const roles = await this.rolesDao.getManyByIds(
			parseBusinessId(user.businessId),
			user.roles ?? [],
		);
		return [
			...new Set(roles.flatMap((role) => role.permissions)),
		] as UserPermissionType[];
	}
}
