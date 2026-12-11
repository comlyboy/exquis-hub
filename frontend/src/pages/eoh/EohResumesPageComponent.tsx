import { useState } from 'react';

import { MatchJobComponent } from '@/components/eoh/MatchJobComponent';
import { ResumeViewComponent } from '@/components/eoh/ResumeViewComponent';
import { AvatarComponent } from '@/components/ui/AvatarComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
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

	const resumeOf = (email: string): IResume | undefined =>
		resumes.find((resume) => resume.email === email);
	// People with a resume come first, the most recently changed at the top; those without follow in the usual order.
	const people = users
		.filter(
			(user) =>
				user.status !== 'Deactivated' &&
				(canManage || user.email === currentUser.email) &&
				matchesSearch(searchTerm, user.name, user.jobTitle, user.department),
		)
		.sort((first, second) => {
			const firstUpdated = resumeOf(first.email)?.updatedAt ?? '';
			const secondUpdated = resumeOf(second.email)?.updatedAt ?? '';
			return secondUpdated.localeCompare(firstUpdated);
		});
	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;
	const dialogResume =
		dialog?.kind === 'view' ? resumeOf(dialog.email) : undefined;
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
				actionTo={
					canManage
						? '/eoh/new'
						: `/eoh/${encodeURIComponent(currentUser.email)}/edit`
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
									<ButtonLinkComponent
										size="compact"
										to={`/eoh/${encodeURIComponent(person.email)}/edit`}
									>
										{resume ? 'Edit' : 'Add resume'}
									</ButtonLinkComponent>
								</div>
							</CardLayoutComponent>
						</li>
					);
				})}
				{people.length === 0 && <li className="text-mute">No people match.</li>}
			</ul>

			<DialogLayoutComponent
				title={dialogResume ? nameOf(dialogResume.email) : ''}
				isOpen={dialog?.kind === 'view'}
				onClose={close}
			>
				{dialog?.kind === 'view' && dialogResume && (
					<div className="flex flex-col gap-4">
						<div className="max-h-[55dvh] overflow-y-auto pr-1">
							<ResumeViewComponent resume={dialogResume} />
						</div>
						<div className="flex flex-wrap gap-2">
							<ButtonLinkComponent
								size="compact"
								to={`/eoh/${encodeURIComponent(dialogResume.email)}/edit`}
							>
								Edit
							</ButtonLinkComponent>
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
