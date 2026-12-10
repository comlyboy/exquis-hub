import { z } from 'zod';

import {
	BaseCreateEditDateSchema,
	baseEntityNameSchema,
} from '../../../schemas/base.schema.js';

export const RoleSchema = z.object({
	/** `<slug>:::<business id>`: a role is its slug, kept apart for each business. */
	id: z.string().min(1),
	/** A readable slug such as `it-support`. Users refer to roles by it. */
	slug: z.string().min(1),
	...baseEntityNameSchema('role').shape,
	businessId: z.string().min(1),
	name: z.string().trim().min(1).max(100),
	description: z.string().trim().max(150),
	permissions: z.array(z.string()),
	isOwner: z.boolean().optional(),
	...BaseCreateEditDateSchema.shape,
});
