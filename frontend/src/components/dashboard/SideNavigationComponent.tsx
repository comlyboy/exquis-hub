import { NavLink } from 'react-router';

import { type INavigationItem } from '@/components/dashboard/navigation';
import { parseClassnames } from '@/utils/parseClassnames';

interface ISideNavigationComponentProps {
	items: INavigationItem[];
	/** Called when a link is followed, so the phone drawer can close. */
	onNavigate?: () => void;
	/** `compact` for the sidebar, `comfortable` (bigger touch targets) for the phone drawer. */
	size?: 'compact' | 'comfortable';
}

/** The modules as a vertical list with icons, used by the sidebar and by the phone drawer. */
export function SideNavigationComponent({
	items,
	onNavigate,
	size = 'comfortable',
}: ISideNavigationComponentProps) {
	return (
		<nav
			aria-label="Main"
			className={parseClassnames('flex flex-col', {
				'gap-0.5': size === 'compact',
				'gap-1': size === 'comfortable',
			})}
		>
			{items.map(({ label, to, icon: Icon }) => (
				<NavLink
					key={to}
					to={to}
					end={to === '/'}
					onClick={onNavigate}
					className={({ isActive }) =>
						parseClassnames(
							'flex items-center rounded-full whitespace-nowrap',
							{
								'gap-2.5 px-3 py-2': size === 'compact',
								'gap-3 px-4 py-2.5': size === 'comfortable',
								'bg-invert font-medium text-on-invert': isActive,
								'hover:bg-rule/60': !isActive,
							},
						)
					}
				>
					<Icon
						className={parseClassnames('shrink-0', {
							'size-4.5': size === 'compact',
							'size-5': size === 'comfortable',
						})}
					/>
					{label}
				</NavLink>
			))}
		</nav>
	);
}
