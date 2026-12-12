import { z } from 'zod';

import {
	BaseCreateEditDateSchema,
	baseEntityNameSchema,
	IsoDateSchema,
} from '../../../schemas/base.schema.js';
import { ClockFormatEnum, DateFormatEnum } from './business.interface.js';

/** The clock a new business starts with. */
export const DEFAULT_CLOCK_FORMAT = ClockFormatEnum.TWELVE_HOUR;

/** The date format a new business starts with. */
export const DEFAULT_DATE_FORMAT = DateFormatEnum.DAY_MONTH_NAME_YEAR;

/** Whether a string is a time zone this server knows. */
export function isValidTimeZone(timeZone: string) {
	try {
		new Intl.DateTimeFormat('en-US', { timeZone });
		return true;
	} catch {
		return false;
	}
}

export const BusinessSettingsSchema = z.object({
	timeZone: z.string().refine(isValidTimeZone, 'Choose a valid time zone'),
	clockFormat: z.enum(ClockFormatEnum).default(DEFAULT_CLOCK_FORMAT),
	dateFormat: z.enum(DateFormatEnum).default(DEFAULT_DATE_FORMAT),
});

export const BusinessSchema = z.object({
	id: z.string().min(1),
	...baseEntityNameSchema('business').shape,
	businessId: z.string().min(1),
	name: z.string().trim().min(2).max(100),
	address: z.string().trim().max(200).optional(),
	ownerId: z.string().min(1),
	settings: BusinessSettingsSchema,
	staffRules: z.string().trim().max(2000).optional(),
	deactivatedAtDate: IsoDateSchema.nullish(),
	...BaseCreateEditDateSchema.shape,
});
