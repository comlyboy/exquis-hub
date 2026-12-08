import { type ReactElement } from 'react';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { type IIconProps } from '@/components/ui/icons';

interface IEmptyStateComponentProps {
	icon: (props: IIconProps) => ReactElement;
	title: string;
	description: string;
}

export function EmptyStateComponent({
	icon: Icon,
	title,
	description,
}: IEmptyStateComponentProps) {
	return (
		<CardLayoutComponent
			variant="dashed"
			className="flex flex-col items-center px-6 py-16 text-center"
		>
			<span className="grid size-14 place-items-center rounded-full bg-brand-soft text-brand">
				<Icon className="size-6" />
			</span>
			<h2 className="mt-5 text-2xl font-bold tracking-[-0.03em]">{title}</h2>
			<p className="mt-2 max-w-sm text-mute">{description}</p>
		</CardLayoutComponent>
	);
}
