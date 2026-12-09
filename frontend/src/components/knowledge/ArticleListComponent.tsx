import { Link } from 'react-router';

import { type IArticle } from '@/data/knowledge';
import { formatDate } from '@/lib/format';

/** Articles as rows: title and one line, with where it belongs and when it last changed. */
export function ArticleListComponent({
	articles,
	emptyMessage,
}: {
	articles: IArticle[];
	emptyMessage: string;
}) {
	if (!articles.length) return <p className="text-mute">{emptyMessage}</p>;

	return (
		<ul className="flex flex-col gap-2.5">
			{articles.map((article) => (
				<li key={article.id}>
					<Link
						to={`/knowledge/articles/${article.id}`}
						className="flex flex-col gap-1 rounded-[32px] border border-rule bg-panel px-6 py-4 hover:border-ink"
					>
						<span className="flex flex-wrap items-center gap-3">
							<span className="text-lg">{article.title}</span>
							{article.status === 'Draft' && (
								<span className="rounded-full border border-rule px-3 py-0.5 text-[12px] text-mute">
									Draft
								</span>
							)}
						</span>
						{article.summary && (
							<span className="text-[15px] text-mute">{article.summary}</span>
						)}
						<span className="text-[13px] text-mute">
							{article.category} · Updated{' '}
							{formatDate(article.updatedAt.slice(0, 10))}
						</span>
					</Link>
				</li>
			))}
		</ul>
	);
}
