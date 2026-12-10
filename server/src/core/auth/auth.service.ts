import {
	ConflictException,
	ForbiddenException,
	Injectable,
	UnauthorizedException,
	UnprocessableEntityException,
} from '@nestjs/common';

import { MailService } from '../../common/mail/mail.service.js';
import { defaultRoles, ResponseMessageEnum } from '../../constant/index.js';
import { BusinessesDaoService } from '../../daos/businesses-dao.service.js';
import { RolesDaoService } from '../../daos/roles-dao.service.js';
import { UsersDaoService } from '../../daos/users-dao.service.js';
import { parseBusinessId } from '../../helper/business-key.js';
import { apiResult } from '../../utils/api-result.js';
import { hashWithBcrypt, validateHashWithBcrypt } from '../../utils/bcrypt.js';
import { generateRandomId } from '../../utils/id.js';
import {
	UserStatusEnum,
	type ICurrentUser,
	type IUser,
} from '../users/entities/user.interface.js';
import {
	type ChangePasswordDto,
	type EmailDto,
	type RegisterOwnerDto,
	type ResetPasswordDto,
	type UserLoginDto,
	type VerifyEmailDto,
} from './dto/auth.dto.js';
import { AuthHelper } from './helper/auth.helper.js';

/** The role the business owner gets: every permission, and it cannot be changed. */
const ownerRoleId = 'super-admin';

/** Checked against when the email is unknown, so an unknown email takes as long to refuse as a wrong password. */
let decoyHash: Promise<string> | undefined;
const getDecoyHash = () => (decoyHash ??= hashWithBcrypt('decoy-password-1'));

@Injectable()
export class AuthService {
	constructor(
		private readonly authHelper: AuthHelper,
		private readonly mailService: MailService,
		private readonly usersDao: UsersDaoService,
		private readonly rolesDao: RolesDaoService,
		private readonly businessesDao: BusinessesDaoService,
	) {}

	/**
	 * An owner registers and names their business: a new business and its owner, pending the code emailed to them.
	 * Every owner gets a business of their own. An email already waiting for verification is replaced (a mistyped
	 * address or an abandoned attempt), together with the business it had made; any other known email is refused.
	 */
	async registerOwner({
		name,
		email,
		password,
		businessName,
	}: RegisterOwnerDto) {
		const existing = await this.usersDao.getByEmail(email);
		if (existing && existing.status !== UserStatusEnum.PENDING_VERIFICATION) {
			throw new ConflictException(
				'Someone with that email already has an account.',
			);
		}
		if (existing) {
			await this.usersDao.deleteOne(existing.id);
			await this.businessesDao.deleteOne(parseBusinessId(existing.businessId));
		}

		const business = await this.businessesDao.create({
			name: businessName,
			ownerEmail: email,
		});
		const { code, token } = await this.generateCode();
		const now = new Date().toISOString();
		const owner = await this.usersDao.create(business.id, {
			entityName: 'user',
			email,
			name,
			department: 'Management',
			jobTitle: 'Owner',
			roleIds: [ownerRoleId],
			status: UserStatusEnum.PENDING_VERIFICATION,
			statusHistory: [
				{
					status: UserStatusEnum.PENDING_VERIFICATION,
					description: 'Registered. Waiting for email verification.',
					createdAtDate: now,
				},
			],
			password: await hashWithBcrypt(password),
			verificationCode: token,
		});
		await this.mailService.sendVerificationMail(owner, code);
		return apiResult({
			message: 'Almost there! Enter the code we emailed you.',
			data: { email },
		});
	}

	/** Activates the owner with the emailed code, then signs them in. */
	async verifyEmail({ email, verificationCode }: VerifyEmailDto) {
		const user = await this.usersDao.getByEmail(email);
		const isCodeValid =
			!!user?.verificationCode &&
			user.status === UserStatusEnum.PENDING_VERIFICATION &&
			(await this.codeMatches(user.verificationCode, verificationCode));
		if (!user || !isCodeValid) {
			throw new UnprocessableEntityException(ResponseMessageEnum.INVALID_TOKEN);
		}
		await this.usersDao.updateOne(user.id, {
			...this.activation(user, 'Verified their email. Account is now active.'),
			verificationCode: null,
		});
		// The business gets its roles once its owner is real, so an abandoned registration leaves nothing behind.
		await this.ensureDefaultRoles(parseBusinessId(user.businessId));
		const verified = (await this.usersDao.getById(user.id)) as IUser;
		const { token, refreshToken } =
			await this.authHelper.generateSessionTokens(verified);
		return apiResult({
			message: 'Verified! Welcome.',
			data: {
				token,
				refreshToken,
				user: await this.authHelper.toCurrentUser(verified),
			},
		});
	}

	/** Answers the same whether or not the email is waiting for verification. */
	async resendVerification({ email }: EmailDto) {
		const user = await this.usersDao.getByEmail(email);
		if (user?.status === UserStatusEnum.PENDING_VERIFICATION) {
			const { code, token } = await this.generateCode();
			await this.usersDao.updateOne(user.id, { verificationCode: token });
			await this.mailService.sendVerificationMail(user, code);
		}
		return apiResult({
			message:
				'If that email is waiting for verification, a new code is on its way.',
		});
	}

