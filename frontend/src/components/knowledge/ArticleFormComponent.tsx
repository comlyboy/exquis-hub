import { useEffect, useState } from 'react';
import { useWatch } from 'react-hook-form';

import { FormMultiSelectInputComponent } from '@/components/forms/FormMultiSelectInputComponent';
import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { MarkdownComponent } from '@/components/knowledge/MarkdownComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { type ArticleStatus } from '@/data/knowledge';
import { DefinedUserPermissions } from '@/data/permissions';
import { articleSchema, type ArticleValues } from '@/schemas/knowledge.schema';
import { useCanView } from '@/store/auth.store';
import { useKnowledgeStore } from '@/store/knowledge.store';
import { useRolesStore } from '@/store/roles.store';
import { initUseForm } from '@/utils/initUseForm';
import { parseClassnames } from '@/utils/parseClassnames';

interface IArticleFormComponentProps {
	defaultValues: ArticleValues;
	/** Where the article stands now; a new one is a draft until published. */
	status: ArticleStatus;
	onSave: (values: ArticleValues, status: ArticleStatus) => void;
}

/**
 * Write in Markdown, check it in Preview, then save as a draft or publish. Writers without the publish
 * permission can only save drafts; a publisher reviews and publishes them.
 */
export function ArticleFormComponent({
	defaultValues,
	status,
	onSave,
}: IArticleFormComponentProps) {
	const canPublish = useCanView([DefinedUserPermissions.knowledge.publish]);
	const categories = useKnowledgeStore((state) => state.categories);
	const articles = useKnowledgeStore((state) => state.articles);
	const roles = useRolesStore((state) => state.roles);
	const fetchRoles = useRolesStore((state) => state.fetchRoles);
	useEffect(() => {
		void fetchRoles();
	}, [fetchRoles]);
	const [isPreviewing, setIsPreviewing] = useState(false);
	const { control, handleSubmit, formState } = initUseForm<ArticleValues>({
		formSchema: articleSchema,
		defaultValues,
	});
	const body = useWatch({ control, name: 'body' });
	const allTags = [
		...new Set(articles.flatMap((article) => article.tags)),
	].sort();

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => onSave(values, status))}
		>
			<FormTextInputComponent control={control} name="title" label="Title" />
			<FormSelectInputComponent
				control={control}
				name="category"
				label="Category"
				options={categories.map(({ name }) => ({ value: name, label: name }))}
				onCreate={async (name) => ({ value: name, label: name })}
				createLabel={(name) => `Add category "${name}"`}
			/>
			<FormTextInputComponent
				control={control}
				name="summary"
				label="One line summary (optional)"
			/>
			<FormMultiSelectInputComponent
				control={control}
				name="tags"
				label="Tags"
				placeholder="Add tags so people can find it"
				options={allTags.map((tag) => ({ value: tag, label: tag }))}
				onCreate={async (tag) => ({
					value: tag.toLowerCase(),
					label: tag.toLowerCase(),
				})}
				createLabel={(tag) => `Add tag "${tag.toLowerCase()}"`}
			/>
			<FormMultiSelectInputComponent
				control={control}
				name="audienceRoleIds"
				label="Who can read it"
				placeholder="Everyone, or choose roles"
				options={roles.map((role) => ({ value: role.id, label: role.name }))}
			/>

			<div
				role="group"
				aria-label="Write or preview"
				className="mb-3 flex gap-2"
			>
				{(['Write', 'Preview'] as const).map((mode) => (
					<button
						key={mode}
						type="button"
						aria-pressed={(mode === 'Preview') === isPreviewing}
						onClick={() => setIsPreviewing(mode === 'Preview')}
						className={parseClassnames(
							'cursor-pointer rounded-full border px-5 py-2 font-normal',
							{
								'border-invert bg-invert text-on-invert':
									(mode === 'Preview') === isPreviewing,
								'border-rule hover:border-ink':
									(mode === 'Preview') !== isPreviewing,
							},
						)}
					>
						{mode}
					</button>
				))}
			</div>
			{isPreviewing ? (
				<div className="mb-4 min-h-48 rounded-[20px] border border-rule bg-paper p-6">
					{body?.trim() ? (
						<MarkdownComponent>{body}</MarkdownComponent>
					) : (
						<p className="text-mute">Nothing to preview yet.</p>
					)}
				</div>
			) : (
				<FormTextareaInputComponent
					control={control}
					name="body"
					label="Article (Markdown)"
					rows={16}
				/>
			)}
			<p className="mb-5 px-2 text-sm text-mute">
				Use # for headings, - for lists, **bold**, and [text](https://link) for
				links.
			</p>

			<div className="flex flex-wrap gap-3">
				<ButtonComponent
					type="submit"
					variant={canPublish ? 'outline' : 'primary'}
					disabled={!formState.isValid}
				>
					{status === 'Published' && canPublish
						? 'Save and keep published'
						: 'Save draft'}
				</ButtonComponent>
				{canPublish && status !== 'Published' && (
					<ButtonComponent
						variant="primary"
						disabled={!formState.isValid}
						onClick={handleSubmit((values) => onSave(values, 'Published'))}
					>
						Publish
					</ButtonComponent>
				)}
			</div>
		</form>
	);
}
