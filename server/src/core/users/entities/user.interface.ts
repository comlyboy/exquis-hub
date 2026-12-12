import { type UserPermission } from '../../../constant/index.js';

export enum UserTypeEnum {
	/** The person who registered and created the business: holds every permission, with no roles. */
	OWNER = 'owner',
	/** Everyone the owner invites: holds the permissions of the roles they were given. */
	USER = 'user',
}

export type UserType = `${UserTypeEnum}`;

export enum UserStatusEnum {
	/** The business owner, who registered but has not yet entered the code sent to their email. */
	PENDING_VERIFICATION = 'Pending verification',
	ACTIVE = 'Active',
	INVITED = 'Invited',
	DEACTIVATED = 'Deactivated',
}

export interface IUserStatusHistoryEntry {
	status: UserStatusEnum;
	description: string;
	createdAtDate: string;
	creatorUserId?: string;
}

export interface IUser {
	id: string;
	entityName: 'user';
	/**
	 * The list pointer `user:::<business id>`. Set by the DAO, never by callers. Missing for an owner who has verified
	 * their email but not yet created their business.
	 */
	businessId?: string;
	/** Lowercased. Business addresses only. */
	email: string;
	name: string;
	department: string;
	jobTitle: string;
	bio?: string;
	/** The email of the reporting manager. */
	managerEmail?: string;
	/** A person may hold several roles; their permissions add up. */
	roleIds: string[];
	type: UserType;
	status: UserStatusEnum;
	statusHistory?: IUserStatusHistoryEntry[];
	/** A bcrypt hash. Missing until an invited person sets a password. */
	password?: string;
	/** A signed, short-lived token wrapping the 6 digit reset or invite code. */
	verificationCode?: string | null;
	/** One id per signed-in device. Removing an id signs that device out. */
	refreshTokenIds?: string[];
	lastSignInAtDate?: string;
	createdAtDate: string;
	lastModifiedAtDate?: string;
}

/** The signed-in person as every route sees it: no password, with what their roles allow. */
export interface ICurrentUser extends Omit<
	IUser,
	'password' | 'verificationCode' | 'refreshTokenIds'
> {
	isOwner: boolean;
	/** False for an owner who has not yet created their business. They can do nothing else until they do. */
	hasBusiness: boolean;
	permissions: UserPermission[];
}
