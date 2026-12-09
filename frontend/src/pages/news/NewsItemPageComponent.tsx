import { Link, useParams } from 'react-router';

import { ReadingPageLayoutComponent } from '@/components/home/ReadingPageLayoutComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { dummyNews } from '@/data/news';
import { formatDate } from '@/lib/format';

/** One news story, on its own page, at `/news/<id>`. */
export function NewsItemPageComponent() {
	const { newsId } = useParams();
	const story = dummyNews.find((item) => item.id === newsId);

	if (!story) {
		return (
			<>
				<PageHeaderComponent title="Story not found" />
				<CardLayoutComponent>
					<p className="text-mute">This news story does not exist.</p>
					<Link to="/news" className="text-link hover:underline">
						Back to News
					</Link>
				</CardLayoutComponent>
			</>
		);
	}

	return (
		<ReadingPageLayoutComponent
			title={story.title}
			backTo="/news"
			kicker={story.category}
			byline={`${story.author}, ${formatDate(story.date)}`}
			art={story.art}
			body={story.body}
			moreTitle="More news"
			more={[...dummyNews]
				.sort((a, b) => b.date.localeCompare(a.date))
				.filter((item) => item.id !== story.id)
				.slice(0, 5)
				.map((item) => ({
					to: `/news/${item.id}`,
					title: item.title,
					detail: `${item.category} · ${formatDate(item.date)}`,
				}))}
		/>
	);
}
