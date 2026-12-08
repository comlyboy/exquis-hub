import { RouterProvider } from 'react-router/dom';
import { Toaster } from 'sonner';

import { appRouter } from '@/routes/app.routes';
import { useThemeStore } from '@/store/theme.store';

export function AppComponent() {
	const theme = useThemeStore((state) => state.theme);

	return (
		<>
			<RouterProvider router={appRouter} />
			<Toaster theme={theme} position="bottom-right" />
		</>
	);
}
