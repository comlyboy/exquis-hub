import { useState } from 'react';

import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import {
	registerBusinessSchema,
	type RegisterBusinessValues,
} from '@/schemas/auth.schema';
import { useAlertStore } from '@/store/alert.store';
import { useAuthStore, useSession } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

function NewBusinessFormComponent({ onDone }: { onDone: () => void }) {
	const createBusiness = useAuthStore((state) => state.createBusiness);
	const { control, handleSubmit, formState } =
		initUseForm<RegisterBusinessValues>({
			formSchema: registerBusinessSchema,
			defaultValues: { businessName: '', address: '' },
		});

	return (
		<form
			noValidate
			onSubmit={handleSubmit(async ({ businessName, address }) => {
				if (await createBusiness({ name: businessName, address })) {
					useAlertStore.getState().showSuccess('You are now working in it');
					onDone();
				}
			})}
		>
			<FormTextInputComponent
				control={control}
				name="businessName"
				label="Business name"
			/>
			<FormTextInputComponent
				control={control}
				name="address"
				label="Address (optional)"
			/>
			<SubmitButtonComponent
				textContent={formState.isSubmitting ? 'Creating' : 'Create business'}
				isDisabled={!formState.isValid || formState.isSubmitting}
			/>
		</form>
	);
}

/**
 * The businesses the person works in. An owner may have several: they switch between them here, and add another.
 * Everyone else works in the one they were invited into.
 */
export function BusinessesCardComponent() {
	const session = useSession();
	const switchBusiness = useAuthStore((state) => state.switchBusiness);
	const [isFormOpen, setIsFormOpen] = useState(false);
	if (!session) return null;

	return (
		<CardLayoutComponent>
			<h2 className="text-2xl font-light">
				{session.isOwner ? 'Your businesses' : 'Your business'}
			</h2>
			<ul className="flex flex-col divide-y divide-rule">
				{session.businesses.map((business) => {
					const isCurrent = business.id === session.business?.id;
					return (
						<li
							key={business.id}
							className="flex items-center justify-between gap-3 py-3"
						>
							<span className="flex min-w-0 flex-col">
								<span className="truncate">{business.name}</span>
								<span className="truncate text-[13px] text-mute">
									{business.address || business.settings.timeZone}
								</span>
							</span>
							{isCurrent ? (
								<span className="shrink-0 rounded-full bg-chip px-3 py-1 text-[13px] text-on-chip">
									Current
								</span>
							) : (
								<ButtonComponent
									size="small"
									onClick={() => void switchBusiness(business.id)}
								>
									Switch
								</ButtonComponent>
							)}
						</li>
					);
				})}
			</ul>
			{session.isOwner && (
				<>
					<ButtonComponent
						size="compact"
						className="self-start"
						onClick={() => setIsFormOpen(true)}
					>
						Add a business
					</ButtonComponent>
					<DialogLayoutComponent
						title="Add a business"
						isOpen={isFormOpen}
						onClose={() => setIsFormOpen(false)}
					>
						<NewBusinessFormComponent onDone={() => setIsFormOpen(false)} />
					</DialogLayoutComponent>
				</>
			)}
		</CardLayoutComponent>
	);
}
