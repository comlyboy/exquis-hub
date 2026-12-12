import {
	ConflictException,
	ForbiddenException,
	UnauthorizedException,
	UnprocessableEntityException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { type IRole } from '../../constant/index.js';
import { hashWithBcrypt } from '../../utils/bcrypt.js';
import { BusinessService } from '../business/business.service.js';
import {
	UserStatusEnum,
	UserTypeEnum,
	type IUser,
} from '../users/entities/user.interface.js';
import { DEFAULT_USER_SETTINGS } from '../users/entities/user.schema.js';
import { AuthService } from './auth.service.js';
import { AuthHelper } from './helper/auth.helper.js';

/** An in-memory stand in for the users table. */
class FakeUsersDao {
	users = new Map<string, IUser>();
	async getById(id: string) {
		return this.users.get(id);
	}
	async getByEmail(email: string) {
		return [...this.users.values()].find(
			(user) => user.email === email.toLowerCase(),
		);
	}
	async create(businessId: string, data: Partial<IUser>) {
		const user = {
			id: `id-${this.users.size + 1}`,
			createdAtDate: new Date().toISOString(),
			...data,
			businessId: `user:::${businessId}`,
		} as IUser;
		this.users.set(user.id, user);
		return user;
	}
	async createWithoutBusiness(data: Partial<IUser>) {
		const user = {
			id: `id-${this.users.size + 1}`,
			createdAtDate: new Date().toISOString(),
			...data,
		} as IUser;
		this.users.set(user.id, user);
		return user;
	}
	async attachToBusiness(id: string, businessId: string, roleIds: string[]) {
		const updated = {
			...this.users.get(id)!,
			businessId: `user:::${businessId}`,
			roleIds,
		};
		this.users.set(id, updated);
		return updated;
	}
	async deleteOne(id: string) {
		this.users.delete(id);
	}
	async updateOne(id: string, data: Partial<IUser>) {
		const updated = { ...this.users.get(id)!, ...data };
		this.users.set(id, updated);
		return updated;
	}
}

/** The roles an owner of `acme` has made. */
const sampleRoles: IRole[] = [
	{
		id: 'hr-acme',
		name: 'HR',
		description: '',
		permissions: ['leave:view', 'leave:approve'],
	},
	{
		id: 'employee-acme',
		name: 'Member',
		description: '',
		permissions: ['ticket:view', 'leave:view'],
	},
];

class FakeRolesDao {
	/** Roles per business, each with its own id. */
	stored = new Map<string, { businessId: string; role: IRole }>(
		sampleRoles.map((role) => [role.id, { businessId: 'acme', role }]),
	);
	async getManyByIds(businessId: string, ids: string[]) {
		return ids.flatMap((id) => {
			const found = this.stored.get(id);
			return found?.businessId === businessId ? [found.role] : [];
		});
	}
}

class FakeBusinessesDao {
	businesses = new Map<
		string,
		{ id: string; name: string; ownerId: string; settings?: unknown }
	>();
	async create(business: {
		name: string;
		ownerId: string;
		settings?: unknown;
	}) {
		const created = { id: `biz-${this.businesses.size + 1}`, ...business };
		this.businesses.set(created.id, created);
		return created;
	}
	async getById(id: string) {
		return this.businesses.get(id);
	}
	async getManyByOwner(ownerId: string) {
		return [...this.businesses.values()].filter(
			(business) => business.ownerId === ownerId,
		);
	}
}

const PASSWORD = 'Correct-Horse-9';
let usersDao: FakeUsersDao;
let rolesDao: FakeRolesDao;
let businessesDao: FakeBusinessesDao;
let service: AuthService;
let businessService: BusinessService;
let sentCodes: string[];

async function addUser(overrides: Partial<IUser> = {}) {
	const user: IUser = {
		id: `id-${usersDao.users.size + 1}`,
		entityName: 'user',
		businessId: 'user:::acme',
		email: 'ada@exquisappfactory.com',
		name: 'Ada Okafor',
		department: 'Design',
		jobTitle: 'Design lead',
		roleIds: ['employee-acme'],
		type: UserTypeEnum.USER,
		status: UserStatusEnum.ACTIVE,
		password: await hashWithBcrypt(PASSWORD),
		createdAtDate: new Date().toISOString(),
		...overrides,
	};
	usersDao.users.set(user.id, user);
	return user;
}

beforeEach(() => {
	usersDao = new FakeUsersDao();
	rolesDao = new FakeRolesDao();
	businessesDao = new FakeBusinessesDao();
	sentCodes = [];
	const helper = new AuthHelper(
		new JwtService(),
		usersDao as never,
		rolesDao as never,
		businessesDao as never,
	);
	const mail = {
		sendPasswordResetMail: async (_user: IUser, code: string) =>
			void sentCodes.push(code),
		sendVerificationMail: async (_user: IUser, code: string) =>
			void sentCodes.push(code),
		sendWelcomeMail: async () => undefined,
	};
	service = new AuthService(helper, mail as never, usersDao as never);
	businessService = new BusinessService(businessesDao as never, helper);
});

describe('login', () => {
	it('signs in with the right password and returns what the roles allow, with no secrets', async () => {
		await addUser({ roleIds: ['hr-acme'] });
		const { data } = (await service.login({
			email: 'ada@exquisappfactory.com',
			password: PASSWORD,
		})) as never as { data: any };
		expect(data.token).toBeTruthy();
		expect(data.refreshToken).toBeTruthy();
		expect(data.user.permissions).toContain('leave:approve');
		expect(data.user.permissions).not.toContain('role:delete');
		expect(JSON.stringify(data)).not.toContain('password');
	});

	it('gives an owner every permission, with no roles', async () => {
		await addUser({ type: UserTypeEnum.OWNER, roleIds: [] });
		const { data } = (await service.login({
			email: 'ada@exquisappfactory.com',
			password: PASSWORD,
		})) as never as { data: any };
		expect(data.user.isOwner).toBe(true);
		expect(data.user.permissions).toContain('role:delete');
	});

	it('refuses a wrong password, an unknown email and an invited person the same way', async () => {
		await addUser();
		await addUser({
			email: 'new@exquisappfactory.com',
			status: UserStatusEnum.INVITED,
			password: undefined,
		});
		for (const [email, password] of [
			['ada@exquisappfactory.com', 'wrong'],
			['nobody@exquisappfactory.com', PASSWORD],
			['new@exquisappfactory.com', PASSWORD],
		]) {
			await expect(service.login({ email, password })).rejects.toThrow(
				UnauthorizedException,
			);
		}
	});

	it('turns a deactivated person away, but only once the password is right', async () => {
		await addUser({ status: UserStatusEnum.DEACTIVATED });
		await expect(
			service.login({ email: 'ada@exquisappfactory.com', password: PASSWORD }),
		).rejects.toThrow(ForbiddenException);
		await expect(
			service.login({ email: 'ada@exquisappfactory.com', password: 'wrong' }),
		).rejects.toThrow(UnauthorizedException);
	});
});

describe('refresh and logout', () => {
	const signIn = async () => {
		const { data } = (await service.login({
			email: 'ada@exquisappfactory.com',
			password: PASSWORD,
		})) as never as { data: any };
		return data as { token: string; refreshToken: string };
	};

	it('swaps a refresh token for a new access token, with the person as they are now', async () => {
		const user = await addUser();
		const { refreshToken } = await signIn();
		await usersDao.updateOne(user.id, { roleIds: ['hr-acme'] });
		const { data } = (await service.refreshSession(refreshToken)) as never as {
			data: any;
		};
		expect(data.token).toBeTruthy();
		expect(data.user.permissions).toContain('leave:approve');
	});

	it('stops working after logout, and for an access token or garbage', async () => {
		await addUser();
		const { token, refreshToken } = await signIn();
		await service.logout(refreshToken);
		await expect(service.refreshSession(refreshToken)).rejects.toThrow(
			UnauthorizedException,
		);
		await expect(service.refreshSession(token)).rejects.toThrow(
			UnauthorizedException,
		);
		await expect(service.refreshSession('garbage')).rejects.toThrow(
			UnauthorizedException,
		);
	});

	it('stops working once the person is deactivated', async () => {
		const user = await addUser();
		const { refreshToken } = await signIn();
		await usersDao.updateOne(user.id, { status: UserStatusEnum.DEACTIVATED });
		await expect(service.refreshSession(refreshToken)).rejects.toThrow(
			UnauthorizedException,
		);
	});

	it('keeps at most five devices signed in', async () => {
		const user = await addUser();
		for (let device = 0; device < 7; device++) await signIn();
		expect(usersDao.users.get(user.id)!.refreshTokenIds).toHaveLength(5);
	});
});

describe('forgot and reset password', () => {
	it('sends a code to a known email and says the same to an unknown one', async () => {
		await addUser();
		const known = await service.forgotPassword({
			email: 'ada@exquisappfactory.com',
		});
		const unknown = await service.forgotPassword({
			email: 'nobody@exquisappfactory.com',
		});
		expect(known).toEqual(unknown);
		expect(sentCodes).toHaveLength(1);
	});

	it('sets a new password with the code, once, and signs other devices out', async () => {
		const user = await addUser();
		await service.login({ email: user.email, password: PASSWORD });
		await service.forgotPassword({ email: user.email });
		const [code] = sentCodes;
		await service.resetPassword({
			email: user.email,
			verificationCode: code,
			password: 'Brand-New-Pass-7',
		});
		expect(usersDao.users.get(user.id)!.refreshTokenIds).toEqual([]);
		await expect(
			service.login({ email: user.email, password: PASSWORD }),
		).rejects.toThrow(UnauthorizedException);
		await expect(
			service.login({ email: user.email, password: 'Brand-New-Pass-7' }),
		).resolves.toBeTruthy();
		await expect(
			service.resetPassword({
				email: user.email,
				verificationCode: code,
				password: 'Another-Pass-77',
			}),
		).rejects.toThrow(UnprocessableEntityException);
	});

	it('rejects a wrong code', async () => {
		await addUser();
		await service.forgotPassword({ email: 'ada@exquisappfactory.com' });
		await expect(
			service.resetPassword({
				email: 'ada@exquisappfactory.com',
				verificationCode: '000000',
				password: 'Brand-New-Pass-7',
			}),
		).rejects.toThrow(UnprocessableEntityException);
	});

	it('activates an invited person when they set their first password', async () => {
		const user = await addUser({
			status: UserStatusEnum.INVITED,
			password: undefined,
		});
		await service.forgotPassword({ email: user.email });
		await service.resetPassword({
			email: user.email,
			verificationCode: sentCodes[0],
			password: 'First-Password-1',
		});
		expect(usersDao.users.get(user.id)!.status).toBe(UserStatusEnum.ACTIVE);
		await expect(
			service.login({ email: user.email, password: 'First-Password-1' }),
		).resolves.toBeTruthy();
	});

	it('does not send a code to a deactivated person', async () => {
		await addUser({ status: UserStatusEnum.DEACTIVATED });
		await service.forgotPassword({ email: 'ada@exquisappfactory.com' });
		expect(sentCodes).toHaveLength(0);
	});
});

describe('change password', () => {
	it('needs the current password and signs the other devices out', async () => {
		const user = await addUser();
		const helper = (service as never as { authHelper: AuthHelper }).authHelper;
		const currentUser = await helper.toCurrentUser(user);
		await expect(
			service.changePassword(currentUser, {
				currentPassword: 'wrong',
				newPassword: 'Brand-New-Pass-7',
			}),
		).rejects.toThrow(UnprocessableEntityException);
		await service.login({ email: user.email, password: PASSWORD });
		await service.changePassword(currentUser, {
			currentPassword: PASSWORD,
			newPassword: 'Brand-New-Pass-7',
		});
		// Only the device that changed it holds a refresh token now.
		expect(usersDao.users.get(user.id)!.refreshTokenIds).toHaveLength(1);
		await expect(
			service.login({ email: user.email, password: 'Brand-New-Pass-7' }),
		).resolves.toBeTruthy();
	});
});

describe('register the owner', () => {
	const registration = {
		name: 'Cornelius Okeke',
		email: 'owner@acme.com',
		password: PASSWORD,
	};

	/** Registers (which signs the owner in), then enters the emailed code. Returns the verified owner. */
	async function registerAndVerify(email = registration.email) {
		const registered = (await service.registerOwner({
			...registration,
			email,
		})) as never as { data: any };
		const code = sentCodes.at(-1)!;
		const verified = (await service.verifyEmail(registered.data.user, {
			verificationCode: code,
		})) as never as { data: any };
		return { registered: registered.data, verified: verified.data };
	}

	it('creates a pending owner and signs them in at once, with the code emailed', async () => {
		const result = (await service.registerOwner(registration)) as never as {
			data: any;
		};
		expect(result.data.token).toBeTruthy();
		expect(result.data.refreshToken).toBeTruthy();
		expect(result.data.user.status).toBe(UserStatusEnum.PENDING_VERIFICATION);
		expect(result.data.businesses).toEqual([]);
		expect(JSON.stringify(result.data)).not.toContain('password');
		const owner = await usersDao.getByEmail('owner@acme.com');
		expect(owner?.type).toBe(UserTypeEnum.OWNER);
		// `false` is what starts the welcome tour; it becomes `true` once the owner finishes it.
		expect(owner?.settings).toEqual(DEFAULT_USER_SETTINGS);
		expect(owner?.settings?.hasCompletedProductTour).toBe(false);
		expect(owner?.businessId).toBeUndefined();
		expect(owner?.roleIds).toEqual([]);
		expect(owner?.password).not.toBe(PASSWORD);
		expect(businessesDao.businesses.size).toBe(0);
		expect(sentCodes).toHaveLength(1);
	});

	it('lets an unverified owner sign in again, to go on and verify', async () => {
		await service.registerOwner(registration);
		const { data } = (await service.login({
			email: registration.email,
			password: PASSWORD,
		})) as never as { data: any };
		expect(data.user.status).toBe(UserStatusEnum.PENDING_VERIFICATION);
	});

	it('refuses a wrong code and keeps the owner unverified', async () => {
		const registered = (await service.registerOwner(registration)) as never as {
			data: any;
		};
		await expect(
			service.verifyEmail(registered.data.user, {
				verificationCode: '000000',
			}),
		).rejects.toThrow(UnprocessableEntityException);
		expect((await usersDao.getByEmail(registration.email))?.status).toBe(
			UserStatusEnum.PENDING_VERIFICATION,
		);
	});

	it('verifying activates the owner, who has no permissions until they create a business', async () => {
		const { verified } = await registerAndVerify();
		expect(verified.user.status).toBe(UserStatusEnum.ACTIVE);
		expect(verified.businesses).toEqual([]);
		expect(JSON.stringify(verified)).not.toContain('password');
	});

	it('creating a business makes the owner its owner, who holds every permission with no roles', async () => {
		const { registered } = await registerAndVerify();
		const created = (await businessService.create(registered.user, {
			name: 'Acme',
		})) as never as { data: any };
		expect(created.data.business.ownerId).toBe(registered.user.id);
		expect(created.data.business.settings.timeZone).toBe('UTC');
		expect(created.data.businesses).toHaveLength(1);
		// The owner holds every permission by being the owner, with no roles; the business starts with none.
		const owner = await usersDao.getByEmail('owner@acme.com');
		expect(owner?.businessId).toBeUndefined();
		expect(owner?.roleIds).toEqual([]);
		expect(rolesDao.stored.size).toBe(sampleRoles.length);
	});

	it('lets an owner create the business before verifying, as in the register wizard', async () => {
		const registered = (await service.registerOwner(registration)) as never as {
			data: any;
		};
		const created = (await businessService.create(registered.data.user, {
			name: 'Acme',
		})) as never as { data: any };
		expect(created.data.businesses).toHaveLength(1);
		expect((await usersDao.getByEmail(registration.email))?.status).toBe(
			UserStatusEnum.PENDING_VERIFICATION,
		);
	});

	it('lets an owner have several businesses, each their own', async () => {
		const { registered } = await registerAndVerify();
		await businessService.create(registered.user, {
			name: 'Acme',
			timeZone: 'Africa/Lagos',
		});
		const second = (await businessService.create(registered.user, {
			name: 'Acme East',
			address: '12 Harbour Road',
		})) as never as { data: any };
		expect(second.data.businesses.map((b: any) => b.name)).toEqual([
			'Acme',
			'Acme East',
		]);
		expect(second.data.businesses[0].settings.timeZone).toBe('Africa/Lagos');
		const login = (await service.login({
			email: registration.email,
			password: PASSWORD,
		})) as never as { data: any };
		expect(login.data.businesses).toHaveLength(2);
	});

	it('keeps an owner out of another owner’s business', async () => {
		const first = await registerAndVerify('owner@acme.com');
		const acme = (await businessService.create(first.registered.user, {
			name: 'Acme',
		})) as never as { data: any };
		const second = await registerAndVerify('other@globex.com');
		const helper = (service as never as { authHelper: AuthHelper }).authHelper;
		const globexOwner = (await usersDao.getByEmail('other@globex.com'))!;
		await expect(
			helper.findUserForRequest(globexOwner, acme.data.business.id),
		).rejects.toThrow(ForbiddenException);
		void second;
	});

	it('works in the business named on the request, for its own owner', async () => {
		const { registered } = await registerAndVerify();
		const acme = (await businessService.create(registered.user, {
			name: 'Acme',
		})) as never as { data: any };
		const helper = (service as never as { authHelper: AuthHelper }).authHelper;
		const owner = (await usersDao.getByEmail(registration.email))!;
		const request = await helper.findUserForRequest(
			owner,
			acme.data.business.id,
		);
		expect(request.business?.name).toBe('Acme');
		expect(request.permissions).toContain('role:delete');
	});

	it('refuses a person invited into one business who names another', async () => {
		const user = await addUser({ businessId: 'user:::acme' });
		businessesDao.businesses.set('acme', {
			id: 'acme',
			name: 'Acme',
			ownerId: 'owner-x',
		});
		const helper = (service as never as { authHelper: AuthHelper }).authHelper;
		await expect(helper.findUserForRequest(user, 'globex')).rejects.toThrow(
			ForbiddenException,
		);
		const own = await helper.findUserForRequest(user, null);
		expect(own.business?.id).toBe('acme');
	});

	it('only an owner can create a business', async () => {
		const user = await addUser();
		const helper = (service as never as { authHelper: AuthHelper }).authHelper;
		const current = await helper.toCurrentUser(user);
		await expect(
			businessService.create(current, { name: 'Sneaky' }),
		).rejects.toThrow(ForbiddenException);
	});

	it('gives every owner their own businesses, apart from every other owner', async () => {
		const first = await registerAndVerify('owner@acme.com');
		await businessService.create(first.registered.user, { name: 'Acme' });
		const second = await registerAndVerify('other@globex.com');
		await businessService.create(second.registered.user, { name: 'Globex' });
		const helper = (service as never as { authHelper: AuthHelper }).authHelper;
		const acmeOwner = (await usersDao.getByEmail('owner@acme.com'))!;
		const globexOwner = (await usersDao.getByEmail('other@globex.com'))!;
		expect(
			(await helper.getBusinessesOf(acmeOwner)).map((b) => b.name),
		).toEqual(['Acme']);
		expect(
			(await helper.getBusinessesOf(globexOwner)).map((b) => b.name),
		).toEqual(['Globex']);
	});

	it('refuses any email that already has an account, verified or not', async () => {
		await service.registerOwner(registration);
		await expect(service.registerOwner(registration)).rejects.toThrow(
			ConflictException,
		);
		expect(usersDao.users.size).toBe(1);
	});

	it('resends a code to the signed-in owner who is waiting, and refuses once verified', async () => {
		const { registered } = await registerAndVerify();
		await expect(service.resendVerification(registered.user)).rejects.toThrow(
			ConflictException,
		);
		const waiting = (await service.registerOwner({
			...registration,
			email: 'waiting@acme.com',
		})) as never as { data: any };
		await service.resendVerification(waiting.data.user);
		expect(sentCodes).toHaveLength(3);
	});
});
