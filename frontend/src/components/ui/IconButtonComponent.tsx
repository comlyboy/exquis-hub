import { type ReactElement } from 'react';

import { type IIconProps } from '@/components/ui/icons';
import { parseClassnames } from '@/utils/parseClassnames';

interface IIconButtonComponentProps {
	label: string;
	icon: (props: IIconProps) => ReactElement;
	onClick: () => void;
	/** `onAccent` is outlined and `solid` is filled, both for accent panels. */
	variant?: 'outline' | 'onAccent' | 'solid';
	size?: 'small' | 'normal' | 'large';
}

export function IconButtonComponent({
	label,
	icon: Icon,
	onClick,
	variant = 'outline',
	size = 'normal',
}: IIconButtonComponentProps) {
	return (
		<button
			type="button"
			aria-label={label}
			title={label}
			onClick={onClick}
			className={parseClassnames(
				'grid shrink-0 cursor-pointer place-items-center rounded-full border',
				{
					'size-10': size === 'small',
					'size-12': size === 'normal',
					'size-[72px]': size === 'large',
					'border-rule hover:border-ink': variant === 'outline',
					'border-on-accent text-on-accent hover:bg-on-accent hover:text-accent':
						variant === 'onAccent',
					'border-deep bg-deep text-chip hover:opacity-80': variant === 'solid',
				},
			)}
		>
			<Icon className="size-5.5" />
		</button>
	);
}
