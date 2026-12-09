import { useNavigate, useSearchParams } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { ArticleListComponent } from '@/components/knowledge/ArticleListComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { canReadArticle, searchArticles } from '@/lib/knowledge';
import { useCanView, useSession } from '@/store/auth.store';
import { useKnowledgeStore } from '@/store/knowledge.store';

export function KnowledgePageComponent() {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const session = useSession();
	const canWrite = useCanView([DefinedUserPermissions.knowledge.add]);
	const { articles, categories } = useKnowledgeStore();
	const searchTerm = searchParams.get('q') ?? '';
	const category = searchParams.get('category');

	const readable = articles.filter((article) =>
		canReadArticle(article, session),
	);
	const published = readable.filter(
		(article) => article.status === 'Published',
	);
	const myDrafts = readable.filter(
		(article) =>
			article.status === 'Draft' && article.authorEmail === session?.email,
	);
	const update = (changes: Record<string, string | null>) => {
		const next = new URLSearchParams(searchParams);
		for (const [key, value] of Object.entries(changes)) {
			if (value) next.set(key, value);
			else next.delete(key);
		}
		setSearchParams(next, { replace: true });
	};

	const results = searchTerm
		? searchArticles(published, searchTerm)
		: category
			? published.filter((article) => article.category === category)
			: [];
	const isBrowsing = !!searchTerm || !!category;
	const recent = [...published]
		.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
		.slice(0, 5);

	return (
		<>
			<PageHeaderComponent
				title="Knowledge"
				actionLabel={canWrite ? 'New article' : undefined}
				onAction={() => navigate('/knowledge/new')}
			>
				<SearchBarComponent
					label="Search articles"
					value={searchTerm}
					onChange={(value) => update({ q: value })}
				/>
			</PageHeaderComponent>

			<div
				role="group"
				aria-label="Categories"
				className="flex flex-wrap gap-2.5"
			>
				<button
					type="button"
					aria-pressed={!category}
					onClick={() => update({ category: null })}
					className={parseClassnames(
						'cursor-pointer rounded-full border px-5 py-2.5 font-normal',
						{
							'border-invert bg-invert text-on-invert': !category,
							'border-rule hover:border-ink': !!category,
						},
					)}
				>
					All
				</button>
				{categories.map((item) => (
					<button
						key={item.name}
						type="button"
						aria-pressed={category === item.name}
						onClick={() => update({ category: item.name })}
						className={parseClassnames(
							'cursor-pointer rounded-full border px-5 py-2.5 font-normal',
							{
								'border-invert bg-invert text-on-invert':
									category === item.name,
								'border-rule hover:border-ink': category !== item.name,
							},
						)}
					>
						{item.name}
					</button>
				))}
			</div>

			{isBrowsing ? (
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">
						{searchTerm ? `Results for "${searchTerm}"` : category}
					</h2>
					<ArticleListComponent
						articles={results}
						emptyMessage={
							searchTerm
								? 'Nothing matches. Try fewer or different words, or raise a ticket.'
								: 'No articles in this category yet.'
						}
					/>
				</CardLayoutComponent>
			) : (
				<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
					<CardLayoutComponent>
						<h2 className="text-2xl font-light">Recently updated</h2>
						<ArticleListComponent
							articles={recent}
							emptyMessage="No articles yet."
						/>
					</CardLayoutComponent>
					<div className="flex min-w-0 flex-col gap-5">
						<CardLayoutComponent>
							<h2 className="text-2xl font-light">Browse by topic</h2>
							<ul className="flex flex-col divide-y divide-rule">
								{categories.map((item) => (
									<li key={item.name}>
										<button
											type="button"
											onClick={() => update({ category: item.name })}
											className="flex w-full cursor-pointer flex-col py-3 text-left hover:text-link"
										>
											<span className="text-[17px]">{item.name}</span>
											{item.description && (
												<span className="text-[13px] text-mute">
													{item.description}
												</span>
											)}
										</button>
									</li>
								))}
							</ul>
						</CardLayoutComponent>
						{canWrite && (
							<CardLayoutComponent>
								<h2 className="text-2xl font-light">My drafts</h2>
								<ArticleListComponent
									articles={myDrafts}
									emptyMessage="No drafts. Start a new article."
								/>
							</CardLayoutComponent>
						)}
					</div>
				</div>
			)}
		</>
	);
}
