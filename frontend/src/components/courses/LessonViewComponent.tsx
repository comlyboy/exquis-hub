import { useState } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { type IQuiz } from '@/data/courses';
import { notifyNotConnected } from '@/lib/not-connected';

interface ILessonViewComponentProps {
	title: string;
	quiz?: IQuiz;
	isComplete: boolean;
	onComplete: () => void;
}

/** One lesson. Give it a `key` per lesson so the quiz answer resets. */
export function LessonViewComponent({
	title,
	quiz,
	isComplete,
	onComplete,
}: ILessonViewComponentProps) {
	const [answer, setAnswer] = useState<number | null>(null);

	return (
		<>
			<div className="flex h-80 flex-col items-center justify-center gap-3.5 bg-contrast text-on-contrast">
				<button
					type="button"
					aria-label="Play lesson video"
					onClick={() => notifyNotConnected('Video playback')}
					className="grid size-16 cursor-pointer place-items-center rounded-full bg-brand"
				>
					<svg
						aria-hidden="true"
						viewBox="0 0 24 24"
						fill="currentColor"
						className="size-6"
					>
						<path d="M8 5v14l11-7z" />
					</svg>
				</button>
				<span>Lesson video</span>
			</div>
			<div className="flex flex-col items-start gap-3 border border-t-0 border-rule bg-panel p-6">
				<h2 className="text-2xl font-semibold">{title}</h2>
				<p className="text-mute">The lesson notes will appear here.</p>
				{quiz && (
					<fieldset className="w-full">
						<legend className="pt-2 pb-3 font-bold">
							Quick check: {quiz.question}
						</legend>
						<div className="flex flex-col gap-2">
							{quiz.options.map((option, index) => (
								<button
									key={option}
									type="button"
									aria-pressed={answer === index}
									onClick={() => setAnswer(index)}
									className={parseClassnames(
										'cursor-pointer rounded-[3px] border px-4 py-3 text-left',
										{
											'border-brand bg-brand-soft': answer === index,
											'border-edge': answer !== index,
										},
									)}
								>
									{option}
								</button>
							))}
						</div>
						<p role="status" className="min-h-6 pt-2 font-bold">
							{answer === null
								? ''
								: answer === quiz.correctOption
									? 'Correct.'
									: 'Not quite.'}
						</p>
					</fieldset>
				)}
				<ButtonComponent
					variant="primary"
					disabled={isComplete}
					onClick={onComplete}
				>
					{isComplete ? 'Lesson completed' : 'Mark lesson complete'}
				</ButtonComponent>
			</div>
		</>
	);
}
