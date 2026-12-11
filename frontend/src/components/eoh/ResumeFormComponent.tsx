import { useEffect, useRef, useState } from 'react';
import {
	useFieldArray,
	useWatch,
	type Control,
	type FieldErrors,
} from 'react-hook-form';

import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ExpandableCardComponent } from '@/components/ui/ExpandableCardComponent';
import { type IResume } from '@/data/eoh';
import { formValuesToResume, resumeToFormValues } from '@/lib/eoh';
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

function ExperiencesFieldsComponent({
	control,
	errors,
}: {
	control: Control<ResumeValues>;
	errors: FieldErrors<ResumeValues>;
}) {
	const { fields, append, remove } = useFieldArray({
		control,
		name: 'experiences',
	});
	const watched = useWatch({ control, name: 'experiences' });
	// A saved resume opens with its jobs closed, so a long one is easy to scan. A job just added opens at once.
	const [openIds, setOpenIds] = useState<Set<string>>(new Set());
	const isAdding = useRef(false);
	useEffect(() => {
		const lastId = fields.at(-1)?.id;
		if (isAdding.current && lastId) {
			isAdding.current = false;
			setOpenIds((current) => new Set(current).add(lastId));
		}
	}, [fields]);
	const toggle = (id: string) =>
		setOpenIds((current) => {
			const next = new Set(current);
			if (!next.delete(id)) next.add(id);
			return next;
		});

	return (
		<fieldset className="mb-4 flex flex-col gap-2">
			<legend className="mb-1 px-2 text-sm text-mute">Experience</legend>
			{fields.map((field, index) => {
				const current = watched?.[index];
				const hasError = Boolean(errors.experiences?.[index]);
				return (
					<ExpandableCardComponent
						key={field.id}
						// A job with something to fix stays open, so the problem is in view.
						isOpen={openIds.has(field.id) || hasError}
						onToggle={() => toggle(field.id)}
						title={current?.title || 'New job'}
						subtitle={current?.company || undefined}
					>
						<FormTextInputComponent
							control={control}
							name={`experiences.${index}.title`}
							label="Job title"
						/>
						<FormTextInputComponent
							control={control}
							name={`experiences.${index}.company`}
							label="Company"
						/>
						<div className="grid grid-cols-2 gap-3">
							<FormTextInputComponent
								control={control}
								name={`experiences.${index}.from`}
								label="From"
								type="month"
							/>
							<FormTextInputComponent
								control={control}
								name={`experiences.${index}.to`}
								label="To (empty if now)"
								type="month"
							/>
						</div>
						<FormTextareaInputComponent
							control={control}
							name={`experiences.${index}.bullets`}
							label="What they did, one point per line"
							rows={4}
						/>
						<ButtonComponent size="compact" onClick={() => remove(index)}>
							Remove this job
						</ButtonComponent>
					</ExpandableCardComponent>
				);
			})}
			<div>
				<ButtonComponent
					size="compact"
					onClick={() => {
						isAdding.current = true;
						append({ title: '', company: '', from: '', to: '', bullets: '' });
					}}
				>
					Add a job
				</ButtonComponent>
			</div>
		</fieldset>
	);
}

function EducationFieldsComponent({
	control,
}: {
	control: Control<ResumeValues>;
}) {
	const { fields, append, remove } = useFieldArray({
		control,
		name: 'education',
	});

	return (
		<fieldset className="mb-4 flex flex-col gap-3">
			<legend className="mb-1 px-2 text-sm text-mute">Education</legend>
			{fields.map((field, index) => (
				<div
					key={field.id}
					className="rounded-[16px] border border-rule p-4 pb-1"
				>
					<FormTextInputComponent
						control={control}
						name={`education.${index}.qualification`}
						label="Qualification"
					/>
					<FormTextInputComponent
						control={control}
						name={`education.${index}.institution`}
						label="School or institution"
					/>
					<FormTextInputComponent
						control={control}
						name={`education.${index}.year`}
						label="Year"
					/>
					<div className="mb-3">
						<ButtonComponent size="compact" onClick={() => remove(index)}>
							Remove this
						</ButtonComponent>
					</div>
				</div>
			))}
			<div>
				<ButtonComponent
					size="compact"
					onClick={() =>
						append({ qualification: '', institution: '', year: '' })
					}
				>
					Add education
				</ButtonComponent>
			</div>
		</fieldset>
	);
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
		defaultValues: resumeToFormValues(lockedEmail ?? '', resume),
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				saveResume(formValuesToResume(values), currentUser.email);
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
				name="summary"
				label="Summary"
				rows={4}
			/>
			<FormTextInputComponent
				control={control}
				name="skills"
				label="Skills, separated by commas"
			/>
			<ExperiencesFieldsComponent control={control} errors={formState.errors} />
			<EducationFieldsComponent control={control} />
			<SubmitButtonComponent
				textContent="Save resume"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
