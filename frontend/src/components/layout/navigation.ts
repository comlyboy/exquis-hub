import { type ReactElement } from 'react';

import {
	HomeIcon,
	PeopleIcon,
	SettingsIcon,
	TaskIcon,
	TicketIcon,
	type IIconProps,
} from '@/components/ui/icons';

export interface INavigationItem {
	label: string;
	to: string;
	description: string;
	icon: (props: IIconProps) => ReactElement;
}

/** The pages of the workspace. A new module is one entry here and one route. */
export const moduleNavigation: INavigationItem[] = [
	{
		label: 'Directory',
		to: '/directory',
		description: 'People and departments',
		icon: PeopleIcon,
	},
	{
		label: 'Tasks',
		to: '/tasks',
		description: 'Work, owners and due dates',
		icon: TaskIcon,
	},
	{
		label: 'Help desk',
		to: '/help-desk',
		description: 'Raise and follow IT tickets',
		icon: TicketIcon,
	},
];

export const sidebarNavigation: INavigationItem[] = [
	{ label: 'Home', to: '/', description: 'Your workspace', icon: HomeIcon },
	...moduleNavigation,
	{
		label: 'Settings',
		to: '/settings',
		description: 'Appearance and account',
		icon: SettingsIcon,
	},
];
