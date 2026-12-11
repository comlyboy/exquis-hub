import { type ButtonHTMLAttributes } from 'react';

import {
	buttonClassNames,
	type ButtonSize,
	type ButtonVariant,
} from '@/utils/buttonClassNames';

interface IButtonComponentProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	/** `onAccent` is for buttons sitting on an accent panel. */
	variant?: ButtonVariant;
	size?: ButtonSize;
}

export function ButtonComponent({
	variant = 'outline',
	size = 'default',
	className,
	...buttonProps
}: IButtonComponentProps) {
	return (
		<button
			type="button"
			{...buttonProps}
			className={buttonClassNames(variant, className, size)}
		/>
	);
}
