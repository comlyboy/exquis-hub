import { z } from 'zod';

import {
	BaseCreateEditDateSchema,
	baseEntityNameSchema,
	baseStatusHistoryEntrySchema,
} from '../../../schemas/base.schema.js';
import {
	UserPreferThemeEnum,
	UserStatusEnum,
	UserTypeEnum,
	type IUserSettings,
} from './user.interface.js';

/** What a new account starts with: the settings object every owner and invited person is created with. */
export const DEFAULT_USER_SETTINGS: IUserSettings = {
	acceptTermsCondition: true,
	acceptSmsNotification: false,
	acceptEmailNotification: true,
	preferredTheme: UserPreferThemeEnum.LIGHT,
	// `false` starts the welcome tour, until the person finishes or closes it.
	hasCompletedProductTour: false,
};

const UserSettingsSchema = z.object({
	acceptTermsCondition: z.boolean(),
	acceptEmailNotification: z.boolean(),
	acceptSmsNotification: z.boolean().optional(),
	preferredTheme: z.enum(UserPreferThemeEnum).optional(),
	hasCompletedProductTour: z.boolean().optional(),
});

export const UserSchema = z.object({
	id: z.string(),
	...baseEntityNameSchema('user').shape,
	businessId: z.string().min(1).optional(),
	email: z.email().trim().toLowerCase(),
	name: z.string().trim().min(1).max(100),
	department: z.string().trim().min(1).max(100),
	jobTitle: z.string().trim().min(1).max(100),
	bio: z.string().trim().max(500).optional(),
	managerEmail: z.email().optional(),
	roles: z.array(z.string()).optional(),
	type: z.enum(UserTypeEnum),
	status: z.enum(UserStatusEnum),
	statusHistory: z
		.array(baseStatusHistoryEntrySchema(z.enum(UserStatusEnum)))
		.optional(),
	password: z.string().optional(),
	verificationCode: z.string().nullable().optional(),
	refreshTokenIds: z.array(z.string()).optional(),
	settings: UserSettingsSchema.optional(),
	lastSignInAtDate: z.string().optional(),
	...BaseCreateEditDateSchema.shape,
});
