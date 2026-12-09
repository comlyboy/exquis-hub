import { useEffect } from 'react';
import { RouterProvider } from 'react-router/dom';
import { Toaster } from 'sonner';

import { appRouter } from '@/routes/app.routes';
import { useAuthStore } from '@/store/auth.store';
import { useThemeStore } from '@/store/theme.store';

export function AppComponent() {
	const theme = useThemeStore((state) => state.theme);

	// A session that ends elsewhere (the refresh token was refused) sends the person to sign in.
	useEffect(
		() =>
			useAuthStore.subscribe((state, previous) => {
				if (previous.isAuthenticated && !state.isAuthenticated) {
					void appRouter.navigate('/login');
				}
			}),
		[],
	);

	return (
		<>
			<RouterProvider router={appRouter} />
			<Toaster theme={theme} position="bottom-right" />
		</>
	);
}
