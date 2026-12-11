import {
	useController,
	type Control,
	type FieldPath,
	type FieldValues,
} from 'react-hook-form';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { permissionCatalog, type UserPermission } from '@/data/permissions';

interface IFormPermissionGroupsComponentProps<
	TFieldValues extends FieldValues,
> {
	name: FieldPath<TFieldValues>;
	control: Control<TFieldValues>;
}

/** Every permission as a checkbox, grouped by module, with "select all" per group. */
export function FormPermissionGroupsComponent<
	TFieldValues extends FieldValues,
>({ name, control }: IFormPermissionGroupsComponentProps<TFieldValues>) {
	const { field, fieldState } = useController({ name, control });
	const selected = (field.value ?? []) as UserPermission[];

	const setMany = (keys: UserPermission[], isOn: boolean) => {
		const rest = selected.filter((key) => !keys.includes(key));
		field.onChange(isOn ? [...rest, ...keys] : rest);
		field.onBlur();
	};

	return (
		<div className="flex flex-col gap-6">
			{permissionCatalog.map((group) => {
				const keys = group.permissions.map((permission) => permission.key);
				const isAllOn = keys.every((key) => selected.includes(key));
				return (
					<fieldset key={group.label} className="flex flex-col gap-2.5">
						<legend className="sr-only">{group.label}</legend>
						<div className="flex items-center justify-between gap-3">
							<span aria-hidden="true" className="text-xl font-light">
								{group.label}
							</span>
							<ButtonComponent
								variant="link"
								onClick={() => setMany(keys, !isAllOn)}
							>
								{isAllOn ? 'Clear all' : 'Select all'}
								<span className="sr-only"> in {group.label}</span>
							</ButtonComponent>
						</div>
						{group.permissions.map((permission) => (
							<label
								key={permission.key}
								className="flex cursor-pointer items-start gap-3 rounded-[14px] border border-rule px-5 py-3 hover:border-ink"
							>
								<input
									type="checkbox"
									value={permission.key}
									checked={selected.includes(permission.key)}
									onChange={(event) =>
										setMany([permission.key], event.target.checked)
									}
									className="mt-1 size-5 shrink-0 accent-accent"
								/>
								<span className="flex flex-col">
									<span className="font-normal">{permission.label}</span>
									<span className="text-[13px] text-mute">
										{permission.description}
									</span>
								</span>
							</label>
						))}
					</fieldset>
				);
			})}
			{fieldState.error?.message && (
				<p role="alert" className="text-sm text-danger">
					{fieldState.error.message}
				</p>
			)}
		</div>
	);
}
