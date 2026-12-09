import { Link, useSearchParams } from 'react-router';

import { ArtworkComponent } from '@/components/home/ArtworkComponent';
import { NewsCardComponent } from '@/components/news/NewsCardComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { dummyNews, newsCategories } from '@/data/news';
import { formatDate } from '@/lib/format';
import { parseClassnames } from '@/utils/parseClassnames';

/** The company newsroom: announcements and updates, newest first, with the latest story featured. */
export function NewsPageComponent() {
	const [searchParams] = useSearchParams();
	const category = searchParams.get('category');
	const stories = [...dummyNews]
		.sort((a, b) => b.date.localeCompare(a.date))
		.filter((story) => !category || story.category === category);
	const [featured, ...rest] = stories;

	const pill = (active: boolean) =>
		parseClassnames('rounded-full border px-5 py-2.5 font-normal', {
			'border-invert bg-invert text-on-invert': active,
			'border-rule hover:border-ink': !active,
		});

	return (
		<>
			<PageHeaderComponent title="News" />
			<p className="-mt-3 max-w-2xl text-mute">
				Announcements and updates from across the company.
			</p>

			<nav aria-label="News categories" className="flex flex-wrap gap-2.5">
				<Link
					to="/news"
					aria-current={!category ? 'page' : undefined}
					className={pill(!category)}
				>
					All news
				</Link>
				{newsCategories.map((item) => (
					<Link
						key={item}
						to={`/news?category=${encodeURIComponent(item)}`}
						aria-current={category === item ? 'page' : undefined}
						className={pill(category === item)}
					>
						{item}
					</Link>
				))}
			</nav>

			{!featured ? (
				<p className="text-mute">No news in this category yet.</p>
			) : (
				<>
					<article className="relative flex min-h-96 flex-col justify-end overflow-hidden rounded-[32px] border border-rule text-chip">
						<ArtworkComponent art={featured.art} />
						<div className="relative flex max-w-2xl flex-col items-start gap-3 p-8 sm:p-10">
							<p className="rounded-full bg-chip px-3 py-0.5 text-[12px] font-medium tracking-wide text-on-chip uppercase">
								{featured.category}
							</p>
							<h2 className="text-[clamp(28px,4vw,44px)] leading-tight font-normal">
								{featured.title}
							</h2>
							<p className="text-lg">{featured.summary}</p>
							<p className="text-sm opacity-80">
								{featured.author} ·{' '}
								<time dateTime={featured.date}>
									{formatDate(featured.date)}
								</time>
							</p>
							<ButtonLinkComponent
								variant="primary"
								to={`/news/${featured.id}`}
							>
								Read the story
							</ButtonLinkComponent>
						</div>
					</article>

					{rest.length > 0 && (
						<section aria-label="Earlier news" className="flex flex-col gap-4">
							<h2 className="text-2xl font-light">Earlier</h2>
							<div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
								{rest.map((story) => (
									<NewsCardComponent key={story.id} story={story} />
								))}
							</div>
						</section>
					)}
				</>
			)}
		</>
	);
}
