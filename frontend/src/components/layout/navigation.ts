import { type ReactElement } from 'react';

import {
	AssetIcon,
	CourseIcon,
	ExpenseIcon,
	HelpDeskIcon,
	HomeIcon,
	PeopleIcon,
	ShieldIcon,
	type IIconProps,
} from '@/components/ui/icons';

export interface INavigationItem {
	label: string;
	to: string;
	icon: (props: IIconProps) => ReactElement;
}

/** The app's modules. A new one is an entry here and a route. */
export const navigation: INavigationItem[] = [
	{ label: 'Home', to: '/', icon: HomeIcon },
	{ label: 'Help desk', to: '/help-desk', icon: HelpDeskIcon },
	{ label: 'Courses', to: '/courses', icon: CourseIcon },
	{ label: 'HR', to: '/hr', icon: PeopleIcon },
	{ label: 'Expenses', to: '/expenses', icon: ExpenseIcon },
	{ label: 'Assets', to: '/assets', icon: AssetIcon },
	{ label: 'Users and roles', to: '/users', icon: ShieldIcon },
];
