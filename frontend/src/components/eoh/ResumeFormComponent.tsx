import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { type IResume } from '@/data/eoh';
import { resumeSchema, type ResumeValues } from '@/schemas/help-desk.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useEohStore } from '@/store/eoh.store';
import { useUsersStore } from '@/store/users.store';
import { initUseForm } from '@/utils/initUseForm';

interface IResumeFormComponentProps {
	/** The resume being changed. Without one, a new resume is added. */
	resume?: IResume;
	/** Whose resume to add when it is fixed, such as a person's own. Without it the person is chosen. */
	fixedEmail?: string;
	onDone: () => void;
}

/** Adds or changes one person's resume. Whoever manages resumes may choose the person; anyone else keeps their own. */
export function ResumeFormComponent({
	resume,
	fixedEmail,
	onDone,
}: IResumeFormComponentProps) {
	const currentUser = useCurrentUser();
	const users = useUsersStore((state) => state.users);
	const saveResume = useEohStore((state) => state.saveResume);
	const resumes = useEohStore((state) => state.resumes);
	const lockedEmail = resume?.email ?? fixedEmail;
	const { control, handleSubmit, formState } = initUseForm<ResumeValues>({
		formSchema: resumeSchema,
		defaultValues: {
			email: lockedEmail ?? '',
			headline: resume?.headline ?? '',
			text: resume?.text ?? '',
		},
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				saveResume(values, currentUser.email);
				useAlertStore.getState().showSuccess('Resume saved');
				onDone();
			})}
		>
			{!lockedEmail && (
				<FormSelectInputComponent
					control={control}
					name="email"
					label="Whose resume"
					options={users
						.filter((user) => user.status !== 'Deactivated')
						.map((user) => ({
							value: user.email,
							label: resumes.some((item) => item.email === user.email)
								? `${user.name} (has one, this replaces it)`
								: user.name,
						}))}
				/>
			)}
			<FormTextInputComponent
				control={control}
				name="headline"
				label="What they do (optional)"
			/>
			<FormTextareaInputComponent
				control={control}
				name="text"
				label="Resume"
				rows={12}
			/>
			<SubmitButtonComponent
				textContent="Save resume"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
