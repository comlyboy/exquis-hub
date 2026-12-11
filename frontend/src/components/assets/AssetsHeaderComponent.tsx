import { NavLink } from 'react-router';

import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { useCanView } from '@/store/auth.store';
import { parseClassnames } from '@/utils/parseClassnames';

interface IAssetsHeaderComponentProps {
	title: string;
	children?: React.ReactNode;
	actionLabel?: string;
	onAction?: () => void;
	actionTo?: string;
}

/** The title and the sections of Assets: equipment the company owns and subscriptions it pays for. */
export function AssetsHeaderComponent(props: IAssetsHeaderComponentProps) {
	const canSeeSubscriptions = useCanView([
		DefinedUserPermissions.subscription.view,
	]);
	const sections = [
		{ label: 'Equipment', to: '/assets', isShown: true },
		{
			label: 'Subscriptions',
			to: '/assets/subscriptions',
			isShown: canSeeSubscriptions,
		},
	].filter((section) => section.isShown);

	return (
		<>
			<PageHeaderComponent {...props} />
			{sections.length > 1 && (
				<nav aria-label="Assets" className="flex flex-wrap gap-2">
					{sections.map((section) => (
						<NavLink
							key={section.to}
							to={section.to}
							end={section.to === '/assets'}
							className={({ isActive }) =>
								parseClassnames(
									'rounded-full border px-4 py-2 text-sm font-normal',
									{
										'border-invert bg-invert text-on-invert': isActive,
										'border-rule hover:border-ink': !isActive,
									},
								)
							}
						>
							{section.label}
						</NavLink>
					))}
				</nav>
			)}
		</>
	);
}
