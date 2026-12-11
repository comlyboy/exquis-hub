import { useCallback } from 'react';
import { useNavigate } from 'react-router';

import { navigation } from '@/components/dashboard/navigation';
import { saveTourSeen } from '@/database/preferences.db';
import { startProductTour } from '@/lib/product-tour';
import { hasPermission, useSession } from '@/store/auth.store';

/** Starts the welcome tour for the signed-in person, leaving out the pages their role cannot open. */
export function useProductTour() {
	const navigate = useNavigate();
	const session = useSession();

	return useCallback(
		() =>
			startProductTour({
				navigate,
				canVisit: (path) => {
					const item = navigation.find((candidate) => candidate.to === path);
					return !item || hasPermission(session, item.requiredPermissions);
				},
				onFinished: () => {
					if (session) {
						saveTourSeen(session.email).catch((error) =>
							console.warn('Tour choice not saved', error),
						);
					}
				},
			}),
		[navigate, session],
	);
}
