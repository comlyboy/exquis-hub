import { Transform } from 'class-transformer';
import {
	ArrayMinSize,
	IsArray,
	IsNotEmpty,
	IsOptional,
	IsString,
	MaxLength,
	MinLength,
} from 'class-validator';

import { UserPermissionType } from '../../../constant/index.js';

const trim = ({ value }: { value: unknown }) =>
	typeof value === 'string' ? value.trim() : value;

/** What a role is made of. Updating sends the whole thing again. */
export class CreateRoleDto {
	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	@MaxLength(100)
	@Transform(trim)
	name: string;

	@IsOptional()
	@IsString()
	@MaxLength(150)
	@Transform(trim)
	description?: string;

	@IsArray()
	@ArrayMinSize(1, { message: 'Choose at least one permission.' })
	@IsString({ each: true })
	permissions: UserPermissionType[];
}

export class UpdateRoleDto extends CreateRoleDto {}
