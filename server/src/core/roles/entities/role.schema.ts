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
	description: z.string().trim().min(1).max(150).optional(),
	permissions: z.array(z.string()),
	creatorUserId: z.string().optional(),
	lastModifierUserId: z.string().optional(),
	isDeleted: z.boolean().optional(),
	deletedAtDate: IsoDateSchema.optional(),
	deletedByUserId: z.string().optional(),
	...BaseCreateEditDateSchema.shape,
});
