import { useState } from 'react';

import { MatchJobComponent } from '@/components/eoh/MatchJobComponent';
import { ResumeFormComponent } from '@/components/eoh/ResumeFormComponent';
import { ResumeViewComponent } from '@/components/eoh/ResumeViewComponent';
import { AvatarComponent } from '@/components/ui/AvatarComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { type IResume } from '@/data/eoh';
import { DefinedUserPermissions } from '@/data/permissions';
import { resumeToText } from '@/lib/eoh';
import { formatDate } from '@/lib/format';
import { matchesSearch } from '@/lib/search';
import { useAlertStore } from '@/store/alert.store';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useEohStore } from '@/store/eoh.store';
import { useUsersStore } from '@/store/users.store';

type OpenDialog =
	| { kind: 'view'; email: string }
	| { kind: 'edit'; email: string }
	| { kind: 'add' }
	/** Check resumes against a job: one person's, or anyone's the person chooses. */
	| { kind: 'match'; email?: string }
	| null;

const wordCount = (text: string) => text.trim().split(/\s+/).length;

/**
 * The resumes the business keeps. Someone who manages resumes sees everyone, with who has one and who does not, and
 * can add, change or remove any; everyone else sees only their own.
 */
export function EohResumesPageComponent() {
	const currentUser = useCurrentUser();
	const canManage = useCanView([DefinedUserPermissions.eoh.manage]);
	const users = useUsersStore((state) => state.users);
	const { resumes, removeResume } = useEohStore();
	const [searchTerm, setSearchTerm] = useState('');
	const [dialog, setDialog] = useState<OpenDialog>(null);

	const people = users.filter(
		(user) =>
			user.status !== 'Deactivated' &&
			(canManage || user.email === currentUser.email) &&
			matchesSearch(searchTerm, user.name, user.jobTitle, user.department),
	);
	const resumeOf = (email: string): IResume | undefined =>
		resumes.find((resume) => resume.email === email);
	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;
	const dialogResume =
		dialog && (dialog.kind === 'view' || dialog.kind === 'edit')
			? resumeOf(dialog.email)
			: undefined;
	const close = () => setDialog(null);
	const myResume = resumeOf(currentUser.email);

	return (
		<>
			<PageHeaderComponent
				title="EOH"
				subtitle={
					canManage
						? 'The resumes the business keeps, for checking against jobs.'
						: 'Keep your resume here, to check it against jobs.'
				}
				actionLabel={
					canManage
						? 'Add resume'
						: myResume
							? 'Edit my resume'
							: 'Add my resume'
				}
				onAction={() =>
					setDialog(
						canManage
							? { kind: 'add' }
							: { kind: 'edit', email: currentUser.email },
					)
				}
			>
				{canManage && (
					<SearchBarComponent
						label="Search people"
						value={searchTerm}
						onChange={setSearchTerm}
					/>
				)}
				{(canManage ? resumes.length > 0 : myResume) && (
					<ButtonComponent
						size="compact"
						onClick={() =>
							setDialog(
								canManage
									? { kind: 'match' }
									: { kind: 'match', email: currentUser.email },
							)
						}
					>
						Match job
					</ButtonComponent>
				)}
			</PageHeaderComponent>

			<ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{people.map((person) => {
					const resume = resumeOf(person.email);
					return (
						<li key={person.email}>
							<CardLayoutComponent className="h-full gap-3 p-5">
								<div className="flex items-center gap-3">
									<AvatarComponent name={person.name} />
									<div className="min-w-0">
										<h2 className="truncate font-medium">{person.name}</h2>
										<p className="truncate text-sm text-mute">
											{resume?.headline || person.jobTitle}
										</p>
									</div>
								</div>
								{resume ? (
									<>
										<p className="line-clamp-3 text-sm text-mute">
											{resume.summary ||
												resume.experiences[0]?.bullets[0] ||
												'No summary yet.'}
										</p>
										<p className="text-xs text-mute">
											{resume.experiences.length}{' '}
											{resume.experiences.length === 1 ? 'job' : 'jobs'} ·{' '}
											{wordCount(resumeToText(resume))} words · updated{' '}
											{formatDate(resume.updatedAt.slice(0, 10))}
											{resume.updatedByEmail !== person.email &&
												` by ${nameOf(resume.updatedByEmail)}`}
										</p>
									</>
								) : (
									<p className="text-sm text-mute">No resume yet.</p>
								)}
								<div className="mt-auto flex flex-wrap gap-2">
									{resume && (
										<>
											<ButtonComponent
												size="compact"
												onClick={() =>
													setDialog({ kind: 'view', email: person.email })
												}
											>
												Read
											</ButtonComponent>
											<ButtonComponent
												size="compact"
												onClick={() =>
													setDialog({ kind: 'match', email: person.email })
												}
											>
												Match job
											</ButtonComponent>
										</>
									)}
									<ButtonComponent
										size="compact"
										onClick={() =>
											setDialog({ kind: 'edit', email: person.email })
										}
									>
										{resume ? 'Edit' : 'Add resume'}
									</ButtonComponent>
								</div>
							</CardLayoutComponent>
						</li>
					);
				})}
				{people.length === 0 && <li className="text-mute">No people match.</li>}
			</ul>

			<DialogLayoutComponent
				title={
					dialog?.kind === 'view' && dialogResume
						? nameOf(dialogResume.email)
						: dialog?.kind === 'add'
							? 'Add a resume'
							: dialog?.kind === 'edit'
								? `Resume: ${nameOf(dialog.email)}`
								: ''
				}
				isOpen={dialog !== null && dialog.kind !== 'match'}
				onClose={close}
			>
				{dialog?.kind === 'view' && dialogResume && (
					<div className="flex flex-col gap-4">
						<div className="max-h-[55dvh] overflow-y-auto pr-1">
							<ResumeViewComponent resume={dialogResume} />
						</div>
						<div className="flex flex-wrap gap-2">
							<ButtonComponent
								size="compact"
								onClick={() =>
									setDialog({ kind: 'edit', email: dialogResume.email })
								}
							>
								Edit
							</ButtonComponent>
							{(canManage || dialogResume.email === currentUser.email) && (
								<ButtonComponent
									size="compact"
									onClick={() => {
										removeResume(dialogResume.email);
										useAlertStore.getState().showSuccess('Resume removed');
										close();
									}}
								>
									Remove
								</ButtonComponent>
							)}
						</div>
					</div>
				)}
				{dialog?.kind === 'edit' && (
					<ResumeFormComponent
						key={dialog.email}
						resume={dialogResume}
						fixedEmail={dialog.email}
						onDone={close}
					/>
				)}
				{dialog?.kind === 'add' && <ResumeFormComponent onDone={close} />}
			</DialogLayoutComponent>
			<DialogLayoutComponent
				variant="drawer-end"
				title="Match a job"
				isOpen={dialog?.kind === 'match'}
				onClose={close}
			>
				{dialog?.kind === 'match' && (
					<MatchJobComponent
						key={dialog.email ?? 'anyone'}
						fixedEmails={dialog.email ? [dialog.email] : undefined}
					/>
				)}
			</DialogLayoutComponent>
		</>
	);
}
