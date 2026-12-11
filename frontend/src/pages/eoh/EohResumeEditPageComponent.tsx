import { useNavigate, useParams } from 'react-router';

import { ResumeFormComponent } from '@/components/eoh/ResumeFormComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { useEohStore } from '@/store/eoh.store';
import { useUsersStore } from '@/store/users.store';

/**
 * Adds a resume (no person in the address: whoever manages resumes chooses one) or changes one (the person's email
 * is in the address). It is a page of its own, since a resume has many parts.
 */
export function EohResumeEditPageComponent() {
	const { email } = useParams();
	const navigate = useNavigate();
	const users = useUsersStore((state) => state.users);
	const resume = useEohStore((state) =>
		state.resumes.find((item) => item.email === email),
	);
	const name = users.find((user) => user.email === email)?.name ?? email;

	return (
		<>
			<PageHeaderComponent
				title={email ? `Resume: ${name}` : 'Add a resume'}
				subtitle={
					resume
						? 'Change anything, then save. Each job opens to edit its points.'
						: 'Fill in what you know. Only a short summary or one job is needed.'
				}
			>
				<ButtonLinkComponent to="/eoh" size="compact">
					Back to resumes
				</ButtonLinkComponent>
			</PageHeaderComponent>
			<div className="mx-auto w-full max-w-3xl">
				<CardLayoutComponent className="p-5 sm:p-6">
					<ResumeFormComponent
						key={email ?? 'new'}
						resume={resume}
						fixedEmail={email}
						onDone={() => navigate('/eoh')}
					/>
				</CardLayoutComponent>
			</div>
		</>
	);
}
