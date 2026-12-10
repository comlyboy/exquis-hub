import { businessId } from '../configuration/index.js';
import { BUSINESS_ID_DIVIDER, type EntityNameEnum } from '../constant/index.js';

/**
 * The list pointer of one entity type in this business, such as `user:::exquis`. It is the partition key of the
 * business index, and the one place a pointer is built: never write one by hand. In a hosted version `business`
 * would come from the signed-in person instead of the setting.
 */
export function businessKey(
	entityName: EntityNameEnum | `${EntityNameEnum}`,
	business: string = businessId,
) {
	return `${entityName}${BUSINESS_ID_DIVIDER}${business}`;
}
