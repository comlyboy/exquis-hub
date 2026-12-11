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
import { ManageUserComponent } from '@/components/users/ManageUserComponent';
import { UsersTabsComponent } from '@/components/users/UsersTabsComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { type UserStatus } from '@/data/users';
import { matchesSearch } from '@/lib/search';
import { useCanView } from '@/store/auth.store';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';

const tones: Record<UserStatus, StatusTone> = {
	Active: 'success',
	Invited: 'info',
	Deactivated: 'danger',
};

export function UsersPageComponent() {
	const users = useUsersStore((state) => state.users);
	const roles = useRolesStore((state) => state.roles);
	const canInvite = useCanView([DefinedUserPermissions.user.add]);
	const canManage = useCanView([
		DefinedUserPermissions.user.assignRole,
		DefinedUserPermissions.user.setManager,
		DefinedUserPermissions.user.deactivate,
	]);
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);
	const [editingEmail, setEditingEmail] = useState<string | null>(null);

	const roleNames = (roleIds: string[]) =>
		roles
			.filter((role) => roleIds.includes(role.id))
			.map((role) => role.name)
			.join(', ');
	const visible = users.filter((user) =>
		matchesSearch(
			searchTerm,
			user.name,
			user.email,
			user.department,
			roleNames(user.roleIds),
		),
	);
	const editing = users.find((user) => user.email === editingEmail);

	return (
		<>
			<PageHeaderComponent
				title="Users"
				actionLabel={canInvite ? 'Invite person' : undefined}
				onAction={() => setIsFormOpen(true)}
			>
				<SearchBarComponent
					label="Search people"
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</PageHeaderComponent>
			<UsersTabsComponent />
			<ul data-tour="users-list" className="flex flex-col gap-2.5">
				{visible.map((user) => (
					<li
						key={user.email}
						className="flex flex-wrap items-center gap-4 rounded-[40px] border border-rule bg-panel py-3 pr-4 pl-3"
					>
						<span className="grid size-13 shrink-0 place-items-center rounded-full bg-invert font-medium text-on-invert">
							{user.name
								.split(' ')
								.map((part) => part[0])
								.slice(0, 2)
								.join('')
								.toUpperCase()}
						</span>
						<span className="flex min-w-0 flex-[1_1_220px] flex-col">
							<span className="text-lg">{user.name}</span>
							<span className="truncate text-[13px] text-mute">
								{user.email} · {user.department}
							</span>
						</span>
						<span className="rounded-full border border-rule px-4 py-2">
							{roleNames(user.roleIds) || 'No role'}
						</span>
						<span className="w-24">
							<StatusDotComponent
								label={user.status}
								tone={tones[user.status]}
							/>
						</span>
						{canManage && (
							<IconButtonComponent
								label={`Manage ${user.name}`}
								icon={EditIcon}
								onClick={() => setEditingEmail(user.email)}
							/>
						)}
					</li>
				))}
				{visible.length === 0 && <li className="text-mute">Nobody matches.</li>}
			</ul>
			<DialogLayoutComponent
				title="Invite a person"
				isOpen={isFormOpen}
				onClose={() => setIsFormOpen(false)}
			>
				<InviteFormComponent onDone={() => setIsFormOpen(false)} />
			</DialogLayoutComponent>
			<DialogLayoutComponent
				title={editing ? editing.name : ''}
				isOpen={!!editing}
				onClose={() => setEditingEmail(null)}
			>
				{editing && (
					<ManageUserComponent
						key={editing.email}
						user={editing}
						onDone={() => setEditingEmail(null)}
					/>
				)}
			</DialogLayoutComponent>
		</>
	);
}
