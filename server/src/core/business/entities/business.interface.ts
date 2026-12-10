export interface IBusiness {
	/** `business:::<BUSINESS_ID>`: one business per deployment, read by its key, never queried. */
	id: string;
	entityName: 'business';
	name: string;
	/** The owner's email domain, such as `@exquisappfactory.com`. Invited people must use it. */
	emailDomain: string;
	ownerEmail: string;
	createdAtDate: string;
	lastModifiedAtDate?: string;
}
