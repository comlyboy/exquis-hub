import { type IRole } from '../../../constant/index.js';

/**
 * A role as stored. Every business has its own copy of each role, so the item id is `<slug>:::<business id>`,
 * while the rest of the app (users, the frontend) names a role by its `slug` alone.
 */
export interface IStoredRole extends Omit<IRole, 'id'> {
	/** `<slug>:::<business id>` */
	id: string;
	/** A readable name such as `it-support`. What a user's `roleIds` hold. */
	slug: string;
	entityName: 'role';
	/** The list pointer `role:::<business id>`. Set by the DAO, never by callers. */
	businessId: string;
	createdAtDate: string;
	lastModifiedAtDate?: string;
}
