import { useWatch } from 'react-hook-form';

import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import {
	ticketPriorities,
	ticketTypes,
	type TicketType,
} from '@/data/help-desk';
import { canReadArticle, searchArticles } from '@/lib/knowledge';
import { toOptions } from '@/lib/options';
import { ticketSchema, type TicketValues } from '@/schemas/help-desk.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser, useSession } from '@/store/auth.store';
import { useKnowledgeStore } from '@/store/knowledge.store';
import { useTicketsStore } from '@/store/tickets.store';
import { useUsersStore } from '@/store/users.store';
import { initUseForm } from '@/utils/initUseForm';

interface ITicketFormComponentProps {
	defaultType?: TicketType;
	onDone: (ticketId: string) => void;
}

export function TicketFormComponent({
	defaultType = 'Task',
	onDone,
}: ITicketFormComponentProps) {
	const currentUser = useCurrentUser();
	const createTicket = useTicketsStore((state) => state.createTicket);
	const users = useUsersStore((state) => state.users);
	const session = useSession();
	const articles = useKnowledgeStore((state) => state.articles);
	const { control, handleSubmit, formState } = initUseForm<TicketValues>({
		formSchema: ticketSchema,
		defaultValues: {
			title: '',
			details: '',
			type: defaultType,
			priority: 'Medium',
			dueDate: '',
			assigneeEmail: '',
		},
	});

	// While the title is typed, point to articles that may already answer it.
	const title = useWatch({ control, name: 'title' });
	const suggestions =
		title.trim().length >= 3
			? searchArticles(
					articles.filter(
						(article) =>
							article.status === 'Published' &&
							canReadArticle(article, session),
					),
					title,
					'any',
				).slice(0, 3)
			: [];

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				const ticketId = createTicket(values, currentUser.email);
				useAlertStore.getState().showSuccess('Ticket created');
				onDone(ticketId);
			})}
		>
			<FormTextInputComponent control={control} name="title" label="Title" />
			{suggestions.length > 0 && (
				<div className="-mt-1 mb-4 rounded-[24px] border border-rule bg-paper px-5 py-3">
					<p className="mb-1 text-sm text-mute">
						These articles may already help
					</p>
					<ul className="flex flex-col">
						{suggestions.map((article) => (
							<li key={article.id}>
								<a
									href={`/knowledge/articles/${article.id}`}
									target="_blank"
									rel="noopener noreferrer nofollow"
									className="block py-1 text-link hover:underline"
								>
									{article.title}
								</a>
							</li>
						))}
					</ul>
				</div>
			)}
			<FormTextareaInputComponent
				control={control}
				name="details"
				label="Details"
			/>
			<FormSelectInputComponent
				control={control}
				name="assigneeEmail"
				label="Assign to"
				options={users
					.filter(
						(user) =>
							user.status === 'Active' && user.email !== currentUser.email,
					)
					.map((user) => ({ value: user.email, label: user.name }))}
			/>
			<FormSelectInputComponent
				control={control}
				name="type"
				label="Type"
				options={toOptions(ticketTypes)}
			/>
			<FormSelectInputComponent
				control={control}
				name="priority"
				label="Priority"
				options={toOptions(ticketPriorities)}
			/>
			<FormTextInputComponent
				control={control}
				name="dueDate"
				label="Due date (optional)"
				type="date"
			/>
			<SubmitButtonComponent
				textContent="Create ticket"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
