import { useState } from 'react';
import { useWatch, type FieldPath } from 'react-hook-form';
import { useNavigate } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { UpskillHeaderComponent } from '@/components/upskill/UpskillHeaderComponent';
import { rhythms, skillLevels } from '@/data/upskill';
import { initUseForm } from '@/hooks/initUseForm';
import { toOptions } from '@/lib/options';
import { buildPlan } from '@/lib/upskill';
import {
	interviewSchema,
	type InterviewValues,
} from '@/schemas/upskill.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useUpskillStore } from '@/store/upskill.store';

const steps: { name: string; fields: FieldPath<InterviewValues>[] }[] = [
	{ name: 'Role', fields: ['currentRole', 'level'] },
	{ name: 'Skills', fields: ['skills'] },
	{ name: 'Goal', fields: ['goal'] },
	{ name: 'Capacity', fields: ['hoursPerWeek', 'rhythm'] },
	{ name: 'Review', fields: [] },
];

export function SkillInterviewPageComponent() {
	const navigate = useNavigate();
	const currentUser = useCurrentUser();
	const createDraft = useUpskillStore((state) => state.createDraft);
	const [step, setStep] = useState(0);
	const { control, handleSubmit, trigger } = initUseForm<InterviewValues>({
		formSchema: interviewSchema,
		defaultValues: {
			currentRole: '',
			level: '',
			skills: '',
			goal: '',
			hoursPerWeek: '3',
			rhythm: 'Weekly',
		},
	});
	const answers = useWatch({ control }) as InterviewValues;
	const preview = buildPlan(answers);
	const isLastStep = step === steps.length - 1;

	const createPlan = handleSubmit((values) => {
		const planId = createDraft(currentUser.email, buildPlan(values));
		useAlertStore
			.getState()
			.showSuccess(
				'Draft plan created. Change anything, then send it to your manager.',
			);
		navigate(`/upskill/plans/${planId}`);
	});

	return (
		<>
			<UpskillHeaderComponent title="Skill interview" />
			<ol aria-label="Steps" className="flex flex-wrap gap-2.5">
				{steps.map((item, index) => (
					<li
						key={item.name}
						aria-current={index === step ? 'step' : undefined}
						className={parseClassnames('rounded-full px-5 py-2 text-sm', {
							'bg-accent text-on-accent': index === step,
							'border border-rule': index !== step,
							'text-mute': index > step,
						})}
					>
						{index + 1}. {item.name}
					</li>
				))}
			</ol>
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
				<CardLayoutComponent>
					<form
						noValidate
						onSubmit={(event) => {
							event.preventDefault();
							if (isLastStep) return void createPlan();
							void trigger(steps[step]!.fields).then((isValid) => {
								if (isValid) setStep(step + 1);
							});
						}}
					>
						{step === 0 && (
							<>
								<FormTextInputComponent
									control={control}
									name="currentRole"
									label="Your current role"
								/>
								<FormSelectInputComponent
									control={control}
									name="level"
									label="Your level"
									options={toOptions(skillLevels)}
								/>
							</>
						)}
						{step === 1 && (
							<FormTextInputComponent
								control={control}
								name="skills"
								label="Skills you already have, separated by commas"
							/>
						)}
						{step === 2 && (
							<FormTextInputComponent
								control={control}
								name="goal"
								label="The role or area you are aiming for"
							/>
						)}
						{step === 3 && (
							<>
								<FormTextInputComponent
									control={control}
									name="hoursPerWeek"
									label="Hours you can give each week"
									type="number"
								/>
								<FormSelectInputComponent
									control={control}
									name="rhythm"
									label="How often to check in"
									options={toOptions(rhythms)}
								/>
							</>
						)}
						{isLastStep && (
							<dl className="mb-5 grid grid-cols-[140px_minmax(0,1fr)] gap-3">
								<dt className="text-mute">Current role</dt>
								<dd>
									{answers.currentRole}, {answers.level}
								</dd>
								<dt className="text-mute">Skills</dt>
								<dd>{answers.skills}</dd>
								<dt className="text-mute">Goal</dt>
								<dd>{answers.goal}</dd>
								<dt className="text-mute">Time</dt>
								<dd>
									{answers.hoursPerWeek} hours a week, checking in{' '}
									{answers.rhythm.toLowerCase()}
								</dd>
							</dl>
						)}
						<div className="flex gap-3">
							{step > 0 && (
								<ButtonComponent onClick={() => setStep(step - 1)}>
									Back
								</ButtonComponent>
							)}
							<ButtonComponent type="submit" variant="primary">
								{isLastStep ? 'Create my draft plan' : 'Next'}
							</ButtonComponent>
						</div>
					</form>
				</CardLayoutComponent>
				<CardLayoutComponent variant="accent">
					<div>
						<p>Where your plan is heading</p>
						<h2 className="text-[28px] leading-tight font-normal">
							{preview.title}
						</h2>
					</div>
					<ol className="flex flex-col gap-2">
						{preview.milestones.map((milestone) => (
							<li
								key={milestone.title}
								className="rounded-3xl bg-chip px-5 py-2.5 text-on-chip"
							>
								<span className="text-[13px] opacity-65">
									Week {milestone.week}
								</span>
								<br />
								{milestone.title}
							</li>
						))}
					</ol>
				</CardLayoutComponent>
			</div>
		</>
	);
}
