import { type IRole } from '../../../constant/index.js';

/**
 * A role as stored, like every other item: the database gives it its own generated id, and a user's `roleIds` hold
 * those ids. It belongs to one business, through the `role:::<business id>` pointer.
 */
export interface IStoredRole extends IRole {
	entityName: 'role';
	/** The list pointer `role:::<business id>`. Set by the DAO, never by callers. */
	businessId: string;
	creatorUserId?: string;
	lastModifierUserId?: string;
	/** Roles are soft deleted, so a person's history that names one still makes sense. */
	isDeleted?: boolean;
	deletedAtDate?: string;
	deletedByUserId?: string;
	createdAtDate: string;
	lastModifiedAtDate?: string;
}
