/** How times are shown to the business's people: 3:30 PM, or 15:30. */
export enum ClockFormatEnum {
	TWELVE_HOUR = '12-hour',
	TWENTY_FOUR_HOUR = '24-hour',
}

/** How dates are shown: 13 Oct 2026, 13/10/2026, 10/13/2026 or 2026-10-13. */
export enum DateFormatEnum {
	DAY_MONTH_NAME_YEAR = 'DD MMM YYYY',
	DAY_MONTH_YEAR = 'DD/MM/YYYY',
	MONTH_DAY_YEAR = 'MM/DD/YYYY',
	YEAR_MONTH_DAY = 'YYYY-MM-DD',
}

export interface IBusinessSettings {
	/** IANA time zone the business's dates and times are read in, as in "Africa/Lagos". */
	timeZone: string;
	clockFormat: `${ClockFormatEnum}`;
	dateFormat: `${DateFormatEnum}`;
}

/**
 * A business, kept like Workinance keeps one: its own item, tied to its owner by `ownerId`. An owner may have
 * several. The people and roles of a business point at it with their own `businessId`.
 */
export interface IBusiness {
	/** A generated id. It is the `<business id>` in every pointer (`user:::<business id>`). */
	id: string;
	entityName: 'business';
	/** The list pointer `business:::<owner id>`: it lists an owner's businesses from the business index. Set by the DAO. */
	businessId: string;
	name: string;
	address?: string;
	/** The id of the owner who created it. */
	ownerId: string;
	settings: IBusinessSettings;
	/** The rules and terms new people read and accept when they first sign in. */
	staffRules?: string;
	/** Set while the owner has paused the business: nobody can work in it. Null once it is back. */
	deactivatedAtDate?: string | null;
	createdAtDate: string;
	lastModifiedAtDate?: string;
}
