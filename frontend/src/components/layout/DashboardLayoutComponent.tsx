import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { navigation } from '@/components/layout/navigation';
import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { BellIcon, MenuIcon } from '@/components/ui/icons';
import { ThemeToggleComponent } from '@/components/ui/ThemeToggleComponent';
import { notifyNotConnected } from '@/lib/not-connected';
import { hasPermission, useAuthStore, useSession } from '@/store/auth.store';

/** Pill navigation on wide screens, a drawer on smaller ones. */
export function DashboardLayoutComponent() {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const navigate = useNavigate();
	const session = useSession();
	const signOut = useAuthStore((state) => state.signOut);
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
			<header className="flex items-center justify-between gap-3 px-4 py-5 sm:px-10">
				<div className="flex items-center gap-3">
					<span className="lg:hidden">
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
				<nav
					aria-label="Main"
					className="hidden gap-0.5 rounded-full bg-panel p-1.5 lg:flex xl:gap-1"
				>
					{visibleNavigation.map(({ label, to }) => (
						<NavLink
							key={to}
							to={to}
							end={to === '/'}
							className={({ isActive }) =>
								parseClassnames(
									'rounded-full px-3 py-2.5 whitespace-nowrap xl:px-5',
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
						<IconButtonComponent
							label="Notifications"
							icon={BellIcon}
							onClick={() => notifyNotConnected('Notifications')}
						/>
					</span>
					<button
						type="button"
						aria-label={`${session?.name ?? ''}, sign out`}
						title="Sign out"
						onClick={() => {
							signOut();
							navigate('/login');
						}}
						className="grid size-12 cursor-pointer place-items-center rounded-full bg-accent font-medium text-on-accent"
					>
						{session?.initials}
					</button>
				</div>
			</header>

			<main
				id="main-content"
				className="flex flex-col gap-7 px-4 pt-2 pb-12 sm:px-10"
			>
				<Outlet />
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
