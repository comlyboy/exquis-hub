import { Transform } from 'class-transformer';
import {
	ArrayMinSize,
	IsArray,
	IsEmail,
	IsNotEmpty,
	IsOptional,
	IsString,
	MaxLength,
} from 'class-validator';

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
