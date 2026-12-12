import { useEffect } from 'react';
import { Link } from 'react-router';

import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { toOptions } from '@/lib/options';
import { inviteSchema, type InviteValues } from '@/schemas/modules.schema';
import { useDepartmentsStore } from '@/store/departments.store';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';
import { initUseForm } from '@/utils/initUseForm';

export function InviteFormComponent({ onDone }: { onDone: () => void }) {
	const departments = useDepartmentsStore((state) => state.departments);
	const addDepartment = useDepartmentsStore((state) => state.addDepartment);
	const members = useUsersStore((state) => state.members);
	const invite = useUsersStore((state) => state.invite);
	const fetchMembers = useUsersStore((state) => state.fetchMembers);
	const roles = useRolesStore((state) => state.roles);
	const isLoadingRoles = useRolesStore((state) => state.isLoading);
	const fetchRoles = useRolesStore((state) => state.fetchRoles);

	useEffect(() => {
		void fetchRoles();
		void fetchMembers();
	}, [fetchRoles, fetchMembers]);

	const { control, handleSubmit, formState, setError } =
		initUseForm<InviteValues>({
			formSchema: inviteSchema,
			defaultValues: {
				name: '',
				email: '',
				jobTitle: '',
				department: '',
				managerEmail: '',
				roleId: '',
			},
		});

	return (
		<form
			noValidate
			onSubmit={handleSubmit(async (values) => {
				const email = values.email.toLowerCase();
				if (members.some((member) => member.email === email)) {
					setError('email', { message: 'This person already has an account' });
					return;
				}
				const isInvited = await invite({
					name: values.name,
					email,
					jobTitle: values.jobTitle,
					department: values.department,
					managerEmail: values.managerEmail || undefined,
					roleIds: [values.roleId],
				});
				if (isInvited) onDone();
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
				options={members
					.filter((member) => member.status !== 'Deactivated')
					.map((member) => ({ value: member.email, label: member.name }))}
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
				options={roles.map((role) => ({ value: role.id, label: role.name }))}
			/>
			{!isLoadingRoles && roles.length === 0 && (
				<p className="mb-4 text-[13px] text-mute">
					There are no roles yet. Roles decide what a person can do, so{' '}
					<Link to="/users/roles/add" className="text-link hover:underline">
						create a role
					</Link>{' '}
					first, then invite them.
				</p>
			)}
			<SubmitButtonComponent
				textContent={formState.isSubmitting ? 'Sending' : 'Send invite'}
				isDisabled={!formState.isValid || formState.isSubmitting}
			/>
		</form>
	);
}
