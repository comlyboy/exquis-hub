import { z } from 'zod';

import {
	BaseCreateEditDateSchema,
	baseEntityNameSchema,
} from '../../../schemas/base.schema.js';

export const RoleSchema = z.object({
	/** A readable slug such as `it-support`, not a generated id: users refer to roles by it. */
	id: z.string().min(1),
	...baseEntityNameSchema('role').shape,
	businessId: z.string().min(1),
	name: z.string().trim().min(1).max(100),
	description: z.string().trim().max(150),
	permissions: z.array(z.string()),
	isOwner: z.boolean().optional(),
	...BaseCreateEditDateSchema.shape,
});
