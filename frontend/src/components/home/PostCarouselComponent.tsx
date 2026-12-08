import { useState } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { PostArtComponent } from '@/components/home/PostArtComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ArrowIcon } from '@/components/ui/icons';
import { type IPost } from '@/data/home';

/** The featured post. It changes only when asked to, never on a timer. */
export function PostCarouselComponent({
	posts,
	onOpen,
}: {
	posts: IPost[];
	onOpen: (post: IPost) => void;
}) {
	const [index, setIndex] = useState(0);
	const post = posts[index];
	if (!post) return null;

	const step = (change: number) =>
		setIndex((index + change + posts.length) % posts.length);
	const arrowClasses =
		'grid size-10 cursor-pointer place-items-center rounded-full bg-chip text-on-chip hover:opacity-85';

	return (
		<section
			aria-roledescription="carousel"
			aria-label="Featured posts"
			className="relative flex min-h-80 flex-col justify-end overflow-hidden rounded-[32px] border border-rule text-chip"
		>
			<PostArtComponent art={post.art} />
			<div
				aria-live="polite"
				className="relative flex max-w-md flex-col items-start gap-3 p-8"
			>
				<h2 className="text-[34px] leading-tight font-normal">{post.title}</h2>
				<p>{post.summary}</p>
				<ButtonComponent variant="primary" onClick={() => onOpen(post)}>
					Know more
				</ButtonComponent>
			</div>
			<div className="relative flex items-center justify-between gap-3 px-8 pb-6">
				<div className="flex gap-2">
					{posts.map((item, position) => (
						<button
							key={item.id}
							type="button"
							aria-label={`Show post: ${item.title}`}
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
						aria-label="Previous post"
						onClick={() => step(-1)}
						className={arrowClasses}
					>
						<ArrowIcon className="size-4 -rotate-135" />
					</button>
					<button
						type="button"
						aria-label="Next post"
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
