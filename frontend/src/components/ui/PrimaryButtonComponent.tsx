import { type ButtonHTMLAttributes } from 'react';

export function PrimaryButtonComponent(
	props: ButtonHTMLAttributes<HTMLButtonElement>,
) {
	return (
		<button
			type="button"
			{...props}
			className="cursor-pointer rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90"
		/>
	);
}
