import { useEffect } from 'react';
import { Link, useParams } from 'react-router';

import { MarkdownComponent } from '@/components/knowledge/MarkdownComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { formatDate } from '@/lib/format';
import {
	canEditArticle,
	canReadArticle,
	readingMinutes,
} from '@/lib/knowledge';
import { useAlertStore } from '@/store/alert.store';
import { useCanView, useCurrentUser, useSession } from '@/store/auth.store';
import { useKnowledgeStore } from '@/store/knowledge.store';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';

export function ArticlePageComponent() {
	const { articleId } = useParams();
	const session = useSession();
	const currentUser = useCurrentUser();
	const canPublish = useCanView([DefinedUserPermissions.knowledge.publish]);
	const articles = useKnowledgeStore((state) => state.articles);
	const setStatus = useKnowledgeStore((state) => state.setStatus);
	const roles = useRolesStore((state) => state.roles);
	const fetchRoles = useRolesStore((state) => state.fetchRoles);
	useEffect(() => {
		void fetchRoles();
	}, [fetchRoles]);
	const users = useUsersStore((state) => state.users);
	const article = articles.find((item) => item.id === articleId);

	// An article you may not read looks the same as one that does not exist.
	if (!article || !canReadArticle(article, session)) {
		return (
			<>
				<PageHeaderComponent title="Article not found" />
				<CardLayoutComponent>
					<p className="text-mute">
						This article does not exist, or it is not meant for you.
					</p>
					<Link to="/knowledge" className="text-link hover:underline">
						Back to Knowledge
					</Link>
				</CardLayoutComponent>
			</>
		);
	}

	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;
	const audience = article.audienceRoleIds.length
		? article.audienceRoleIds
				.map(
					(roleId) => roles.find((role) => role.id === roleId)?.name ?? roleId,
				)
				.join(', ')
		: 'Everyone';

	return (
		<>
			<PageHeaderComponent title={article.title}>
				<ButtonLinkComponent to="/knowledge" size="compact">
					Back
				</ButtonLinkComponent>
				{canEditArticle(article, session) && (
					<ButtonLinkComponent
						to={`/knowledge/articles/${article.id}/edit`}
						size="compact"
					>
						Edit
					</ButtonLinkComponent>
				)}
				{canPublish && (
					<ButtonComponent
						size="compact"
						variant={article.status === 'Draft' ? 'primary' : 'outline'}
						onClick={() => {
							const next = article.status === 'Draft' ? 'Published' : 'Draft';
							setStatus(article.id, next, currentUser.email);
							useAlertStore
								.getState()
								.showSuccess(
									next === 'Published'
										? 'Article published'
										: 'Moved back to draft',
								);
						}}
					>
						{article.status === 'Draft' ? 'Publish' : 'Unpublish'}
					</ButtonComponent>
				)}
			</PageHeaderComponent>
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
				<CardLayoutComponent>
					{article.status === 'Draft' && (
						<p className="rounded-full border border-rule px-4 py-1.5 text-sm text-mute">
							Draft. Only you and publishers can see it.
						</p>
					)}
					{article.summary && (
						<p className="text-lg text-mute">{article.summary}</p>
					)}
					<MarkdownComponent>{article.body}</MarkdownComponent>
				</CardLayoutComponent>
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">About this article</h2>
					<dl className="flex flex-col gap-3">
						<div>
							<dt className="text-sm text-mute">Category</dt>
							<dd>
								<Link
									to={`/knowledge?category=${encodeURIComponent(article.category)}`}
									className="text-link hover:underline"
								>
									{article.category}
								</Link>
							</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Who can read it</dt>
							<dd>{audience}</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Last updated</dt>
							<dd>
								{formatDate(article.updatedAt.slice(0, 10))} by{' '}
								{nameOf(article.updatedByEmail)}
							</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Reading time</dt>
							<dd>{readingMinutes(article.body)} min</dd>
						</div>
					</dl>
					{article.tags.length > 0 && (
						<ul aria-label="Tags" className="flex flex-wrap gap-2">
							{article.tags.map((tag) => (
								<li key={tag}>
									<Link
										to={`/knowledge?q=${encodeURIComponent(tag)}`}
										className="block rounded-full border border-rule px-3 py-1 text-sm hover:border-ink"
									>
										{tag}
									</Link>
								</li>
							))}
						</ul>
					)}
				</CardLayoutComponent>
			</div>
		</>
	);
}
