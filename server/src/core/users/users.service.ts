import {
	BadRequestException,
	ConflictException,
	Injectable,
} from '@nestjs/common';

import { MailService } from '../../common/mail/mail.service.js';
import { RolesDaoService } from '../../daos/roles-dao.service.js';
import { UsersDaoService } from '../../daos/users-dao.service.js';
import { parseBusinessId } from '../../helper/business-key.js';
import { apiResult } from '../../utils/api-result.js';
import { AuthService } from '../auth/auth.service.js';
import { AuthHelper } from '../auth/helper/auth.helper.js';
import { type InviteUserDto } from './dto/user.dto.js';
import {
	UserStatusEnum,
	type ICurrentUser,
} from './entities/user.interface.js';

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

	/** Creates an account with no password and emails a code. The person sets their password with it, like a reset. */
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
		const { code, token } = await this.authService.generateCode();
		const now = new Date().toISOString();
		const user = await this.usersDao.create(businessId, {
			...inviteUserDto,
			entityName: 'user',
			status: UserStatusEnum.INVITED,
			statusHistory: [
				{
					status: UserStatusEnum.INVITED,
					description: 'Invited. Waiting for them to set a password.',
					createdAtDate: now,
					creatorUserId: currentUser.id,
				},
			],
			verificationCode: token,
		});
		await this.mailService.sendInviteMail(user, code);
		return apiResult({
			message: 'Invitation sent!',
			data: { user: await this.authHelper.toCurrentUser(user) },
		});
	}
}
