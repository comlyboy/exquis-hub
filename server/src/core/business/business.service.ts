import { ConflictException, Injectable } from '@nestjs/common';

import { BusinessesDaoService } from '../../daos/businesses-dao.service.js';
import { RolesDaoService } from '../../daos/roles-dao.service.js';
import { UsersDaoService } from '../../daos/users-dao.service.js';
import { apiResult } from '../../utils/api-result.js';
import { AuthHelper } from '../auth/helper/auth.helper.js';
import { type ICurrentUser } from '../users/entities/user.interface.js';
import { type CreateBusinessDto } from './dto/business.dto.js';

/** The role the person who creates a business gets: every permission, and it cannot be changed. */
const ownerRoleId = 'super-admin';

@Injectable()
export class BusinessService {
	constructor(
		private readonly businessesDao: BusinessesDaoService,
		private readonly usersDao: UsersDaoService,
		private readonly rolesDao: RolesDaoService,
		private readonly authHelper: AuthHelper,
	) {}

	/**
	 * A verified owner creates their business: it gets its own copy of the default roles, and the owner joins it
	 * with the owner role. Only someone with no business can do this, so an invited person cannot start a second.
	 */
	async create(currentUser: ICurrentUser, { name }: CreateBusinessDto) {
		if (currentUser.hasBusiness) {
			throw new ConflictException('You already have a business.');
		}
		const business = await this.businessesDao.create({
			name,
			ownerEmail: currentUser.email,
		});
		await this.rolesDao.ensureDefaults(business.id);
		await this.usersDao.attachToBusiness(currentUser.id, business.id, [
			ownerRoleId,
		]);
		const owner = await this.usersDao.getById(currentUser.id);
		return apiResult({
			message: 'Your business is ready!',
			data: { user: await this.authHelper.toCurrentUser(owner!) },
		});
	}
}
