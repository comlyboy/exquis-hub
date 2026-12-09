import { NavLink } from 'react-router';

import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { unreadCount, useChatStore } from '@/store/chat.store';
import { parseClassnames } from '@/utils/parseClassnames';

interface ITeamHeaderComponentProps {
	title: string;
	actionLabel?: string;
	onAction?: () => void;
	/** Where the main action goes, when it only opens another page. */
	actionTo?: string;
}

/** The title and the sections of Team, where colleagues talk and find each other. */
export function TeamHeaderComponent(props: ITeamHeaderComponentProps) {
	const { chat, directory } = DefinedUserPermissions;
	const currentUser = useCurrentUser();
	const chats = useChatStore((state) => state.chats);
	const canChat = useCanView([chat.use]);
	const canSeeDirectory = useCanView([directory.view]);
	const unread = chats
		.filter((item) => item.memberEmails.includes(currentUser.email))
		.reduce((total, item) => total + unreadCount(item, currentUser.email), 0);

	const sections = [
		{ label: 'Chat', to: '/team', isShown: canChat, badge: unread },
		{ label: 'People', to: '/team/people', isShown: canSeeDirectory, badge: 0 },
	].filter((section) => section.isShown);

	return (
		<>
			<PageHeaderComponent {...props} />
			<nav aria-label="Team" className="flex flex-wrap gap-2.5">
				{sections.map((section) => (
					<NavLink
						key={section.to}
						to={section.to}
						end
						className={({ isActive }) =>
							parseClassnames(
								'flex items-center gap-2 rounded-full border px-5 py-2.5 font-normal',
								{
									'border-invert bg-invert text-on-invert': isActive,
									'border-rule hover:border-ink': !isActive,
								},
							)
						}
					>
						{section.label}
						{section.badge > 0 && (
							<span className="rounded-full bg-accent px-2 text-[12px] text-on-accent">
								{section.badge}
							</span>
						)}
					</NavLink>
				))}
			</nav>
		</>
	);
}
