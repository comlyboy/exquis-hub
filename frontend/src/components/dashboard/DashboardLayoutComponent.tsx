import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';

import { navigation } from '@/components/dashboard/navigation';
import { NotificationsComponent } from '@/components/dashboard/NotificationsComponent';
import { SideNavigationComponent } from '@/components/dashboard/SideNavigationComponent';
import { BrandIconComponent } from '@/components/ui/BrandIconComponent';
import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { MenuIcon, SidebarIcon, TourIcon } from '@/components/ui/icons';
import { PageShimmerComponent } from '@/components/ui/PageShimmerComponent';
import { getTourSeen } from '@/database/preferences.db';
import { useProductTour } from '@/hooks/useProductTour';
import { useSimulatedLoading } from '@/hooks/useSimulatedLoading';
import { shimmerFor } from '@/lib/shimmer';
import { hasPermission, useSession } from '@/store/auth.store';
import { useSidebarStore } from '@/store/sidebar.store';
import { parseClassnames } from '@/utils/parseClassnames';

/** A sidebar on wide screens (1024px and up), a top bar with a drawer menu on smaller ones. */
export function DashboardLayoutComponent() {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const { pathname } = useLocation();
	const isLoading = useSimulatedLoading(pathname);
	const session = useSession();
	const { isCollapsed, toggle } = useSidebarStore();
	const startTour = useProductTour();
	const email = session?.email;

	// A person who has never seen the tour gets it once, the first time they open the app.
	useEffect(() => {
		if (!email) return;
		let isCancelled = false;
		getTourSeen(email)
			.then((hasSeen) => {
				if (!hasSeen && !isCancelled) void startTour();
			})
			.catch((error) => console.warn('Tour choice not read', error));
		return () => {
			isCancelled = true;
		};
		// Starts on who signed in, not on every change of the tour's own callback.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [email]);
	const visibleNavigation = navigation.filter((item) =>
		hasPermission(session, item.requiredPermissions),
	);

	return (
		<div className="min-h-dvh lg:flex">
			<a
				href="#main-content"
				className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-panel focus:px-4 focus:py-2"
			>
				Skip to content
			</a>

			<aside
				className={parseClassnames(
					'hidden shrink-0 p-3 pr-0 lg:block',
					isCollapsed ? 'w-19' : 'w-46',
				)}
			>
				<div className="sticky top-3 flex h-[calc(100dvh-1.5rem)] flex-col gap-4 overflow-y-auto rounded-[20px] border border-rule bg-panel p-3">
					<div className="flex items-center justify-center pt-1.5">
						<Link
							to="/"
							aria-label="Exquis Hub home"
							className="flex items-center"
						>
							{isCollapsed ? (
								<BrandIconComponent className="size-8" />
							) : (
								<BrandWordmarkComponent className="text-[16px]" />
							)}
						</Link>
					</div>
					<div data-tour="sidebar-nav" className="flex-1">
						<SideNavigationComponent
							items={visibleNavigation}
							size="compact"
							isCollapsed={isCollapsed}
						/>
					</div>
					<button
						type="button"
						data-tour="take-tour"
						onClick={() => void startTour()}
						aria-label="Take a tour"
						title="Take a tour"
						className={parseClassnames(
							'flex cursor-pointer items-center rounded-full py-2 text-mute hover:bg-rule/60 hover:text-ink',
							isCollapsed ? 'justify-center' : 'gap-2.5 px-3',
						)}
					>
						<TourIcon className="size-5.5 shrink-0" />
						{!isCollapsed && 'Take a tour'}
					</button>
					<button
						type="button"
						onClick={toggle}
						aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
						title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
						className={parseClassnames(
							'flex cursor-pointer items-center rounded-full py-2 text-mute hover:bg-rule/60 hover:text-ink',
							isCollapsed ? 'justify-center' : 'gap-2.5 px-3',
						)}
					>
						<SidebarIcon className="size-5.5 shrink-0" />
						{!isCollapsed && 'Collapse'}
					</button>
					<Link
						to="/profile"
						aria-label={`${session?.name ?? ''}, your profile`}
						title="Your profile"
						className={parseClassnames(
							'flex items-center rounded-full border border-rule hover:border-ink',
							isCollapsed ? 'justify-center p-1.5' : 'gap-2.5 p-1.5 pr-3',
						)}
					>
						<span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-[13px] font-medium text-on-accent">
							{session?.initials}
						</span>
						{!isCollapsed && (
							<span className="flex min-w-0 flex-col">
								<span className="truncate text-sm">{session?.name}</span>
								<span className="truncate text-[11px] text-mute">
									{session?.business?.name ?? 'Your profile'}
								</span>
							</span>
						)}
					</Link>
				</div>
			</aside>

			<div className="min-w-0 flex-1">
				<header className="mx-4 mt-4 mb-5 flex items-center justify-between gap-3 rounded-[20px] border border-rule bg-panel px-3 py-2.5 sm:mx-10 sm:px-5 lg:hidden">
					<div className="flex items-center gap-3">
						<span data-tour="menu-button" className="flex">
							<IconButtonComponent
								label="Open menu"
								icon={MenuIcon}
								onClick={() => setIsMenuOpen(true)}
							/>
						</span>
						<Link
							to="/"
							aria-label="Exquis Hub home"
							className="flex items-center"
						>
							<BrandWordmarkComponent className="text-[16px]" />
						</Link>
					</div>
					<div className="flex items-center gap-2">
						<span data-tour="notifications" className="hidden sm:block">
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
					className="flex flex-col gap-6 px-4 pt-2 pb-12 sm:px-10 lg:pt-8"
				>
					{isLoading ? (
						<PageShimmerComponent variant={shimmerFor(pathname)} />
					) : (
						<Outlet />
					)}
				</main>
			</div>

			<DialogLayoutComponent
				variant="drawer"
				title="Menu"
				isOpen={isMenuOpen}
				onClose={() => setIsMenuOpen(false)}
			>
				<SideNavigationComponent
					items={visibleNavigation}
					onNavigate={() => setIsMenuOpen(false)}
				/>
			</DialogLayoutComponent>
		</div>
	);
}
