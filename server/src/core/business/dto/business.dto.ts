import { Transform } from 'class-transformer';
import {
	IsNotEmpty,
	IsOptional,
	IsString,
	MaxLength,
	MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
	typeof value === 'string' ? value.trim() : value;

export class CreateBusinessDto {
	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	@MaxLength(100)
	@Transform(trim)
	name: string;

	@IsOptional()
	@IsString()
	@MaxLength(200)
	@Transform(trim)
	address?: string;

	/** The owner's own time zone, as the browser reports it. UTC when left out. */
	@IsOptional()
	@IsString()
	@MaxLength(60)
	timeZone?: string;
}
