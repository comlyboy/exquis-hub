import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { RoleFormComponent } from '@/components/users/RoleFormComponent';
import { DefinedUserPermissions, permissionCatalog } from '@/data/permissions';
import { NotFoundPageComponent } from '@/pages/NotFoundPageComponent';
import { useAlertStore } from '@/store/alert.store';
import { useCanView } from '@/store/auth.store';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';

/** One role: what it allows, who holds it, and the actions to change or remove it. */
export function RoleDetailPageComponent() {
	const { roleId } = useParams();
	const navigate = useNavigate();
	const { roles, updateRole, deleteRole } = useRolesStore();
	const users = useUsersStore((state) => state.users);
	const canEdit = useCanView([DefinedUserPermissions.role.edit]);
	const canDelete = useCanView([DefinedUserPermissions.role.delete]);
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

	const role = roles.find((item) => item.id === roleId);
	if (!role) return <NotFoundPageComponent />;

	const holders = users.filter((user) => user.roleIds.includes(role.id));
	const grants = (key: string) =>
		role.isOwner || role.permissions.some((item) => item === key);

	return (
		<>
			<PageHeaderComponent title={role.name}>
				<ButtonLinkComponent to="/users/roles">All roles</ButtonLinkComponent>
				{canEdit && !role.isOwner && (
					<ButtonComponent
						variant="primary"
						onClick={() => setIsEditOpen(true)}
					>
						Edit role
					</ButtonComponent>
				)}
				{canDelete && !role.isOwner && (
					<ButtonComponent
						onClick={() => setIsDeleteOpen(true)}
						className="text-danger"
					>
						Delete
					</ButtonComponent>
				)}
			</PageHeaderComponent>
			<p className="text-mute">{role.description}</p>

			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">What it grants</h2>
					{permissionCatalog
						.filter((group) =>
							group.permissions.some((permission) => grants(permission.key)),
						)
						.map((group) => (
							<div key={group.label}>
								<h3 className="mb-2 text-sm text-mute">{group.label}</h3>
								<ul className="flex flex-wrap gap-2">
									{group.permissions
										.filter((permission) => grants(permission.key))
										.map((permission) => (
											<li
												key={permission.key}
												title={permission.description}
												className="rounded-full border border-rule px-4 py-2"
											>
												{permission.label}
											</li>
										))}
								</ul>
							</div>
						))}
				</CardLayoutComponent>
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">Who has this role</h2>
					{holders.length === 0 ? (
						<p className="text-mute">Nobody has this role yet.</p>
					) : (
						<ul className="flex flex-col divide-y divide-rule">
							{holders.map((user) => (
								<li key={user.email} className="flex flex-col py-3">
									<span>{user.name}</span>
									<span className="text-[13px] text-mute">
										{user.department} · {user.status}
									</span>
								</li>
							))}
						</ul>
					)}
				</CardLayoutComponent>
			</div>

			<DialogLayoutComponent
				title="Edit role"
				isOpen={isEditOpen}
				onClose={() => setIsEditOpen(false)}
			>
				<RoleFormComponent
					role={role}
					submitLabel="Save changes"
					onSave={(details) => {
						updateRole(role.id, details);
						useAlertStore.getState().showSuccess('Role updated');
						setIsEditOpen(false);
					}}
				/>
			</DialogLayoutComponent>

			<DialogLayoutComponent
				title="Delete this role?"
				isOpen={isDeleteOpen}
				onClose={() => setIsDeleteOpen(false)}
			>
				<p className="mb-5">
					{holders.length > 0
						? 'People still have this role. Give them another role first, then delete it.'
						: 'It stops being available to give out. This cannot be undone.'}
				</p>
				<div className="flex gap-3">
					<ButtonComponent
						variant="primary"
						disabled={holders.length > 0}
						onClick={() => {
							deleteRole(role.id);
							useAlertStore.getState().showSuccess('Role deleted');
							navigate('/users/roles', { replace: true });
						}}
					>
						Delete role
					</ButtonComponent>
					<ButtonComponent onClick={() => setIsDeleteOpen(false)}>
						Keep it
					</ButtonComponent>
				</div>
			</DialogLayoutComponent>
		</>
	);
}
