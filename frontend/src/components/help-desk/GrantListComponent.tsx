import { type ReactNode } from 'react';

import { StatusDotComponent } from '@/components/ui/StatusDotComponent';
import { type IAccessGrant } from '@/data/help-desk';
import { formatDate } from '@/lib/format';
import { useAccessStore } from '@/store/access.store';
import { useUsersStore } from '@/store/users.store';

interface IGrantListComponentProps {
	grants: IAccessGrant[];
	/** Shows who holds it, for the lists that cover several people. */
	showPerson?: boolean;
	action?: (grant: IAccessGrant) => ReactNode;
	emptyMessage: string;
}

export function GrantListComponent({
	grants,
	showPerson,
	action,
	emptyMessage,
}: IGrantListComponentProps) {
	const tools = useAccessStore((state) => state.tools);
	const users = useUsersStore((state) => state.users);

	if (!grants.length) return <p className="text-mute">{emptyMessage}</p>;

	return (
		<ul className="flex flex-col divide-y divide-rule">
			{grants.map((grant) => (
				<li key={grant.id} className="flex flex-wrap items-center gap-3 py-3">
					<span className="flex min-w-0 flex-1 flex-col">
						<span className="text-[17px]">
							{tools.find((tool) => tool.id === grant.toolId)?.name}:{' '}
							{grant.resource}
						</span>
						<span className="text-[13px] text-mute">
							{showPerson &&
								`${users.find((user) => user.email === grant.email)?.name}, `}
							{grant.level} · {formatDate(grant.at.slice(0, 10))}
						</span>
					</span>
					<StatusDotComponent
						label={grant.status}
						tone={grant.status === 'Invited' ? 'warn' : 'success'}
					/>
					{action?.(grant)}
				</li>
			))}
		</ul>
	);
}
