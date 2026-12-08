import { createBrowserRouter } from 'react-router';

import { DashboardLayoutComponent } from '@/components/layout/DashboardLayoutComponent';
import { ForgotPasswordPageComponent } from '@/pages/auth/ForgotPasswordPageComponent';
import { LoginPageComponent } from '@/pages/auth/LoginPageComponent';
import { DirectoryPageComponent } from '@/pages/DirectoryPageComponent';
import { HelpDeskPageComponent } from '@/pages/HelpDeskPageComponent';
import { HomePageComponent } from '@/pages/HomePageComponent';
import { NotFoundPageComponent } from '@/pages/NotFoundPageComponent';
import { SettingsPageComponent } from '@/pages/SettingsPageComponent';
import { TasksPageComponent } from '@/pages/TasksPageComponent';

// The workspace routes are open until sign-in exists on the server; a guard loader goes on that parent.
export const appRouter = createBrowserRouter([
	{ path: '/login', Component: LoginPageComponent },
	{ path: '/forgot-password', Component: ForgotPasswordPageComponent },
	{
		path: '/',
		Component: DashboardLayoutComponent,
		children: [
			{ index: true, Component: HomePageComponent },
			{ path: 'directory', Component: DirectoryPageComponent },
			{ path: 'tasks', Component: TasksPageComponent },
			{ path: 'help-desk', Component: HelpDeskPageComponent },
			{ path: 'settings', Component: SettingsPageComponent },
			{ path: '*', Component: NotFoundPageComponent },
		],
	},
]);
