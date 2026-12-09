import { Link, useParams } from 'react-router';

import { ReadingPageLayoutComponent } from '@/components/home/ReadingPageLayoutComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { dummyPosts } from '@/data/home';
import { formatDate } from '@/lib/format';

/** One post, on its own page, at `/posts/<id>`. */
export function PostPageComponent() {
	const { postId } = useParams();
	const post = dummyPosts.find((item) => item.id === postId);

	if (!post) {
		return (
			<>
				<PageHeaderComponent title="Post not found" />
				<CardLayoutComponent>
					<p className="text-mute">This post does not exist.</p>
					<Link to="/" className="text-link hover:underline">
						Back to Home
					</Link>
				</CardLayoutComponent>
			</>
		);
	}

	return (
		<ReadingPageLayoutComponent
			title={post.title}
			byline={`${post.author}, ${formatDate(post.date)}`}
			art={post.art}
			body={post.body}
			moreTitle="More posts"
			more={dummyPosts
				.filter((item) => item.id !== post.id)
				.map((item) => ({
					to: `/posts/${item.id}`,
					title: item.title,
					detail: `${item.author} · ${formatDate(item.date)}`,
				}))}
		/>
	);
}
