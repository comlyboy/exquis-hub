import { useAlertStore } from '@/store/alert.store';

/** Shown by every action that needs an endpoint the server does not have yet. Replace call by call. */
export function notifyNotConnected(action: string) {
	useAlertStore
		.getState()
		.showInfo(`${action} is not connected to the server yet.`);
}
