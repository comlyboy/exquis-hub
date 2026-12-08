import { createBrowserRouter } from 'react-router';

import { DashboardLayoutComponent } from '@/components/dashboard/DashboardLayoutComponent';
import { LoadingScreenComponent } from '@/components/LoadingScreenComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { AssetsPageComponent } from '@/pages/assets/AssetsPageComponent';
import { ForgotPasswordPageComponent } from '@/pages/auth/ForgotPasswordPageComponent';
import { LoginPageComponent } from '@/pages/auth/LoginPageComponent';
import { CourseLessonPageComponent } from '@/pages/courses/CourseLessonPageComponent';
import { CoursesPageComponent } from '@/pages/courses/CoursesPageComponent';
import { ExpensesPageComponent } from '@/pages/expenses/ExpensesPageComponent';
import { HelpDeskPageComponent } from '@/pages/help-desk/HelpDeskPageComponent';
import { HomePageComponent } from '@/pages/HomePageComponent';
import { HrPageComponent } from '@/pages/hr/HrPageComponent';
import { NotFoundPageComponent } from '@/pages/NotFoundPageComponent';
import { RoleAddPageComponent } from '@/pages/roles/RoleAddPageComponent';
import { RoleDetailPageComponent } from '@/pages/roles/RoleDetailPageComponent';
import { RolesPageComponent } from '@/pages/roles/RolesPageComponent';
import { UsersPageComponent } from '@/pages/users/UsersPageComponent';
import {
	requireAuthLoader,
	requirePermissionLoader,
} from '@/routes/route-guards';

const { ticket, course, leave, expense, asset, user, role } =
	DefinedUserPermissions;

export const appRouter = createBrowserRouter([
	{ path: '/login', Component: LoginPageComponent },
	{ path: '/forgot-password', Component: ForgotPasswordPageComponent },
	{
		path: '/',
		loader: requireAuthLoader,
		HydrateFallback: LoadingScreenComponent,
		Component: DashboardLayoutComponent,
		children: [
			{ index: true, Component: HomePageComponent },
			{
				path: 'help-desk',
				loader: requirePermissionLoader([ticket.view]),
				Component: HelpDeskPageComponent,
			},
			{
				path: 'courses',
				loader: requirePermissionLoader([course.view]),
				Component: CoursesPageComponent,
			},
			{
				path: 'courses/:courseId',
				loader: requirePermissionLoader([course.view]),
				Component: CourseLessonPageComponent,
			},
			{
				path: 'hr',
				loader: requirePermissionLoader([leave.view]),
				Component: HrPageComponent,
			},
			{
				path: 'expenses',
				loader: requirePermissionLoader([expense.view]),
				Component: ExpensesPageComponent,
			},
			{
				path: 'assets',
				loader: requirePermissionLoader([asset.view]),
				Component: AssetsPageComponent,
			},
			{
				path: 'users',
				loader: requirePermissionLoader([user.view]),
				Component: UsersPageComponent,
			},
			{
				path: 'users/roles',
				loader: requirePermissionLoader([role.view]),
				Component: RolesPageComponent,
			},
			{
				path: 'users/roles/add',
				loader: requirePermissionLoader([role.add]),
				Component: RoleAddPageComponent,
			},
			{
				path: 'users/roles/:roleId',
				loader: requirePermissionLoader([role.view]),
				Component: RoleDetailPageComponent,
			},
			{ path: '*', Component: NotFoundPageComponent },
		],
	},
]);
