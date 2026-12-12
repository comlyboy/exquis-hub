import { Transform } from 'class-transformer';
import {
	ArrayMinSize,
	Equals,
	IsArray,
	IsBoolean,
	IsEmail,
	IsNotEmpty,
	IsOptional,
	IsString,
	Matches,
	MaxLength,
} from 'class-validator';

import {
	passwordPattern,
	passwordRuleMessage,
} from '../../../constant/index.js';

const normalise = ({ value }: { value: unknown }) =>
	typeof value === 'string' ? value.trim().toLowerCase() : value;
const trim = ({ value }: { value: unknown }) =>
	typeof value === 'string' ? value.trim() : value;

export class InviteUserDto {
	@IsEmail()
	@IsNotEmpty()
	@Transform(normalise)
	email: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(100)
	@Transform(trim)
	name: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(100)
	@Transform(trim)
	department: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(100)
	@Transform(trim)
	jobTitle: string;

	@IsOptional()
	@IsEmail()
	@Transform(normalise)
	managerEmail?: string;

	@IsArray()
	@ArrayMinSize(1)
	@IsString({ each: true })
	roleIds: string[];
}

/** The invited person's first sign in: their own password, and the rules accepted. */
export class ActivateAccountDto {
	@IsString()
	@Matches(passwordPattern, { message: passwordRuleMessage })
	password: string;

	@Equals(true, { message: 'Accept the rules to continue.' })
	acceptRules: boolean;
}

/** What a person can change about their own account settings. */
export class UpdateUserSettingsDto {
	@IsOptional()
	@IsBoolean()
	hasCompletedProductTour?: boolean;
}
