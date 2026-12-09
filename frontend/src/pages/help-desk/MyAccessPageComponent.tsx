import { useNavigate } from 'react-router';

import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { GrantListComponent } from '@/components/help-desk/GrantListComponent';
import { HelpDeskHeaderComponent } from '@/components/help-desk/HelpDeskHeaderComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { type ITool } from '@/data/help-desk';
import { DefinedUserPermissions } from '@/data/permissions';
import { initUseForm } from '@/hooks/initUseForm';
import {
	ownServiceSchema,
	usernameSchema,
	type OwnServiceValues,
	type UsernameValues,
} from '@/schemas/help-desk.schema';
import { useAccessStore } from '@/store/access.store';
import { useAlertStore } from '@/store/alert.store';
import { useCanView, useCurrentUser } from '@/store/auth.store';

function UsernameFormComponent({ tool }: { tool: ITool }) {
	const currentUser = useCurrentUser();
	const saved = useAccessStore(
		(state) => state.usernames[currentUser.email]?.[tool.id],
	);
	const setUsername = useAccessStore((state) => state.setUsername);
	const { control, handleSubmit, formState } = initUseForm<UsernameValues>({
		formSchema: usernameSchema,
		defaultValues: { username: saved ?? '' },
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit(({ username }) => {
				setUsername(currentUser.email, tool.id, username);
				useAlertStore.getState().showSuccess(`${tool.name} username saved`);
			})}
		>
			<FormTextInputComponent
				control={control}
				name="username"
				label={`${tool.name} username`}
			/>
			<SubmitButtonComponent
				textContent="Save username"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}

function OwnServiceFormComponent() {
	const currentUser = useCurrentUser();
	const addOwnService = useAccessStore((state) => state.addOwnService);
	const { control, handleSubmit, formState, reset } =
		initUseForm<OwnServiceValues>({
			formSchema: ownServiceSchema,
			defaultValues: { name: '', note: '' },
		});

	return (
		<form
			noValidate
			onSubmit={handleSubmit(({ name, note }) => {
				addOwnService(currentUser.email, name, note);
				reset();
			})}
		>
			<FormTextInputComponent control={control} name="name" label="Service" />
			<FormTextInputComponent
				control={control}
				name="note"
				label="What you use it for (optional)"
			/>
			<SubmitButtonComponent
				textContent="Add"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}

export function MyAccessPageComponent() {
	const navigate = useNavigate();
	const currentUser = useCurrentUser();
	const canRaise = useCanView([DefinedUserPermissions.ticket.add]);
	const { tools, grants, ownServices, removeOwnService } = useAccessStore();
	const mine = grants.filter((grant) => grant.email === currentUser.email);
	const services = ownServices[currentUser.email] ?? [];

	return (
		<>
			<HelpDeskHeaderComponent
				title="My access"
				actionLabel={canRaise ? 'Request access' : undefined}
				onAction={() => navigate('/help-desk?new=access')}
			/>
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">Access I hold</h2>
					<p className="text-sm text-mute">
						GitHub access shows as Invited until you accept the invitation in
						GitHub.
					</p>
					<GrantListComponent
						grants={mine}
						emptyMessage="You do not hold access to any tool yet."
					/>
				</CardLayoutComponent>
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">My tool usernames</h2>
					<p className="text-sm text-mute">
						A grantor needs your username to give you access.
					</p>
					{tools.map((tool) => (
						<UsernameFormComponent key={tool.id} tool={tool} />
					))}
				</CardLayoutComponent>
				<CardLayoutComponent className="lg:col-span-2">
					<h2 className="text-2xl font-light">Other services I use</h2>
					<p className="text-sm text-mute">
						Your own list. The hub does not check it.
					</p>
					{services.length > 0 && (
						<ul className="flex flex-col divide-y divide-rule">
							{services.map((service) => (
								<li key={service.id} className="flex items-center gap-3 py-3">
									<span className="flex min-w-0 flex-1 flex-col">
										<span className="text-[17px]">{service.name}</span>
										<span className="text-[13px] text-mute">
											{service.note}
										</span>
									</span>
									<ButtonComponent
										aria-label={`Remove ${service.name}`}
										onClick={() =>
											removeOwnService(currentUser.email, service.id)
										}
									>
										Remove
									</ButtonComponent>
								</li>
							))}
						</ul>
					)}
					<OwnServiceFormComponent />
				</CardLayoutComponent>
			</div>
		</>
	);
}
