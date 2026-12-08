import { type ReactElement } from 'react';

import { type IIconProps } from '@/components/ui/icons';

interface IIconButtonComponentProps {
	label: string;
	icon: (props: IIconProps) => ReactElement;
	onClick: () => void;
}

export function IconButtonComponent({
	label,
	icon: Icon,
	onClick,
}: IIconButtonComponentProps) {
	return (
		<button
			type="button"
			aria-label={label}
			onClick={onClick}
			className="grid size-10 cursor-pointer place-items-center rounded-md text-mute hover:bg-brand-soft hover:text-ink"
		>
			<Icon className="size-5" />
		</button>
	);
}
