import { create } from 'zustand';

import { dummyChatList, maxChatMembers, type IChat } from '@/data/help-desk';
import { useNoticesStore } from '@/store/notices.store';
import { useUsersStore } from '@/store/users.store';

interface IChatStore {
	chats: IChat[];
	/** Opens the existing one to one chat, or starts it. Returns its id. */
	startDirect: (myEmail: string, otherEmail: string) => string;
	createGroup: (
		myEmail: string,
		name: string,
		memberEmails: string[],
	) => string;
	sendMessage: (chatId: string, senderEmail: string, text: string) => void;
	markRead: (chatId: string, email: string) => void;
	/** Any member can add people. Returns false when the group would pass 50. */
	addMembers: (chatId: string, emails: string[]) => boolean;
	/** Only the person who created the group can remove others. Returns whether it happened. */
	removeMember: (
		chatId: string,
		byEmail: string,
		targetEmail: string,
	) => boolean;
	/** Leaving as the creator passes the group to the next member. */
	leave: (chatId: string, email: string) => void;
}

const nameOf = (email: string) =>
	useUsersStore.getState().users.find((user) => user.email === email)?.name ??
	email;

export const useChatStore = create<IChatStore>((set, get) => ({
	chats: dummyChatList,
	startDirect: (myEmail, otherEmail) => {
		const existing = get().chats.find(
			(chat) =>
				chat.kind === 'direct' &&
				chat.memberEmails.includes(myEmail) &&
				chat.memberEmails.includes(otherEmail),
		);
		if (existing) return existing.id;
		const id = crypto.randomUUID();
		set(({ chats }) => ({
			chats: [
				...chats,
				{
					id,
					kind: 'direct',
					creatorEmail: myEmail,
					memberEmails: [myEmail, otherEmail],
					messages: [],
					readCounts: {},
				},
			],
		}));
		return id;
	},
	createGroup: (myEmail, name, memberEmails) => {
		const id = crypto.randomUUID();
		set(({ chats }) => ({
			chats: [
				...chats,
				{
					id,
					kind: 'group',
					name,
					creatorEmail: myEmail,
					memberEmails: [myEmail, ...memberEmails.slice(0, maxChatMembers - 1)],
					messages: [],
					readCounts: {},
				},
			],
		}));
		return id;
	},
	sendMessage: (chatId, senderEmail, text) => {
		const chat = get().chats.find((item) => item.id === chatId);
		if (!chat) return;
		set(({ chats }) => ({
			chats: chats.map((item) =>
				item.id === chatId
					? {
							...item,
							messages: [
								...item.messages,
								{
									id: crypto.randomUUID(),
									senderEmail,
									text,
									at: new Date().toISOString(),
								},
							],
							readCounts: {
								...item.readCounts,
								[senderEmail]: item.messages.length + 1,
							},
						}
					: item,
			),
		}));
		const title = chat.kind === 'group' ? chat.name : nameOf(senderEmail);
		for (const email of chat.memberEmails.filter(
			(email) => email !== senderEmail,
		)) {
			useNoticesStore.getState().push(email, {
				kind: 'chat',
				title: `New message from ${nameOf(senderEmail)}`,
				detail: `${title}: ${text.slice(0, 60)}`,
				to: `/help-desk/chat?chat=${chatId}`,
			});
		}
	},
	markRead: (chatId, email) =>
		set(({ chats }) => ({
			chats: chats.map((chat) =>
				chat.id === chatId && chat.readCounts[email] !== chat.messages.length
					? {
							...chat,
							readCounts: { ...chat.readCounts, [email]: chat.messages.length },
						}
					: chat,
			),
		})),
	addMembers: (chatId, emails) => {
		const chat = get().chats.find((item) => item.id === chatId);
		if (!chat || chat.kind !== 'group') return false;
		const additions = emails.filter(
			(email) => !chat.memberEmails.includes(email),
		);
		if (chat.memberEmails.length + additions.length > maxChatMembers)
			return false;
		set(({ chats }) => ({
			chats: chats.map((item) =>
				item.id === chatId
					? { ...item, memberEmails: [...item.memberEmails, ...additions] }
					: item,
			),
		}));
		return true;
	},
	removeMember: (chatId, byEmail, targetEmail) => {
		const chat = get().chats.find((item) => item.id === chatId);
		if (
			!chat ||
			chat.kind !== 'group' ||
			chat.creatorEmail !== byEmail ||
			targetEmail === byEmail
		)
			return false;
		set(({ chats }) => ({
			chats: chats.map((item) =>
				item.id === chatId
					? {
							...item,
							memberEmails: item.memberEmails.filter(
								(email) => email !== targetEmail,
							),
						}
					: item,
			),
		}));
		return true;
	},
	leave: (chatId, email) =>
		set(({ chats }) => ({
			chats: chats.flatMap((chat) => {
				if (chat.id !== chatId || chat.kind !== 'group') return [chat];
				const remaining = chat.memberEmails.filter(
					(member) => member !== email,
				);
				if (!remaining.length) return [];
				return [
					{
						...chat,
						memberEmails: remaining,
						creatorEmail:
							chat.creatorEmail === email ? remaining[0] : chat.creatorEmail,
					},
				];
			}),
		})),
}));

/** Messages from others that this person has not opened yet. */
export function unreadCount(chat: IChat, email: string) {
	return chat.messages
		.slice(chat.readCounts[email] ?? 0)
		.filter((message) => message.senderEmail !== email).length;
}
