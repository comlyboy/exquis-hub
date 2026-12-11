import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SectionTabsComponent } from '@/components/ui/SectionTabsComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { unreadCount, useChatStore } from '@/store/chat.store';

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
			<SectionTabsComponent label="Team" sections={sections} />
		</>
	);
}
