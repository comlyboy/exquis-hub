import {
	Body,
	Controller,
	HttpCode,
	HttpStatus,
	Patch,
	Post,
	UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { RateLimit } from '../../decorator/rate-limit.decorator.js';
import { CurrentUser } from '../../decorator/user.decorator.js';
import { minutes, seconds } from '../../middleware/rate-limit.middleware.js';
import { type ICurrentUser } from '../users/entities/user.interface.js';
import { AuthService } from './auth.service.js';
import {
	ChangePasswordDto,
	EmailDto,
	RefreshTokenDto,
	RegisterOwnerDto,
	ResetPasswordDto,
	UserLoginDto,
	VerifyEmailDto,
} from './dto/auth.dto.js';

@Controller('auth')
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	/** An owner registers: signed in at once, pending the code emailed to them. */
	@Post('register')
	async register(
		@RateLimit({ windowMs: minutes(60), limit: 5 }) _rateLimit: void,
		// Keyed on the target email so rotating IPs cannot be used to spam one inbox.
		@RateLimit({ windowMs: minutes(60), limit: 5, keyBy: 'email' })
		_emailRateLimit: void,
		@Body() registerOwnerDto: RegisterOwnerDto,
	) {
		return this.authService.registerOwner(registerOwnerDto);
	}

	@Post('verify-email')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard())
	async verifyEmail(
		@RateLimit({ windowMs: minutes(15), limit: 8 }) _rateLimit: void,
		@RateLimit({ windowMs: minutes(15), limit: 5, keyBy: 'user' })
		_userRateLimit: void,
		@CurrentUser() currentUser: ICurrentUser,
		@Body() verifyEmailDto: VerifyEmailDto,
	) {
		return this.authService.verifyEmail(currentUser, verifyEmailDto);
	}

	@Post('resend-verification')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard())
	async resendVerification(
		@RateLimit({ windowMs: minutes(15), limit: 5 }) _rateLimit: void,
		@RateLimit({ windowMs: minutes(15), limit: 3, keyBy: 'user' })
		_userRateLimit: void,
		@CurrentUser() currentUser: ICurrentUser,
	) {
		return this.authService.resendVerification(currentUser);
	}

	@Post('login')
	@HttpCode(HttpStatus.OK)
	async login(
		@RateLimit({ windowMs: seconds(60), limit: 6 }) _rateLimit: void,
		// Per-IP alone resets for free on every new IP; this keys on the account being guessed at.
		@RateLimit({ windowMs: minutes(15), limit: 10, keyBy: 'email' })
		_emailRateLimit: void,
		@Body() userLoginDto: UserLoginDto,
	) {
		return this.authService.login(userLoginDto);
	}

	@Post('refresh')
	@HttpCode(HttpStatus.OK)
	async refresh(@Body() { refreshToken }: RefreshTokenDto) {
		return this.authService.refreshSession(refreshToken);
	}

	@Post('logout')
	@HttpCode(HttpStatus.OK)
	async logout(@Body() { refreshToken }: RefreshTokenDto) {
		return this.authService.logout(refreshToken);
	}

	@Post('forgot-password')
	@HttpCode(HttpStatus.OK)
	async forgotPassword(
		@RateLimit({ windowMs: minutes(15), limit: 5 }) _rateLimit: void,
		// Keyed on the target email so rotating IPs cannot be used to spam one inbox.
		@RateLimit({ windowMs: minutes(15), limit: 3, keyBy: 'email' })
		_emailRateLimit: void,
		@Body() emailDto: EmailDto,
	) {
		return this.authService.forgotPassword(emailDto);
	}

	@Post('reset-password')
	@HttpCode(HttpStatus.OK)
	async resetPassword(
		@RateLimit({ windowMs: minutes(15), limit: 8 }) _rateLimit: void,
		@RateLimit({ windowMs: minutes(15), limit: 5, keyBy: 'email' })
		_emailRateLimit: void,
		@Body() resetPasswordDto: ResetPasswordDto,
	) {
		return this.authService.resetPassword(resetPasswordDto);
	}

	@Patch('password')
	@UseGuards(AuthGuard())
	async changePassword(
		@RateLimit({ windowMs: minutes(15), limit: 6 }) _rateLimit: void,
		@CurrentUser() currentUser: ICurrentUser,
		@Body() changePasswordDto: ChangePasswordDto,
	) {
		return this.authService.changePassword(currentUser, changePasswordDto);
	}
}
