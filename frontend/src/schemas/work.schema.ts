import { z } from 'zod';

const requiredText = (message: string, maximum: number) =>
	z
		.string()
		.trim()
		.min(1, message)
		.max(maximum, `Keep it under ${maximum} characters`);

export const priorityOptions = [
	{ value: 'low', label: 'Low' },
	{ value: 'medium', label: 'Medium' },
	{ value: 'high', label: 'High' },
	{ value: 'urgent', label: 'Urgent' },
];

export const ticketCategoryOptions = [
	{ value: 'hardware', label: 'Hardware' },
	{ value: 'software', label: 'Software' },
	{ value: 'access', label: 'Access and accounts' },
	{ value: 'network', label: 'Network' },
	{ value: 'other', label: 'Other' },
];

export const taskSchema = z.object({
	title: requiredText('Give the task a title', 150),
	description: z.string().max(2000, 'Keep it under 2000 characters'),
	priority: z.string().min(1, 'Choose a priority'),
	dueDate: z.string(),
});

export const ticketSchema = z.object({
	subject: requiredText('Say what the problem is', 150),
	category: z.string().min(1, 'Choose a category'),
	priority: z.string().min(1, 'Choose a priority'),
	description: requiredText('Describe what happened', 4000),
});

export type TaskValues = z.infer<typeof taskSchema>;
export type TicketValues = z.infer<typeof ticketSchema>;
