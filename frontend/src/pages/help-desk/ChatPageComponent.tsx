import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { ChatMembersComponent } from '@/components/help-desk/ChatMembersComponent';
import { HelpDeskHeaderComponent } from '@/components/help-desk/HelpDeskHeaderComponent';
import { NewChatFormComponent } from '@/components/help-desk/NewChatFormComponent';
import { AvatarComponent } from '@/components/ui/AvatarComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { dummyOnlineEmails, type IChat } from '@/data/help-desk';
import { initUseForm } from '@/hooks/initUseForm';
import { timeAgo } from '@/lib/tickets';
import { messageSchema, type MessageValues } from '@/schemas/help-desk.schema';
import { useCurrentUser } from '@/store/auth.store';
import { unreadCount, useChatStore } from '@/store/chat.store';
import { useUsersStore } from '@/store/users.store';

function MessageFormComponent({ chatId }: { chatId: string }) {
	const currentUser = useCurrentUser();
	const sendMessage = useChatStore((state) => state.sendMessage);
	const { control, handleSubmit, formState, reset } =
		initUseForm<MessageValues>({
			formSchema: messageSchema,
			defaultValues: { text: '' },
		});

	return (
		<form
			noValidate
			className="flex items-start gap-3"
			onSubmit={handleSubmit(({ text }) => {
				sendMessage(chatId, currentUser.email, text);
				reset();
			})}
		>
			<div className="min-w-0 flex-1">
				<FormTextInputComponent control={control} name="text" label="Message" />
			</div>
			<ButtonComponent
				type="submit"
				variant="primary"
				className="mt-7"
				disabled={!formState.isValid}
			>
				Send
			</ButtonComponent>
		</form>
	);
}

export function ChatPageComponent() {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const currentUser = useCurrentUser();
	const users = useUsersStore((state) => state.users);
	const chats = useChatStore((state) => state.chats).filter((chat) =>
		chat.memberEmails.includes(currentUser.email),
	);
	const markRead = useChatStore((state) => state.markRead);
	const [isStarting, setIsStarting] = useState(false);
	const [isShowingMembers, setIsShowingMembers] = useState(false);
	const selected = chats.find((chat) => chat.id === searchParams.get('chat'));
	const threadEnd = useRef<HTMLLIElement>(null);
	const messageCount = selected?.messages.length ?? 0;

	// Opening a chat, or a message arriving in it, marks it read.
	useEffect(() => {
		if (selected) markRead(selected.id, currentUser.email);
		threadEnd.current?.scrollIntoView?.({ block: 'end' });
	}, [selected?.id, messageCount, currentUser.email, markRead, selected]);

	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;
	const isOnline = (email: string) =>
		email === currentUser.email || dummyOnlineEmails.includes(email);
	const titleOf = (chat: IChat) =>
		chat.kind === 'group'
			? (chat.name ?? 'Group')
			: nameOf(
					chat.memberEmails.find((email) => email !== currentUser.email) ?? '',
				);
	const open = (chatId: string) => setSearchParams({ chat: chatId });

	return (
		<>
			<HelpDeskHeaderComponent
				title="Chat"
				actionLabel="New chat"
				onAction={() => setIsStarting(true)}
			/>
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
				<CardLayoutComponent
					className={parseClassnames('gap-3', { 'hidden lg:flex': !!selected })}
				>
					<h2 className="text-2xl font-light">Conversations</h2>
					{chats.length === 0 && <p className="text-mute">No chats yet.</p>}
					<ul className="flex flex-col gap-2">
						{chats.map((chat) => {
							const unread = unreadCount(chat, currentUser.email);
							const other = chat.memberEmails.find(
								(email) => email !== currentUser.email,
							);
							return (
								<li key={chat.id}>
									<button
										type="button"
										aria-current={selected?.id === chat.id}
										onClick={() => open(chat.id)}
										className={parseClassnames(
											'flex w-full cursor-pointer items-center gap-3 rounded-[32px] border px-4 py-3 text-left',
											{
												'border-invert bg-invert text-on-invert':
													selected?.id === chat.id,
												'border-rule hover:border-ink':
													selected?.id !== chat.id,
											},
										)}
									>
										<AvatarComponent
											name={titleOf(chat)}
											isOnline={
												chat.kind === 'direct' && other
													? isOnline(other)
													: undefined
											}
										/>
										<span className="flex min-w-0 flex-1 flex-col">
											<span className="truncate">{titleOf(chat)}</span>
											<span className="truncate text-[13px] opacity-65">
												{chat.messages.at(-1)?.text ?? 'No messages yet'}
											</span>
										</span>
										{unread > 0 && (
											<span
												aria-label={`${unread} unread`}
												className="rounded-full bg-accent px-2.5 py-0.5 text-[13px] text-on-accent"
											>
												{unread}
											</span>
										)}
									</button>
								</li>
							);
						})}
					</ul>
				</CardLayoutComponent>
				<CardLayoutComponent
					className={parseClassnames('gap-4', { 'hidden lg:flex': !selected })}
				>
					{selected ? (
						<>
							<div className="flex flex-wrap items-center justify-between gap-3">
								<div className="flex items-center gap-3">
									<Link
										to="/help-desk/chat"
										className="text-link hover:underline lg:hidden"
									>
										Back
									</Link>
									<h2 className="text-2xl font-light">{titleOf(selected)}</h2>
								</div>
								{selected.kind === 'group' && (
									<ButtonComponent onClick={() => setIsShowingMembers(true)}>
										Members ({selected.memberEmails.length})
									</ButtonComponent>
								)}
							</div>
							<ol className="flex max-h-[28rem] min-h-48 flex-col gap-3 overflow-y-auto">
								{selected.messages.map((message) => {
									const isMine = message.senderEmail === currentUser.email;
									return (
										<li
											key={message.id}
											className={parseClassnames(
												'flex max-w-[85%] flex-col gap-1 rounded-[24px] px-4 py-3',
												{
													'self-end bg-accent text-on-accent': isMine,
													'self-start border border-rule bg-paper': !isMine,
												},
											)}
										>
											<span className="text-[12px] opacity-70">
												{isMine ? 'You' : nameOf(message.senderEmail)} ·{' '}
												{timeAgo(message.at)}
											</span>
											<span className="break-words">{message.text}</span>
										</li>
									);
								})}
								<li ref={threadEnd} aria-hidden="true" />
							</ol>
							<MessageFormComponent chatId={selected.id} />
						</>
					) : (
						<p className="text-mute">
							Choose a conversation, or start a new chat.
						</p>
					)}
				</CardLayoutComponent>
			</div>
			<DialogLayoutComponent
				title="New chat"
				isOpen={isStarting}
				onClose={() => setIsStarting(false)}
			>
				<NewChatFormComponent
					onDone={(chatId) => {
						setIsStarting(false);
						open(chatId);
					}}
				/>
			</DialogLayoutComponent>
			<DialogLayoutComponent
				title={selected ? titleOf(selected) : 'Members'}
				isOpen={isShowingMembers && !!selected}
				onClose={() => setIsShowingMembers(false)}
			>
				{selected && (
					<ChatMembersComponent
						chat={selected}
						onLeft={() => {
							setIsShowingMembers(false);
							navigate('/help-desk/chat');
						}}
					/>
				)}
			</DialogLayoutComponent>
		</>
	);
}
