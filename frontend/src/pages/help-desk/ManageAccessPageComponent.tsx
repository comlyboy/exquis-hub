import { useState } from 'react';

import { GrantAccessFormComponent } from '@/components/help-desk/GrantAccessFormComponent';
import { GrantListComponent } from '@/components/help-desk/GrantListComponent';
import { HelpDeskHeaderComponent } from '@/components/help-desk/HelpDeskHeaderComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { type IAccessGrant } from '@/data/help-desk';
import { DefinedUserPermissions } from '@/data/permissions';
import { useAccessStore } from '@/store/access.store';
import { useAlertStore } from '@/store/alert.store';
import { useCanView, useCurrentUser } from '@/store/auth.store';

export function ManageAccessPageComponent() {
	const currentUser = useCurrentUser();
	const canChangeOwn = useCanView([DefinedUserPermissions.access.grantSelf]);
	const { grants, removeGrant } = useAccessStore();
	const [isGranting, setIsGranting] = useState(false);
	const [removing, setRemoving] = useState<IAccessGrant | null>(null);

	return (
		<>
			<HelpDeskHeaderComponent
				title="Manage access"
				actionLabel="Grant access"
				onAction={() => setIsGranting(true)}
			/>
			<CardLayoutComponent>
				<h2 className="text-2xl font-light">Everyone&apos;s access</h2>
				<GrantListComponent
					showPerson
					grants={grants}
					emptyMessage="No access has been granted yet."
					action={(grant) => (
						<ButtonComponent
							aria-label={`Remove ${grant.level} on ${grant.resource}`}
							onClick={() => setRemoving(grant)}
						>
							Remove
						</ButtonComponent>
					)}
				/>
			</CardLayoutComponent>
			<DialogLayoutComponent
				title="Grant access"
				isOpen={isGranting}
				onClose={() => setIsGranting(false)}
			>
				<GrantAccessFormComponent onDone={() => setIsGranting(false)} />
			</DialogLayoutComponent>
			<DialogLayoutComponent
				title="Remove access"
				isOpen={removing !== null}
				onClose={() => setRemoving(null)}
			>
				{removing && (
					<div className="flex flex-col gap-5">
						<p>
							Remove {removing.level} on {removing.resource}? This is recorded
							in the audit log.
						</p>
						<div className="flex flex-wrap gap-3">
							<ButtonComponent
								variant="primary"
								onClick={() => {
									const outcome = removeGrant(
										removing.id,
										currentUser.email,
										canChangeOwn,
									);
									if (outcome.ok)
										useAlertStore.getState().showSuccess(outcome.message);
									else useAlertStore.getState().showError(outcome.message);
									setRemoving(null);
								}}
							>
								Confirm removal
							</ButtonComponent>
							<ButtonComponent onClick={() => setRemoving(null)}>
								Cancel
							</ButtonComponent>
						</div>
					</div>
				)}
			</DialogLayoutComponent>
		</>
	);
}
