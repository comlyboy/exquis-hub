import { ForbiddenException, Injectable } from '@nestjs/common';

import { BusinessesDaoService } from '../../daos/businesses-dao.service.js';
import { apiResult } from '../../utils/api-result.js';
import { AuthHelper } from '../auth/helper/auth.helper.js';
import {
	UserTypeEnum,
	type ICurrentUser,
} from '../users/entities/user.interface.js';
import { type CreateBusinessDto } from './dto/business.dto.js';
import {
	DEFAULT_CLOCK_FORMAT,
	DEFAULT_DATE_FORMAT,
	isValidTimeZone,
} from './entities/business.schema.js';

@Injectable()
export class BusinessService {
	constructor(
		private readonly businessesDao: BusinessesDaoService,
		private readonly authHelper: AuthHelper,
	) {}

	/** The businesses the signed-in person works in: all of an owner's, or the one they were invited into. */
	async getBusinesses(currentUser: ICurrentUser) {
		return apiResult({
			data: { businesses: await this.authHelper.getBusinessesOf(currentUser) },
		});
	}

	/**
	 * An owner creates a business. They may have as many as they like; each is theirs alone, and it starts with no
	 * roles and no people: the owner holds every permission without a role, and makes the roles for everyone else.
	 */
	async create(
		currentUser: ICurrentUser,
		{ name, address, timeZone }: CreateBusinessDto,
	) {
		if (currentUser.type !== UserTypeEnum.OWNER) {
			throw new ForbiddenException('Only an owner can create a business.');
		}
		const business = await this.businessesDao.create({
			name,
			...(address ? { address } : {}),
			ownerId: currentUser.id,
			settings: {
				timeZone: timeZone && isValidTimeZone(timeZone) ? timeZone : 'UTC',
				clockFormat: DEFAULT_CLOCK_FORMAT,
				dateFormat: DEFAULT_DATE_FORMAT,
			},
		});
		return apiResult({
			message: 'Your business is ready!',
			data: {
				business,
				businesses: await this.authHelper.getBusinessesOf(currentUser),
			},
		});
	}
}
