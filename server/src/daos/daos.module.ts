import { Global, Module } from '@nestjs/common';

import { BusinessesDaoService } from './businesses-dao.service.js';
import { RolesDaoService } from './roles-dao.service.js';
import { UsersDaoService } from './users-dao.service.js';

@Global()
@Module({
	providers: [UsersDaoService, RolesDaoService, BusinessesDaoService],
	exports: [UsersDaoService, RolesDaoService, BusinessesDaoService],
})
export class DaosModule {}
