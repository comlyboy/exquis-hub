import { z } from 'zod';

const requiredText = (message: string, maximum = 150) =>
	z
		.string()
		.trim()
		.min(1, message)
		.max(maximum, `Keep it under ${maximum} characters`);

const optionalLink = z
	.string()
	.refine(
		(value) => !value || /^https?:\/\/\S+$/.test(value),
		'Start the link with http',
	);

export const interviewSchema = z.object({
	currentRole: requiredText('What do you do now?'),
	level: z.string().min(1, 'Choose your level'),
	skills: requiredText('List at least one skill', 300),
	goal: requiredText('What are you aiming for?'),
	hoursPerWeek: z
		.string()
		.refine(
			(value) => Number(value) >= 1 && Number(value) <= 40,
			'Between 1 and 40 hours',
		),
	rhythm: z.string().min(1, 'Choose how often to check in'),
});

export const checkInSchema = z.object({
	targetId: z.string().min(1, 'Choose what this is about'),
	progress: requiredText('What did you do?', 2000),
	blockers: z.string().max(2000),
	nextSteps: requiredText('What is next?', 2000),
	link: optionalLink,
});

export const assignCourseSchema = z.object({
	title: requiredText('Name the course'),
	description: requiredText('Describe it', 500),
	link: z
		.string()
		.refine(
			(value) => /^https?:\/\/\S+$/.test(value),
			'Add a link starting with http',
		),
	deadline: z.string().min(1, 'Choose a deadline'),
	assigneeEmails: z.array(z.string()).min(1, 'Choose at least one person'),
});

export const profileSchema = z.object({
	name: requiredText('Enter your display name'),
	jobTitle: requiredText('Enter your job title'),
	department: z.string().min(1, 'Choose a department'),
	bio: z.string().max(500, 'Keep it under 500 characters'),
});

export type InterviewValues = z.infer<typeof interviewSchema>;
export type CheckInValues = z.infer<typeof checkInSchema>;
export type AssignCourseValues = z.infer<typeof assignCourseSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
