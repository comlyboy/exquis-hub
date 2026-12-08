import { useState } from 'react';
import { toast } from 'sonner';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { type IUser } from '@/data/users';
import { useCurrentUser } from '@/store/auth.store';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';

/** The roles one person holds. Only an owner can give or take away an owner role. */
export function AssignRolesComponent({
	user,
	onDone,
}: {
	user: IUser;
	onDone: () => void;
}) {
	const roles = useRolesStore((state) => state.roles);
	const setRoles = useUsersStore((state) => state.setRoles);
	const { isOwner } = useCurrentUser();
	const [selected, setSelected] = useState(user.roleIds);

	return (
		<>
			<ul className="mb-5 flex flex-col gap-2.5">
				{roles.map((role) => (
					<li key={role.id}>
						<label className="flex cursor-pointer items-center gap-3 rounded-full border border-rule px-5 py-3">
							<input
								type="checkbox"
								checked={selected.includes(role.id)}
								disabled={role.isOwner && !isOwner}
								onChange={(event) =>
									setSelected(
										event.target.checked
											? [...selected, role.id]
											: selected.filter((id) => id !== role.id),
									)
								}
								className="size-5 accent-accent"
							/>
							{role.name}
						</label>
					</li>
				))}
			</ul>
			<ButtonComponent
				variant="primary"
				disabled={!selected.length}
				onClick={() => {
					setRoles(user.email, selected);
					toast.success('Roles updated');
					onDone();
				}}
			>
				Save roles
			</ButtonComponent>
		</>
	);
}
