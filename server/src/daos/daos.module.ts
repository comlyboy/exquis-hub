import { Global, Module } from '@nestjs/common';

import { RolesDaoService } from './roles-dao.service.js';
import { UsersDaoService } from './users-dao.service.js';

@Global()
@Module({
	providers: [UsersDaoService, RolesDaoService],
	exports: [UsersDaoService, RolesDaoService],
})
export class DaosModule {}
