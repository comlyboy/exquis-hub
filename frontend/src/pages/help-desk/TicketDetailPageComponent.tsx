import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { GrantAccessFormComponent } from '@/components/help-desk/GrantAccessFormComponent';
import { HelpDeskHeaderComponent } from '@/components/help-desk/HelpDeskHeaderComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { StatusDotComponent } from '@/components/ui/StatusDotComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { formatDate } from '@/lib/format';
import {
	allowedMoves,
	canSeeTicket,
	isOverdue,
	priorityTones,
	statusTones,
	timeAgo,
} from '@/lib/tickets';
import { commentSchema, type CommentValues } from '@/schemas/help-desk.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useTicketsStore } from '@/store/tickets.store';
import { useUsersStore } from '@/store/users.store';
import { initUseForm } from '@/utils/initUseForm';

function CommentFormComponent({ ticketId }: { ticketId: string }) {
	const currentUser = useCurrentUser();
	const addComment = useTicketsStore((state) => state.addComment);
	const { control, handleSubmit, formState, reset } =
		initUseForm<CommentValues>({
			formSchema: commentSchema,
			defaultValues: { text: '' },
		});

	return (
		<form
			noValidate
			onSubmit={handleSubmit(({ text }) => {
				addComment(ticketId, currentUser.email, text);
				reset();
			})}
		>
			<FormTextareaInputComponent
				control={control}
				name="text"
				label="Add a comment"
			/>
			<SubmitButtonComponent
				textContent="Post comment"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}

export function TicketDetailPageComponent() {
	const { ticketId } = useParams();
	const currentUser = useCurrentUser();
	const canGrant = useCanView([DefinedUserPermissions.access.grant]);
	const users = useUsersStore((state) => state.users);
	const tickets = useTicketsStore((state) => state.tickets);
	const moveTicket = useTicketsStore((state) => state.moveTicket);
	const [isGranting, setIsGranting] = useState(false);
	const ticket = tickets.find((item) => item.id === ticketId);
	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;

	// A ticket you are not on looks the same as one that does not exist.
	if (!ticket || !canSeeTicket(ticket, currentUser.email)) {
		return (
			<>
				<HelpDeskHeaderComponent title="Ticket not found" />
				<CardLayoutComponent>
					<p className="text-mute">
						This ticket does not exist, or it is not one of yours.
					</p>
					<Link to="/help-desk" className="text-link hover:underline">
						Back to tickets
					</Link>
				</CardLayoutComponent>
			</>
		);
	}

	const moves = allowedMoves(ticket, currentUser.email);
	const canGrantFromHere =
		ticket.type === 'Access request' &&
		ticket.assigneeEmail === currentUser.email &&
		canGrant;

	return (
		<>
			<HelpDeskHeaderComponent title={ticket.title}>
				<ButtonLinkComponent to="/help-desk">Back</ButtonLinkComponent>
			</HelpDeskHeaderComponent>
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
				<div className="flex min-w-0 flex-col gap-5">
					<CardLayoutComponent>
						<p className="whitespace-pre-line">{ticket.details}</p>
						<div className="flex flex-wrap gap-3">
							{moves.map((status) => (
								<ButtonComponent
									key={status}
									variant={status === 'Done' ? 'primary' : 'outline'}
									onClick={() => {
										if (moveTicket(ticket.id, status, currentUser.email))
											useAlertStore
												.getState()
												.showSuccess(`Moved to ${status}`);
									}}
								>
									{status === 'Done' ? 'Mark as Done' : `Move to ${status}`}
								</ButtonComponent>
							))}
							{canGrantFromHere && (
								<ButtonComponent onClick={() => setIsGranting(true)}>
									Grant access
								</ButtonComponent>
							)}
						</div>
						{moves.length === 0 && ticket.status !== 'Done' && (
							<p className="text-sm text-mute">
								{ticket.creatorEmail === currentUser.email
									? `Waiting for ${nameOf(ticket.assigneeEmail)}.`
									: 'Waiting for the person who created it to review.'}
							</p>
						)}
					</CardLayoutComponent>
					<CardLayoutComponent>
						<h2 className="text-2xl font-light">Comments and history</h2>
						<ol className="flex flex-col gap-3">
							{ticket.events.map((event) =>
								event.kind === 'comment' ? (
									<li
										key={event.id}
										className="flex flex-col gap-1 rounded-[24px] border border-rule bg-paper p-4"
									>
										<span className="text-sm text-mute">
											{nameOf(event.byEmail)} · {timeAgo(event.at)}
										</span>
										<span className="whitespace-pre-line">{event.text}</span>
									</li>
								) : (
									<li key={event.id} className="px-2 text-sm text-mute">
										{nameOf(event.byEmail)}: {event.text} · {timeAgo(event.at)}
									</li>
								),
							)}
						</ol>
						<CommentFormComponent ticketId={ticket.id} />
					</CardLayoutComponent>
				</div>
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">Details</h2>
					<dl className="flex flex-col gap-3">
						<div>
							<dt className="text-sm text-mute">Status</dt>
							<dd>
								<StatusDotComponent
									label={ticket.status}
									tone={statusTones[ticket.status]}
								/>
							</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Priority</dt>
							<dd>
								<StatusDotComponent
									label={ticket.priority}
									tone={priorityTones[ticket.priority] ?? 'info'}
								/>
							</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Type</dt>
							<dd>{ticket.type}</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Assigned by</dt>
							<dd>{nameOf(ticket.creatorEmail)}</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Assigned to</dt>
							<dd>{nameOf(ticket.assigneeEmail)}</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Due</dt>
							<dd className={isOverdue(ticket) ? 'text-danger' : undefined}>
								{ticket.dueDate ? formatDate(ticket.dueDate) : 'No due date'}
							</dd>
						</div>
					</dl>
				</CardLayoutComponent>
			</div>
			<DialogLayoutComponent
				title="Grant access"
				isOpen={isGranting}
				onClose={() => setIsGranting(false)}
			>
				<GrantAccessFormComponent
					defaultEmail={ticket.creatorEmail}
					ticketId={ticket.id}
					onDone={() => setIsGranting(false)}
				/>
			</DialogLayoutComponent>
		</>
	);
}
