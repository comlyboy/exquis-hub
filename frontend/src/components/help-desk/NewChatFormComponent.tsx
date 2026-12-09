import { useController } from 'react-hook-form';

import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { maxChatMembers } from '@/data/help-desk';
import { initUseForm } from '@/hooks/initUseForm';
import { newChatSchema, type NewChatValues } from '@/schemas/help-desk.schema';
import { useCurrentUser } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { useUsersStore } from '@/store/users.store';

/** One person opens a direct chat; two or more make a group. */
export function NewChatFormComponent({
	onDone,
}: {
	onDone: (chatId: string) => void;
}) {
	const currentUser = useCurrentUser();
	const users = useUsersStore((state) => state.users);
	const startDirect = useChatStore((state) => state.startDirect);
	const createGroup = useChatStore((state) => state.createGroup);
	const { control, handleSubmit, formState } = initUseForm<NewChatValues>({
		formSchema: newChatSchema,
		defaultValues: { name: '', memberEmails: [] },
	});
	const { field } = useController({ control, name: 'memberEmails' });
	const people = users.filter(
		(user) => user.status === 'Active' && user.email !== currentUser.email,
	);

	return (
		<form
			noValidate
			onSubmit={handleSubmit(({ name, memberEmails }) => {
				if (memberEmails.length === 1) {
					onDone(startDirect(currentUser.email, memberEmails[0]));
					return;
				}
				const groupName =
					name ||
					people
						.filter((person) => memberEmails.includes(person.email))
						.map((person) => person.name.split(' ')[0])
						.join(', ');
				onDone(createGroup(currentUser.email, groupName, memberEmails));
			})}
		>
			<fieldset className="mb-5">
				<legend className="mb-1.5 px-2 text-sm text-mute">
					People (up to {maxChatMembers - 1})
				</legend>
				<div className="flex max-h-44 flex-col gap-2 overflow-y-auto">
					{people.map((person) => (
						<label
							key={person.email}
							className="flex items-center gap-3 rounded-full border border-rule px-5 py-2.5"
						>
							<input
								type="checkbox"
								checked={field.value.includes(person.email)}
								onChange={(event) => {
									field.onChange(
										event.target.checked
											? [...field.value, person.email]
											: field.value.filter((email) => email !== person.email),
									);
									field.onBlur();
								}}
								className="size-5 accent-accent"
							/>
							{person.name}
						</label>
					))}
				</div>
			</fieldset>
			<FormTextInputComponent
				control={control}
				name="name"
				label="Group name (for two or more people)"
			/>
			<SubmitButtonComponent
				textContent="Start chat"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
