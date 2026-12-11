import { Link } from 'react-router';

import { ArtworkComponent } from '@/components/home/ArtworkComponent';
import { type INewsItem } from '@/data/news';
import { formatDate } from '@/lib/format';

/** One story in the news feed: a picture, the category and date, the headline and the standfirst. */
export function NewsCardComponent({ story }: { story: INewsItem }) {
	return (
		<Link
			to={`/news/${story.id}`}
			className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-rule bg-panel hover:border-ink"
		>
			<div className="relative h-36 shrink-0 overflow-hidden">
				<ArtworkComponent art={story.art} />
			</div>
			<div className="flex flex-1 flex-col gap-2 p-6">
				<p className="flex flex-wrap items-center gap-x-3 text-[13px] text-mute">
					<span className="font-medium tracking-wide text-link uppercase">
						{story.category}
					</span>
					<time dateTime={story.date}>{formatDate(story.date)}</time>
				</p>
				<h2 className="text-[22px] leading-snug font-normal group-hover:underline">
					{story.title}
				</h2>
				<p className="text-[15px] text-mute">{story.summary}</p>
				<p className="mt-auto pt-2 text-[13px] text-mute">By {story.author}</p>
			</div>
		</Link>
	);
}
