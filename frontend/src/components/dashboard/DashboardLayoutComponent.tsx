import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';

import { navigation } from '@/components/dashboard/navigation';
import { NotificationsComponent } from '@/components/dashboard/NotificationsComponent';
import { SideNavigationComponent } from '@/components/dashboard/SideNavigationComponent';
import { BrandIconComponent } from '@/components/ui/BrandIconComponent';
import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { MenuIcon, SidebarIcon } from '@/components/ui/icons';
import { PageShimmerComponent } from '@/components/ui/PageShimmerComponent';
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
				<div className="sticky top-3 flex h-[calc(100dvh-1.5rem)] flex-col gap-4 overflow-y-auto rounded-[28px] border border-rule bg-panel p-3">
					<div
						className={parseClassnames('flex items-center pt-1.5', {
							'justify-center': isCollapsed,
							'justify-between px-3': !isCollapsed,
						})}
					>
						<Link to="/" aria-label="Exquis Hub home">
							{isCollapsed ? (
								<BrandIconComponent className="size-9" />
							) : (
								<BrandWordmarkComponent className="text-[19px]" />
							)}
						</Link>
					</div>
					<div className="flex-1">
						<SideNavigationComponent
							items={visibleNavigation}
							size="compact"
							isCollapsed={isCollapsed}
						/>
					</div>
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
						<SidebarIcon className="size-4.5 shrink-0" />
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
								<span className="text-[11px] text-mute">Your profile</span>
							</span>
						)}
					</Link>
				</div>
			</aside>

			<div className="min-w-0 flex-1">
				<header className="mx-4 mt-4 mb-5 flex items-center justify-between gap-3 rounded-4xl border border-rule bg-panel px-3 py-2.5 sm:mx-10 sm:px-5 lg:hidden">
					<div className="flex items-center gap-3">
						<IconButtonComponent
							label="Open menu"
							icon={MenuIcon}
							onClick={() => setIsMenuOpen(true)}
						/>
						<Link
							to="/"
							aria-label="Exquis Hub home"
							className="flex items-center"
						>
							<BrandWordmarkComponent className="text-[16px]" />
						</Link>
					</div>
					<div className="flex items-center gap-2">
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
