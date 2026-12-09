import { useState } from 'react';

import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { HelpDeskHeaderComponent } from '@/components/help-desk/HelpDeskHeaderComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { StatusDotComponent } from '@/components/ui/StatusDotComponent';
import { type ITool } from '@/data/help-desk';
import { initUseForm } from '@/hooks/initUseForm';
import { toolKeySchema, type ToolKeyValues } from '@/schemas/help-desk.schema';
import { useAccessStore } from '@/store/access.store';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';

function ToolKeyFormComponent({
	tool,
	onDone,
}: {
	tool: ITool;
	onDone: () => void;
}) {
	const currentUser = useCurrentUser();
	const connectTool = useAccessStore((state) => state.connectTool);
	const { control, handleSubmit, formState } = initUseForm<ToolKeyValues>({
		formSchema: toolKeySchema,
		defaultValues: { key: '' },
	});

	return (
		<form
			noValidate
			autoComplete="off"
			onSubmit={handleSubmit(() => {
				// The key is deliberately not passed on: it is never kept in the browser. The server will keep it.
				connectTool(tool.id, currentUser.email);
				useAlertStore
					.getState()
					.showSuccess(`${tool.name} connected. The key is never shown again.`);
				onDone();
			})}
		>
			<FormTextInputComponent
				control={control}
				name="key"
				label={`${tool.name} key`}
				type="password"
				autoComplete="off"
			/>
			<p className="mb-4 px-2 text-sm text-mute">
				Write only. Once saved the key cannot be read back, by you or anyone.
			</p>
			<SubmitButtonComponent
				textContent="Save key"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}

export function ToolsPageComponent() {
	const tools = useAccessStore((state) => state.tools);
	const [editing, setEditing] = useState<ITool | null>(null);

	return (
		<>
			<HelpDeskHeaderComponent title="Tools" />
			<div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
				{tools.map((tool) => (
					<CardLayoutComponent key={tool.id}>
						<h2 className="text-2xl font-light">{tool.name}</h2>
						<StatusDotComponent
							label={tool.isConnected ? 'Connected' : 'Not connected'}
							tone={tool.isConnected ? 'success' : 'warn'}
						/>
						<p className="text-sm text-mute">
							Access is given on {tool.resourceLabel.toLowerCase()}s, with{' '}
							{tool.levels.join(', ')}.
						</p>
						<ButtonComponent onClick={() => setEditing(tool)}>
							{tool.isConnected ? 'Replace key' : 'Connect'}
						</ButtonComponent>
					</CardLayoutComponent>
				))}
			</div>
			<DialogLayoutComponent
				title={editing ? `Connect ${editing.name}` : 'Connect'}
				isOpen={editing !== null}
				onClose={() => setEditing(null)}
			>
				{editing && (
					<ToolKeyFormComponent
						tool={editing}
						onDone={() => setEditing(null)}
					/>
				)}
			</DialogLayoutComponent>
		</>
	);
}
