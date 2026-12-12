import { Module } from '@nestjs/common';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { MailModule } from './common/mail/mail.module.js';
import { AuthModule } from './core/auth/auth.module.js';
import { BusinessModule } from './core/business/business.module.js';
import { RolesModule } from './core/roles/roles.module.js';
import { UsersModule } from './core/users/users.module.js';
import { DaosModule } from './daos/daos.module.js';

@Module({
	imports: [
		DaosModule,
		MailModule,
		AuthModule,
		BusinessModule,
		RolesModule,
		UsersModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
