import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SectionTabsComponent } from '@/components/ui/SectionTabsComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { useCanView } from '@/store/auth.store';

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
			<SectionTabsComponent label="Upskill" sections={sections} />
		</>
	);
}
