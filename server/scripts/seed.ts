// Puts a business, its default roles and you, the owner, into the table of the current stage (NODE_ENV, development
// if unset). Safe to run again: the roles are brought up to date, and the owner, if already there, is left as they are.
//
//   SEED_PASSWORD='Choose-A-Password-1' npm run seed
//
// For development only: the owner gets SEED_PASSWORD. In a deployed stage owners register themselves
// (POST /auth/register), so nothing needs seeding there.
import { databaseTableName } from '../src/configuration/index.js';
import { defaultRoles, passwordPattern } from '../src/constant/index.js';
import { UserStatusEnum } from '../src/core/users/entities/user.interface.js';
import { BusinessesDaoService } from '../src/daos/businesses-dao.service.js';
import { RolesDaoService } from '../src/daos/roles-dao.service.js';
import { UsersDaoService } from '../src/daos/users-dao.service.js';
import { parseBusinessId } from '../src/helper/business-key.js';
import { hashWithBcrypt } from '../src/utils/bcrypt.js';

const demoBusinessName = 'Exquis App Factory';
const demoOwnerEmail = 'okekecornelius@gmail.com';

const usersDao = new UsersDaoService();
const rolesDao = new RolesDaoService();
const businessesDao = new BusinessesDaoService();

/** The demo owner's business: the one they already belong to, or a new one. */
async function seedBusiness() {
	const owner = await usersDao.getByEmail(demoOwnerEmail);
	if (owner?.businessId) return parseBusinessId(owner.businessId);
	const business = await businessesDao.create({
		name: demoBusinessName,
		ownerEmail: demoOwnerEmail,
	});
	console.log(`business ${demoBusinessName} (created)`);
	return business.id;
}

/**
 * The default roles are defined in code and matched by name, as each role has an id the database made. A missing one
 * is created, and an existing one is brought up to date, so a new permission reaches it here.
 */
async function seedRoles(businessId: string) {
	const before = new Set(
		(await rolesDao.getAll(businessId)).map((role) => role.name),
	);
	const roles = await rolesDao.ensureDefaults(businessId);
	for (const role of defaultRoles) {
		if (!before.has(role.name)) console.log(`role   ${role.name} (created)`);
	}
	for (const role of defaultRoles) {
		const stored = roles.find((candidate) => candidate.name === role.name);
		if (!stored || before.has(role.name) === false) continue;
		const isCurrent =
			stored.description === role.description &&
			[...stored.permissions].sort().join() ===
				[...role.permissions].sort().join();
		if (isCurrent) continue;
		await rolesDao.updateOne(stored.id, {
			description: role.description,
			permissions: role.permissions,
		});
		console.log(`role   ${role.name} (updated)`);
	}
	return roles;
}

/** You, the owner: created with the owner role, or put back on it if you are already there. */
async function seedOwner(
	businessId: string,
	ownerRoleId: string,
	password: string,
) {
	const existing = await usersDao.getByEmail(demoOwnerEmail);
	if (existing) {
		if (!existing.roleIds.includes(ownerRoleId)) {
			await usersDao.updateOne(existing.id, { roleIds: [ownerRoleId] });
			console.log(`user   ${demoOwnerEmail} (owner role restored)`);
		}
		return;
	}
	const now = new Date().toISOString();
	await usersDao.create(businessId, {
		entityName: 'user',
		name: 'Cornelius Okeke',
		email: demoOwnerEmail,
		department: 'Management',
		jobTitle: 'Administrator',
		roleIds: [ownerRoleId],
		status: UserStatusEnum.ACTIVE,
		password: await hashWithBcrypt(password),
		statusHistory: [
			{
				status: UserStatusEnum.ACTIVE,
				description: 'Created by the seed script.',
				createdAtDate: now,
			},
		],
	});
	console.log(`user   ${demoOwnerEmail} (${UserStatusEnum.ACTIVE})`);
}

console.log(`Seeding ${databaseTableName}`);
const password = process.env.SEED_PASSWORD ?? '';
if (!passwordPattern.test(password))
	throw new Error(
		'Set SEED_PASSWORD to at least 10 characters with a letter and a number.',
	);
const businessId = await seedBusiness();
const roles = await seedRoles(businessId);
const ownerRole = roles.find((role) => role.isOwner);
if (!ownerRole) throw new Error('The owner role is missing.');
await seedOwner(businessId, ownerRole.id, password);
console.log('Done.');
