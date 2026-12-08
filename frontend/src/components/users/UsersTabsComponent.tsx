import { NavLink } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { DefinedUserPermissions } from '@/data/permissions';
import { useCanView } from '@/store/auth.store';

/** Switches between the people and the roles they can hold. */
export function UsersTabsComponent() {
	const canViewUsers = useCanView([DefinedUserPermissions.user.view]);
	const canViewRoles = useCanView([DefinedUserPermissions.role.view]);
	const tabs = [
		{ label: 'People', to: '/users', isShown: canViewUsers },
		{ label: 'Roles', to: '/users/roles', isShown: canViewRoles },
	].filter((tab) => tab.isShown);

	return (
		<nav aria-label="Users and roles" className="flex gap-2.5">
			{tabs.map((tab) => (
				<NavLink
					key={tab.to}
					to={tab.to}
					end={tab.to === '/users'}
					className={({ isActive }) =>
						parseClassnames('rounded-full border px-6 py-3 font-normal', {
							'border-invert bg-invert text-on-invert': isActive,
							'border-rule hover:border-ink': !isActive,
						})
					}
				>
					{tab.label}
				</NavLink>
			))}
		</nav>
	);
}
