import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { RateLimit } from '../../decorator/rate-limit.decorator.js';
import { CurrentUser } from '../../decorator/user.decorator.js';
import { minutes } from '../../middleware/rate-limit.middleware.js';
import { type ICurrentUser } from '../users/entities/user.interface.js';
import { BusinessService } from './business.service.js';
import { CreateBusinessDto } from './dto/business.dto.js';

@Controller('businesses')
@UseGuards(AuthGuard())
export class BusinessController {
	constructor(private readonly businessService: BusinessService) {}

	/** Any signed-in person without a business: the owner's next step after verifying their email. */
	@Post()
	create(
		@RateLimit({ windowMs: minutes(60), limit: 10 }) _rateLimit: void,
		@CurrentUser() currentUser: ICurrentUser,
		@Body() createBusinessDto: CreateBusinessDto,
	) {
		return this.businessService.create(currentUser, createBusinessDto);
	}
}
