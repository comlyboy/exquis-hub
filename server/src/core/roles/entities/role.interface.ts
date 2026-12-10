import { type IRole } from '../../../constant/index.js';

export interface IStoredRole extends IRole {
	entityName: 'role';
	/** The list pointer `role:::<COMPANY_ID>`. Set by the DAO, never by callers. */
	companyId: string;
	createdAtDate: string;
	lastModifiedAtDate?: string;
}
