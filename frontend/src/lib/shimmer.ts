export type ShimmerVariant =
	| 'home'
	| 'help-desk'
	| 'upskill'
	| 'upskill-list'
	| 'upskill-cards'
	| 'upskill-form'
	| 'profile'
	| 'hr'
	| 'expenses'
	| 'assets'
	| 'users'
	| 'roles'
	| 'role-detail'
	| 'role-add'
	| 'none';

const exactPaths: Record<string, ShimmerVariant> = {
	'/': 'home',
	'/help-desk': 'help-desk',
	'/team': 'upskill-list',
	'/help-desk/access': 'upskill-cards',
	'/help-desk/access/manage': 'upskill-list',
	'/help-desk/tools': 'upskill-cards',
	'/help-desk/audit': 'upskill-list',
	'/team/people': 'upskill-cards',
	'/news': 'upskill-cards',
	'/eoh': 'upskill-cards',
	'/knowledge': 'upskill-cards',
	'/knowledge/new': 'upskill-form',
	'/upskill': 'upskill',
	'/upskill/interview': 'upskill-form',
	'/upskill/plans': 'upskill-cards',
	'/upskill/check-in': 'upskill-form',
	'/upskill/assignments': 'upskill-cards',
	'/upskill/team': 'upskill-cards',
	'/upskill/assign': 'upskill-list',
	'/upskill/help': 'upskill',
	'/profile': 'profile',
	'/hr': 'hr',
	'/expenses': 'expenses',
	'/assets': 'assets',
	'/assets/subscriptions': 'upskill-cards',
	'/users': 'users',
	'/users/roles': 'roles',
	'/users/roles/add': 'role-add',
};

/** Which placeholder a page gets while it loads. A new page adds its path here. */
export function shimmerFor(pathname: string): ShimmerVariant {
	const exact = exactPaths[pathname];
	if (exact) return exact;
	if (pathname.startsWith('/upskill/plans/')) return 'profile';
	if (pathname.startsWith('/knowledge/articles/')) return 'profile';
	if (pathname.startsWith('/news/') || pathname.startsWith('/guidelines/'))
		return 'profile';
	if (pathname.startsWith('/help-desk/tickets/')) return 'profile';
	if (pathname.startsWith('/assets/subscriptions/')) return 'profile';
	if (pathname.startsWith('/users/roles/')) return 'role-detail';
	if (pathname.startsWith('/eoh/')) return 'upskill-form';
	return 'none';
}
