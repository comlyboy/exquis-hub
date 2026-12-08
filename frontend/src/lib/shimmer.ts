export type ShimmerVariant =
	| 'home'
	| 'help-desk'
	| 'courses'
	| 'lesson'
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
	'/courses': 'courses',
	'/hr': 'hr',
	'/expenses': 'expenses',
	'/assets': 'assets',
	'/users': 'users',
	'/users/roles': 'roles',
	'/users/roles/add': 'role-add',
};

/** Which placeholder a page gets while it loads. A new page adds its path here. */
export function shimmerFor(pathname: string): ShimmerVariant {
	const exact = exactPaths[pathname];
	if (exact) return exact;
	if (pathname.startsWith('/courses/')) return 'lesson';
	if (pathname.startsWith('/users/roles/')) return 'role-detail';
	return 'none';
}
