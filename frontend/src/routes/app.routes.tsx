import { createBrowserRouter, redirect } from 'react-router';

import { DashboardLayoutComponent } from '@/components/dashboard/DashboardLayoutComponent';
import { LoadingScreenComponent } from '@/components/LoadingScreenComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { ProfilePageComponent } from '@/pages/account/ProfilePageComponent';
import { AssetsPageComponent } from '@/pages/assets/AssetsPageComponent';
import { ActivateAccountPageComponent } from '@/pages/auth/ActivateAccountPageComponent';
import { CreateBusinessPageComponent } from '@/pages/auth/CreateBusinessPageComponent';
import { ForgotPasswordPageComponent } from '@/pages/auth/ForgotPasswordPageComponent';
import { LoginPageComponent } from '@/pages/auth/LoginPageComponent';
import { RegisterPageComponent } from '@/pages/auth/RegisterPageComponent';
import { VerifyEmailPageComponent } from '@/pages/auth/VerifyEmailPageComponent';
import { EohResumeEditPageComponent } from '@/pages/eoh/EohResumeEditPageComponent';
import { EohResumesPageComponent } from '@/pages/eoh/EohResumesPageComponent';
import { ExpensesPageComponent } from '@/pages/expenses/ExpensesPageComponent';
import { GuidelinePageComponent } from '@/pages/GuidelinePageComponent';
import { AuditLogPageComponent } from '@/pages/help-desk/AuditLogPageComponent';
import { HelpDeskPageComponent } from '@/pages/help-desk/HelpDeskPageComponent';
import { ManageAccessPageComponent } from '@/pages/help-desk/ManageAccessPageComponent';
import { MyAccessPageComponent } from '@/pages/help-desk/MyAccessPageComponent';
import { TicketDetailPageComponent } from '@/pages/help-desk/TicketDetailPageComponent';
import { ToolsPageComponent } from '@/pages/help-desk/ToolsPageComponent';
import { HomePageComponent } from '@/pages/HomePageComponent';
import { HrPageComponent } from '@/pages/hr/HrPageComponent';
import { ArticleEditorPageComponent } from '@/pages/knowledge/ArticleEditorPageComponent';
import { ArticlePageComponent } from '@/pages/knowledge/ArticlePageComponent';
import { KnowledgePageComponent } from '@/pages/knowledge/KnowledgePageComponent';
import { NewsItemPageComponent } from '@/pages/news/NewsItemPageComponent';
import { NewsPageComponent } from '@/pages/news/NewsPageComponent';
import { NotFoundPageComponent } from '@/pages/NotFoundPageComponent';
import { RoleAddPageComponent } from '@/pages/roles/RoleAddPageComponent';
import { RoleDetailPageComponent } from '@/pages/roles/RoleDetailPageComponent';
import { RolesPageComponent } from '@/pages/roles/RolesPageComponent';
import { SubscriptionDetailPageComponent } from '@/pages/subscriptions/SubscriptionDetailPageComponent';
import { SubscriptionsPageComponent } from '@/pages/subscriptions/SubscriptionsPageComponent';
import { ChatPageComponent } from '@/pages/team/ChatPageComponent';
import { PeoplePageComponent } from '@/pages/team/PeoplePageComponent';
import { AssignCoursesPageComponent } from '@/pages/upskill/AssignCoursesPageComponent';
import { AssignmentsPageComponent } from '@/pages/upskill/AssignmentsPageComponent';
import { CheckInPageComponent } from '@/pages/upskill/CheckInPageComponent';
import { PlanDetailPageComponent } from '@/pages/upskill/PlanDetailPageComponent';
import { PlansPageComponent } from '@/pages/upskill/PlansPageComponent';
import { SkillInterviewPageComponent } from '@/pages/upskill/SkillInterviewPageComponent';
import { TeamPageComponent } from '@/pages/upskill/TeamPageComponent';
import { UpskillDashboardPageComponent } from '@/pages/upskill/UpskillDashboardPageComponent';
import { UpskillHelpPageComponent } from '@/pages/upskill/UpskillHelpPageComponent';
import { UsersPageComponent } from '@/pages/users/UsersPageComponent';
import {
	redirectIfSignedInLoader,
	requireAuthLoader,
	requireInvitedLoader,
	requireNoBusinessLoader,
	requirePermissionLoader,
	requireResumeAccessLoader,
} from '@/routes/route-guards';

const {
	ticket,
	chat,
	eoh,
	knowledge,
	directory,
	access,
	learning,
	leave,
	expense,
	asset,
	subscription,
	user,
	role,
} = DefinedUserPermissions;

