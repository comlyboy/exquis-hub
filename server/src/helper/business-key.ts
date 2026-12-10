import { companyId } from '../configuration/index.js';
import { COMPANY_ID_DIVIDER, type EntityNameEnum } from '../constant/index.js';

/**
 * The list pointer of one entity type in this company, such as `user:::exquis`. It is the partition key of the
 * company index, and the one place a pointer is built: never write one by hand. In a hosted version `company`
 * would come from the signed-in person instead of the setting.
 */
export function companyKey(
	entityName: EntityNameEnum | `${EntityNameEnum}`,
	company: string = companyId,
) {
	return `${entityName}${COMPANY_ID_DIVIDER}${company}`;
}
