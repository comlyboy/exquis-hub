import { useEffect, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router';

import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { UpskillHeaderComponent } from '@/components/upskill/UpskillHeaderComponent';
import {
	clearCheckInDraft,
	getCheckInDraft,
	saveCheckInDraft,
} from '@/database/drafts.db';
import { checkInSchema, type CheckInValues } from '@/schemas/upskill.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useUpskillStore } from '@/store/upskill.store';
import { initUseForm } from '@/utils/initUseForm';

const emptyCheckIn: CheckInValues = {
	targetId: '',
	progress: '',
	blockers: '',
	nextSteps: '',
	link: '',
};

export function CheckInPageComponent() {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const currentUser = useCurrentUser();
	const { plans, assignments, addCheckIn } = useUpskillStore();
	const [fileName, setFileName] = useState('');
	const [isDraftRead, setIsDraftRead] = useState(false);

	const targets = [
		...plans
			.filter(
				(plan) =>
					plan.ownerEmail === currentUser.email && plan.stage === 'Active',
			)
			.map((plan) => ({ value: plan.id, label: `Plan: ${plan.title}` })),
		...assignments
			.filter(
				(item) =>
					item.assigneeEmail === currentUser.email &&
					item.status !== 'Completed',
			)
			.map((item) => ({ value: item.id, label: `Course: ${item.title}` })),
	];

	const { control, handleSubmit, formState, reset } =
		initUseForm<CheckInValues>({
			formSchema: checkInSchema,
			defaultValues: emptyCheckIn,
		});
	const values = useWatch({ control });

	// Bring back an unfinished draft, then keep saving it as you type.
	useEffect(() => {
		const asked = searchParams.get('target') ?? '';
		getCheckInDraft<CheckInValues>(currentUser.email)
			.catch(() => null)
			.then((draft) => {
				const targetId = asked || draft?.targetId || targets[0]?.value || '';
				reset(
					{ ...emptyCheckIn, ...draft, targetId },
					{ keepDefaultValues: false },
				);
				setIsDraftRead(true);
			});
		// Only when the page opens for this person.
		// oxlint-disable-next-line react-hooks/exhaustive-deps
	}, [currentUser.email]);

	useEffect(() => {
		if (!isDraftRead) return;
		saveCheckInDraft(currentUser.email, values).catch((error) =>
			console.warn('Draft not saved', error),
		);
	}, [values, isDraftRead, currentUser.email]);

	return (
		<>
			<UpskillHeaderComponent title="New check-in" />
			<CardLayoutComponent className="mx-auto w-full max-w-3xl">
				{targets.length === 0 ? (
					<p className="text-mute">
						You need an active plan or an assigned course to check in on.
					</p>
				) : (
					<form
						noValidate
						onSubmit={handleSubmit((checkIn) => {
							addCheckIn({
								...checkIn,
								ownerEmail: currentUser.email,
								targetTitle:
									targets.find((item) => item.value === checkIn.targetId)
										?.label ?? '',
								fileName: fileName || undefined,
							});
							// Stop saving first, so the cleared draft is not written back.
							setIsDraftRead(false);
							clearCheckInDraft(currentUser.email).catch(() => {});
							useAlertStore.getState().showSuccess('Check-in shared');
							navigate('/upskill');
						})}
					>
						<FormSelectInputComponent
							control={control}
							name="targetId"
							label="About"
							options={targets}
						/>
						<FormTextareaInputComponent
							control={control}
							name="progress"
							label="What did you make progress on?"
						/>
						<FormTextareaInputComponent
							control={control}
							name="blockers"
							label="Anything blocking you? (optional)"
						/>
						<FormTextareaInputComponent
							control={control}
							name="nextSteps"
							label="What will you do next?"
						/>
						<FormTextInputComponent
							control={control}
							name="link"
							label="A link as evidence (optional)"
							type="url"
						/>
						<label className="mb-5 flex flex-col gap-1.5 px-2 text-sm text-mute">
							Or a file (optional)
							<input
								type="file"
								onChange={(event) =>
									setFileName(event.target.files?.[0]?.name ?? '')
								}
							/>
						</label>
						<SubmitButtonComponent
							textContent="Share check-in"
							isDisabled={!formState.isValid}
						/>
						<p className="mt-3 text-center text-[13px] text-mute">
							Your draft is saved on this device as you type.
						</p>
					</form>
				)}
			</CardLayoutComponent>
		</>
	);
}
