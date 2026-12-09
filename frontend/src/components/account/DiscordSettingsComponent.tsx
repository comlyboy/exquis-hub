import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { type DiscordMode } from '@/data/help-desk';
import { toOptions } from '@/lib/options';
import { discordSchema, type DiscordValues } from '@/schemas/help-desk.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useNoticesStore } from '@/store/notices.store';
import { initUseForm } from '@/utils/initUseForm';

const modes: DiscordMode[] = ['Tickets', 'Chat', 'Tickets and chat', 'Off'];

/** Settings, Notifications: where Discord alerts are linked. Nothing is sent until the server exists. */
export function DiscordSettingsComponent() {
	const currentUser = useCurrentUser();
	const link = useNoticesStore(
		(state) => state.discordLinks[currentUser.email],
	);
	const { linkDiscord, unlinkDiscord } = useNoticesStore();
	const { control, handleSubmit, formState } = initUseForm<DiscordValues>({
		formSchema: discordSchema,
		defaultValues: {
			username: link?.username ?? '',
			mode: link?.mode ?? 'Tickets and chat',
		},
	});

	return (
		<CardLayoutComponent>
			<h2 className="text-2xl font-light">Notifications</h2>
			<p className="text-sm text-mute">
				The bell in the header always shows new tickets, status changes,
				comments and access changes. Link Discord to get them there too.
			</p>
			<form
				noValidate
				onSubmit={handleSubmit(({ username, mode }) => {
					linkDiscord(currentUser.email, username, mode as DiscordMode);
					useAlertStore
						.getState()
						.showSuccess(
							mode === 'Off' ? 'Discord alerts are off' : 'Discord linked',
						);
				})}
			>
				<FormTextInputComponent
					control={control}
					name="username"
					label="Discord username"
				/>
				<FormSelectInputComponent
					control={control}
					name="mode"
					label="Send alerts for"
					options={toOptions(modes)}
				/>
				<SubmitButtonComponent
					textContent={link ? 'Save Discord settings' : 'Link Discord'}
					isDisabled={!formState.isValid}
				/>
			</form>
			{link && (
				<ButtonComponent
					onClick={() => {
						unlinkDiscord(currentUser.email);
						useAlertStore.getState().showSuccess('Discord unlinked');
					}}
				>
					Unlink Discord
				</ButtonComponent>
			)}
			<p className="text-sm text-mute">
				Alerts reach Discord once the server is connected.
			</p>
		</CardLayoutComponent>
	);
}
