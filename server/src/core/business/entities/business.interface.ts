export interface ICompany {
	/** `company:::<COMPANY_ID>`: one company per deployment, read by its key, never queried. */
	id: string;
	entityName: 'company';
	name: string;
	/** The owner's email domain, such as `@exquisappfactory.com`. Invited people must use it. */
	emailDomain: string;
	ownerEmail: string;
	createdAtDate: string;
	lastModifiedAtDate?: string;
}
