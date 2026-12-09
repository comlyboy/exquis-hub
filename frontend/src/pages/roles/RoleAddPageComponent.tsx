import { useNavigate } from 'react-router';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { RoleFormComponent } from '@/components/users/RoleFormComponent';
import { useAlertStore } from '@/store/alert.store';
import { useRolesStore } from '@/store/roles.store';

/** A full page, not a pop-up: the permission list is long and Escape must not throw it away. */
export function RoleAddPageComponent() {
	const navigate = useNavigate();
	const createRole = useRolesStore((state) => state.createRole);

	return (
		<div className="mx-auto flex w-full max-w-3xl flex-col gap-7">
			<PageHeaderComponent title="New role">
				<ButtonComponent onClick={() => navigate('/users/roles')}>
					Cancel
				</ButtonComponent>
			</PageHeaderComponent>
			<CardLayoutComponent className="w-full">
				<RoleFormComponent
					submitLabel="Create role"
					onSave={(details) => {
						const roleId = createRole(details);
						useAlertStore.getState().showSuccess('Role created');
						navigate(`/users/roles/${roleId}`);
					}}
				/>
			</CardLayoutComponent>
		</div>
	);
}
