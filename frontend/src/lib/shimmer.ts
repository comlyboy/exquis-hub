export type ShimmerVariant = 'home' | 'list' | 'cards' | 'detail';

/** Which shape a page has, so its loading placeholder matches. */
export function shimmerFor(pathname: string): ShimmerVariant {
	if (pathname === '/') return 'home';
	if (['/courses', '/assets', '/users/roles'].includes(pathname))
		return 'cards';
	if (
		pathname === '/hr' ||
		pathname.startsWith('/courses/') ||
		pathname.startsWith('/users/roles/')
	)
		return 'detail';
	return 'list';
}
