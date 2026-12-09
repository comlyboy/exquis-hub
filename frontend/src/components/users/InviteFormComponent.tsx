import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { toOptions } from '@/lib/options';
import { inviteSchema, type InviteValues } from '@/schemas/modules.schema';
import { useAlertStore } from '@/store/alert.store';
import { useDepartmentsStore } from '@/store/departments.store';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';
import { initUseForm } from '@/utils/initUseForm';

export function InviteFormComponent({ onDone }: { onDone: () => void }) {
	const departments = useDepartmentsStore((state) => state.departments);
	const addDepartment = useDepartmentsStore((state) => state.addDepartment);
	const { users, invite } = useUsersStore();
	const roles = useRolesStore((state) => state.roles);
	const { control, handleSubmit, formState, setError } =
		initUseForm<InviteValues>({
			formSchema: inviteSchema,
			// Everyone starts as an Employee; an Admin gives more roles where they are needed.
			defaultValues: {
				name: '',
				email: '',
				jobTitle: '',
				department: '',
				managerEmail: '',
				roleId: 'employee',
			},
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
					jobTitle: values.jobTitle,
					department: values.department,
					managerEmail: values.managerEmail || undefined,
					roleIds: [values.roleId],
				});
				useAlertStore
					.getState()
					.showSuccess('Added as invited. No email is sent yet.');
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
			<FormTextInputComponent
				control={control}
				name="jobTitle"
				label="Job title"
			/>
			<FormSelectInputComponent
				control={control}
				name="managerEmail"
				label="Reports to (optional)"
				options={users
					.filter((user) => user.status !== 'Deactivated')
					.map((user) => ({ value: user.email, label: user.name }))}
			/>
			<FormSelectInputComponent
				control={control}
				name="department"
				label="Department"
				options={toOptions(departments)}
				onCreate={async (name) => {
					const created = addDepartment(name);
					return { value: created, label: created };
				}}
				createLabel={(name) => `Add department "${name}"`}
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
