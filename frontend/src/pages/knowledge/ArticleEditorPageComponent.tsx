import { Link, useNavigate, useParams } from 'react-router';

import { ArticleFormComponent } from '@/components/knowledge/ArticleFormComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { type ArticleStatus } from '@/data/knowledge';
import { canEditArticle } from '@/lib/knowledge';
import { type ArticleValues } from '@/schemas/knowledge.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser, useSession } from '@/store/auth.store';
import { useKnowledgeStore } from '@/store/knowledge.store';

/** One page for a new article and for editing one: the id in the address says which. */
export function ArticleEditorPageComponent() {
	const { articleId } = useParams();
	const navigate = useNavigate();
	const session = useSession();
	const currentUser = useCurrentUser();
	const { articles, createArticle, updateArticle } = useKnowledgeStore();
	const existing = articles.find((article) => article.id === articleId);

	if (articleId && (!existing || !canEditArticle(existing, session))) {
		return (
			<>
				<PageHeaderComponent title="Cannot edit this article" />
				<CardLayoutComponent>
					<p className="text-mute">
						It does not exist, or you may only edit your own articles.
					</p>
					<Link to="/knowledge" className="text-link hover:underline">
						Back to Knowledge
					</Link>
				</CardLayoutComponent>
			</>
		);
	}

	const status: ArticleStatus = existing?.status ?? 'Draft';
	const save = (values: ArticleValues, nextStatus: ArticleStatus) => {
		const id = existing
			? (updateArticle(existing.id, values, nextStatus, currentUser.email),
				existing.id)
			: createArticle(values, nextStatus, currentUser.email);
		useAlertStore
			.getState()
			.showSuccess(
				nextStatus === 'Published' ? 'Article published' : 'Draft saved',
			);
		navigate(`/knowledge/articles/${id}`);
	};

	return (
		<>
			<PageHeaderComponent title={existing ? 'Edit article' : 'New article'}>
				<ButtonLinkComponent
					size="compact"
					to={existing ? `/knowledge/articles/${existing.id}` : '/knowledge'}
				>
					Cancel
				</ButtonLinkComponent>
			</PageHeaderComponent>
			{/* Only the form is narrow: the header spans the page like every other. */}
			<CardLayoutComponent className="mx-auto w-full max-w-3xl">
				<ArticleFormComponent
					key={existing?.id ?? 'new'}
					status={status}
					onSave={save}
					defaultValues={{
						title: existing?.title ?? '',
						category: existing?.category ?? '',
						summary: existing?.summary ?? '',
						tags: existing?.tags ?? [],
						audienceRoleIds: existing?.audienceRoleIds ?? [],
						body: existing?.body ?? '',
					}}
				/>
			</CardLayoutComponent>
		</>
	);
}
