import { type ReactElement } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { type IIconProps } from '@/components/ui/icons';

interface IIconButtonComponentProps {
	label: string;
	icon: (props: IIconProps) => ReactElement;
	onClick: () => void;
	/** `onAccent` is outlined and `solid` is filled, both for yellow panels. */
	variant?: 'outline' | 'onAccent' | 'solid';
	size?: 'normal' | 'large';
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
					'size-12': size === 'normal',
					'size-[72px]': size === 'large',
					'border-rule hover:border-ink': variant === 'outline',
					'border-on-accent text-on-accent hover:bg-on-accent hover:text-accent':
						variant === 'onAccent',
					'border-on-accent bg-on-accent text-chip hover:opacity-80':
						variant === 'solid',
				},
			)}
		>
			<Icon className="size-5" />
		</button>
	);
}
