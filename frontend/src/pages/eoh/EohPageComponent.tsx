import { useEffect, useState } from 'react';

import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { StatComponent } from '@/components/ui/StatComponent';
import { getResume, saveResume } from '@/database/drafts.db';
import { initUseForm } from '@/hooks/initUseForm';
import { analyseMatch, type IMatchResult } from '@/lib/eoh';
import { eohSchema, type EohValues } from '@/schemas/help-desk.schema';
import { useCurrentUser } from '@/store/auth.store';

function WordListComponent({
	title,
	words,
}: {
	title: string;
	words: string[];
}) {
	return (
		<div className="flex flex-col gap-2">
			<h3 className="text-sm text-mute">{title}</h3>
			{words.length ? (
				<ul className="flex flex-wrap gap-2">
					{words.map((word) => (
						<li
							key={word}
							className="rounded-full border border-rule px-4 py-1.5 text-sm"
						>
							{word}
						</li>
					))}
				</ul>
			) : (
				<p className="text-mute">None.</p>
			)}
		</div>
	);
}

export function EohPageComponent() {
	const currentUser = useCurrentUser();
	const [result, setResult] = useState<IMatchResult | null>(null);
	const { control, handleSubmit, formState, setValue } = initUseForm<EohValues>(
		{
			formSchema: eohSchema,
			defaultValues: { jobTitle: '', resume: '', description: '' },
		},
	);

	// The resume you used last time is already here.
	useEffect(() => {
		getResume(currentUser.email)
			.then((resume) => {
				if (resume) setValue('resume', resume, { shouldValidate: true });
			})
			.catch((error) => console.warn('Saved resume not read', error));
	}, [currentUser.email, setValue]);

	return (
		<>
			<PageHeaderComponent title="EOH" />
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
				<CardLayoutComponent>
					<p className="text-mute">
						Exquis Opportunity Hub. Paste your resume and a job description to
						see how well they fit.
					</p>
					<form
						noValidate
						onSubmit={handleSubmit(({ resume, description }) => {
							setResult(analyseMatch(resume, description));
							saveResume(currentUser.email, resume).catch((error) =>
								console.warn('Resume not saved', error),
							);
						})}
					>
						<FormTextInputComponent
							control={control}
							name="jobTitle"
							label="Job title (optional)"
						/>
						<FormTextareaInputComponent
							control={control}
							name="resume"
							label="Your resume"
							rows={9}
						/>
						<FormTextareaInputComponent
							control={control}
							name="description"
							label="Job description"
							rows={9}
						/>
						<SubmitButtonComponent
							textContent="Analyse"
							isDisabled={!formState.isValid}
						/>
					</form>
				</CardLayoutComponent>
				<CardLayoutComponent variant={result ? 'accent' : 'panel'}>
					{result ? (
						<>
							<StatComponent
								label={result.verdict}
								value={result.score}
								unit="%"
							/>
							<div
								role="img"
								aria-label={`${result.score} percent match`}
								className="h-3 overflow-hidden rounded-full bg-deep/40"
							>
								<div
									className="h-full rounded-full bg-on-accent"
									style={{ width: `${result.score}%` }}
								/>
							</div>
							<WordListComponent
								title="Found in your resume"
								words={result.matched}
							/>
							<WordListComponent
								title="Missing from your resume"
								words={result.missing}
							/>
							{result.advice.length > 0 && (
								<ul className="flex list-disc flex-col gap-1.5 pl-5">
									{result.advice.map((line) => (
										<li key={line}>{line}</li>
									))}
								</ul>
							)}
						</>
					) : (
						<p className="text-mute">Your result appears here.</p>
					)}
				</CardLayoutComponent>
			</div>
		</>
	);
}