export const appRouter = createBrowserRouter([
	{
		path: '/login',
		loader: redirectIfSignedInLoader,
		// Blank while the saved sign-in is checked, so a signed-in person never sees the form flash.
		HydrateFallback: () => null,
		Component: LoginPageComponent,
	},
	{
		path: '/register',
		loader: redirectIfSignedInLoader,
		HydrateFallback: () => null,
		Component: RegisterPageComponent,
	},
	{
		path: '/verify-email',
		loader: redirectIfSignedInLoader,
		HydrateFallback: () => null,
		Component: VerifyEmailPageComponent,
	},
	{
		path: '/activate',
		loader: requireInvitedLoader,
		HydrateFallback: () => null,
		Component: ActivateAccountPageComponent,
	},
	{
		path: '/create-business',
		loader: requireNoBusinessLoader,
		HydrateFallback: () => null,
		Component: CreateBusinessPageComponent,
	},
	{
		path: '/forgot-password',
		loader: redirectIfSignedInLoader,
		HydrateFallback: () => null,
		Component: ForgotPasswordPageComponent,
	},
	{
		path: '/',
		loader: requireAuthLoader,
		HydrateFallback: LoadingScreenComponent,
		Component: DashboardLayoutComponent,
		children: [
			{ index: true, Component: HomePageComponent },
			{ path: 'news', Component: NewsPageComponent },
			{ path: 'news/:newsId', Component: NewsItemPageComponent },
			{ path: 'guidelines/:guidelineId', Component: GuidelinePageComponent },
			{
				path: 'help-desk',
				loader: requirePermissionLoader([ticket.view]),
				Component: HelpDeskPageComponent,
			},
			{
				path: 'help-desk/tickets/:ticketId',
				loader: requirePermissionLoader([ticket.view]),
				Component: TicketDetailPageComponent,
			},
			{
				path: 'help-desk/access',
				loader: requirePermissionLoader([access.view]),
				Component: MyAccessPageComponent,
			},
			{
				path: 'help-desk/access/manage',
				loader: requirePermissionLoader([access.grant]),
				Component: ManageAccessPageComponent,
			},
			{
				path: 'help-desk/tools',
				loader: requirePermissionLoader([access.connectTool]),
				Component: ToolsPageComponent,
			},
			{
				path: 'help-desk/audit',
				loader: requirePermissionLoader([access.readAudit]),
				Component: AuditLogPageComponent,
			},
			{
				path: 'knowledge',
				loader: requirePermissionLoader([knowledge.view]),
				Component: KnowledgePageComponent,
			},
			{
				path: 'knowledge/new',
				loader: requirePermissionLoader([knowledge.add]),
				Component: ArticleEditorPageComponent,
			},
			{
				path: 'knowledge/articles/:articleId',
				loader: requirePermissionLoader([knowledge.view]),
				Component: ArticlePageComponent,
			},
			{
				path: 'knowledge/articles/:articleId/edit',
				loader: requirePermissionLoader([knowledge.add]),
				Component: ArticleEditorPageComponent,
			},
			{
				path: 'team',
				loader: requirePermissionLoader([chat.use]),
				Component: ChatPageComponent,
			},
			{
				path: 'team/people',
				loader: requirePermissionLoader([directory.view]),
				Component: PeoplePageComponent,
			},
			// Chat and People used to live under the help desk. Old links, such as a saved notification, still land.
			{
				path: 'help-desk/chat',
				loader: ({ request }: { request: Request }) =>
					redirect(`/team${new URL(request.url).search}`),
			},
			{ path: 'help-desk/people', loader: () => redirect('/team/people') },
			{
				path: 'eoh',
				loader: requirePermissionLoader([eoh.use]),
				Component: EohResumesPageComponent,
			},
			{
				path: 'eoh/new',
				loader: requirePermissionLoader([eoh.manage]),
				Component: EohResumeEditPageComponent,
			},
			{
				path: 'eoh/:email/edit',
				loader: requireResumeAccessLoader,
				Component: EohResumeEditPageComponent,
			},
			// The resumes used to be at /eoh/resumes. Old links still land.
			{ path: 'eoh/resumes', loader: () => redirect('/eoh') },
			{
				path: 'upskill',
				loader: requirePermissionLoader([learning.view]),
				Component: UpskillDashboardPageComponent,
			},
			{
				path: 'upskill/interview',
				loader: requirePermissionLoader([learning.view]),
				Component: SkillInterviewPageComponent,
			},
			{
				path: 'upskill/plans',
				loader: requirePermissionLoader([learning.view]),
				Component: PlansPageComponent,
			},
			{
				path: 'upskill/plans/:planId',
				loader: requirePermissionLoader([learning.view]),
				Component: PlanDetailPageComponent,
			},
			{
				path: 'upskill/check-in',
				loader: requirePermissionLoader([learning.view]),
				Component: CheckInPageComponent,
			},
			{
				path: 'upskill/assignments',
				loader: requirePermissionLoader([learning.view]),
				Component: AssignmentsPageComponent,
			},
			{
				path: 'upskill/team',
				loader: requirePermissionLoader([learning.approvePlan]),
				Component: TeamPageComponent,
			},
			{
				path: 'upskill/assign',
				loader: requirePermissionLoader([learning.assign]),
				Component: AssignCoursesPageComponent,
			},
			{
				path: 'upskill/help',
				loader: requirePermissionLoader([learning.view]),
				Component: UpskillHelpPageComponent,
			},
			{ path: 'profile', Component: ProfilePageComponent },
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
				path: 'assets/subscriptions',
				loader: requirePermissionLoader([subscription.view]),
				Component: SubscriptionsPageComponent,
			},
			{
				path: 'assets/subscriptions/:subscriptionId',
				loader: requirePermissionLoader([subscription.view]),
				Component: SubscriptionDetailPageComponent,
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
