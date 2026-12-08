import { type ReactNode } from 'react';

interface IFormFieldLayoutComponentProps {
	name: string;
	label: string;
	errorMessage?: string;
	children: ReactNode;
}

/** The label and error message around one form control. */
export function FormFieldLayoutComponent({
	name,
	label,
	errorMessage,
	children,
}: IFormFieldLayoutComponentProps) {
	return (
		<div className="mb-4">
			<label htmlFor={name} className="mb-1.5 block px-2 text-sm text-mute">
				{label}
			</label>
			{children}
			{errorMessage && (
				<p
					id={`${name}-error`}
					role="alert"
					className="mt-1.5 px-2 text-sm text-danger"
				>
					{errorMessage}
				</p>
			)}
		</div>
	);
}
