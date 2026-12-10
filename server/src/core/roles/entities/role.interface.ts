import { type IRole } from '../../../constant/index.js';

export interface IStoredRole extends IRole {
	entityName: 'role';
	/** The list pointer `role:::<BUSINESS_ID>`. Set by the DAO, never by callers. */
	businessId: string;
	createdAtDate: string;
	lastModifiedAtDate?: string;
}
