import { useEffect, useState } from 'react';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import {
	StatusDotComponent,
	type StatusTone,
} from '@/components/ui/StatusDotComponent';
import { InviteFormComponent } from '@/components/users/InviteFormComponent';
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
	const members = useUsersStore((state) => state.members);
	const isLoading = useUsersStore((state) => state.isLoadingMembers);
	const membersFetchedAt = useUsersStore((state) => state.membersFetchedAt);
	const fetchMembers = useUsersStore((state) => state.fetchMembers);
	const roles = useRolesStore((state) => state.roles);
	const fetchRoles = useRolesStore((state) => state.fetchRoles);
	const canInvite = useCanView([DefinedUserPermissions.user.add]);
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	useEffect(() => {
		void fetchMembers();
		void fetchRoles();
	}, [fetchMembers, fetchRoles]);

	const roleNames = (memberRoles: string[] = []) =>
		roles
			.filter((role) => memberRoles.includes(role.id))
			.map((role) => role.name)
			.join(', ');
	const visible = members.filter((member) =>
		matchesSearch(
			searchTerm,
			member.name,
			member.email,
			member.department,
			roleNames(member.roles),
		),
	);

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
			{!membersFetchedAt || (isLoading && members.length === 0) ? (
				<CardLayoutComponent>
					<p className="text-mute">Loading people</p>
				</CardLayoutComponent>
			) : (
				<ul data-tour="users-list" className="flex flex-col gap-2.5">
					{visible.map((member) => (
						<li
							key={member.email}
							className="flex flex-wrap items-center gap-4 rounded-[40px] border border-rule bg-panel py-3 pr-4 pl-3"
						>
							<span className="grid size-13 shrink-0 place-items-center rounded-full bg-invert font-medium text-on-invert">
								{member.name
									.split(' ')
									.map((part) => part[0])
									.slice(0, 2)
									.join('')
									.toUpperCase()}
							</span>
							<span className="flex min-w-0 flex-[1_1_220px] flex-col">
								<span className="text-lg">{member.name}</span>
								<span className="truncate text-[13px] text-mute">
									{member.email} · {member.department}
								</span>
							</span>
							<span className="rounded-full border border-rule px-4 py-2">
								{member.type === 'owner'
									? 'Owner'
									: roleNames(member.roles) || 'No role'}
							</span>
							<span className="w-24">
								<StatusDotComponent
									label={member.status}
									tone={tones[member.status]}
								/>
							</span>
						</li>
					))}
					{visible.length === 0 && (
						<li className="text-mute">
							{members.length === 0
								? 'Nobody here yet. Invite your first person.'
								: 'Nobody matches.'}
						</li>
					)}
				</ul>
			)}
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
