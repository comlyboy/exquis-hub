import { z } from 'zod';

import { ticketPriorities, ticketTypes } from '@/data/help-desk';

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

export const experienceSchema = z.object({
	title: z.string().trim().min(1, 'Enter the job title').max(100),
	company: z.string().trim().max(100),
	from: z.string().min(1, 'Choose the month it started'),
	to: z.string(),
	/** One point per line, turned into a list when saved. */
	bullets: z.string().trim().max(2000, 'Keep it under 2000 characters'),
});

export const educationSchema = z.object({
	qualification: z.string().trim().min(1, 'Enter the qualification').max(100),
	institution: z.string().trim().max(100),
	year: z.string().trim().max(30),
});

export const resumeSchema = z
	.object({
		email: z.string().min(1, 'Choose whose resume this is'),
		headline: z.string().trim().max(100, 'Keep it under 100 characters'),
		summary: z.string().trim().max(800, 'Keep it under 800 characters'),
		/** Separated by commas, turned into a list when saved. */
		skills: z.string().trim().max(500, 'Keep it under 500 characters'),
		experiences: z.array(experienceSchema),
		education: z.array(educationSchema),
	})
	.refine(
		(values) => values.summary.length >= 30 || values.experiences.length > 0,
		{
			path: ['summary'],
			message: 'Write a short summary, or add at least one job',
		},
	);
export type ResumeValues = z.infer<typeof resumeSchema>;

export const jobCheckSchema = z.object({
	jobTitle: z.string().trim().max(100, 'Keep it under 100 characters'),
	description: z
		.string()
		.trim()
		.min(50, 'Paste the job description, at least a few lines'),
	emails: z.array(z.string()).min(1, 'Choose at least one person'),
});
export type JobCheckValues = z.infer<typeof jobCheckSchema>;
