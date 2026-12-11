import { useState } from 'react';

import { ArtworkComponent } from '@/components/home/ArtworkComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { ArrowIcon } from '@/components/ui/icons';
import { type INewsItem } from '@/data/news';
import { parseClassnames } from '@/utils/parseClassnames';

/** The featured news. It changes only when asked to, never on a timer. */
export function NewsCarouselComponent({ news }: { news: INewsItem[] }) {
	const [index, setIndex] = useState(0);
	const story = news[index];
	if (!story) return null;

	const step = (change: number) =>
		setIndex((index + change + news.length) % news.length);
	const arrowClasses =
		'grid size-10 cursor-pointer place-items-center rounded-full bg-chip text-on-chip hover:opacity-85';

	return (
		<section
			aria-roledescription="carousel"
			aria-label="Featured news"
			className="relative flex min-h-80 flex-col justify-end overflow-hidden rounded-[20px] border border-rule text-chip"
		>
			<ArtworkComponent art={story.art} />
			<div
				aria-live="polite"
				className="relative flex max-w-md flex-col items-start gap-3 p-8"
			>
				<p className="rounded-full bg-chip px-3 py-0.5 text-[12px] font-medium tracking-wide text-on-chip uppercase">
					{story.category}
				</p>
				<h2
					title={story.title}
					className="line-clamp-2 text-[34px] leading-tight font-normal"
				>
					{story.title}
				</h2>
				<p>{story.summary}</p>
				<ButtonLinkComponent variant="primary" to={`/news/${story.id}`}>
					Read the story
				</ButtonLinkComponent>
			</div>
			<div className="relative flex items-center justify-between gap-3 px-8 pb-6">
				<div className="flex gap-2">
					{news.map((item, position) => (
						<button
							key={item.id}
							type="button"
							aria-label={`Show news: ${item.title}`}
							aria-current={position === index}
							onClick={() => setIndex(position)}
							className={parseClassnames(
								'h-2.5 cursor-pointer rounded-full transition-all',
								{
									'w-7 bg-chip': position === index,
									'w-2.5 bg-chip/50': position !== index,
								},
							)}
						/>
					))}
				</div>
				<div className="flex gap-2">
					<button
						type="button"
						aria-label="Previous story"
						onClick={() => step(-1)}
						className={arrowClasses}
					>
						<ArrowIcon className="size-4 -rotate-135" />
					</button>
					<button
						type="button"
						aria-label="Next story"
						onClick={() => step(1)}
						className={arrowClasses}
					>
						<ArrowIcon className="size-4 rotate-45" />
					</button>
				</div>
			</div>
		</section>
	);
}
