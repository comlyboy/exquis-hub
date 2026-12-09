import { NavLink } from 'react-router';

import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { useCanView } from '@/store/auth.store';
import { parseClassnames } from '@/utils/parseClassnames';

interface IUpskillHeaderComponentProps {
	title: string;
	actionLabel?: string;
	onAction?: () => void;
	/** Where the main action goes, when it only opens another page. */
	actionTo?: string;
}

/** The title and the sections of Upskill. Team and Assign courses show only to those who may use them. */
export function UpskillHeaderComponent(props: IUpskillHeaderComponentProps) {
	const { learning } = DefinedUserPermissions;
	const hasTeam = useCanView([learning.approvePlan]);
	const canAssign = useCanView([learning.assign]);
	const sections = [
		{ label: 'Dashboard', to: '/upskill' },
		{ label: 'Skill interview', to: '/upskill/interview' },
		{ label: 'Plans', to: '/upskill/plans' },
		{ label: 'New check-in', to: '/upskill/check-in' },
		{ label: 'My assignments', to: '/upskill/assignments' },
		...(hasTeam ? [{ label: 'Team', to: '/upskill/team' }] : []),
		...(canAssign ? [{ label: 'Assign courses', to: '/upskill/assign' }] : []),
		{ label: 'Help', to: '/upskill/help' },
	];

	return (
		<>
			<PageHeaderComponent {...props} />
			<nav aria-label="Upskill" className="flex flex-wrap gap-2.5">
				{sections.map((section) => (
					<NavLink
						key={section.to}
						to={section.to}
						end={section.to === '/upskill'}
						className={({ isActive }) =>
							parseClassnames('rounded-full border px-5 py-2.5 font-normal', {
								'border-invert bg-invert text-on-invert': isActive,
								'border-rule hover:border-ink': !isActive,
							})
						}
					>
						{section.label}
					</NavLink>
				))}
			</nav>
		</>
	);
}
