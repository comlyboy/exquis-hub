import { useState } from 'react';

import { AvatarComponent } from '@/components/ui/AvatarComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import {
	dummyOnlineEmails,
	maxChatMembers,
	type IChat,
} from '@/data/help-desk';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { useUsersStore } from '@/store/users.store';

/** Who is in a group. Anyone in it can add people; only its creator removes others. */
export function ChatMembersComponent({
	chat,
	onLeft,
}: {
	chat: IChat;
	onLeft: () => void;
}) {
	const currentUser = useCurrentUser();
	const users = useUsersStore((state) => state.users);
	const { addMembers, removeMember, leave } = useChatStore();
	const [toAdd, setToAdd] = useState<string[]>([]);
	const isCreator = chat.creatorEmail === currentUser.email;
	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;
	const candidates = users.filter(
		(user) =>
			user.status === 'Active' && !chat.memberEmails.includes(user.email),
	);

	return (
		<div className="flex flex-col gap-5">
			<p className="text-sm text-mute">
				{chat.memberEmails.length} of {maxChatMembers} people. Created by{' '}
				{nameOf(chat.creatorEmail)}.
			</p>
			<ul className="flex flex-col gap-2">
				{chat.memberEmails.map((email) => (
					<li key={email} className="flex items-center gap-3">
						<AvatarComponent
							name={nameOf(email)}
							isOnline={
								email === currentUser.email || dummyOnlineEmails.includes(email)
							}
						/>
						<span className="min-w-0 flex-1 truncate">
							{nameOf(email)}
							{email === chat.creatorEmail && (
								<span className="text-sm text-mute"> · Creator</span>
							)}
						</span>
						{isCreator && email !== currentUser.email && (
							<ButtonComponent
								aria-label={`Remove ${nameOf(email)}`}
								onClick={() => {
									if (removeMember(chat.id, currentUser.email, email))
										useAlertStore
											.getState()
											.showSuccess(`${nameOf(email)} removed`);
								}}
							>
								Remove
							</ButtonComponent>
						)}
					</li>
				))}
			</ul>
			{candidates.length > 0 && (
				<fieldset>
					<legend className="mb-1.5 px-2 text-sm text-mute">Add people</legend>
					<div className="flex max-h-36 flex-col gap-2 overflow-y-auto">
						{candidates.map((user) => (
							<label
								key={user.email}
								className="flex items-center gap-3 rounded-full border border-rule px-5 py-2.5"
							>
								<input
									type="checkbox"
									checked={toAdd.includes(user.email)}
									onChange={(event) =>
										setToAdd(
											event.target.checked
												? [...toAdd, user.email]
												: toAdd.filter((email) => email !== user.email),
										)
									}
									className="size-5 accent-accent"
								/>
								{user.name}
							</label>
						))}
					</div>
					<ButtonComponent
						className="mt-3"
						disabled={toAdd.length === 0}
						onClick={() => {
							if (addMembers(chat.id, toAdd)) {
								useAlertStore.getState().showSuccess('People added');
								setToAdd([]);
							} else
								useAlertStore
									.getState()
									.showError(`A chat holds up to ${maxChatMembers} people.`);
						}}
					>
						Add selected
					</ButtonComponent>
				</fieldset>
			)}
			<ButtonComponent
				onClick={() => {
					leave(chat.id, currentUser.email);
					onLeft();
				}}
			>
				Leave group
			</ButtonComponent>
			{isCreator && (
				<p className="text-sm text-mute">
					If you leave,{' '}
					{nameOf(
						chat.memberEmails.find((email) => email !== currentUser.email) ??
							'',
					)}{' '}
					becomes the creator.
				</p>
			)}
		</div>
	);
}
