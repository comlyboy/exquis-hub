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
import { type brandColors } from '@/data/brand';
import {
	DefinedUserPermissions,
	type UserPermission,
} from '@/data/permissions';

export interface INavigationItem {
	label: string;
	to: string;
	icon: (props: IIconProps) => ReactElement;
	/** The logo colour this module takes in the sidebar. */
	color: keyof typeof brandColors;
	/** Shown to anyone holding at least one of these. Omit for everyone. */
	requiredPermissions?: UserPermission[];
}

/** The app's modules. A new one is an entry here and a route. */
export const navigation: INavigationItem[] = [
	{ label: 'Home', color: 'blue', to: '/', icon: HomeIcon },
	{ label: 'News', color: 'pink', to: '/news', icon: NewsIcon },
	{
		label: 'Help desk',
		color: 'teal',
		to: '/help-desk',
		icon: HelpDeskIcon,
		requiredPermissions: [DefinedUserPermissions.ticket.view],
	},
	{
		label: 'Team',
		color: 'orange',
		to: '/team',
		icon: ChatIcon,
		requiredPermissions: [
			DefinedUserPermissions.chat.use,
			DefinedUserPermissions.directory.view,
		],
	},
	{
		label: 'Knowledge',
		color: 'purple',
		to: '/knowledge',
		icon: BookIcon,
		requiredPermissions: [DefinedUserPermissions.knowledge.view],
	},
	{
		label: 'EOH',
		color: 'cyan',
		to: '/eoh',
		icon: FileIcon,
		requiredPermissions: [DefinedUserPermissions.eoh.use],
	},
	{
		label: 'Upskill',
		color: 'blue',
		to: '/upskill',
		icon: CourseIcon,
		requiredPermissions: [DefinedUserPermissions.learning.view],
	},
	{
		label: 'HR',
		color: 'pink',
		to: '/hr',
		icon: PeopleIcon,
		requiredPermissions: [DefinedUserPermissions.leave.view],
	},
	{
		label: 'Expenses',
		color: 'teal',
		to: '/expenses',
		icon: ExpenseIcon,
		requiredPermissions: [DefinedUserPermissions.expense.view],
	},
	{
		label: 'Assets',
		color: 'orange',
		to: '/assets',
		icon: AssetIcon,
		requiredPermissions: [DefinedUserPermissions.asset.view],
	},
	{
		label: 'Users',
		color: 'purple',
		to: '/users',
		icon: ShieldIcon,
		requiredPermissions: [
			DefinedUserPermissions.user.view,
			DefinedUserPermissions.role.view,
		],
	},
];
