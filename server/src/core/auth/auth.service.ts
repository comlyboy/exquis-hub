import {
	ConflictException,
	ForbiddenException,
	Injectable,
	UnauthorizedException,
	UnprocessableEntityException,
} from '@nestjs/common';

import { MailService } from '../../common/mail/mail.service.js';
import { ResponseMessageEnum } from '../../constant/index.js';
import { UsersDaoService } from '../../daos/users-dao.service.js';
import { apiResult } from '../../utils/api-result.js';
import { hashWithBcrypt, validateHashWithBcrypt } from '../../utils/bcrypt.js';
import { generateRandomId } from '../../utils/id.js';
import {
	UserStatusEnum,
	UserTypeEnum,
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

/** Checked against when the email is unknown, so an unknown email takes as long to refuse as a wrong password. */
let decoyHash: Promise<string> | undefined;
const getDecoyHash = () => (decoyHash ??= hashWithBcrypt('decoy-password-1'));

@Injectable()
export class AuthService {
	constructor(
		private readonly authHelper: AuthHelper,
		private readonly mailService: MailService,
		private readonly usersDao: UsersDaoService,
	) {}

	/**
	 * An owner registers: an account pending the code emailed to them, signed in at once so they can go on to create
	 * their business. Until the code is entered the account can do little else (see the JWT strategy). Any email that
	 * is already registered is refused.
	 */
	async registerOwner({ name, email, password }: RegisterOwnerDto) {
		if (await this.usersDao.getByEmail(email)) {
			throw new ConflictException(
				'Someone with that email already has an account.',
			);
		}

		const { code, token } = await this.generateCode();
		const now = new Date().toISOString();
		const owner = await this.usersDao.createWithoutBusiness({
			entityName: 'user',
			email,
			name,
			department: 'Management',
			jobTitle: 'Owner',
			roleIds: [],
			type: UserTypeEnum.OWNER,
			// `false` starts the welcome tour; it is set to `true` once the owner finishes or closes it.
			settings: { hasCompletedProductTour: false },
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
		const { token: accessToken, refreshToken } =
			await this.authHelper.generateSessionTokens(owner);
		await this.mailService.sendVerificationMail(owner, code);
		return apiResult({
			message: 'Welcome!',
			data: {
				token: accessToken,
				refreshToken,
				user: await this.authHelper.toCurrentUser(owner),
				// A new owner has no business yet: the register page creates the first one next.
				businesses: [],
			},
		});
	}

	/** Activates the signed-in owner with the code emailed to them. */
	async verifyEmail(
		currentUser: ICurrentUser,
		{ verificationCode }: VerifyEmailDto,
	) {
		const user = await this.usersDao.getById(currentUser.id);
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
		const verified = (await this.usersDao.getById(user.id)) as IUser;
		await this.mailService.sendWelcomeMail(verified);
		return apiResult({
			message: 'Verification successful!',
			data: {
				user: await this.authHelper.toCurrentUser(verified),
				businesses: await this.authHelper.getBusinessesOf(verified),
			},
		});
	}

	/** A new code for the signed-in owner who has not verified yet. */
	async resendVerification(currentUser: ICurrentUser) {
		const user = await this.usersDao.getById(currentUser.id);
		if (user?.status !== UserStatusEnum.PENDING_VERIFICATION) {
			throw new ConflictException('Your email is already verified.');
		}
		const { code, token } = await this.generateCode();
		await this.usersDao.updateOne(user.id, { verificationCode: token });
		await this.mailService.sendVerificationMail(user, code);
		return apiResult({ message: 'Verification code sent' });
	}

	async login({ email, password }: UserLoginDto) {
		const user = await this.usersDao.getByEmail(email);
		// One answer for an unknown email, no password set and a wrong password.
		const isMatch = await validateHashWithBcrypt(
			password,
			user?.password ?? (await getDecoyHash()),
		);
		if (!user?.password || !isMatch) {
			throw new UnauthorizedException(ResponseMessageEnum.WRONG_PASSWORD);
		}
		// An unverified owner signs in too, and goes on to verify. The JWT strategy limits what they can reach.
		// An invited person signs in with the temporary password; the JWT strategy keeps them to setting their own.
		if (user.status === UserStatusEnum.DEACTIVATED) {
			throw new ForbiddenException(ResponseMessageEnum.ACCOUNT_DEACTIVATED);
		}
		const { token, refreshToken } =
			await this.authHelper.generateSessionTokens(user);
		return apiResult({
			data: {
				token,
				refreshToken,
				user: await this.authHelper.toCurrentUser(user),
				businesses: await this.authHelper.getBusinessesOf(user),
			},
		});
	}

	/** A new access token for a valid refresh token, with the person and their businesses as they are now. */
	async refreshSession(refreshToken: string) {
		const { token, user, businesses } =
			await this.authHelper.refreshAccessToken(refreshToken);
		return apiResult({ data: { token, user, businesses } });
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
