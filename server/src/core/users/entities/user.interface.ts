import { type UserPermissionType } from '../../../constant/index.js';
import { type IBusiness } from '../../business/entities/business.interface.js';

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

export enum UserPreferThemeEnum {
	DARK = 'dark',
	LIGHT = 'light',
}

/** What a person chooses about their own account. The profile decides the theme, as in Workinance. */
export interface IUserSettings {
	acceptTermsCondition: boolean;
	acceptSmsNotification?: boolean;
	acceptEmailNotification: boolean;
	preferredTheme?: `${UserPreferThemeEnum}`;
	/**
	 * Set to `false` when an account is created, so the welcome tour starts; `true` once it is finished or closed.
	 * Accounts without it never see the tour.
	 */
	hasCompletedProductTour?: boolean;
}

export interface IUser {
	id: string;
	entityName: 'user';
	/**
	 * The list pointer `user:::<business id>`, for a person invited into a business. Set by the DAO, never by callers.
	 * Missing for an owner, who may have several businesses and holds none of them as their own.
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
	/** The ids of the roles a person invited into a business holds; their permissions add up. An owner has none. */
	roles?: string[];
	type: UserType;
	status: UserStatusEnum;
	statusHistory?: IUserStatusHistoryEntry[];
	/** A bcrypt hash. Missing until an invited person sets a password. */
	password?: string;
	/** A signed, short-lived token wrapping the 6 digit reset or invite code. */
	verificationCode?: string | null;
	/** One id per signed-in device. Removing an id signs that device out. */
	refreshTokenIds?: string[];
	settings?: IUserSettings;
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
	/** The business this request is for. Missing until an owner has chosen one (an owner may have several). */
	business?: IBusiness;
	permissions: UserPermissionType[];
}
