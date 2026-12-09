import { defaultRoles, type IRole } from '../../../server/src/constant/roles';

export type { IRole };

/**
 * The roles the server starts with. The server owns them, so what the role screens show is what the
 * permission guard enforces. Edits made on the role screens stay in memory until the role endpoints exist.
 */
export const dummyRoles: IRole[] = defaultRoles;
