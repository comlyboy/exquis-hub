import { Link, type LinkProps } from 'react-router';

import {
	buttonClassNames,
	type ButtonSize,
	type ButtonVariant,
} from '@/utils/buttonClassNames';

interface IButtonLinkComponentProps extends LinkProps {
	variant?: ButtonVariant;
	size?: ButtonSize;
}

/**
 * A real link (an `<a>`) that looks like a button. Use it whenever a click only goes to another page, so it can be
 * opened in a new tab, copied, and read by assistive technology as a link. Buttons are for actions.
 */
export function ButtonLinkComponent({
	variant = 'outline',
	size = 'default',
	className,
	...linkProps
}: IButtonLinkComponentProps) {
	return (
		<Link
			{...linkProps}
			className={buttonClassNames(variant, className, size)}
		/>
	);
}
