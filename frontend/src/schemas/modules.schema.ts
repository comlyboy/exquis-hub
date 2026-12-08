import { z } from 'zod';

const requiredText = (message: string) =>
	z.string().trim().min(1, message).max(150, 'Keep it under 150 characters');

const choice = (message: string) => z.string().min(1, message);

export const ticketSchema = z.object({
	requester: requiredText('Who is this for?'),
	category: choice('Choose a category'),
	subject: requiredText('Describe the problem'),
});

export const leaveSchema = z
	.object({
		type: choice('Choose a type'),
		from: choice('Choose the first day'),
		to: choice('Choose the last day'),
	})
	.refine((values) => !values.from || !values.to || values.to >= values.from, {
		path: ['to'],
		message: 'The last day cannot be before the first',
	});

export const claimSchema = z.object({
	purpose: requiredText('What was it for?'),
	category: choice('Choose a category'),
	amount: z
		.string()
		.refine((value) => Number(value) > 0, 'Enter an amount above zero'),
	date: choice('Choose the date'),
});

export const assetSchema = z.object({
	name: requiredText('Name the item'),
	serialNumber: requiredText('Enter the serial number'),
	type: choice('Choose a type'),
	holder: z.string(),
});

export const inviteSchema = z.object({
	name: requiredText('Enter their full name'),
	email: z.email('Enter a valid email address'),
	department: choice('Choose a department'),
	roleId: choice('Choose a role'),
});

export const assignCourseSchema = z.object({
	course: choice('Choose a course'),
	audience: choice('Choose who takes it'),
	dueDate: choice('Choose a due date'),
});

export type TicketValues = z.infer<typeof ticketSchema>;
export type LeaveValues = z.infer<typeof leaveSchema>;
export type ClaimValues = z.infer<typeof claimSchema>;
export type AssetValues = z.infer<typeof assetSchema>;
export type InviteValues = z.infer<typeof inviteSchema>;
export type AssignCourseValues = z.infer<typeof assignCourseSchema>;

export const roleSchema = z.object({
	name: requiredText('Name the role'),
	description: z.string().max(150, 'Keep it under 150 characters'),
	permissions: z.array(z.string()).min(1, 'Choose at least one permission'),
});

export type RoleValues = z.infer<typeof roleSchema>;
