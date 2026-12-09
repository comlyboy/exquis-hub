import { zodResolver } from '@hookform/resolvers/zod';
import {
	useForm,
	type FieldValues,
	type UseFormProps,
	type UseFormReturn,
} from 'react-hook-form';

/**
 * The standard way to create a form: `useForm` with a required Zod schema. Validates on every change and blur
 * (`mode: 'all'`), so a submit button can stay disabled until the form is valid.
 */
export function initUseForm<TFieldValues extends FieldValues>({
	formSchema,
	mode = 'all',
	...formProps
}: {
	// oxlint-disable-next-line typescript/no-explicit-any -- zodResolver's own parameter is typed loosely too
	formSchema: any;
} & Omit<UseFormProps<TFieldValues>, 'resolver'>): UseFormReturn<TFieldValues> {
	// oxlint-disable-next-line react-hooks/rules-of-hooks -- not named use*, but only called from components
	return useForm<TFieldValues>({
		mode,
		...formProps,
		resolver: zodResolver(formSchema),
	});
}
