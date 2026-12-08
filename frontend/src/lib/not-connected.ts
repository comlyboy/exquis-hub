import { toast } from 'sonner';

/** Shown by every action that needs an endpoint the server does not have yet. Replace call by call. */
export function notifyNotConnected(action: string) {
	toast.info(`${action} is not connected to the server yet.`);
}