	async login({ email, password }: UserLoginDto) {
		const user = await this.usersDao.getByEmail(email);
		// One answer for an unknown email, no password yet (still invited) and a wrong password.
		const isMatch = await validateHashWithBcrypt(
			password,
			user?.password ?? (await getDecoyHash()),
		);
		if (!user?.password || !isMatch) {
			throw new UnauthorizedException(ResponseMessageEnum.WRONG_PASSWORD);
		}
		// Said only once the password is proven, so it tells a stranger nothing about who works here.
		if (user.status === UserStatusEnum.PENDING_VERIFICATION) {
			throw new ForbiddenException(ResponseMessageEnum.EMAIL_NOT_VERIFIED);
		}
		if (user.status !== UserStatusEnum.ACTIVE) {
			throw new ForbiddenException(ResponseMessageEnum.ACCOUNT_DEACTIVATED);
		}
		const { token, refreshToken } =
			await this.authHelper.generateSessionTokens(user);
		return apiResult({
			data: {
				token,
				refreshToken,
				user: await this.authHelper.toCurrentUser(user),
			},
		});
	}

	/** A new access token for a valid refresh token, with the person as they are now. */
	async refreshSession(refreshToken: string) {
		const { token, user } =
			await this.authHelper.refreshAccessToken(refreshToken);
		return apiResult({ data: { token, user } });
	}

	/** Signs one device out for good: its refresh token stops working. */
	async logout(refreshToken: string) {
		await this.authHelper.revokeRefreshToken(refreshToken);
		return apiResult({ message: 'Signed out!' });
	}

	/** Answers the same whether or not the email belongs to someone, so it cannot be used to find out who works here. */
	async forgotPassword({ email }: EmailDto) {
		const user = await this.usersDao.getByEmail(email);
		if (user && user.status !== UserStatusEnum.DEACTIVATED) {
			const { code, token } = await this.generateCode();
			await this.usersDao.updateOne(user.id, { verificationCode: token });
			await this.mailService.sendPasswordResetMail(user, code);
		}
		return apiResult({
			message: 'If that email has an account, a reset code is on its way.',
		});
	}

	/** Also how an invited person sets their first password and activates their account. */
	async resetPassword({ email, verificationCode, password }: ResetPasswordDto) {
		const user = await this.usersDao.getByEmail(email);
		const isCodeValid =
			!!user?.verificationCode &&
			user.status !== UserStatusEnum.DEACTIVATED &&
			(await this.codeMatches(user.verificationCode, verificationCode));
		if (!user || !isCodeValid) {
			throw new UnprocessableEntityException(ResponseMessageEnum.INVALID_TOKEN);
		}
		await this.usersDao.updateOne(user.id, {
			password: await hashWithBcrypt(password),
			verificationCode: null,
			// Whoever else is signed in with the old password is signed out.
			refreshTokenIds: [],
			...(user.status === UserStatusEnum.INVITED ? this.activation(user) : {}),
		});
		return apiResult({ message: 'Password set! You can sign in now.' });
	}

	/** Needs the current password. Signs every other device out and hands this one a fresh session. */
	async changePassword(
		currentUser: ICurrentUser,
		{ currentPassword, newPassword }: ChangePasswordDto,
	) {
		const user = await this.usersDao.getById(currentUser.id);
		const isMatch =
			!!user?.password &&
			(await validateHashWithBcrypt(currentPassword, user.password));
		if (!user || !isMatch) {
			// 422, not 401: the person is signed in fine, so the client must not take this for an expired session.
			throw new UnprocessableEntityException(
				'Your current password is not right.',
			);
		}
		await this.usersDao.updateOne(user.id, {
			password: await hashWithBcrypt(newPassword),
			refreshTokenIds: [],
		});
		const { token, refreshToken } = await this.authHelper.generateSessionTokens(
			{
				...user,
				refreshTokenIds: [],
			},
		);
		return apiResult({
			message: 'Password changed!',
			data: { token, refreshToken },
		});
	}

	/** The default roles are defined in code. A new business has none, so each gets its own copy. */
	private async ensureDefaultRoles(businessId: string) {
		const existing = new Set(
			(
				await this.rolesDao.getManyByIds(
					businessId,
					defaultRoles.map((role) => role.id),
				)
			).map((role) => role.id),
		);
		for (const role of defaultRoles) {
			if (!existing.has(role.id)) {
				await this.rolesDao.create(businessId, role);
			}
		}
	}

	private activation(
		user: IUser,
		description = 'Set a password. Account is now active.',
	): Partial<IUser> {
		return {
			status: UserStatusEnum.ACTIVE,
			statusHistory: [
				...(user.statusHistory ?? []),
				{
					status: UserStatusEnum.ACTIVE,
					description,
					createdAtDate: new Date().toISOString(),
					creatorUserId: user.id,
				},
			],
		};
	}

	/** A 6 digit code, kept only as a signed token that expires in 15 minutes. */
	async generateCode() {
		const code = generateRandomId();
		const token = await this.authHelper.generateJWTToken<string>({
			payload: code,
			expiresIn: '15m',
		});
		return { code, token };
	}

	private async codeMatches(storedToken: string, code: string) {
		const storedCode = await this.authHelper
			.verifyJWTToken<string>(storedToken)
			.catch(() => null);
		return storedCode !== null && storedCode === code;
	}
}
