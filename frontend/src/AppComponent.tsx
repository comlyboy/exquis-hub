import { useEffect } from 'react';
import { RouterProvider } from 'react-router/dom';

import { AlertComponent } from '@/components/ui/AlertComponent';
import { appRouter } from '@/routes/app.routes';
import { useAuthStore, useTheme } from '@/store/auth.store';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';

export function AppComponent() {
	// The look is the account's preferred theme and nothing else.
	const theme = useTheme();
	useEffect(() => {
		document.documentElement.dataset.theme = theme;
	}, [theme]);

	// A session that ends elsewhere (the refresh token was refused) sends the person to sign in.
	useEffect(
		() =>
			useAuthStore.subscribe((state, previous) => {
				if (previous.isAuthenticated && !state.isAuthenticated) {
					// What was loaded belongs to the person who signed out, never to whoever signs in next.
					useRolesStore.getState().reset();
					useUsersStore.getState().reset();
					void appRouter.navigate('/login');
				}
			}),
		[],
	);

	return (
		<>
			<RouterProvider router={appRouter} />
			<AlertComponent theme={theme} />
		</>
	);
}
