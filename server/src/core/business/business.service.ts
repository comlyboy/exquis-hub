import { ConflictException, Injectable } from '@nestjs/common';

import { BusinessesDaoService } from '../../daos/businesses-dao.service.js';
import { UsersDaoService } from '../../daos/users-dao.service.js';
import { apiResult } from '../../utils/api-result.js';
import { AuthHelper } from '../auth/helper/auth.helper.js';
import { type ICurrentUser } from '../users/entities/user.interface.js';
import { type CreateBusinessDto } from './dto/business.dto.js';

@Injectable()
export class BusinessService {
	constructor(
		private readonly businessesDao: BusinessesDaoService,
		private readonly usersDao: UsersDaoService,
		private readonly authHelper: AuthHelper,
	) {}

	/**
	 * A verified owner creates their business: the owner joins it and holds every permission. Only someone with no business can do this, so an invited person cannot start a second.
	 */
	async create(currentUser: ICurrentUser, { name }: CreateBusinessDto) {
		if (currentUser.hasBusiness) {
			throw new ConflictException('You already have a business.');
		}
		const business = await this.businessesDao.create({
			name,
			ownerEmail: currentUser.email,
		});
		// The owner holds every permission by being the owner, so they need no roles. The roles for everyone else
		// are theirs to create, before they invite people.
		await this.usersDao.attachToBusiness(currentUser.id, business.id, []);
		const owner = await this.usersDao.getById(currentUser.id);
		return apiResult({
			message: 'Your business is ready!',
			data: { user: await this.authHelper.toCurrentUser(owner!) },
		});
	}
}
