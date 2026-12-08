import {
	type FieldValues,
	type UseFormProps,
	type UseFormReturn,
} from 'react-hook-form';

import { useCustomReactHookForm } from '@incloodsolutions/react-toolkit/hooks';
import { zodCustomResolver } from '@incloodsolutions/react-toolkit/validators';

/** The standard way to create a form: `useForm` with a required Zod schema. */
export function initUseForm<TFieldValues extends FieldValues>({
	formSchema,
	...formProps
}: { formSchema: any } & Omit<
	UseFormProps<TFieldValues>,
	'resolver'
>): UseFormReturn<TFieldValues> {
	// oxlint-disable-next-line react-hooks/rules-of-hooks -- not named use*, but only called from components
	return useCustomReactHookForm<TFieldValues>(
		zodCustomResolver(formSchema, {}),
		formProps,
	);
}
