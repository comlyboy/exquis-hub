import { useState } from 'react';

import { DataTableComponent } from '@/components/ui/DataTableComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { EditIcon, MailIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import {
	StatusTagComponent,
	type StatusTone,
} from '@/components/ui/StatusTagComponent';
import { InviteFormComponent } from '@/components/users/InviteFormComponent';
import { managedModules, roles, type UserStatus } from '@/data/users';
import { notifyNotConnected } from '@/lib/not-connected';
import { matchesSearch } from '@/lib/search';
import { useUsersStore } from '@/store/users.store';

const tones: Record<UserStatus, StatusTone> = {
	Active: 'success',
	Invited: 'info',
	Suspended: 'danger',
};

export function UsersPageComponent() {
	const { users, moduleRoles, toggleModuleRole } = useUsersStore();
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	return (
		<>
			<PageHeaderComponent
				title="Users and roles"
				actionLabel="Invite person"
				onAction={() => setIsFormOpen(true)}
			/>
			<SearchBarComponent
				scope="People"
				value={searchTerm}
				onChange={setSearchTerm}
			/>
			<DataTableComponent
				caption="People"
				rows={users.filter((user) =>
					matchesSearch(
						searchTerm,
						user.name,
						user.email,
						user.department,
						user.role,
					),
				)}
				rowKey={(user) => user.email}
				emptyMessage="Nobody matches."
				columns={[
					{
						header: 'Person',
						cell: (user) => (
							<span className="flex flex-col">
								<b className="font-semibold">{user.name}</b>
								<span className="text-[13px] text-mute">{user.email}</span>
							</span>
						),
					},
					{ header: 'Department', cell: (user) => user.department },
					{ header: 'Role', cell: (user) => user.role },
					{
						header: 'Status',
						cell: (user) => (
							<StatusTagComponent
								label={user.status}
								tone={tones[user.status]}
							/>
						),
					},
					{
						header: 'Actions',
						cell: (user) => (
							<span className="flex">
								<IconButtonComponent
									label={`Email ${user.name}`}
									icon={MailIcon}
									onClick={() => notifyNotConnected('Email')}
								/>
								<IconButtonComponent
									label={`Edit ${user.name}`}
									icon={EditIcon}
									onClick={() => notifyNotConnected('Editing a person')}
								/>
							</span>
						),
					},
				]}
			/>
			<div className="mx-4 mb-3 sm:mx-8">
				<h2 className="text-[19px] font-semibold">Who manages each module</h2>
				<p className="text-mute">
					Everyone can use a module for their own requests. A tick lets that
					role see and act on everyone's.
				</p>
			</div>
			<DataTableComponent
				caption="Roles that manage each module"
				rows={managedModules}
				rowKey={(moduleName) => moduleName}
				columns={[
					{
						header: 'Module',
						cell: (moduleName) => <b className="font-semibold">{moduleName}</b>,
					},
					...roles.map((role) => ({
						header: role,
						cell: (moduleName: string) => (
							<input
								type="checkbox"
								aria-label={`${role} manages ${moduleName}`}
								checked={moduleRoles[moduleName]?.includes(role) ?? false}
								onChange={() => toggleModuleRole(moduleName, role)}
								className="size-5 accent-brand"
							/>
						),
					})),
				]}
			/>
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
