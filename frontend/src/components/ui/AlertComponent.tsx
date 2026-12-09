import { Toaster } from 'sonner';

/**
 * Mount once at the root so alerts raised through useAlertStore have somewhere to appear. Bottom left, up to
 * four at a time, with a close button, in the hub's own surface, border and text colours.
 */
export function AlertComponent({ theme }: { theme: 'light' | 'dark' }) {
	return (
		<Toaster
			visibleToasts={4}
			duration={7000}
			closeButton
			position="bottom-left"
			theme={theme}
			toastOptions={{
				className: '!rounded-[24px] !shadow-xl !font-sans',
				style: {
					background: 'var(--panel)',
					color: 'var(--ink)',
					borderColor: 'var(--rule)',
				},
			}}
		/>
	);
}
