import { useState } from 'react';
import { Link } from 'react-router';

import { EohHeaderComponent } from '@/components/eoh/EohHeaderComponent';
import { FitResultsComponent } from '@/components/eoh/FitResultsComponent';
import { FormMultiSelectInputComponent } from '@/components/forms/FormMultiSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { rankPeople } from '@/lib/eoh';
import { formatDate } from '@/lib/format';
import {
	jobCheckSchema,
	type JobCheckValues,
} from '@/schemas/help-desk.schema';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useEohStore } from '@/store/eoh.store';
import { useUsersStore } from '@/store/users.store';
import { initUseForm } from '@/utils/initUseForm';

/**
 * Paste a job description, choose whose resumes to check it against, and see who fits best. Someone who manages
 * resumes may choose anyone who has one; everyone else checks only their own.
 */
export function EohPageComponent() {
	const currentUser = useCurrentUser();
	const canManage = useCanView([DefinedUserPermissions.eoh.manage]);
	const users = useUsersStore((state) => state.users);
	const { resumes, checks, addCheck } = useEohStore();
	const [openCheckId, setOpenCheckId] = useState<string | null>(null);

	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;
	const describePerson = (email: string) => ({
		name: nameOf(email),
		headline: resumes.find((resume) => resume.email === email)?.headline ?? '',
	});
	/** Who can be checked: everyone with a resume for a manager, or the signed-in person's own. */
	const checkable = canManage
		? resumes.filter((resume) =>
				users.some(
					(user) =>
						user.email === resume.email && user.status !== 'Deactivated',
				),
			)
		: resumes.filter((resume) => resume.email === currentUser.email);
	const myChecks = canManage
		? checks
		: checks.filter((check) => check.createdByEmail === currentUser.email);
	const openCheck =
		myChecks.find((check) => check.id === openCheckId) ?? myChecks[0];

	const { control, handleSubmit, formState, setValue } =
		initUseForm<JobCheckValues>({
			formSchema: jobCheckSchema,
			defaultValues: {
				jobTitle: '',
				description: '',
				emails: canManage ? [] : checkable.map((resume) => resume.email),
			},
		});

	return (
		<>
			<EohHeaderComponent
				title="EOH"
				subtitle="Exquis Opportunity Hub. Check how well resumes fit a job."
			/>
			<div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
				<div className="flex flex-col gap-4">
					<CardLayoutComponent className="gap-3 p-5">
						<h2 className="text-xl font-light">Check a job</h2>
						{checkable.length === 0 ? (
							<p className="text-sm text-mute">
								{canManage
									? 'No resumes are kept yet. '
									: 'You have no resume yet. '}
								<Link to="/eoh/resumes" className="font-medium text-link">
									Add {canManage ? 'one' : 'yours'}
								</Link>{' '}
								to start checking jobs.
							</p>
						) : (
							<form
								noValidate
								onSubmit={handleSubmit((values) => {
									const results = rankPeople(
										resumes,
										values.emails,
										values.description,
										currentUser.email,
									);
									const id = crypto.randomUUID();
									addCheck({
										id,
										jobTitle: values.jobTitle,
										description: values.description,
										createdAt: new Date().toISOString(),
										createdByEmail: currentUser.email,
										results,
									});
									setOpenCheckId(id);
								})}
							>
								<FormTextInputComponent
									control={control}
									name="jobTitle"
									label="Job title (optional)"
								/>
								<FormTextareaInputComponent
									control={control}
									name="description"
									label="Job description"
									rows={10}
								/>
								{canManage && (
									<>
										<FormMultiSelectInputComponent
											control={control}
											name="emails"
											label="Check against"
											placeholder="Choose people"
											options={checkable.map((resume) => ({
												value: resume.email,
												label: nameOf(resume.email),
											}))}
										/>
										<ButtonComponent
											variant="link"
											onClick={() =>
												setValue(
													'emails',
													checkable.map((resume) => resume.email),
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
						)}
					</CardLayoutComponent>
					{myChecks.length > 0 && (
						<CardLayoutComponent className="gap-2 p-5">
							<h2 className="text-xl font-light">Recent checks</h2>
							<ul className="flex flex-col gap-1.5">
								{myChecks.slice(0, 6).map((check) => {
									const best = check.results[0];
									return (
										<li key={check.id}>
											<button
												type="button"
												aria-pressed={check.id === openCheck?.id}
												onClick={() => setOpenCheckId(check.id)}
												className="flex w-full cursor-pointer items-baseline justify-between gap-3 rounded-[14px] px-3 py-2 text-left hover:bg-rule/50 aria-pressed:bg-rule/60"
											>
												<span className="min-w-0">
													<span className="block truncate">
														{check.jobTitle || 'Untitled job'}
													</span>
													<span className="block text-xs text-mute">
														{formatDate(check.createdAt.slice(0, 10))} ·{' '}
														{check.results.length}{' '}
														{check.results.length === 1 ? 'person' : 'people'}
													</span>
												</span>
												{best && (
													<span className="shrink-0 text-sm text-mute">
														{nameOf(best.email)} {best.score}%
													</span>
												)}
											</button>
										</li>
									);
								})}
							</ul>
						</CardLayoutComponent>
					)}
				</div>
				{openCheck ? (
					<FitResultsComponent
						key={openCheck.id}
						check={openCheck}
						describePerson={describePerson}
					/>
				) : (
					<CardLayoutComponent className="gap-2 p-5">
						<h2 className="text-xl font-light">Results</h2>
						<p className="text-sm text-mute">
							Paste a job description and check it. The people who fit best
							appear here.
						</p>
					</CardLayoutComponent>
				)}
			</div>
		</>
	);
}
