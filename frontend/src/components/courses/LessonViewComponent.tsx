import { useState } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PlayIcon } from '@/components/ui/icons';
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
		<CardLayoutComponent>
			<div className="flex h-72 flex-col items-center justify-center gap-4 rounded-3xl bg-paper">
				<button
					type="button"
					aria-label="Play lesson video"
					onClick={() => notifyNotConnected('Video playback')}
					className="grid size-20 cursor-pointer place-items-center rounded-full bg-accent text-on-accent"
				>
					<PlayIcon className="size-7" />
				</button>
				<span className="text-mute">Lesson video</span>
			</div>
			<h2 className="text-3xl font-light">{title}</h2>
			<p className="text-mute">The lesson notes will appear here.</p>
			{quiz && (
				<fieldset>
					<legend className="pb-3 text-lg">Quick check: {quiz.question}</legend>
					<div className="flex flex-col gap-2.5">
						{quiz.options.map((option, index) => (
							<button
								key={option}
								type="button"
								aria-pressed={answer === index}
								onClick={() => setAnswer(index)}
								className={parseClassnames(
									'cursor-pointer rounded-full border px-6 py-3.5 text-left',
									{
										'border-invert bg-invert text-on-invert': answer === index,
										'border-rule hover:border-ink': answer !== index,
									},
								)}
							>
								{option}
							</button>
						))}
					</div>
					<p role="status" className="min-h-6 pt-3 font-medium">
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
				className="self-start"
			>
				{isComplete ? 'Lesson completed' : 'Mark lesson complete'}
			</ButtonComponent>
		</CardLayoutComponent>
	);
}
