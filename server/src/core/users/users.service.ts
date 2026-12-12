import {
	BadRequestException,
	ConflictException,
	Injectable,
} from '@nestjs/common';

import { MailService } from '../../common/mail/mail.service.js';
import { RolesDaoService } from '../../daos/roles-dao.service.js';
import { UsersDaoService } from '../../daos/users-dao.service.js';
import { apiResult } from '../../utils/api-result.js';
import { hashWithBcrypt } from '../../utils/bcrypt.js';
import { generateRandomId } from '../../utils/id.js';
import { AuthService } from '../auth/auth.service.js';
import { AuthHelper } from '../auth/helper/auth.helper.js';
import {
	type ActivateAccountDto,
	type InviteUserDto,
	type UpdateUserSettingsDto,
} from './dto/user.dto.js';
import {
	UserStatusEnum,
	UserTypeEnum,
	type ICurrentUser,
	type IUser,
} from './entities/user.interface.js';
import { DEFAULT_USER_SETTINGS } from './entities/user.schema.js';

/** Digits, so it is easy to read out and type. They must replace it with their own password at first sign in. */
const TEMPORARY_PASSWORD_LENGTH = 8;

@Injectable()
export class UsersService {
	constructor(
		private readonly usersDao: UsersDaoService,
		private readonly rolesDao: RolesDaoService,
		private readonly authService: AuthService,
		private readonly authHelper: AuthHelper,
		private readonly mailService: MailService,
	) {}

	/** Everyone in the caller's business, without their secrets. */
	async getUsers(businessId: string) {
		const users = await this.usersDao.getAll(businessId);
		return apiResult({
			data: {
				users: users.map(
					({
						id,
						email,
						name,
						department,
						jobTitle,
						managerEmail,
						roleIds,
						type,
						status,
					}) => ({
						id,
						email,
						name,
						department,
						jobTitle,
						managerEmail,
						roleIds,
						type,
						status,
					}),
				),
			},
		});
	}

	/** The signed-in person and the businesses they work in, as the frontend builds its session from. */
	async getMe(currentUser: ICurrentUser) {
		return apiResult({
			data: {
				user: currentUser,
				businesses: await this.authHelper.getBusinessesOf(currentUser),
			},
		});
	}

	/**
	 * Creates the account with a generated temporary password, which is emailed to them. They sign in with it and are
	 * taken to set their own.
	 */
	async invite(
		inviteUserDto: InviteUserDto,
		businessId: string,
		currentUser: ICurrentUser,
	) {
		if (await this.usersDao.getByEmail(inviteUserDto.email)) {
			throw new ConflictException(
				'Someone with that email already has an account.',
			);
		}
		const roles = await this.rolesDao.getManyByIds(
			businessId,
			inviteUserDto.roleIds,
		);
		if (roles.length !== new Set(inviteUserDto.roleIds).size) {
			throw new BadRequestException('One of the roles does not exist.');
		}
		const temporaryPassword = generateRandomId({
			length: TEMPORARY_PASSWORD_LENGTH,
		});
		const now = new Date().toISOString();
		const user = await this.usersDao.create(businessId, {
			...inviteUserDto,
			entityName: 'user',
			type: UserTypeEnum.USER,
			settings: { ...DEFAULT_USER_SETTINGS },
			status: UserStatusEnum.INVITED,
			statusHistory: [
				{
					status: UserStatusEnum.INVITED,
					description: 'Invited. Waiting for them to set their own password.',
					createdAtDate: now,
					creatorUserId: currentUser.id,
				},
			],
			password: await hashWithBcrypt(temporaryPassword),
		});
		await this.mailService.sendInviteMail(user, temporaryPassword);
		return apiResult({
			message: 'Invitation sent!',
			data: {
				user: await this.authHelper.toCurrentUser(user),
			},
		});
	}

	/** The signed-in person's own settings, such as whether they have finished the welcome tour. */
	async updateSettings(
		currentUser: ICurrentUser,
		changes: UpdateUserSettingsDto,
	) {
		// An account from before settings existed gets the defaults beneath what is changed, but no welcome tour.
		const current = currentUser.settings ?? {
			...DEFAULT_USER_SETTINGS,
			hasCompletedProductTour: true,
		};
		// The request's object carries every field, empty ones as undefined: only what was sent changes.
		const sent = Object.fromEntries(
			Object.entries(changes).filter(([, value]) => value !== undefined),
		);
		await this.usersDao.updateOne(currentUser.id, {
			settings: { ...current, ...sent },
		});
		return apiResult({ message: 'Settings saved.' });
	}

	/** The invited person's first step: their own password in place of the temporary one, and the rules accepted. */
	async activate(currentUser: ICurrentUser, { password }: ActivateAccountDto) {
		const user = await this.usersDao.getById(currentUser.id);
		if (!user || user.status !== UserStatusEnum.INVITED) {
			throw new ConflictException('This account is already set up.');
		}
		const now = new Date().toISOString();
		await this.usersDao.updateOne(user.id, {
			password: await hashWithBcrypt(password),
			status: UserStatusEnum.ACTIVE,
			statusHistory: [
				...(user.statusHistory ?? []),
				{
					status: UserStatusEnum.ACTIVE,
					description: 'Set their own password and accepted the rules.',
					createdAtDate: now,
				},
			],
			lastSignInAtDate: now,
		});
		const activated = (await this.usersDao.getById(user.id)) as IUser;
		return apiResult({
			message: 'Your account is ready.',
			data: { user: await this.authHelper.toCurrentUser(activated) },
		});
	}
}
