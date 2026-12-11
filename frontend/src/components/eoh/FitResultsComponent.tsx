import { useState } from 'react';

import { AvatarComponent } from '@/components/ui/AvatarComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { type IJobMatch, type IPersonFit } from '@/data/eoh';
import { parseClassnames } from '@/utils/parseClassnames';

function WordListComponent({
	title,
	words,
}: {
	title: string;
	words: string[];
}) {
	return (
		<div className="flex flex-col gap-1.5">
			<h4 className="text-sm text-mute">{title}</h4>
			{words.length ? (
				<ul className="flex flex-wrap gap-1.5">
					{words.map((word) => (
						<li
							key={word}
							className="rounded-full border border-rule px-3 py-1 text-sm"
						>
							{word}
						</li>
					))}
				</ul>
			) : (
				<p className="text-sm text-mute">None.</p>
			)}
		</div>
	);
}

interface IFitResultsComponentProps {
	check: IJobMatch;
	/** Shows a person's name and what they do, from their email. */
	describePerson: (email: string) => { name: string; headline: string };
}

/** Everyone checked against one job, best fit first. Pick a person to see the words behind their score. */
export function FitResultsComponent({
	check,
	describePerson,
}: IFitResultsComponentProps) {
	const [pickedEmail, setPickedEmail] = useState<string | null>(null);
	const picked: IPersonFit | undefined =
		check.results.find((result) => result.email === pickedEmail) ??
		check.results[0];

	return (
		<CardLayoutComponent className="gap-3 p-5">
			<div>
				<h2 className="text-xl font-light">
					{check.jobTitle || 'Untitled job'}
				</h2>
				<p className="text-sm text-mute">
					Checked against {check.results.length}{' '}
					{check.results.length === 1 ? 'resume' : 'resumes'}, best fit first.
				</p>
			</div>
			<ul className="flex flex-col gap-2">
				{check.results.map((result) => {
					const person = describePerson(result.email);
					const isPicked = result.email === picked?.email;
					return (
						<li key={result.email}>
							<button
								type="button"
								aria-pressed={isPicked}
								onClick={() => setPickedEmail(result.email)}
								className={parseClassnames(
									'flex w-full cursor-pointer items-center gap-3 rounded-[16px] border px-4 py-3 text-left',
									{
										'border-ink bg-rule/40': isPicked,
										'border-rule hover:border-ink': !isPicked,
									},
								)}
							>
								<AvatarComponent name={person.name} />
								<span className="min-w-0 flex-1">
									<span className="block truncate font-medium">
										{person.name}
									</span>
									<span className="block truncate text-sm opacity-70">
										{person.headline || 'No headline'}
									</span>
									<span
										role="img"
										aria-label={`${result.score} percent match`}
										className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-rule/60"
									>
										<span
											className="block h-full rounded-full bg-accent"
											style={{ width: `${result.score}%` }}
										/>
									</span>
								</span>
								<span className="shrink-0 text-right">
									<span className="block text-xl font-light">
										{result.score}%
									</span>
									<span className="block text-xs opacity-70">
										{result.verdict}
									</span>
								</span>
							</button>
						</li>
					);
				})}
			</ul>
			{picked && (
				<div className="flex flex-col gap-3 border-t border-rule pt-3">
					<h3 className="font-medium">
						{describePerson(picked.email).name}: the words behind {picked.score}
						%
					</h3>
					<WordListComponent title="In the resume" words={picked.matched} />
					<WordListComponent title="Not in the resume" words={picked.missing} />
					{picked.advice.length > 0 && (
						<ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-mute">
							{picked.advice.map((line) => (
								<li key={line}>{line}</li>
							))}
						</ul>
					)}
				</div>
			)}
		</CardLayoutComponent>
	);
}
