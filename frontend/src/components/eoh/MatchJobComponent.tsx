import { useState } from 'react';

import { FitResultsComponent } from '@/components/eoh/FitResultsComponent';
import { FormMultiSelectInputComponent } from '@/components/forms/FormMultiSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { type IJobMatch } from '@/data/eoh';
import { rankPeople } from '@/lib/eoh';
import {
	jobCheckSchema,
	type JobCheckValues,
} from '@/schemas/help-desk.schema';
import { useCurrentUser } from '@/store/auth.store';
import { useEohStore } from '@/store/eoh.store';
import { useUsersStore } from '@/store/users.store';
import { initUseForm } from '@/utils/initUseForm';

interface IMatchJobComponentProps {
	/** Whose resumes to check, when that is already decided, such as the person whose card was used. Without it the person using this chooses. */
	fixedEmails?: string[];
}

/**
 * Paste a job description and see how well resumes fit it. The people are either decided by where this was opened
 * from, or chosen here from everyone who has a resume.
 */
export function MatchJobComponent({ fixedEmails }: IMatchJobComponentProps) {
	const currentUser = useCurrentUser();
	const users = useUsersStore((state) => state.users);
	const resumes = useEohStore((state) => state.resumes);
	const [match, setMatch] = useState<IJobMatch | null>(null);

	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;
	const describePerson = (email: string) => ({
		name: nameOf(email),
		headline: resumes.find((resume) => resume.email === email)?.headline ?? '',
	});
	const choosable = resumes.filter((resume) =>
		users.some(
			(user) => user.email === resume.email && user.status !== 'Deactivated',
		),
	);
	const { control, handleSubmit, formState, setValue } =
		initUseForm<JobCheckValues>({
			formSchema: jobCheckSchema,
			defaultValues: {
				jobTitle: '',
				description: '',
				emails: fixedEmails ?? [],
			},
		});

	return (
		<div className="flex flex-col gap-5">
			<form
				noValidate
				onSubmit={handleSubmit((values) =>
					setMatch({
						jobTitle: values.jobTitle,
						results: rankPeople(
							resumes,
							values.emails,
							values.description,
							currentUser.email,
						),
					}),
				)}
			>
				{fixedEmails && (
					<p className="mb-4 text-sm text-mute">
						Checking {fixedEmails.map(nameOf).join(', ')}.
					</p>
				)}
				<FormTextInputComponent
					control={control}
					name="jobTitle"
					label="Job title (optional)"
				/>
				<FormTextareaInputComponent
					control={control}
					name="description"
					label="Job description"
					rows={9}
				/>
				{!fixedEmails && (
					<>
						<FormMultiSelectInputComponent
							control={control}
							name="emails"
							label="Check against"
							placeholder="Choose people"
							options={choosable.map((resume) => ({
								value: resume.email,
								label: nameOf(resume.email),
							}))}
						/>
						<ButtonComponent
							variant="link"
							onClick={() =>
								setValue(
									'emails',
									choosable.map((resume) => resume.email),
									{ shouldValidate: true },
								)
							}
						>
							Choose everyone with a resume
						</ButtonComponent>
					</>
				)}
				<SubmitButtonComponent
					textContent="Check fit"
					isDisabled={!formState.isValid}
				/>
			</form>
			{match && (
				<FitResultsComponent
					key={`${match.jobTitle}-${match.results.map((result) => result.email).join()}`}
					check={match}
					describePerson={describePerson}
				/>
			)}
		</div>
	);
}
