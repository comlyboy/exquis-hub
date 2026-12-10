export interface IBusiness {
	/** A generated id. It is the `<business id>` in every pointer (`user:::<business id>`). Read by key, never queried. */
	id: string;
	entityName: 'business';
	name: string;
	/** The email of the owner who registered it. */
	ownerEmail: string;
	createdAtDate: string;
	lastModifiedAtDate?: string;
}
