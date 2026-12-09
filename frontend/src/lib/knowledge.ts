import { type IArticle } from '@/data/knowledge';
import { DefinedUserPermissions } from '@/data/permissions';
import { hasPermission, type ISession } from '@/store/auth.store';

const { knowledge } = DefinedUserPermissions;

/**
 * Who may read an article. A draft is for its author and for publishers; a published article is for the roles it
 * names (everyone when it names none). Owners and publishers see everything.
 */
export function canReadArticle(article: IArticle, session: ISession | null) {
	if (!session) return false;
	if (session.isOwner || hasPermission(session, [knowledge.publish]))
		return true;
	if (article.status === 'Draft') return article.authorEmail === session.email;
	return (
		article.audienceRoleIds.length === 0 ||
		article.audienceRoleIds.some((roleId) => session.roleIds.includes(roleId))
	);
}

/** Writers edit their own drafts and articles; publishers edit any. */
export function canEditArticle(article: IArticle, session: ISession | null) {
	if (!session || !hasPermission(session, [knowledge.add])) return false;
	return (
		session.isOwner ||
		hasPermission(session, [knowledge.publish]) ||
		article.authorEmail === session.email
	);
}

/** Words that say nothing about the topic, ignored when matching a sentence such as a ticket title. */
const fillerWords = new Set(
	'the and for with not can cant cannot how why what when where who this that from have has are was were will would should could does doesnt dont isnt wont working work need needs help please issue problem error'.split(
		' ',
	),
);

/** How well an article matches what was typed. Zero means no match. Title counts most, then tags, summary, body. */
export function articleScore(
	article: IArticle,
	searchTerm: string,
	match: 'all' | 'any' = 'all',
) {
	const typedWords = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
	const terms =
		match === 'any'
			? typedWords.filter((word) => word.length > 2 && !fillerWords.has(word))
			: typedWords;
	if (!terms.length) return 0;
	let score = 0;
	for (const term of terms) {
		let termScore = 0;
		if (article.title.toLowerCase().includes(term)) termScore += 10;
		if (article.tags.some((tag) => tag.toLowerCase().includes(term)))
			termScore += 6;
		if (article.category.toLowerCase().includes(term)) termScore += 3;
		if (article.summary.toLowerCase().includes(term)) termScore += 4;
		if (article.body.toLowerCase().includes(term)) termScore += 1;
		// 'all': every word typed has to match somewhere. 'any': words that match add up, the rest are ignored.
		if (!termScore && match === 'all') return 0;
		score += termScore;
	}
	return score;
}

/** The articles that match, best first. */
export function searchArticles(
	articles: IArticle[],
	searchTerm: string,
	match: 'all' | 'any' = 'all',
) {
	return articles
		.map((article) => ({
			article,
			score: articleScore(article, searchTerm, match),
		}))
		.filter(({ score }) => score > 0)
		.sort(
			(a, b) =>
				b.score - a.score ||
				b.article.updatedAt.localeCompare(a.article.updatedAt),
		)
		.map(({ article }) => article);
}

/** About a minute of reading per 200 words. */
export function readingMinutes(body: string) {
	return Math.max(1, Math.round(body.trim().split(/\s+/).length / 200));
}
