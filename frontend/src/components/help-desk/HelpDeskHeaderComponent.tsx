import { type ReactNode } from 'react';
import { NavLink } from 'react-router';

import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { useCanView } from '@/store/auth.store';
import { parseClassnames } from '@/utils/parseClassnames';

interface IHelpDeskHeaderComponentProps {
	title: string;
	actionLabel?: string;
	onAction?: () => void;
	/** Where the main action goes, when it only opens another page. */
	actionTo?: string;
	/** Extra buttons in the title row, such as Back on a detail page. */
	children?: ReactNode;
}

/** The title and the sections of the help desk. Each shows only to those who may use it. */
export function HelpDeskHeaderComponent({
	children,
	...props
}: IHelpDeskHeaderComponentProps) {
	const { access } = DefinedUserPermissions;
	const canSeeOwnAccess = useCanView([access.view]);
	const canGrant = useCanView([access.grant]);
	const canConnect = useCanView([access.connectTool]);
	const canReadAudit = useCanView([access.readAudit]);

	const sections = [
		{ label: 'Tickets', to: '/help-desk', isShown: true },
		{ label: 'My access', to: '/help-desk/access', isShown: canSeeOwnAccess },
		{
			label: 'Manage access',
			to: '/help-desk/access/manage',
			isShown: canGrant,
		},
		{ label: 'Tools', to: '/help-desk/tools', isShown: canConnect },
		{ label: 'Audit log', to: '/help-desk/audit', isShown: canReadAudit },
	].filter((section) => section.isShown);

	return (
		<>
			<PageHeaderComponent {...props}>{children}</PageHeaderComponent>
			<nav aria-label="Help desk" className="flex flex-wrap gap-2">
				{sections.map((section) => (
					<NavLink
						key={section.to}
						to={section.to}
						end
						className={({ isActive }) =>
							parseClassnames(
								'flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-normal',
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
		</>
	);
}
