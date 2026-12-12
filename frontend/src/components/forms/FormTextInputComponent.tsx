import { useState } from 'react';
import {
	useController,
	type Control,
	type FieldPath,
	type FieldValues,
} from 'react-hook-form';

import { controlClassNames } from '@/components/forms/control-class-names';
import { FormFieldLayoutComponent } from '@/components/forms/FormFieldLayoutComponent';
import { EyeIcon, EyeOffIcon } from '@/components/ui/icons';
import { parseClassnames } from '@/utils/parseClassnames';

interface IFormTextInputComponentProps<TFieldValues extends FieldValues> {
	name: FieldPath<TFieldValues>;
	label: string;
	control: Control<TFieldValues>;
	type?: 'text' | 'email' | 'password' | 'date' | 'month' | 'url' | 'number';
	autoComplete?: string;
}

/** A labelled text field. A password field has a button inside it that shows or hides what is typed. */
export function FormTextInputComponent<TFieldValues extends FieldValues>({
	name,
	label,
	control,
	type = 'text',
	autoComplete,
}: IFormTextInputComponentProps<TFieldValues>) {
	const { field, fieldState } = useController({ name, control });
	const errorMessage = fieldState.error?.message;
	const isPassword = type === 'password';
	const [isShown, setIsShown] = useState(false);

	return (
		<FormFieldLayoutComponent
			name={name}
			label={label}
			errorMessage={errorMessage}
		>
			<div className="relative">
				<input
					{...field}
					value={field.value ?? ''}
					id={name}
					type={isPassword && isShown ? 'text' : type}
					autoComplete={autoComplete}
					aria-invalid={fieldState.invalid}
					aria-describedby={errorMessage ? `${name}-error` : undefined}
					className={parseClassnames(controlClassNames(!!errorMessage), {
						// Room for the button, so a long password never runs under it.
						'pr-14': isPassword,
					})}
				/>
				{isPassword && (
					<button
						type="button"
						aria-label={isShown ? 'Hide password' : 'Show password'}
						aria-pressed={isShown}
						// Pressing it must not blur the field: the blur would show a "required" error and shift the layout.
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => setIsShown((current) => !current)}
						className="absolute inset-y-0 right-2 grid w-10 cursor-pointer place-items-center rounded-full text-mute hover:text-ink focus-visible:text-ink"
					>
						{isShown ? (
							<EyeOffIcon className="size-5" />
						) : (
							<EyeIcon className="size-5" />
						)}
					</button>
				)}
			</div>
		</FormFieldLayoutComponent>
	);
}
