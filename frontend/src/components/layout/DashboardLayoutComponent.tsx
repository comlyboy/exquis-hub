import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { navigation } from '@/components/layout/navigation';
import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { BellIcon, MenuIcon } from '@/components/ui/icons';
import { ThemeToggleComponent } from '@/components/ui/ThemeToggleComponent';
import { currentUser } from '@/data/current-user';
import { notifyNotConnected } from '@/lib/not-connected';

/** Top navigation on wide screens, a drawer on smaller ones. */
export function DashboardLayoutComponent() {
	const [isMenuOpen, setIsMenuOpen] = useState(false);

	return (
		<div className="flex min-h-dvh flex-col">
			<a
				href="#main-content"
				className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-panel focus:px-3 focus:py-2"
			>
				Skip to content
			</a>
			<header className="sticky top-0 z-30 flex items-center gap-x-6 border-b border-rule bg-panel px-4 sm:px-8 xl:gap-x-10">
				<span className="lg:hidden">
					<IconButtonComponent
						label="Open menu"
						icon={MenuIcon}
						onClick={() => setIsMenuOpen(true)}
					/>
				</span>
				<Link to="/" className="py-5 no-underline">
					<BrandWordmarkComponent />
				</Link>
				<nav aria-label="Main" className="hidden gap-x-5 lg:flex xl:gap-x-8">
					{navigation.map(({ label, to, icon: Icon }) => (
						<NavLink
							key={to}
							to={to}
							end={to === '/'}
							className={({ isActive }) =>
								parseClassnames(
									'flex h-[68px] items-center gap-2.5 border-b-2 text-[15px] font-semibold whitespace-nowrap',
									{
										'border-brand text-brand-text': isActive,
										'border-transparent text-ink': !isActive,
									},
								)
							}
						>
							<Icon className="hidden size-5 xl:block" />
							{label}
						</NavLink>
					))}
				</nav>
				<div className="ml-auto flex items-center gap-2">
					<ThemeToggleComponent />
					<IconButtonComponent
						label="Notifications"
						icon={BellIcon}
						onClick={() => notifyNotConnected('Notifications')}
					/>
					<Link
						to="/login"
						aria-label={`${currentUser.fullName}, sign out`}
						title="Sign out"
						className="grid size-11 place-items-center rounded-[10px] bg-contrast font-bold text-on-contrast"
					>
						{currentUser.initials}
					</Link>
				</div>
			</header>

			<main id="main-content" className="flex-1 pb-10">
				<Outlet />
			</main>

			<DialogLayoutComponent
				variant="drawer"
				title="Menu"
				isOpen={isMenuOpen}
				onClose={() => setIsMenuOpen(false)}
			>
				<nav aria-label="Main" className="flex flex-col gap-1">
					{navigation.map(({ label, to, icon: Icon }) => (
						<NavLink
							key={to}
							to={to}
							end={to === '/'}
							onClick={() => setIsMenuOpen(false)}
							className={({ isActive }) =>
								parseClassnames(
									'flex items-center gap-3 rounded-md px-3 py-2.5 font-semibold',
									{
										'bg-brand-soft text-brand-text': isActive,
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
