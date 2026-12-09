import { create } from 'zustand';

import {
	dummyNotices,
	type DiscordMode,
	type IDiscordLink,
	type INotice,
	type NoticeKind,
} from '@/data/help-desk';

interface INoticesStore {
	notices: INotice[];
	/** Linked Discord accounts, by person. Nothing is sent until the server exists. */
	discordLinks: Record<string, IDiscordLink>;
	push: (
		recipientEmail: string,
		notice: { kind: NoticeKind; title: string; detail: string; to: string },
	) => void;
	markAllRead: (email: string) => void;
	linkDiscord: (email: string, username: string, mode: DiscordMode) => void;
	unlinkDiscord: (email: string) => void;
}

export const useNoticesStore = create<INoticesStore>((set) => ({
	notices: dummyNotices,
	discordLinks: {},
	push: (recipientEmail, notice) =>
		set(({ notices }) => ({
			notices: [
				{
					...notice,
					id: crypto.randomUUID(),
					recipientEmail,
					at: new Date().toISOString(),
					isRead: false,
				},
				...notices,
			],
		})),
	markAllRead: (email) =>
		set(({ notices }) => ({
			notices: notices.map((notice) =>
				notice.recipientEmail === email ? { ...notice, isRead: true } : notice,
			),
		})),
	linkDiscord: (email, username, mode) =>
		set(({ discordLinks }) => ({
			discordLinks: { ...discordLinks, [email]: { username, mode } },
		})),
	unlinkDiscord: (email) =>
		set(({ discordLinks }) => {
			const rest = { ...discordLinks };
			delete rest[email];
			return { discordLinks: rest };
		}),
}));
