import { z } from 'zod';

import {
	maxChatMembers,
	ticketPriorities,
	ticketTypes,
} from '@/data/help-desk';

const requiredText = (message: string, maximum = 150) =>
	z
		.string()
		.trim()
		.min(1, message)
		.max(maximum, `Keep it under ${maximum} characters`);

const choice = (message: string) => z.string().min(1, message);

export const ticketSchema = z.object({
	title: requiredText('Give the ticket a title'),
	details: requiredText('Describe what is needed', 2000),
	type: z.enum(ticketTypes),
	priority: z.enum(ticketPriorities),
	dueDate: z.string(),
	assigneeEmail: choice('Choose who this is for'),
});
export type TicketValues = z.infer<typeof ticketSchema>;

export const commentSchema = z.object({
	text: requiredText('Write a comment', 2000),
});
export type CommentValues = z.infer<typeof commentSchema>;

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

export const grantSchema = z.object({
	toolId: choice('Choose a tool'),
	email: choice('Choose a person'),
	resource: choice('Choose what to give access to'),
	level: choice('Choose a permission level'),
});
export type GrantValues = z.infer<typeof grantSchema>;

export const usernameSchema = z.object({
	username: requiredText('Enter your username', 60),
});
export type UsernameValues = z.infer<typeof usernameSchema>;

export const ownServiceSchema = z.object({
	name: requiredText('Name the service', 60),
	note: z.string().trim().max(200, 'Keep it under 200 characters'),
});
export type OwnServiceValues = z.infer<typeof ownServiceSchema>;

export const toolKeySchema = z.object({
	key: z.string().trim().min(8, 'Paste the full key'),
});
export type ToolKeyValues = z.infer<typeof toolKeySchema>;

export const discordSchema = z.object({
	username: requiredText('Enter your Discord username', 40),
	mode: choice('Choose what to send'),
});
export type DiscordValues = z.infer<typeof discordSchema>;

export const eohSchema = z.object({
	jobTitle: z.string().trim().max(100, 'Keep it under 100 characters'),
	resume: z.string().trim().min(50, 'Paste your resume, at least a few lines'),
	description: z
		.string()
		.trim()
		.min(50, 'Paste the job description, at least a few lines'),
});
export type EohValues = z.infer<typeof eohSchema>;
