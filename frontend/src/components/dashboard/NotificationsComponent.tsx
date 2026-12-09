import { useState } from 'react';
import { Link } from 'react-router';

import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { BellIcon } from '@/components/ui/icons';
import { useNotifications } from '@/hooks/useNotifications';

export function NotificationsComponent() {
	const notifications = useNotifications();
	const [isOpen, setIsOpen] = useState(false);

	return (
		<span className="relative">
			<IconButtonComponent
				label={
					notifications.length ? 'Notifications, new items' : 'Notifications'
				}
				icon={BellIcon}
				onClick={() => setIsOpen(true)}
			/>
			{notifications.length > 0 && (
				<span
					aria-hidden="true"
					className="absolute top-1 right-1 size-3 rounded-full bg-accent"
				/>
			)}
			<DialogLayoutComponent
				title="Notifications"
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
			>
				{notifications.length === 0 ? (
					<p className="text-mute">Nothing needs your attention.</p>
				) : (
					<ul className="flex flex-col divide-y divide-rule">
						{notifications.map((notification) => (
							<li key={notification.key}>
								<Link
									to={notification.to}
									onClick={() => setIsOpen(false)}
									className="flex flex-col py-3 hover:text-link"
								>
									<span>{notification.title}</span>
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
