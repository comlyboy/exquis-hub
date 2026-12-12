import { useEffect } from 'react';
import { Link } from 'react-router';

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
	const roles = useRolesStore((state) => state.roles);
	const isLoading = useRolesStore((state) => state.isLoading);
	const lastFetchedAt = useRolesStore((state) => state.lastFetchedAt);
	const fetchRoles = useRolesStore((state) => state.fetchRoles);
	const canAdd = useCanView([DefinedUserPermissions.role.add]);

	useEffect(() => {
		void fetchRoles();
	}, [fetchRoles]);

	return (
		<>
			<PageHeaderComponent
				title="Users"
				actionLabel={canAdd ? 'New role' : undefined}
				actionTo="/users/roles/add"
			/>
			<UsersTabsComponent />
			{!lastFetchedAt || (isLoading && roles.length === 0) ? (
				<CardLayoutComponent>
					<p className="text-mute">Loading roles</p>
				</CardLayoutComponent>
			) : roles.length === 0 ? (
				<CardLayoutComponent className="items-center gap-2 py-12 text-center">
					<p className="text-xl font-light">No roles yet</p>
					<p className="text-mute">
						Roles decide what people can see and do. Create your first one, then
						invite people into it.
					</p>
				</CardLayoutComponent>
			) : (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
					{roles.map((role) => {
						const granted = role.permissions.length;
						return (
							<CardLayoutComponent key={role.id} className="gap-3 p-5">
								<div className="flex justify-between gap-3">
									<h2 className="text-[22px] leading-tight font-light">
										{role.name}
									</h2>
									<Link
										to={`/users/roles/${role.id}`}
										aria-label={`Open role ${role.name}`}
										className="grid size-10 shrink-0 place-items-center rounded-full border border-rule hover:border-ink"
									>
										<ArrowIcon className="size-5" />
									</Link>
								</div>
								<p className="text-sm text-mute">
									{role.description || 'No description'}
								</p>
								<div className="mt-auto">
									<p className="mb-1.5 text-[13px] text-mute">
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
			)}
		</>
	);
}
