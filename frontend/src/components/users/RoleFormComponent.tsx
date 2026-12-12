import { useEffect } from 'react';

import { FormPermissionGroupsComponent } from '@/components/forms/FormPermissionGroupsComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { type UserPermission } from '@/data/permissions';
import { type IRole } from '@/data/roles';
import { roleSchema, type RoleValues } from '@/schemas/modules.schema';
import { useRolesStore } from '@/store/roles.store';
import { initUseForm } from '@/utils/initUseForm';

interface IRoleFormComponentProps {
	/** The role being edited; omit to create one. */
	role?: IRole;
	submitLabel: string;
	onSave: (
		details: Pick<IRole, 'name' | 'description' | 'permissions'>,
	) => void | Promise<void>;
}

export function RoleFormComponent({
	role,
	submitLabel,
	onSave,
}: IRoleFormComponentProps) {
	const roles = useRolesStore((state) => state.roles);
	const fetchRoles = useRolesStore((state) => state.fetchRoles);
	useEffect(() => {
		void fetchRoles();
	}, [fetchRoles]);
	const { control, handleSubmit, formState, setError } =
		initUseForm<RoleValues>({
			formSchema: roleSchema,
			defaultValues: {
				name: role?.name ?? '',
				description: role?.description ?? '',
				permissions: role?.permissions ?? [],
			},
		});

	return (
		<form
			noValidate
			onSubmit={handleSubmit(async (values) => {
				const name = values.name.trim();
				const isTaken = roles.some(
					(item) =>
						item.id !== role?.id &&
						item.name.toLowerCase() === name.toLowerCase(),
				);
				if (isTaken) {
					setError('name', { message: 'Another role already has this name' });
					return;
				}
				await onSave({
					name,
					// Left out when empty, so the server stores no description rather than an empty one.
					description: values.description.trim() || undefined,
					permissions: values.permissions as UserPermission[],
				});
			})}
		>
			<FormTextInputComponent control={control} name="name" label="Role name" />
			<FormTextInputComponent
				control={control}
				name="description"
				label="Description (optional)"
			/>
			<div className="my-6">
				<FormPermissionGroupsComponent control={control} name="permissions" />
			</div>
			<SubmitButtonComponent
				textContent={submitLabel}
				isDisabled={!formState.isValid || formState.isSubmitting}
			/>
		</form>
	);
}
