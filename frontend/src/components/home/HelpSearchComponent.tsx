import { useState } from 'react';
import { Link } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { SearchIcon } from '@/components/ui/icons';
import { type IGuideline } from '@/data/home';
import { canReadArticle, searchArticles } from '@/lib/knowledge';
import { matchesSearch } from '@/lib/search';
import { useSession } from '@/store/auth.store';
import { useKnowledgeStore } from '@/store/knowledge.store';

const actions = [
	{
		label: 'Raise an IT ticket',
		keywords: 'help support laptop password email vpn',
		to: '/help-desk',
	},
	{ label: 'Request leave', keywords: 'holiday time off sick', to: '/hr' },
	{
		label: 'Claim an expense',
		keywords: 'receipt refund travel money',
		to: '/expenses',
	},
	{
		label: 'Open Upskill',
		keywords: 'training learn course plan check-in',
		to: '/upskill',
	},
];

const resultClasses =
	'cursor-pointer rounded-full border border-rule px-5 py-2.5 text-sm hover:border-ink';

/** One box for "where do I go": actions in each module and the company's guidelines. */
export function HelpSearchComponent({
	guidelines,
	onOpenGuideline,
}: {
	guidelines: IGuideline[];
	onOpenGuideline: (guideline: IGuideline) => void;
}) {
	const [searchTerm, setSearchTerm] = useState('');
	const session = useSession();
	const articles = useKnowledgeStore((state) => state.articles);
	// Articles only once something is typed, so the home page is not a list of everything.
	const matchingArticles = searchTerm.trim()
		? searchArticles(
				articles.filter(
					(article) =>
						article.status === 'Published' && canReadArticle(article, session),
				),
				searchTerm,
			).slice(0, 4)
		: [];
	const matchingActions = actions.filter((action) =>
		matchesSearch(searchTerm, action.label, action.keywords),
	);
	const matchingGuidelines = guidelines.filter((guideline) =>
		matchesSearch(searchTerm, guideline.title, guideline.body, guideline.owner),
	);

	return (
		<CardLayoutComponent className="gap-4">
			<h2 className="text-2xl font-light">How can we help?</h2>
			<label className="flex items-center gap-3 rounded-full border border-rule bg-paper px-5 py-3.5 focus-within:border-ink">
				<SearchIcon className="size-5 shrink-0 text-mute" />
				<input
					type="search"
					aria-label="Search for help"
					placeholder="Try: leave, password, travel"
					value={searchTerm}
					onChange={(event) => setSearchTerm(event.target.value)}
					className="w-full bg-transparent outline-none placeholder:text-mute"
				/>
			</label>
			<ul aria-label="Results" className="flex flex-wrap gap-2.5">
				{matchingActions.map((action) => (
					<li key={action.to}>
						<Link
							to={action.to}
							className={parseClassnames('block', resultClasses)}
						>
							{action.label}
						</Link>
					</li>
				))}
				{matchingGuidelines.map((guideline) => (
					<li key={guideline.id}>
						<button
							type="button"
							onClick={() => onOpenGuideline(guideline)}
							className={resultClasses}
						>
							{guideline.title}
						</button>
					</li>
				))}
				{matchingArticles.map((article) => (
					<li key={article.id}>
						<Link
							to={`/knowledge/articles/${article.id}`}
							className={parseClassnames('block', resultClasses)}
						>
							{article.title}
						</Link>
					</li>
				))}
				{!matchingActions.length &&
					!matchingGuidelines.length &&
					!matchingArticles.length && (
						<li className="text-mute">
							Nothing matches. Raise a ticket and IT will point you there.
						</li>
					)}
			</ul>
		</CardLayoutComponent>
	);
}
