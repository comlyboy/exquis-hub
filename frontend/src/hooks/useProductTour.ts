import { useCallback } from 'react';
import { useNavigate } from 'react-router';

import { navigation } from '@/components/dashboard/navigation';
import { startProductTour } from '@/lib/product-tour';
import { hasPermission, useAuthStore, useSession } from '@/store/auth.store';

/** Starts the welcome tour for the signed-in person, leaving out the pages their role cannot open. */
export function useProductTour() {
	const navigate = useNavigate();
	const session = useSession();
	const completeProductTour = useAuthStore(
		(state) => state.completeProductTour,
	);

	return useCallback(
		() =>
			startProductTour({
				navigate,
				canVisit: (path) => {
					const item = navigation.find((candidate) => candidate.to === path);
					return !item || hasPermission(session, item.requiredPermissions);
				},
				// Only reaching Done tells the server. Closing early does not, so the tour comes back on the next load.
				onFinished: () => void completeProductTour(),
			}),
		[navigate, session, completeProductTour],
	);
}
