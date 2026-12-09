import { create } from 'zustand';

import {
	dummyArticles,
	dummyCategories,
	type ArticleStatus,
	type IArticle,
	type ICategory,
} from '@/data/knowledge';

export interface IArticleDetails {
	title: string;
	summary: string;
	body: string;
	category: string;
	tags: string[];
	audienceRoleIds: string[];
}

interface IKnowledgeStore {
	articles: IArticle[];
	categories: ICategory[];
	/** Returns the new article's id. */
	createArticle: (
		details: IArticleDetails,
		status: ArticleStatus,
		byEmail: string,
	) => string;
	updateArticle: (
		id: string,
		details: IArticleDetails,
		status: ArticleStatus,
		byEmail: string,
	) => void;
	setStatus: (id: string, status: ArticleStatus, byEmail: string) => void;
}

/** A category typed into a creatable field is kept, so it appears on the page and in the next form. */
function withCategory(categories: ICategory[], name: string) {
	return categories.some((category) => category.name === name)
		? categories
		: [...categories, { name, description: '' }];
}

export const useKnowledgeStore = create<IKnowledgeStore>((set, get) => ({
	articles: dummyArticles,
	categories: dummyCategories,
	createArticle: (details, status, byEmail) => {
		const id = `kb-${Math.max(0, ...get().articles.map((article) => Number(article.id.slice(3)))) + 1}`;
		const now = new Date().toISOString();
		set(({ articles, categories }) => ({
			categories: withCategory(categories, details.category),
			articles: [
				{
					...details,
					id,
					status,
					authorEmail: byEmail,
					updatedByEmail: byEmail,
					createdAt: now,
					updatedAt: now,
				},
				...articles,
			],
		}));
		return id;
	},
	updateArticle: (id, details, status, byEmail) =>
		set(({ articles, categories }) => ({
			categories: withCategory(categories, details.category),
			articles: articles.map((article) =>
				article.id === id
					? {
							...article,
							...details,
							status,
							updatedByEmail: byEmail,
							updatedAt: new Date().toISOString(),
						}
					: article,
			),
		})),
	setStatus: (id, status, byEmail) =>
		set(({ articles }) => ({
			articles: articles.map((article) =>
				article.id === id
					? {
							...article,
							status,
							updatedByEmail: byEmail,
							updatedAt: new Date().toISOString(),
						}
					: article,
			),
		})),
}));
