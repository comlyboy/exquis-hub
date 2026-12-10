import { BUSINESS_ID_DIVIDER, type EntityNameEnum } from '../constant/index.js';

/**
 * The list pointer of one entity type in one business, such as `user:::<business id>`. It is the partition key of
 * the business index, and the one place a pointer is built: never write one by hand. Each business has its own
 * pointer, so one business can never list another's people.
 */
export function businessKey(
	entityName: EntityNameEnum | `${EntityNameEnum}`,
	businessId: string,
) {
	return `${entityName}${BUSINESS_ID_DIVIDER}${businessId}`;
}

/** The business id inside a pointer: `user:::abc` gives `abc`. */
export function parseBusinessId(pointer: string) {
	return pointer.slice(
		pointer.indexOf(BUSINESS_ID_DIVIDER) + BUSINESS_ID_DIVIDER.length,
	);
}

/** The key of a role item. Roles are named by a readable slug (`it-support`), unique only inside one business. */
export function roleItemId(slug: string, businessId: string) {
	return `${slug}${BUSINESS_ID_DIVIDER}${businessId}`;
}
