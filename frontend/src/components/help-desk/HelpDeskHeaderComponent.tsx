import { type ReactNode } from 'react';
import { NavLink } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { unreadCount, useChatStore } from '@/store/chat.store';

interface IHelpDeskHeaderComponentProps {
	title: string;
	actionLabel?: string;
	onAction?: () => void;
	/** Extra buttons in the title row, such as Back on a detail page. */
	children?: ReactNode;
}

/** The title and the sections of the help desk. Each shows only to those who may use it. */
export function HelpDeskHeaderComponent({
	children,
	...props
}: IHelpDeskHeaderComponentProps) {
	const { chat, directory, access } = DefinedUserPermissions;
	const currentUser = useCurrentUser();
	const chats = useChatStore((state) => state.chats);
	const canChat = useCanView([chat.use]);
	const canSeeDirectory = useCanView([directory.view]);
	const canSeeOwnAccess = useCanView([access.view]);
	const canGrant = useCanView([access.grant]);
	const canConnect = useCanView([access.connectTool]);
	const canReadAudit = useCanView([access.readAudit]);
	const unread = chats
		.filter((item) => item.memberEmails.includes(currentUser.email))
		.reduce((total, item) => total + unreadCount(item, currentUser.email), 0);

	const sections = [
		{ label: 'Tickets', to: '/help-desk', isShown: true },
		{ label: 'Chat', to: '/help-desk/chat', isShown: canChat, badge: unread },
		{ label: 'My access', to: '/help-desk/access', isShown: canSeeOwnAccess },
		{
			label: 'Manage access',
			to: '/help-desk/access/manage',
			isShown: canGrant,
		},
		{ label: 'Tools', to: '/help-desk/tools', isShown: canConnect },
		{ label: 'Audit log', to: '/help-desk/audit', isShown: canReadAudit },
		{ label: 'People', to: '/help-desk/people', isShown: canSeeDirectory },
	].filter((section) => section.isShown);

	return (
		<>
			<PageHeaderComponent {...props}>{children}</PageHeaderComponent>
			<nav aria-label="Help desk" className="flex flex-wrap gap-2.5">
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
						{!!section.badge && (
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
