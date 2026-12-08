import { Link, NavLink } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { sidebarNavigation } from '@/components/layout/navigation';
import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { branding } from '@/config/branding';

/** `onNavigate` lets the phone drawer close when a link is followed. */
export function SidebarComponent({ onNavigate }: { onNavigate?: () => void }) {
	return (
		<div>
			<Link to="/" onClick={onNavigate} className="block px-2 no-underline">
				<BrandWordmarkComponent />
			</Link>
			<p className="mt-1 px-2 text-xs text-mute">{branding.companyName}</p>

			<nav aria-label="Main" className="mt-6 flex flex-col gap-1">
				{sidebarNavigation.map(({ label, to, icon: Icon }) => (
					<NavLink
						key={to}
						to={to}
						end={to === '/'}
						onClick={onNavigate}
						className={({ isActive }) =>
							parseClassnames(
								'flex items-center gap-3 rounded-[10px] border px-2.5 py-2 text-[15px] text-ink no-underline transition-colors',
								{
									'border-rule bg-panel font-semibold': isActive,
									'border-transparent font-medium hover:bg-panel/70': !isActive,
								},
							)
						}
					>
						<Icon className="size-4.5 shrink-0" /> {label}
					</NavLink>
				))}
			</nav>
		</div>
	);
}
