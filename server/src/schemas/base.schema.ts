import { z } from 'zod';

export const IsoDateSchema = z.iso.datetime();

export const BaseCreateEditDateSchema = z.object({
	createdAtDate: IsoDateSchema,
	lastModifiedAtDate: IsoDateSchema.optional(),
});

export function baseEntityNameSchema<TEntity extends string>(
	entityName: TEntity,
) {
	return z.object({ entityName: z.literal(entityName) });
}

export function baseStatusHistoryEntrySchema<TStatus extends z.ZodType>(
	statusSchema: TStatus,
) {
	return z.object({
		status: statusSchema,
		description: z.string().trim().min(1),
		createdAtDate: IsoDateSchema,
		creatorUserId: z.string().optional(),
	});
}
