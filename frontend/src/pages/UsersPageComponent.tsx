import { useState } from 'react';

import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { EditIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import {
	StatusDotComponent,
	type StatusTone,
} from '@/components/ui/StatusDotComponent';
import { InviteFormComponent } from '@/components/users/InviteFormComponent';
import { RoleAccessComponent } from '@/components/users/RoleAccessComponent';
import { type UserStatus } from '@/data/users';
import { notifyNotConnected } from '@/lib/not-connected';
import { matchesSearch } from '@/lib/search';
import { useUsersStore } from '@/store/users.store';

const tones: Record<UserStatus, StatusTone> = {
	Active: 'success',
	Invited: 'info',
	Suspended: 'danger',
};

const initialsOf = (name: string) =>
	name
		.split(' ')
		.map((part) => part[0])
		.slice(0, 2)
		.join('')
		.toUpperCase();

export function UsersPageComponent() {
	const users = useUsersStore((state) => state.users);
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	const visible = users.filter((user) =>
		matchesSearch(
			searchTerm,
			user.name,
			user.email,
			user.department,
			user.role,
		),
	);

	return (
		<>
			<PageHeaderComponent
				title="Users and roles"
				actionLabel="Invite person"
				onAction={() => setIsFormOpen(true)}
			>
				<SearchBarComponent
					label="Search people"
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</PageHeaderComponent>
			<div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
				<ul className="flex flex-col gap-2.5">
					{visible.map((user) => (
						<li
							key={user.email}
							className="flex flex-wrap items-center gap-4 rounded-[40px] border border-rule bg-panel py-3 pr-4 pl-3"
						>
							<span className="grid size-13 shrink-0 place-items-center rounded-full bg-invert font-medium text-on-invert">
								{initialsOf(user.name)}
							</span>
							<span className="flex min-w-0 flex-[1_1_200px] flex-col">
								<span className="text-lg">{user.name}</span>
								<span className="truncate text-[13px] text-mute">
									{user.email} · {user.department}
								</span>
							</span>
							<span className="rounded-full border border-rule px-4 py-2">
								{user.role}
							</span>
							<span className="w-24">
								<StatusDotComponent
									label={user.status}
									tone={tones[user.status]}
								/>
							</span>
							<IconButtonComponent
								label={`Edit ${user.name}`}
								icon={EditIcon}
								onClick={() => notifyNotConnected('Editing a person')}
							/>
						</li>
					))}
					{visible.length === 0 && (
						<li className="text-mute">Nobody matches.</li>
					)}
				</ul>
				<RoleAccessComponent />
			</div>
			<DialogLayoutComponent
				title="Invite a person"
				isOpen={isFormOpen}
				onClose={() => setIsFormOpen(false)}
			>
				<InviteFormComponent onDone={() => setIsFormOpen(false)} />
			</DialogLayoutComponent>
		</>
	);
}
