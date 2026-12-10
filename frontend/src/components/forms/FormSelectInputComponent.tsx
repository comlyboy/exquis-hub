import {
	useController,
	type Control,
	type FieldPath,
	type FieldValues,
} from 'react-hook-form';

import { type IComboboxChoice } from '@/components/forms/ComboboxOptionsComponent';
import { FormFieldLayoutComponent } from '@/components/forms/FormFieldLayoutComponent';
import { SelectInputComponent } from '@/components/forms/SelectInputComponent';

interface IFormSelectInputComponentProps<TFieldValues extends FieldValues> {
	name: FieldPath<TFieldValues>;
	label: string;
	control: Control<TFieldValues>;
	options: IComboboxChoice[];
	placeholder?: string;
	/**
	 * Makes the select creatable: text that matches no option becomes a "Create ..." row. Resolve the new
	 * choice to select it, or `null` to leave the panel open (for example after a failure already reported).
	 */
	onCreate?: (query: string) => Promise<IComboboxChoice | null>;
	/** The create row's label. Defaults to `Create "<query>"`. */
	createLabel?: (query: string) => string;
}

/**
 * The select for forms: the searchable combobox bound to a form field. The empty value is the placeholder, so a
 * schema rule such as `min(1, 'Choose one')` still rejects it.
 */
export function FormSelectInputComponent<TFieldValues extends FieldValues>({
	name,
	label,
	control,
	options,
	placeholder,
	onCreate,
	createLabel,
}: IFormSelectInputComponentProps<TFieldValues>) {
	const { field, fieldState } = useController({ name, control });
	const errorMessage = fieldState.error?.message;

	return (
		<FormFieldLayoutComponent
			name={name}
			label={label}
			errorMessage={errorMessage}
		>
			<SelectInputComponent
				id={name}
				value={field.value}
				onChange={field.onChange}
				onBlur={field.onBlur}
				disabled={field.disabled}
				options={options}
				placeholder={placeholder}
				onCreate={onCreate}
				createLabel={createLabel}
				isInvalid={fieldState.invalid}
				errorId={errorMessage ? `${name}-error` : undefined}
			/>
		</FormFieldLayoutComponent>
	);
}
