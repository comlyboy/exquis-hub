import { z } from 'zod';

import { maxChatMembers } from '@/data/team';

const requiredText = (message: string, maximum = 150) =>
	z
		.string()
		.trim()
		.min(1, message)
		.max(maximum, `Keep it under ${maximum} characters`);

export const messageSchema = z.object({
	text: requiredText('Write a message', 2000),
});
export type MessageValues = z.infer<typeof messageSchema>;

export const newChatSchema = z.object({
	name: z.string().trim().max(60, 'Keep it under 60 characters'),
	memberEmails: z
		.array(z.string())
		.min(1, 'Choose at least one person')
		.max(maxChatMembers - 1, `A chat holds up to ${maxChatMembers} people`),
});
export type NewChatValues = z.infer<typeof newChatSchema>;
