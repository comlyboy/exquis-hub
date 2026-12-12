import { useNavigate } from 'react-router';

import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { RoleFormComponent } from '@/components/users/RoleFormComponent';
import { useRolesStore } from '@/store/roles.store';

/** A full page, not a pop-up: the permission list is long and Escape must not throw it away. */
export function RoleAddPageComponent() {
	const navigate = useNavigate();
	const createRole = useRolesStore((state) => state.createRole);

	return (
		<>
			<PageHeaderComponent title="New role">
				<ButtonLinkComponent size="compact" to="/users/roles">
					Cancel
				</ButtonLinkComponent>
			</PageHeaderComponent>
			{/* Only the form is narrow: the header spans the page like every other. */}
			<CardLayoutComponent className="mx-auto w-full max-w-3xl">
				<RoleFormComponent
					submitLabel="Create role"
					onSave={async (details) => {
						const roleId = await createRole(details);
						if (roleId) navigate(`/users/roles/${roleId}`);
					}}
				/>
			</CardLayoutComponent>
		</>
	);
}
