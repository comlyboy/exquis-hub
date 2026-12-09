import { HelpDeskHeaderComponent } from '@/components/help-desk/HelpDeskHeaderComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { StatusDotComponent } from '@/components/ui/StatusDotComponent';
import { useAccessStore } from '@/store/access.store';
import { useUsersStore } from '@/store/users.store';

export function AuditLogPageComponent() {
	const audit = useAccessStore((state) => state.audit);
	const users = useUsersStore((state) => state.users);

	return (
		<>
			<HelpDeskHeaderComponent title="Audit log" />
			<CardLayoutComponent>
				<ul className="flex flex-col divide-y divide-rule">
					{audit.map((entry) => (
						<li
							key={entry.id}
							className="flex flex-wrap items-center gap-3 py-3"
						>
							<span className="flex min-w-0 flex-1 flex-col">
								<span className="text-[17px]">
									{entry.action}: {entry.detail}
								</span>
								<span className="text-[13px] text-mute">
									{users.find((user) => user.email === entry.byEmail)?.name} ·{' '}
									{new Date(entry.at).toLocaleString()}
									{entry.reason && ` · ${entry.reason}`}
								</span>
							</span>
							<StatusDotComponent
								label={entry.result}
								tone={entry.result === 'Succeeded' ? 'success' : 'danger'}
							/>
						</li>
					))}
				</ul>
			</CardLayoutComponent>
		</>
	);
}
