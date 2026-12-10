// Puts a demo business, its default roles and demo people into the table of the current stage (NODE_ENV, development
// if unset). Safe to run again: the roles are brought up to date, and people already there are left as they are.
//
//   SEED_PASSWORD='Choose-A-Password-1' npm run seed
//
// For development only: active people get SEED_PASSWORD. In a deployed stage owners register themselves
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
const demoOwnerEmail = 'cornelius.okeke@exquisappfactory.com';

const usersDao = new UsersDaoService();
const rolesDao = new RolesDaoService();
const businessesDao = new BusinessesDaoService();
const email = (name: string) => `${name}@exquisappfactory.com`;

const demoPeople = [
	{
		name: 'Cornelius Okeke',
		email: email('cornelius.okeke'),
		department: 'Management',
		jobTitle: 'Administrator',
		roleIds: ['super-admin'],
		status: UserStatusEnum.ACTIVE,
	},
	{
		name: 'Ada Okafor',
		email: email('ada'),
		department: 'Design',
		jobTitle: 'Design lead',
		managerEmail: email('david'),
		roleIds: ['company-admin', 'manager'],
		status: UserStatusEnum.ACTIVE,
	},
	{
		name: 'Grace Ibe',
		email: email('grace'),
		department: 'Operations',
		jobTitle: 'People partner',
		managerEmail: email('david'),
		roleIds: ['hr'],
		status: UserStatusEnum.ACTIVE,
	},
	{
		name: 'Mary Eze',
		email: email('mary'),
		department: 'Operations',
		jobTitle: 'IT support',
		managerEmail: email('grace'),
		roleIds: ['it-support', 'grantor'],
		status: UserStatusEnum.ACTIVE,
	},
	{
		name: 'David Kalu',
		email: email('david'),
		department: 'Finance',
		jobTitle: 'Chief executive',
		roleIds: ['accountant'],
		status: UserStatusEnum.ACTIVE,
	},
	{
		name: 'Femi Ade',
		email: email('femi'),
		department: 'Design',
		jobTitle: 'Product designer',
		managerEmail: email('ada'),
		roleIds: ['employee'],
		status: UserStatusEnum.ACTIVE,
	},
	{
		name: 'Ngozi Ali',
		email: email('ngozi'),
		department: 'Design',
		jobTitle: 'Designer',
		managerEmail: email('ada'),
		roleIds: ['employee'],
		status: UserStatusEnum.INVITED,
	},
	{
		name: 'Peter Ekpo',
		email: email('peter'),
		department: 'Product',
		jobTitle: 'Analyst',
		roleIds: ['employee'],
		status: UserStatusEnum.DEACTIVATED,
	},
];

/** The demo owner's business: the one they already belong to, or a new one. */
async function seedBusiness() {
	const owner = await usersDao.getByEmail(demoOwnerEmail);
	if (owner) return parseBusinessId(owner.businessId);
	const business = await businessesDao.create({
		name: demoBusinessName,
		ownerEmail: demoOwnerEmail,
	});
	console.log(`business ${demoBusinessName} (created)`);
	return business.id;
}

/** The default roles are defined in code, so an existing one is brought up to date: a new permission reaches it here. */
async function seedRoles(businessId: string) {
	const existing = new Map(
		(
			await rolesDao.getManyByIds(
				businessId,
				defaultRoles.map((role) => role.id),
			)
		).map((role) => [role.id, role]),
	);
	for (const role of defaultRoles) {
		const stored = existing.get(role.id);
		if (!stored) {
			await rolesDao.create(businessId, role);
			console.log(`role   ${role.id} (created)`);
			continue;
		}
		const isCurrent =
			stored.name === role.name &&
			stored.description === role.description &&
			[...stored.permissions].sort().join() ===
				[...role.permissions].sort().join();
		if (isCurrent) continue;
		await rolesDao.updateOne(businessId, role.id, {
			name: role.name,
			description: role.description,
			permissions: role.permissions,
		});
		console.log(`role   ${role.id} (updated)`);
	}
}

async function seedDemoPeople(businessId: string, password: string) {
	for (const person of demoPeople) {
		if (await usersDao.getByEmail(person.email)) continue;
		const now = new Date().toISOString();
		await usersDao.create(businessId, {
			...person,
			entityName: 'user',
			// An invited person has no password yet; they set one with a code, like a reset.
			password:
				person.status === UserStatusEnum.INVITED
					? undefined
					: await hashWithBcrypt(password),
			statusHistory: [
				{
					status: person.status,
					description: 'Created by the seed script.',
					createdAtDate: now,
				},
			],
		});
		console.log(`user   ${person.email} (${person.status})`);
	}
}

console.log(`Seeding ${databaseTableName}`);
const password = process.env.SEED_PASSWORD ?? '';
if (!passwordPattern.test(password))
	throw new Error(
		'Set SEED_PASSWORD to at least 10 characters with a letter and a number.',
	);
const businessId = await seedBusiness();
await seedRoles(businessId);
await seedDemoPeople(businessId, password);
console.log('Done.');
