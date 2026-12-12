import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { useAuthStore, useSession } from '@/store/auth.store';

/**
 * The businesses the person works in. An owner may have several and switches between them here. Everyone else works in
 * the one they were invited into.
 */
export function BusinessesCardComponent() {
	const session = useSession();
	const switchBusiness = useAuthStore((state) => state.switchBusiness);
	if (!session) return null;

	return (
		<CardLayoutComponent>
			<h2 className="text-2xl font-light">
				{session.isOwner ? 'Your businesses' : 'Your business'}
			</h2>
			<ul className="flex flex-col divide-y divide-rule">
				{session.businesses.map((business) => {
					const isCurrent = business.id === session.business?.id;
					return (
						<li
							key={business.id}
							className="flex items-center justify-between gap-3 py-3"
						>
							<span className="flex min-w-0 flex-col">
								<span className="truncate">{business.name}</span>
								<span className="truncate text-[13px] text-mute">
									{business.address || business.settings.timeZone}
								</span>
							</span>
							{isCurrent ? (
								<span className="shrink-0 rounded-full bg-chip px-3 py-1 text-[13px] text-on-chip">
									Current
								</span>
							) : (
								<ButtonComponent
									size="small"
									onClick={() => void switchBusiness(business.id)}
								>
									Switch
								</ButtonComponent>
							)}
						</li>
					);
				})}
			</ul>
		</CardLayoutComponent>
	);
}
