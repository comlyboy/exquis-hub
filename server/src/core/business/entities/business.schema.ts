import { z } from 'zod';

import {
	BaseCreateEditDateSchema,
	baseEntityNameSchema,
} from '../../../schemas/base.schema.js';

export const CompanySchema = z.object({
	id: z.string().min(1),
	...baseEntityNameSchema('company').shape,
	name: z.string().trim().min(2).max(100),
	emailDomain: z.string().regex(/^@[a-z0-9.-]+\.[a-z]{2,}$/),
	ownerEmail: z.email().trim().toLowerCase(),
	...BaseCreateEditDateSchema.shape,
});
