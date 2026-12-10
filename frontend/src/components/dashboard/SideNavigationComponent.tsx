import { NavLink } from 'react-router';

import { type INavigationItem } from '@/components/dashboard/navigation';
import { parseClassnames } from '@/utils/parseClassnames';

interface ISideNavigationComponentProps {
	items: INavigationItem[];
	/** Called when a link is followed, so the phone drawer can close. */
	onNavigate?: () => void;
}

/** The modules as a vertical list with icons, used by the sidebar and by the phone drawer. */
export function SideNavigationComponent({
	items,
	onNavigate,
}: ISideNavigationComponentProps) {
	return (
		<nav aria-label="Main" className="flex flex-col gap-1">
			{items.map(({ label, to, icon: Icon }) => (
				<NavLink
					key={to}
					to={to}
					end={to === '/'}
					onClick={onNavigate}
					className={({ isActive }) =>
						parseClassnames(
							'flex items-center gap-3 rounded-full px-4 py-2.5 whitespace-nowrap',
							{
								'bg-invert font-medium text-on-invert': isActive,
								'hover:bg-rule/60': !isActive,
							},
						)
					}
				>
					<Icon className="size-5 shrink-0" />
					{label}
				</NavLink>
			))}
		</nav>
	);
}
