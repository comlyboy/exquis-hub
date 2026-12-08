import {
	useController,
	type Control,
	type FieldPath,
	type FieldValues,
} from 'react-hook-form';

import { controlClassNames } from '@/components/forms/control-class-names';
import { FormFieldLayoutComponent } from '@/components/forms/FormFieldLayoutComponent';

interface IFormSelectInputComponentProps<TFieldValues extends FieldValues> {
	name: FieldPath<TFieldValues>;
	label: string;
	control: Control<TFieldValues>;
	options: { value: string; label: string }[];
}

export function FormSelectInputComponent<TFieldValues extends FieldValues>({
	name,
	label,
	control,
	options,
}: IFormSelectInputComponentProps<TFieldValues>) {
	const { field, fieldState } = useController({ name, control });
	const errorMessage = fieldState.error?.message;

	return (
		<FormFieldLayoutComponent
			name={name}
			label={label}
			errorMessage={errorMessage}
		>
			<select
				{...field}
				value={field.value ?? ''}
				id={name}
				aria-invalid={fieldState.invalid}
				aria-describedby={errorMessage ? `${name}-error` : undefined}
				className={controlClassNames(!!errorMessage)}
			>
				<option value="" disabled>
					Choose one
				</option>
				{options.map((option) => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
		</FormFieldLayoutComponent>
	);
}
