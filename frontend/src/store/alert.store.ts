import { toast } from 'sonner';
import { create } from 'zustand';

type AlertType = 'success' | 'error' | 'info';

const DEFAULT_ERROR_MESSAGE = 'Something went wrong. Please try again.';

interface IErrorLike {
	message?: unknown;
}

interface IAlertStore {
	show: (message: string, type?: AlertType) => void;
	showSuccess: (message: string) => void;
	showInfo: (message: string) => void;
	/** Takes the error itself (its `message` is shown) or the message, with a fallback for anything else. */
	showError: (
		error: IErrorLike | string | null | undefined,
		fallback?: string,
	) => void;
}

function showToast(message: string, type: AlertType) {
	// Never trust a message to be a string just because the type says so.
	const safeMessage =
		typeof message === 'string' ? message : DEFAULT_ERROR_MESSAGE;
	if (type === 'error') toast.error(safeMessage);
	else if (type === 'info') toast.info(safeMessage);
	else toast.success(safeMessage);
}

/** The one way the app tells the person something happened. Needs <AlertComponent /> mounted once. */
export const useAlertStore = create<IAlertStore>((_set, get) => ({
	show: (message, type = 'success') => showToast(message, type),
	showSuccess: (message) => get().show(message, 'success'),
	showInfo: (message) => get().show(message, 'info'),
	showError: (error, fallback = DEFAULT_ERROR_MESSAGE) => {
		const message =
			typeof error === 'string'
				? error
				: typeof error?.message === 'string'
					? error.message
					: fallback;
		get().show(message, 'error');
	},
}));
