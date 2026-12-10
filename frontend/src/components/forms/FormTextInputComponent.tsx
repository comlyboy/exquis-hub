import {
	useController,
	type Control,
	type FieldPath,
	type FieldValues,
} from 'react-hook-form';

import { controlClassNames } from '@/components/forms/control-class-names';
import { FormFieldLayoutComponent } from '@/components/forms/FormFieldLayoutComponent';

interface IFormTextInputComponentProps<TFieldValues extends FieldValues> {
	name: FieldPath<TFieldValues>;
	label: string;
	control: Control<TFieldValues>;
	type?: 'text' | 'email' | 'password' | 'date' | 'month' | 'url' | 'number';
	autoComplete?: string;
}

export function FormTextInputComponent<TFieldValues extends FieldValues>({
	name,
	label,
	control,
	type = 'text',
	autoComplete,
}: IFormTextInputComponentProps<TFieldValues>) {
	const { field, fieldState } = useController({ name, control });
	const errorMessage = fieldState.error?.message;

	return (
		<FormFieldLayoutComponent
			name={name}
			label={label}
			errorMessage={errorMessage}
		>
			<input
				{...field}
				value={field.value ?? ''}
				id={name}
				type={type}
				autoComplete={autoComplete}
				aria-invalid={fieldState.invalid}
				aria-describedby={errorMessage ? `${name}-error` : undefined}
				className={controlClassNames(!!errorMessage)}
			/>
		</FormFieldLayoutComponent>
	);
}
