import { create } from 'zustand';

import {
	dummyAudit,
	dummyGrants,
	dummyOwnServices,
	dummyTools,
	dummyUsernames,
	type IAccessGrant,
	type IAuditEntry,
	type IOwnService,
	type ITool,
} from '@/data/help-desk';
import { useNoticesStore } from '@/store/notices.store';
import { useUsersStore } from '@/store/users.store';

export interface IGrantRequest {
	toolId: string;
	email: string;
	resource: string;
	level: string;
}

export interface IAccessOutcome {
	ok: boolean;
	message: string;
}

interface IAccessStore {
	tools: ITool[];
	grants: IAccessGrant[];
	usernames: Record<string, Record<string, string>>;
	/** What people say they use besides the tools. Never verified. */
	ownServices: Record<string, IOwnService[]>;
	audit: IAuditEntry[];
	grant: (
		request: IGrantRequest,
		byEmail: string,
		canChangeOwn: boolean,
	) => IAccessOutcome;
	removeGrant: (
		grantId: string,
		byEmail: string,
		canChangeOwn: boolean,
	) => IAccessOutcome;
	setUsername: (email: string, toolId: string, username: string) => void;
	addOwnService: (email: string, name: string, note: string) => void;
	removeOwnService: (email: string, id: string) => void;
	/** The key is used once and dropped. It is never stored, logged or shown again. */
	connectTool: (toolId: string, byEmail: string) => void;
}

const nameOf = (email: string) =>
	useUsersStore.getState().users.find((user) => user.email === email)?.name ??
	email;

export const useAccessStore = create<IAccessStore>((set, get) => {
	const log = (
		byEmail: string,
		action: string,
		detail: string,
		result: IAuditEntry['result'],
		reason?: string,
	) =>
		set(({ audit }) => ({
			audit: [
				{
					id: crypto.randomUUID(),
					at: new Date().toISOString(),
					byEmail,
					action,
					detail,
					result,
					reason,
				},
				...audit,
			],
		}));

	return {
		tools: dummyTools,
		grants: dummyGrants,
		usernames: dummyUsernames,
		ownServices: dummyOwnServices,
		audit: dummyAudit,
		grant: (request, byEmail, canChangeOwn) => {
			const tool = get().tools.find((item) => item.id === request.toolId);
			const detail = `${request.level} on ${request.resource} in ${tool?.name ?? request.toolId} for ${nameOf(request.email)}`;
			const refuse = (reason: string) => {
				log(byEmail, 'Granted access', detail, 'Failed', reason);
				return { ok: false, message: reason };
			};
			if (request.email === byEmail && !canChangeOwn)
				return refuse('Only an admin can change their own access.');
			if (!tool?.isConnected)
				return refuse(`${tool?.name ?? 'This tool'} is not connected.`);
			if (!get().usernames[request.email]?.[tool.id])
				return refuse(
					`${nameOf(request.email)} has not added a ${tool.name} username yet.`,
				);
			const status = tool.needsAcceptance ? 'Invited' : 'Active';
			set(({ grants }) => ({
				grants: [
					{
						id: crypto.randomUUID(),
						...request,
						status,
						grantedByEmail: byEmail,
						at: new Date().toISOString(),
					},
					...grants,
				],
			}));
			log(byEmail, 'Granted access', detail, 'Succeeded');
			useNoticesStore.getState().push(request.email, {
				kind: 'access',
				title: 'Your access changed',
				detail:
					status === 'Invited'
						? `${detail.replace(` for ${nameOf(request.email)}`, '')}. Accept the invitation in ${tool.name}.`
						: detail.replace(` for ${nameOf(request.email)}`, ''),
				to: '/help-desk/access',
			});
			return {
				ok: true,
				message:
					status === 'Invited'
						? `Invitation sent. It shows as Invited until ${nameOf(request.email)} accepts.`
						: 'Access granted.',
			};
		},
		removeGrant: (grantId, byEmail, canChangeOwn) => {
			const grant = get().grants.find((item) => item.id === grantId);
			if (!grant)
				return { ok: false, message: 'That access no longer exists.' };
			const toolName =
				get().tools.find((item) => item.id === grant.toolId)?.name ??
				grant.toolId;
			const detail = `${grant.level} on ${grant.resource} in ${toolName} for ${nameOf(grant.email)}`;
			if (grant.email === byEmail && !canChangeOwn) {
				const reason = 'Only an admin can change their own access.';
				log(byEmail, 'Removed access', detail, 'Failed', reason);
				return { ok: false, message: reason };
			}
			set(({ grants }) => ({
				grants: grants.filter((item) => item.id !== grantId),
			}));
			log(byEmail, 'Removed access', detail, 'Succeeded');
			useNoticesStore.getState().push(grant.email, {
				kind: 'access',
				title: 'Your access changed',
				detail: `${grant.level} on ${grant.resource} in ${toolName} was removed`,
				to: '/help-desk/access',
			});
			return { ok: true, message: 'Access removed.' };
		},
		setUsername: (email, toolId, username) =>
			set(({ usernames }) => ({
				usernames: {
					...usernames,
					[email]: { ...usernames[email], [toolId]: username },
				},
			})),
		addOwnService: (email, name, note) =>
			set(({ ownServices }) => ({
				ownServices: {
					...ownServices,
					[email]: [
						...(ownServices[email] ?? []),
						{ id: crypto.randomUUID(), name, note },
					],
				},
			})),
		removeOwnService: (email, id) =>
			set(({ ownServices }) => ({
				ownServices: {
					...ownServices,
					[email]: (ownServices[email] ?? []).filter((item) => item.id !== id),
				},
			})),
		connectTool: (toolId, byEmail) => {
			const tool = get().tools.find((item) => item.id === toolId);
			set(({ tools }) => ({
				tools: tools.map((item) =>
					item.id === toolId ? { ...item, isConnected: true } : item,
				),
			}));
			log(
				byEmail,
				'Connected a tool',
				`${tool?.name ?? toolId} key saved`,
				'Succeeded',
			);
		},
	};
});
