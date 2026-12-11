import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SectionTabsComponent } from '@/components/ui/SectionTabsComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { useCanView } from '@/store/auth.store';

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
				<SectionTabsComponent label="Assets" sections={sections} />
			)}
		</>
	);
}
