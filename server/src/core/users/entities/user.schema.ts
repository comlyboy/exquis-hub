import { z } from 'zod';

import {
	BaseCreateEditDateSchema,
	baseEntityNameSchema,
	baseStatusHistoryEntrySchema,
} from '../../../schemas/base.schema.js';
import { UserStatusEnum, UserTypeEnum } from './user.interface.js';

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
	roleIds: z.array(z.string()),
	type: z.enum(UserTypeEnum),
	status: z.enum(UserStatusEnum),
	statusHistory: z
		.array(baseStatusHistoryEntrySchema(z.enum(UserStatusEnum)))
		.optional(),
	password: z.string().optional(),
	verificationCode: z.string().nullable().optional(),
	refreshTokenIds: z.array(z.string()).optional(),
	settings: z
		.object({ hasCompletedProductTour: z.boolean().optional() })
		.optional(),
	lastSignInAtDate: z.string().optional(),
	...BaseCreateEditDateSchema.shape,
});
