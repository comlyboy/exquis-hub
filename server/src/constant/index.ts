// Permissions and default roles live in their own import-free files, which the frontend also uses.
export * from './permissions.js';
export * from './roles.js';

/** The path segment in front of every versioned route. */
export const apiPathPrefix = 'v1';

export enum ResponseMessageEnum {
	INTERNAL_SERVER_ERROR = 'Error occured in the server!',
	NO_BUSINESS_FOUND = 'Choose which business you are working in.',
	ROLE_MISMACHED = 'You do not have the permission(s) to perform this action(s)!',
	WRONG_PASSWORD = 'Invalid login credentials!',
	ACTIVATION_REQUIRED = 'Set your own password to finish setting up your account.',
	LOGIN_SESSION_EXPIRED = 'Your login session has expired. Please log in again!',
	UNAUTHENTICATED = 'You are not authenticated. Kindly login!',
	NO_USER_EXIST = "Can't verify user account existence!",
	INVALID_TOKEN = 'Invalid code!',
	EMAIL_NOT_VERIFIED = 'Verify your email first. Check your inbox for the code, or ask for a new one.',
	ACCOUNT_DEACTIVATED = 'Your account has been deactivated! Kindly contact an administrator.',
}

/** Joins the parts of a pointer, such as `user:::<business id>`. */
export const BUSINESS_ID_DIVIDER = ':::';

export enum EntityNameEnum {
	BUSINESS = 'business',
	ROLE = 'role',
	USER = 'user',
}

export enum DatabaseGsiNameEnum {
	// The small list-style items of one type in this business (users, roles), oldest first. `businessId` holds
	// `<entityName>:::<business id>` and is set only on those types, so the index stays small: it is sparse.
	GET_BY_ENTITY_NAME_BUSINESS_nd_CREATED_DATE_GSI = 'entityNameBusiness_createdAtDate_gsi',
	// A user by their lowercased email. Only user items carry `email`, so the index stays small.
	GET_USER_BY_EMAIL_GSI = 'userByEmail_gsi',
	// A business by its owner's id, as in Workinance. A business has no `businessId`: it is the thing people and roles point at.
	GET_BUSINESSES_BY_OWNER_GSI = 'businessesByOwner_gsi',
}

/**
 * Who app email comes from. Its domain must be a verified SES identity in `mailRegion`. It borrows the Workinance mail
 * domain for now; switch to an Exquis domain once one is verified.
 */
export const mailSender = 'Exquis Hub <noreply@mail.workinance.com>';

/** The region whose SES identities and sending limits apply. */
export const mailRegion = 'us-east-1';

/** At least 10 characters with a letter and a number. Applied wherever a person sets a password. */
export const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{10,}$/;
export const passwordRuleMessage =
	'Use at least 10 characters, with a letter and a number.';
