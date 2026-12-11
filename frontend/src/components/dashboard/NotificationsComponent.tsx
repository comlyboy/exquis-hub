import { useState } from 'react';
import { Link } from 'react-router';

import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { BellIcon } from '@/components/ui/icons';
import { useNotifications } from '@/hooks/useNotifications';
import { useCurrentUser } from '@/store/auth.store';
import { useNoticesStore } from '@/store/notices.store';

export function NotificationsComponent({
	size = 'normal',
}: {
	size?: 'small' | 'normal';
}) {
	const currentUser = useCurrentUser();
	const notifications = useNotifications();
	const markAllRead = useNoticesStore((state) => state.markAllRead);
	const hasNew = notifications.some((notice) => notice.isNew !== false);
	const [isOpen, setIsOpen] = useState(false);

	return (
		<span className="relative">
			<IconButtonComponent
				label={hasNew ? 'Notifications, new items' : 'Notifications'}
				icon={BellIcon}
				size={size}
				onClick={() => setIsOpen(true)}
			/>
			{hasNew && (
				<span
					aria-hidden="true"
					className="absolute top-1 right-1 size-3 rounded-full bg-secondary"
				/>
			)}
			<DialogLayoutComponent
				title="Notifications"
				isOpen={isOpen}
				onClose={() => {
					setIsOpen(false);
					markAllRead(currentUser.email);
				}}
			>
				{notifications.length === 0 ? (
					<p className="text-mute">Nothing needs your attention.</p>
				) : (
					<ul className="flex flex-col divide-y divide-rule">
						{notifications.slice(0, 20).map((notification) => (
							<li key={notification.key}>
								<Link
									to={notification.to}
									onClick={() => setIsOpen(false)}
									className="flex flex-col py-3 hover:text-link"
								>
									<span>
										{notification.title}
										{notification.isNew && (
											<span className="ml-2 text-[12px] text-accent">New</span>
										)}
									</span>
									<span className="text-[13px] text-mute">
										{notification.detail}
									</span>
								</Link>
							</li>
						))}
					</ul>
				)}
			</DialogLayoutComponent>
		</span>
	);
}
