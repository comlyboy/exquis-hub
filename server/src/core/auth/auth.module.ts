import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthHelper } from './helper/auth.helper.js';
import { JwtStrategy } from './strategy/jwt.strategy.js';

@Global()
@Module({
	imports: [
		// The secret is passed on each sign and verify call, from the validated environment.
		JwtModule.register({ global: true }),
		PassportModule.register({ defaultStrategy: 'jwt' }),
	],
	controllers: [AuthController],
	providers: [AuthService, AuthHelper, JwtStrategy],
	exports: [AuthService, AuthHelper, PassportModule],
})
export class AuthModule {}
