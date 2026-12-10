// Puts the default roles and the demo people into the table of the current stage (NODE_ENV, development if unset).
// Safe to run again: default roles are brought up to date, and people already there are left as they are.
//
//   SEED_PASSWORD='Choose-A-Password-1' npm run seed
//
// Active people get SEED_PASSWORD. Never seed production with the demo people: create the first admin instead
// (`npm run seed -- --admin you@exquisappfactory.com "Your Name"`), which prints a code to set a password with.
import { hashWithBcrypt } from '@incloodsolutions/node-toolkit/utility';

import { databaseTableName } from '../src/configuration/index.js';
import {
	companyEmailDomain,
	defaultRoles,
	passwordPattern,
} from '../src/constant/index.js';
import { UserStatusEnum } from '../src/core/users/entities/user.interface.js';
import { CompaniesDaoService } from '../src/daos/companies-dao.service.js';
import { RolesDaoService } from '../src/daos/roles-dao.service.js';
import { UsersDaoService } from '../src/daos/users-dao.service.js';

const usersDao = new UsersDaoService();
const rolesDao = new RolesDaoService();
const companiesDao = new CompaniesDaoService();
const email = (name: string) => `${name}${companyEmailDomain}`;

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

/** The default roles are defined in code, so an existing one is brought up to date: a new permission reaches it here. */
async function seedRoles() {
	const existing = new Map(
		(await rolesDao.getManyByIds(defaultRoles.map((role) => role.id))).map(
			(role) => [role.id, role],
		),
	);
	for (const role of defaultRoles) {
		const stored = existing.get(role.id);
		if (!stored) {
			await rolesDao.create({ ...role, entityName: 'role' });
			console.log(`role   ${role.id} (created)`);
			continue;
		}
		const isCurrent =
			stored.name === role.name &&
			stored.description === role.description &&
			[...stored.permissions].sort().join() ===
				[...role.permissions].sort().join();
		if (isCurrent) continue;
		await rolesDao.updateOne(role.id, {
			name: role.name,
			description: role.description,
			permissions: role.permissions,
		});
		console.log(`role   ${role.id} (updated)`);
	}
}

/** The company record the owner would otherwise create by registering. Without it, anyone could register as owner. */
async function seedCompany(name: string, ownerEmail: string) {
	if (await companiesDao.get()) return;
	await companiesDao.save({
		name,
		emailDomain: companyEmailDomain,
		ownerEmail,
	});
	console.log(`company ${name} (created)`);
}

async function seedDemoPeople(password: string) {
	for (const person of demoPeople) {
		if (await usersDao.getByEmail(person.email)) continue;
		const now = new Date().toISOString();
		await usersDao.create({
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

async function seedAdmin(adminEmail: string, name: string) {
	if (!adminEmail.endsWith(companyEmailDomain))
		throw new Error(`Use an address ending in ${companyEmailDomain}.`);
	if (await usersDao.getByEmail(adminEmail))
		return console.log('That person already exists.');
	const now = new Date().toISOString();
	await usersDao.create({
		name,
		email: adminEmail,
		department: 'Management',
		jobTitle: 'Administrator',
		roleIds: ['super-admin'],
		entityName: 'user',
		status: UserStatusEnum.INVITED,
		statusHistory: [
			{
				status: UserStatusEnum.INVITED,
				description: 'Created by the seed script.',
				createdAtDate: now,
			},
		],
	});
	console.log(
		`admin  ${adminEmail}. Open the app, choose "Forgot password", and set a password with the code sent to them.`,
	);
}

console.log(`Seeding ${databaseTableName}`);
await seedRoles();
const adminFlag = process.argv.indexOf('--admin');
if (adminFlag !== -1) {
	const adminEmail = process.argv[adminFlag + 1] ?? '';
	await seedAdmin(adminEmail, process.argv[adminFlag + 2] ?? 'Administrator');
	await seedCompany('Exquis App Factory', adminEmail.toLowerCase());
} else {
	const password = process.env.SEED_PASSWORD ?? '';
	if (!passwordPattern.test(password))
		throw new Error(
			'Set SEED_PASSWORD to at least 10 characters with a letter and a number.',
		);
	await seedDemoPeople(password);
	await seedCompany('Exquis App Factory', email('cornelius.okeke'));
}
console.log('Done.');
