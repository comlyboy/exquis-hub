import { type ButtonHTMLAttributes } from 'react';

import { buttonClassNames, type ButtonVariant } from '@/utils/buttonClassNames';

interface IButtonComponentProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	/** `onAccent` is for buttons sitting on an accent panel. */
	variant?: ButtonVariant;
}

export function ButtonComponent({
	variant = 'outline',
	className,
	...buttonProps
}: IButtonComponentProps) {
	return (
		<button
			type="button"
			{...buttonProps}
			className={buttonClassNames(variant, className)}
		/>
	);
}
