import { Global, Module } from '@nestjs/common';

import { CompaniesDaoService } from './companies-dao.service.js';
import { RolesDaoService } from './roles-dao.service.js';
import { UsersDaoService } from './users-dao.service.js';

@Global()
@Module({
	providers: [UsersDaoService, RolesDaoService, CompaniesDaoService],
	exports: [UsersDaoService, RolesDaoService, CompaniesDaoService],
})
export class DaosModule {}
