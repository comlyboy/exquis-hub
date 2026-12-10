import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';

import { navigation } from '@/components/dashboard/navigation';
import { NotificationsComponent } from '@/components/dashboard/NotificationsComponent';
import { SideNavigationComponent } from '@/components/dashboard/SideNavigationComponent';
import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { MenuIcon } from '@/components/ui/icons';
import { PageShimmerComponent } from '@/components/ui/PageShimmerComponent';
import { ThemeToggleComponent } from '@/components/ui/ThemeToggleComponent';
import { useSimulatedLoading } from '@/hooks/useSimulatedLoading';
import { shimmerFor } from '@/lib/shimmer';
import { hasPermission, useSession } from '@/store/auth.store';

/** A sidebar on wide screens (1024px and up), a top bar with a drawer menu on smaller ones. */
export function DashboardLayoutComponent() {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const { pathname } = useLocation();
	const isLoading = useSimulatedLoading(pathname);
	const session = useSession();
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

			<aside className="hidden w-[272px] shrink-0 p-4 pr-0 lg:block">
				<div className="sticky top-4 flex h-[calc(100dvh-2rem)] flex-col gap-6 overflow-y-auto rounded-[32px] border border-rule bg-panel p-4">
					<Link to="/" className="px-3 pt-2">
						<BrandWordmarkComponent />
					</Link>
					<div className="flex-1">
						<SideNavigationComponent items={visibleNavigation} />
					</div>
					<Link
						to="/profile"
						aria-label={`${session?.name ?? ''}, your profile`}
						title="Your profile"
						className="flex items-center gap-3 rounded-full border border-rule p-2 pr-4 hover:border-ink"
					>
						<span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-sm font-medium text-on-accent">
							{session?.initials}
						</span>
						<span className="flex min-w-0 flex-col">
							<span className="truncate text-[15px]">{session?.name}</span>
							<span className="text-[12px] text-mute">Your profile</span>
						</span>
					</Link>
				</div>
			</aside>

			<div className="min-w-0 flex-1">
				<header className="mx-4 mt-4 mb-5 flex items-center justify-between gap-3 rounded-[32px] border border-rule bg-panel px-3 py-2.5 sm:mx-10 sm:px-5 lg:justify-end lg:border-0 lg:bg-transparent lg:px-0">
					<div className="flex items-center gap-3 lg:hidden">
						<IconButtonComponent
							label="Open menu"
							icon={MenuIcon}
							onClick={() => setIsMenuOpen(true)}
						/>
						<Link to="/">
							<BrandWordmarkComponent />
						</Link>
					</div>
					<div className="flex items-center gap-2">
						<ThemeToggleComponent />
						<span className="hidden sm:block">
							<NotificationsComponent />
						</span>
						<Link
							to="/profile"
							aria-label={`${session?.name ?? ''}, your profile`}
							title="Your profile"
							className="grid size-12 place-items-center rounded-full bg-accent font-medium text-on-accent lg:hidden"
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
