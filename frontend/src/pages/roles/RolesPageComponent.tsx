import { Link, useNavigate } from 'react-router';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { ArrowIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { UsersTabsComponent } from '@/components/users/UsersTabsComponent';
import {
	DefinedUserPermissions,
	DefinedUserPermissionsArray,
} from '@/data/permissions';
import { useCanView } from '@/store/auth.store';
import { useRolesStore } from '@/store/roles.store';

const totalPermissionCount = DefinedUserPermissionsArray().length;

export function RolesPageComponent() {
	const navigate = useNavigate();
	const roles = useRolesStore((state) => state.roles);
	const canAdd = useCanView([DefinedUserPermissions.role.add]);

	return (
		<>
			<PageHeaderComponent
				title="Users and roles"
				actionLabel={canAdd ? 'New role' : undefined}
				onAction={() => navigate('/users/roles/add')}
			/>
			<UsersTabsComponent />
			<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
				{roles.map((role) => {
					const granted = role.isOwner
						? totalPermissionCount
						: role.permissions.length;
					return (
						<CardLayoutComponent key={role.id}>
							<div className="flex justify-between gap-3">
								<h2 className="text-[27px] leading-tight font-light">
									{role.name}
								</h2>
								<Link
									to={`/users/roles/${role.id}`}
									aria-label={`Open role ${role.name}`}
									className="grid size-12 shrink-0 place-items-center rounded-full border border-rule hover:border-ink"
								>
									<ArrowIcon className="size-5" />
								</Link>
							</div>
							<p className="text-mute">
								{role.description || 'No description'}
							</p>
							<div className="mt-auto">
								<p className="mb-2 text-sm text-mute">
									{granted} of {totalPermissionCount} permissions
								</p>
								<div className="h-1.5 overflow-hidden rounded-full bg-rule">
									<div
										className="h-full bg-accent"
										style={{
											width: `${(granted / totalPermissionCount) * 100}%`,
										}}
									/>
								</div>
							</div>
						</CardLayoutComponent>
					);
				})}
			</div>
		</>
	);
}
