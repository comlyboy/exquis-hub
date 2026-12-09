import { z } from 'zod';

const requiredText = (message: string, maximum = 150) =>
	z
		.string()
		.trim()
		.min(1, message)
		.max(maximum, `Keep it under ${maximum} characters`);

export const articleSchema = z.object({
	title: requiredText('Give the article a title', 120),
	category: z.string().min(1, 'Choose a category'),
	summary: z.string().trim().max(200, 'Keep it under 200 characters'),
	tags: z.array(z.string()).max(8, 'Up to 8 tags'),
	audienceRoleIds: z.array(z.string()),
	body: z.string().trim().min(20, 'Write at least a few lines'),
});
export type ArticleValues = z.infer<typeof articleSchema>;
