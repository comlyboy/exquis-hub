import { useEffect, useState } from 'react';
import { useWatch } from 'react-hook-form';

import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { initUseForm } from '@/hooks/initUseForm';
import { toOptions } from '@/lib/options';
import { grantSchema, type GrantValues } from '@/schemas/help-desk.schema';
import { useAccessStore } from '@/store/access.store';
import { useAlertStore } from '@/store/alert.store';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useTicketsStore } from '@/store/tickets.store';
import { useUsersStore } from '@/store/users.store';

interface IGrantAccessFormComponentProps {
	/** Preselects the person, such as the one who raised an Access request. */
	defaultEmail?: string;
	/** The Access request ticket to write the outcome onto. */
	ticketId?: string;
	onDone: () => void;
}

/** Pick the tool, person, resource and level, then confirm. The outcome is logged either way. */
export function GrantAccessFormComponent({
	defaultEmail = '',
	ticketId,
	onDone,
}: IGrantAccessFormComponentProps) {
	const currentUser = useCurrentUser();
	const canChangeOwn = useCanView([DefinedUserPermissions.access.grantSelf]);
	const users = useUsersStore((state) => state.users);
	const tools = useAccessStore((state) => state.tools).filter(
		(tool) => tool.isConnected,
	);
	const grant = useAccessStore((state) => state.grant);
	const recordAccess = useTicketsStore((state) => state.recordAccess);
	const [pending, setPending] = useState<GrantValues | null>(null);
	const { control, handleSubmit, formState, watch, setValue } =
		initUseForm<GrantValues>({
			formSchema: grantSchema,
			defaultValues: {
				toolId: '',
				email: defaultEmail,
				resource: '',
				level: '',
			},
		});
	const toolId = useWatch({ control, name: 'toolId' });
	const tool = tools.find((item) => item.id === toolId);

	useEffect(() => {
		const subscription = watch((_values, { name }) => {
			if (name !== 'toolId') return;
			setValue('resource', '', { shouldValidate: true });
			setValue('level', '', { shouldValidate: true });
		});
		return () => subscription.unsubscribe();
	}, [watch, setValue]);

	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;

	if (pending) {
		const pendingTool = tools.find((item) => item.id === pending.toolId);
		const summary = `${pending.level} on ${pending.resource} in ${pendingTool?.name} for ${nameOf(pending.email)}`;
		return (
			<div className="flex flex-col gap-5">
				<p>
					You are about to grant{' '}
					<strong className="font-medium">{summary}</strong>. This is recorded
					in the audit log.
				</p>
				<div className="flex flex-wrap gap-3">
					<ButtonComponent
						variant="primary"
						onClick={() => {
							const outcome = grant(pending, currentUser.email, canChangeOwn);
							if (outcome.ok)
								useAlertStore.getState().showSuccess(outcome.message);
							else useAlertStore.getState().showError(outcome.message);
							if (ticketId)
								recordAccess(
									ticketId,
									currentUser.email,
									outcome.ok
										? `Granted ${summary}. ${outcome.message}`
										: `Tried to grant ${summary}, but it failed: ${outcome.message}`,
								);
							onDone();
						}}
					>
						Confirm
					</ButtonComponent>
					<ButtonComponent onClick={() => setPending(null)}>
						Back
					</ButtonComponent>
				</div>
			</div>
		);
	}

	return (
		<form noValidate onSubmit={handleSubmit((values) => setPending(values))}>
			<FormSelectInputComponent
				control={control}
				name="toolId"
				label="Tool"
				options={tools.map((item) => ({ value: item.id, label: item.name }))}
			/>
			<FormSelectInputComponent
				control={control}
				name="email"
				label="Person"
				options={users
					.filter(
						(user) =>
							user.status === 'Active' &&
							(canChangeOwn || user.email !== currentUser.email),
					)
					.map((user) => ({ value: user.email, label: user.name }))}
			/>
			<FormSelectInputComponent
				control={control}
				name="resource"
				label={tool?.resourceLabel ?? 'Resource'}
				options={(tool?.resources ?? []).map((resource) => ({
					value: resource.name,
					label: resource.name,
				}))}
			/>
			<FormSelectInputComponent
				control={control}
				name="level"
				label="Permission level"
				options={toOptions(tool?.levels ?? [])}
			/>
			<SubmitButtonComponent
				textContent="Review"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
