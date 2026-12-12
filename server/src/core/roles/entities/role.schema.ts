import { z } from 'zod';

import {
	BaseCreateEditDateSchema,
	baseEntityNameSchema,
	IsoDateSchema,
} from '../../../schemas/base.schema.js';

export const RoleSchema = z.object({
	id: z.string().min(1),
	...baseEntityNameSchema('role').shape,
	businessId: z.string().min(1),
	name: z.string().trim().min(1).max(100),
	description: z.string().trim().max(150),
	permissions: z.array(z.string()),
	isOwner: z.boolean().optional(),
	creatorUserId: z.string().optional(),
	lastModifierUserId: z.string().optional(),
	isDeleted: z.boolean().optional(),
	deletedAtDate: IsoDateSchema.optional(),
	deletedByUserId: z.string().optional(),
	...BaseCreateEditDateSchema.shape,
});
