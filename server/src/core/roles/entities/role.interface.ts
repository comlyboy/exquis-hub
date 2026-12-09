import { type IRole } from '../../../constant/index.js';

export interface IStoredRole extends IRole {
	entityName: 'role';
	createdAtDate: string;
	lastModifiedAtDate?: string;
}
