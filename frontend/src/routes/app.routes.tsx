import { createBrowserRouter } from 'react-router';

import { DashboardLayoutComponent } from '@/components/layout/DashboardLayoutComponent';
import { AssetsPageComponent } from '@/pages/AssetsPageComponent';
import { ForgotPasswordPageComponent } from '@/pages/auth/ForgotPasswordPageComponent';
import { LoginPageComponent } from '@/pages/auth/LoginPageComponent';
import { CourseLessonPageComponent } from '@/pages/CourseLessonPageComponent';
import { CoursesPageComponent } from '@/pages/CoursesPageComponent';
import { ExpensesPageComponent } from '@/pages/ExpensesPageComponent';
import { HelpDeskPageComponent } from '@/pages/HelpDeskPageComponent';
import { HomePageComponent } from '@/pages/HomePageComponent';
import { HrPageComponent } from '@/pages/HrPageComponent';
import { NotFoundPageComponent } from '@/pages/NotFoundPageComponent';
import { UsersPageComponent } from '@/pages/UsersPageComponent';

// The workspace routes are open until sign-in exists on the server; a guard loader goes on that parent.
export const appRouter = createBrowserRouter([
	{ path: '/login', Component: LoginPageComponent },
	{ path: '/forgot-password', Component: ForgotPasswordPageComponent },
	{
		path: '/',
		Component: DashboardLayoutComponent,
		children: [
			{ index: true, Component: HomePageComponent },
			{ path: 'help-desk', Component: HelpDeskPageComponent },
			{ path: 'courses', Component: CoursesPageComponent },
			{ path: 'courses/:courseId', Component: CourseLessonPageComponent },
			{ path: 'hr', Component: HrPageComponent },
			{ path: 'expenses', Component: ExpensesPageComponent },
			{ path: 'assets', Component: AssetsPageComponent },
			{ path: 'users', Component: UsersPageComponent },
			{ path: '*', Component: NotFoundPageComponent },
		],
	},
]);
