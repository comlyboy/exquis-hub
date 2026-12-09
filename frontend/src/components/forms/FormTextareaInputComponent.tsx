import {
	useController,
	type Control,
	type FieldPath,
	type FieldValues,
} from 'react-hook-form';

import { controlClassNames } from '@/components/forms/control-class-names';
import { FormFieldLayoutComponent } from '@/components/forms/FormFieldLayoutComponent';

interface IFormTextareaInputComponentProps<TFieldValues extends FieldValues> {
	name: FieldPath<TFieldValues>;
	label: string;
	control: Control<TFieldValues>;
	rows?: number;
}

export function FormTextareaInputComponent<TFieldValues extends FieldValues>({
	name,
	label,
	control,
	rows = 4,
}: IFormTextareaInputComponentProps<TFieldValues>) {
	const { field, fieldState } = useController({ name, control });
	const errorMessage = fieldState.error?.message;

	return (
		<FormFieldLayoutComponent
			name={name}
			label={label}
			errorMessage={errorMessage}
		>
			<textarea
				{...field}
				value={field.value ?? ''}
				id={name}
				rows={rows}
				aria-invalid={fieldState.invalid}
				aria-describedby={errorMessage ? `${name}-error` : undefined}
				className={controlClassNames(!!errorMessage)}
			/>
		</FormFieldLayoutComponent>
	);
}
