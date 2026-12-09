import { useState } from 'react';

import { controlClassNames } from '@/components/forms/control-class-names';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { type IUser } from '@/data/users';
import { useAlertStore } from '@/store/alert.store';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';

/** What an Admin controls on an account: its roles, who it reports to, and whether it is on. */
export function ManageUserComponent({
	user,
	onDone,
}: {
	user: IUser;
	onDone: () => void;
}) {
	const roles = useRolesStore((state) => state.roles);
	const { users, updateUser } = useUsersStore();
	const { isOwner, email: myEmail } = useCurrentUser();
	const canAssignRole = useCanView([DefinedUserPermissions.user.assignRole]);
	const canSetManager = useCanView([DefinedUserPermissions.user.setManager]);
	const canDeactivate = useCanView([DefinedUserPermissions.user.deactivate]);
	const [roleIds, setRoleIds] = useState(user.roleIds);
	const [managerEmail, setManagerEmail] = useState(user.managerEmail ?? '');
	const isDeactivated = user.status === 'Deactivated';

	return (
		<>
			{canSetManager && (
				<label className="mb-5 flex flex-col gap-1.5 text-sm text-mute">
					Reporting manager
					<select
						value={managerEmail}
						onChange={(event) => setManagerEmail(event.target.value)}
						className={controlClassNames(false)}
					>
						<option value="">No manager</option>
						{users
							.filter(
								(item) =>
									item.email !== user.email && item.status !== 'Deactivated',
							)
							.map((item) => (
								<option key={item.email} value={item.email}>
									{item.name}
								</option>
							))}
					</select>
				</label>
			)}
			{canAssignRole && (
				<fieldset className="mb-5">
					<legend className="mb-1.5 text-sm text-mute">Roles</legend>
					<ul className="flex flex-col gap-2">
						{roles.map((role) => (
							<li key={role.id}>
								<label className="flex cursor-pointer items-center gap-3 rounded-full border border-rule px-5 py-2.5">
									<input
										type="checkbox"
										checked={roleIds.includes(role.id)}
										disabled={role.isOwner && !isOwner}
										onChange={(event) =>
											setRoleIds(
												event.target.checked
													? [...roleIds, role.id]
													: roleIds.filter((id) => id !== role.id),
											)
										}
										className="size-5 accent-accent"
									/>
									{role.name}
								</label>
							</li>
						))}
					</ul>
				</fieldset>
			)}
			<div className="flex flex-wrap gap-3">
				<ButtonComponent
					variant="primary"
					disabled={!roleIds.length}
					onClick={() => {
						updateUser(user.email, {
							roleIds,
							managerEmail: managerEmail || undefined,
						});
						useAlertStore.getState().showSuccess('Account updated');
						onDone();
					}}
				>
					Save changes
				</ButtonComponent>
				{canDeactivate && user.email !== myEmail && (
					<ButtonComponent
						className={isDeactivated ? '' : 'text-danger'}
						onClick={() => {
							updateUser(user.email, {
								status: isDeactivated ? 'Active' : 'Deactivated',
							});
							useAlertStore
								.getState()
								.showSuccess(
									isDeactivated ? 'Account reactivated' : 'Account deactivated',
								);
							onDone();
						}}
					>
						{isDeactivated ? 'Reactivate' : 'Deactivate'}
					</ButtonComponent>
				)}
			</div>
		</>
	);
}
