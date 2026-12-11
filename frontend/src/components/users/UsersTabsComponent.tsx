import { SectionTabsComponent } from '@/components/ui/SectionTabsComponent';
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

	return <SectionTabsComponent label="Users" sections={tabs} />;
}
