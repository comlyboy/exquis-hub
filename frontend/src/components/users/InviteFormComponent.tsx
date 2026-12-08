import { toast } from 'sonner';

import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { departments } from '@/data/users';
import { initUseForm } from '@/hooks/initUseForm';
import { toOptions } from '@/lib/options';
import { inviteSchema, type InviteValues } from '@/schemas/modules.schema';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';

export function InviteFormComponent({ onDone }: { onDone: () => void }) {
	const { users, invite } = useUsersStore();
	const roles = useRolesStore((state) => state.roles);
	const { control, handleSubmit, formState, setError } =
		initUseForm<InviteValues>({
			formSchema: inviteSchema,
			defaultValues: { name: '', email: '', department: '', roleId: '' },
		});

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				const email = values.email.toLowerCase();
				if (users.some((user) => user.email === email)) {
					setError('email', { message: 'This person already has an account' });
					return;
				}
				invite({
					name: values.name,
					email,
					department: values.department,
					roleIds: [values.roleId],
				});
				toast.success('Added as invited. No email is sent yet.');
				onDone();
			})}
		>
			<FormTextInputComponent control={control} name="name" label="Full name" />
			<FormTextInputComponent
				control={control}
				name="email"
				label="Work email"
				type="email"
			/>
			<FormSelectInputComponent
				control={control}
				name="department"
				label="Department"
				options={toOptions(departments)}
			/>
			<FormSelectInputComponent
				control={control}
				name="roleId"
				label="Role"
				options={roles
					.filter((role) => !role.isOwner)
					.map((role) => ({ value: role.id, label: role.name }))}
			/>
			<SubmitButtonComponent
				textContent="Send invite"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
