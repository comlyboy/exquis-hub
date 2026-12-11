import { type ReactNode } from 'react';

import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SectionTabsComponent } from '@/components/ui/SectionTabsComponent';

interface IEohHeaderComponentProps {
	title: string;
	subtitle?: string;
	children?: ReactNode;
	actionLabel?: string;
	onAction?: () => void;
}

/** The title and the sections of EOH: checking people against a job, and the resumes that checking uses. */
export function EohHeaderComponent(props: IEohHeaderComponentProps) {
	return (
		<>
			<PageHeaderComponent {...props} />
			<SectionTabsComponent
				label="EOH"
				sections={[
					{ label: 'Job matching', to: '/eoh' },
					{ label: 'Resumes', to: '/eoh/resumes' },
				]}
			/>
		</>
	);
}
