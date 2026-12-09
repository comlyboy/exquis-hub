import { FormMultiSelectInputComponent } from '@/components/forms/FormMultiSelectInputComponent';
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
			<FormMultiSelectInputComponent
				control={control}
				name="memberEmails"
				label={`People (up to ${maxChatMembers - 1})`}
				options={people.map((person) => ({
					value: person.email,
					label: person.name,
				}))}
			/>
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
