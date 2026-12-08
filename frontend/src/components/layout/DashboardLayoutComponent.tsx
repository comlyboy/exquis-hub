import { useState } from 'react';
import { Link, Outlet } from 'react-router';

import { SidebarComponent } from '@/components/layout/SidebarComponent';
import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { MenuIcon } from '@/components/ui/icons';
import { ThemeToggleComponent } from '@/components/ui/ThemeToggleComponent';

/** The frame around every workspace page: side navigation on desktop, a drawer on smaller screens. */
export function DashboardLayoutComponent() {
	const [isMenuOpen, setIsMenuOpen] = useState(false);

	return (
		<div className="min-h-dvh lg:flex">
			<a
				href="#main-content"
				className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-panel focus:px-3 focus:py-2"
			>
				Skip to content
			</a>
			<aside className="sticky top-0 hidden h-dvh w-52 shrink-0 border-r border-rule px-2.5 py-5 lg:block">
				<SidebarComponent />
			</aside>

			<div className="flex min-w-0 flex-1 flex-col">
				<header className="sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-rule bg-paper/85 px-[clamp(16px,3vw,28px)] backdrop-blur">
					<Link to="/" className="no-underline lg:hidden">
						<BrandWordmarkComponent />
					</Link>
					<div className="ml-auto flex items-center gap-2">
						<ThemeToggleComponent />
						<Link
							to="/login"
							className="rounded-full border border-rule bg-panel px-4 py-2 text-sm font-semibold text-ink no-underline hover:border-edge"
						>
							Sign in
						</Link>
						<button
							type="button"
							aria-label="Open menu"
							onClick={() => setIsMenuOpen(true)}
							className="grid size-10 cursor-pointer place-items-center rounded-xl hover:bg-brand-soft lg:hidden"
						>
							<MenuIcon className="size-5" />
						</button>
					</div>
				</header>

				<main
					id="main-content"
					className="w-full max-w-6xl px-[clamp(16px,3vw,28px)] pt-6 pb-16"
				>
					<Outlet />
				</main>
			</div>

			<DialogLayoutComponent
				variant="drawer"
				title="Menu"
				isOpen={isMenuOpen}
				onClose={() => setIsMenuOpen(false)}
			>
				<SidebarComponent onNavigate={() => setIsMenuOpen(false)} />
			</DialogLayoutComponent>
		</div>
	);
}
