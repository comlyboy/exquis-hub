import { Transform } from 'class-transformer';
import {
	IsEmail,
	IsNotEmpty,
	IsNumberString,
	IsString,
	Length,
	Matches,
	MaxLength,
	MinLength,
} from 'class-validator';

import {
	passwordPattern,
	passwordRuleMessage,
} from '../../../constant/index.js';

const normalise = ({ value }: { value: unknown }) =>
	typeof value === 'string' ? value.trim().toLowerCase() : value;

export class EmailDto {
	@IsEmail()
	@IsNotEmpty()
	@Transform(normalise)
	email: string;
}

export class UserLoginDto extends EmailDto {
	// No format rule: only the people setting a password follow it, and a wrong one is simply wrong.
	@IsString()
	@IsNotEmpty()
	@MaxLength(200)
	password: string;
}

export class RegisterOwnerDto extends EmailDto {
	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	@MaxLength(100)
	@Transform(({ value }: { value: unknown }) =>
		typeof value === 'string' ? value.trim() : value,
	)
	name: string;

	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	@MaxLength(100)
	@Transform(({ value }: { value: unknown }) =>
		typeof value === 'string' ? value.trim() : value,
	)
	businessName: string;

	@IsString()
	@Matches(passwordPattern, { message: passwordRuleMessage })
	@MaxLength(200)
	password: string;
}

export class VerifyEmailDto extends EmailDto {
	@IsNumberString()
	@IsNotEmpty()
	@Length(6, 6)
	verificationCode: string;
}

export class RefreshTokenDto {
	@IsString()
	@IsNotEmpty()
	refreshToken: string;
}

export class ResetPasswordDto extends EmailDto {
	@IsNumberString()
	@IsNotEmpty()
	@Length(6, 6)
	verificationCode: string;

	@IsString()
	@Matches(passwordPattern, { message: passwordRuleMessage })
	@MaxLength(200)
	password: string;
}

export class ChangePasswordDto {
	@IsString()
	@IsNotEmpty()
	@MaxLength(200)
	currentPassword: string;

	@IsString()
	@Matches(passwordPattern, { message: passwordRuleMessage })
	@MaxLength(200)
	newPassword: string;
}
