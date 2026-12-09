import { type ReactElement } from 'react';

import {
	AssetIcon,
	BookIcon,
	ChatIcon,
	CourseIcon,
	ExpenseIcon,
	FileIcon,
	HelpDeskIcon,
	HomeIcon,
	NewsIcon,
	PeopleIcon,
	ShieldIcon,
	type IIconProps,
} from '@/components/ui/icons';
import {
	DefinedUserPermissions,
	type UserPermission,
} from '@/data/permissions';

export interface INavigationItem {
	label: string;
	to: string;
	icon: (props: IIconProps) => ReactElement;
	/** Shown to anyone holding at least one of these. Omit for everyone. */
	requiredPermissions?: UserPermission[];
}

/** The app's modules. A new one is an entry here and a route. */
export const navigation: INavigationItem[] = [
	{ label: 'Home', to: '/', icon: HomeIcon },
	{ label: 'News', to: '/news', icon: NewsIcon },
	{
		label: 'Help desk',
		to: '/help-desk',
		icon: HelpDeskIcon,
		requiredPermissions: [DefinedUserPermissions.ticket.view],
	},
	{
		label: 'Team',
		to: '/team',
		icon: ChatIcon,
		requiredPermissions: [
			DefinedUserPermissions.chat.use,
			DefinedUserPermissions.directory.view,
		],
	},
	{
		label: 'Knowledge',
		to: '/knowledge',
		icon: BookIcon,
		requiredPermissions: [DefinedUserPermissions.knowledge.view],
	},
	{
		label: 'EOH',
		to: '/eoh',
		icon: FileIcon,
		requiredPermissions: [DefinedUserPermissions.eoh.use],
	},
	{
		label: 'Upskill',
		to: '/upskill',
		icon: CourseIcon,
		requiredPermissions: [DefinedUserPermissions.learning.view],
	},
	{
		label: 'HR',
		to: '/hr',
		icon: PeopleIcon,
		requiredPermissions: [DefinedUserPermissions.leave.view],
	},
	{
		label: 'Expenses',
		to: '/expenses',
		icon: ExpenseIcon,
		requiredPermissions: [DefinedUserPermissions.expense.view],
	},
	{
		label: 'Assets',
		to: '/assets',
		icon: AssetIcon,
		requiredPermissions: [DefinedUserPermissions.asset.view],
	},
	{
		label: 'Users and roles',
		to: '/users',
		icon: ShieldIcon,
		requiredPermissions: [
			DefinedUserPermissions.user.view,
			DefinedUserPermissions.role.view,
		],
	},
];
