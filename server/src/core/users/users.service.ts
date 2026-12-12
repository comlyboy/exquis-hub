import {
	BadRequestException,
	ConflictException,
	Injectable,
} from '@nestjs/common';

import { MailService } from '../../common/mail/mail.service.js';
import { isMailEnabled } from '../../constant/index.js';
import { RolesDaoService } from '../../daos/roles-dao.service.js';
import { UsersDaoService } from '../../daos/users-dao.service.js';
import { parseBusinessId } from '../../helper/business-key.js';
import { apiResult } from '../../utils/api-result.js';
import { hashWithBcrypt } from '../../utils/bcrypt.js';
import { generateRandomId } from '../../utils/id.js';
import { AuthService } from '../auth/auth.service.js';
import { AuthHelper } from '../auth/helper/auth.helper.js';
import { type ActivateAccountDto, type InviteUserDto } from './dto/user.dto.js';
import {
	UserStatusEnum,
	type ICurrentUser,
	type IUser,
} from './entities/user.interface.js';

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

	/** The signed-in person, as the frontend builds its session from. */
	getMe(currentUser: ICurrentUser) {
		return apiResult({ data: { user: currentUser } });
	}

	/**
	 * Creates the account with a generated temporary password, which is emailed to them. They sign in with it and are
	 * taken to set their own. While email is off the inviter is handed the password instead, so it can be passed on.
	 */
	async invite(inviteUserDto: InviteUserDto, currentUser: ICurrentUser) {
		if (await this.usersDao.getByEmail(inviteUserDto.email)) {
			throw new ConflictException(
				'Someone with that email already has an account.',
			);
		}
		if (!currentUser.businessId) {
			throw new BadRequestException('Create your business first.');
		}
		const businessId = parseBusinessId(currentUser.businessId);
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
				...(isMailEnabled ? {} : { temporaryPassword }),
			},
		});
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
