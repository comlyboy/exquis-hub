import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';

import { navigation } from '@/components/dashboard/navigation';
import { NotificationsComponent } from '@/components/dashboard/NotificationsComponent';
import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { MenuIcon } from '@/components/ui/icons';
import { PageShimmerComponent } from '@/components/ui/PageShimmerComponent';
import { ThemeToggleComponent } from '@/components/ui/ThemeToggleComponent';
import { useSimulatedLoading } from '@/hooks/useSimulatedLoading';
import { shimmerFor } from '@/lib/shimmer';
import { hasPermission, useSession } from '@/store/auth.store';
import { parseClassnames } from '@/utils/parseClassnames';

/** Pill navigation on wide screens (1280px and up, where all the modules fit), a drawer on smaller ones. */
export function DashboardLayoutComponent() {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const { pathname } = useLocation();
	const isLoading = useSimulatedLoading(pathname);
	const session = useSession();
	const visibleNavigation = navigation.filter((item) =>
		hasPermission(session, item.requiredPermissions),
	);

	return (
		<div className="min-h-dvh">
			<a
				href="#main-content"
				className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-panel focus:px-4 focus:py-2"
			>
				Skip to content
			</a>
			<header className="mx-4 mt-4 mb-5 flex items-center justify-between gap-3 rounded-[32px] border border-rule bg-panel px-3 py-2.5 sm:mx-10 sm:px-5">
				<div className="flex items-center gap-3">
					<span className="xl:hidden">
						<IconButtonComponent
							label="Open menu"
							icon={MenuIcon}
							onClick={() => setIsMenuOpen(true)}
						/>
					</span>
					<Link to="/">
						<BrandWordmarkComponent />
					</Link>
				</div>
				<nav aria-label="Main" className="hidden gap-0.5 xl:flex 2xl:gap-1">
					{visibleNavigation.map(({ label, to }) => (
						<NavLink
							key={to}
							to={to}
							end={to === '/'}
							className={({ isActive }) =>
								parseClassnames(
									'rounded-full px-2.5 py-2.5 whitespace-nowrap 2xl:px-4',
									{
										'bg-invert font-medium text-on-invert': isActive,
										'hover:bg-rule/60': !isActive,
									},
								)
							}
						>
							{label}
						</NavLink>
					))}
				</nav>
				<div className="flex items-center gap-2">
					<ThemeToggleComponent />
					<span className="hidden sm:block">
						<NotificationsComponent />
					</span>
					<Link
						to="/profile"
						aria-label={`${session?.name ?? ''}, your profile`}
						title="Your profile"
						className="grid size-12 place-items-center rounded-full bg-accent font-medium text-on-accent"
					>
						{session?.initials}
					</Link>
				</div>
			</header>

			<main
				id="main-content"
				className="flex flex-col gap-7 px-4 pt-2 pb-12 sm:px-10"
			>
				{isLoading ? (
					<PageShimmerComponent variant={shimmerFor(pathname)} />
				) : (
					<Outlet />
				)}
			</main>

			<DialogLayoutComponent
				variant="drawer"
				title="Menu"
				isOpen={isMenuOpen}
				onClose={() => setIsMenuOpen(false)}
			>
				<nav aria-label="Main" className="flex flex-col gap-1">
					{visibleNavigation.map(({ label, to, icon: Icon }) => (
						<NavLink
							key={to}
							to={to}
							end={to === '/'}
							onClick={() => setIsMenuOpen(false)}
							className={({ isActive }) =>
								parseClassnames(
									'flex items-center gap-3 rounded-full px-4 py-3',
									{
										'bg-invert font-medium text-on-invert': isActive,
									},
								)
							}
						>
							<Icon className="size-5" />
							{label}
						</NavLink>
					))}
				</nav>
			</DialogLayoutComponent>
		</div>
	);
}
