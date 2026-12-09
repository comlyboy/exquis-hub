import { useState } from 'react';
import { useNavigate } from 'react-router';

import { HelpDeskHeaderComponent } from '@/components/help-desk/HelpDeskHeaderComponent';
import { AvatarComponent } from '@/components/ui/AvatarComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { dummyOnlineEmails } from '@/data/help-desk';
import { DefinedUserPermissions } from '@/data/permissions';
import { matchesSearch } from '@/lib/search';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { useUsersStore } from '@/store/users.store';

export function PeoplePageComponent() {
	const navigate = useNavigate();
	const currentUser = useCurrentUser();
	const canChat = useCanView([DefinedUserPermissions.chat.use]);
	const users = useUsersStore((state) => state.users);
	const startDirect = useChatStore((state) => state.startDirect);
	const [search, setSearch] = useState('');
	const people = users
		.filter((user) => user.status !== 'Deactivated')
		.filter((user) =>
			matchesSearch(search, user.name, user.jobTitle, user.department),
		);

	return (
		<>
			<HelpDeskHeaderComponent title="People" />
			<div>
				<SearchBarComponent
					label="Search people"
					value={search}
					onChange={setSearch}
				/>
			</div>
			<div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
				{people.map((person) => (
					<CardLayoutComponent key={person.email} className="gap-3">
						<div className="flex items-center gap-4">
							<AvatarComponent
								name={person.name}
								size="large"
								isOnline={
									person.email === currentUser.email ||
									dummyOnlineEmails.includes(person.email)
								}
							/>
							<div className="flex min-w-0 flex-col">
								<h2 className="truncate text-xl">{person.name}</h2>
								<span className="truncate text-[13px] text-mute">
									{person.jobTitle}
								</span>
							</div>
						</div>
						<p className="text-sm text-mute">
							{person.department} team · {person.email}
						</p>
						{canChat && person.email !== currentUser.email && (
							<ButtonComponent
								aria-label={`Message ${person.name}`}
								onClick={() =>
									navigate(
										`/help-desk/chat?chat=${startDirect(currentUser.email, person.email)}`,
									)
								}
							>
								Message
							</ButtonComponent>
						)}
					</CardLayoutComponent>
				))}
			</div>
		</>
	);
}
