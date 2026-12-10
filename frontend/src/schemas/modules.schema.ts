import { z } from 'zod';

import { businessEmailDomain } from '@/data/users';

const requiredText = (message: string) =>
	z.string().trim().min(1, message).max(150, 'Keep it under 150 characters');

const choice = (message: string) => z.string().min(1, message);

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

export const subscriptionSchema = z.object({
	vendor: requiredText('Enter the vendor'),
	name: requiredText('Name the plan'),
	category: choice('Choose a category'),
	billingCycle: choice('Choose a billing cycle'),
	currency: choice('Choose a currency'),
	amount: z
		.string()
		.refine(
			(value) => value === '' || Number(value) >= 0,
			'Enter an amount of zero or more',
		),
	seatsBought: z
		.string()
		.refine(
			(value) => Number.isInteger(Number(value)) && Number(value) >= 1,
			'Enter at least one seat',
		),
	ownerEmail: choice('Choose an owner'),
	renewalDate: choice('Choose the renewal date'),
	paymentMethod: z.string().max(60, 'Keep it under 60 characters'),
	adminUrl: z
		.string()
		.refine(
			(value) => value === '' || /^https?:\/\//.test(value),
			'Start the link with https://',
		),
});

export const seatSchema = z.object({
	email: choice('Choose a person'),
});

export const chargeSchema = z.object({
	month: choice('Choose the month'),
	amount: z
		.string()
		.refine((value) => Number(value) > 0, 'Enter an amount above zero'),
	invoiceReference: z.string().max(60, 'Keep it under 60 characters'),
});

export const inviteSchema = z.object({
	name: requiredText('Enter their full name'),
	email: z
		.email('Enter a valid email address')
		.refine(
			(value) => value.toLowerCase().endsWith(businessEmailDomain),
			`Use a business address ending in ${businessEmailDomain}`,
		),
	jobTitle: requiredText('Enter their job title'),
	department: choice('Choose a department'),
	managerEmail: z.string(),
	roleId: choice('Choose a role'),
});

export type LeaveValues = z.infer<typeof leaveSchema>;
export type ClaimValues = z.infer<typeof claimSchema>;
export type AssetValues = z.infer<typeof assetSchema>;
export type SubscriptionValues = z.infer<typeof subscriptionSchema>;
export type SeatValues = z.infer<typeof seatSchema>;
export type ChargeValues = z.infer<typeof chargeSchema>;
export type InviteValues = z.infer<typeof inviteSchema>;

export const roleSchema = z.object({
	name: requiredText('Name the role'),
	description: z.string().max(150, 'Keep it under 150 characters'),
	permissions: z.array(z.string()).min(1, 'Choose at least one permission'),
});

export type RoleValues = z.infer<typeof roleSchema>;
