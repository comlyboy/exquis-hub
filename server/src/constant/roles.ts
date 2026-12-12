import { type UserPermissionType } from './permissions.js';

/** A role as the app sees it. The owner creates roles from the app; the server makes the id. */
export interface IRole {
	id: string;
	name: string;
	/** Left out when the owner gave none, never an empty string. */
	description?: string;
	permissions: UserPermissionType[];
}
