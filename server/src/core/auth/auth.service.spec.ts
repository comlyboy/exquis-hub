import {
	ConflictException,
	ForbiddenException,
	UnauthorizedException,
	UnprocessableEntityException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { defaultRoles, type IRole } from '../../constant/index.js';
import { hashWithBcrypt } from '../../utils/bcrypt.js';
import { BusinessService } from '../business/business.service.js';
import {
	UserStatusEnum,
	type IUser,
} from '../users/entities/user.interface.js';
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

class FakeRolesDao {
	/** Roles per business, each with its own id. Starts with every default role for `acme`, as a seeded business would have. */
	stored = new Map<string, { businessId: string; role: IRole }>(
		defaultRoles.map((role) => [
			`${role.id}-acme`,
			{ businessId: 'acme', role: { ...role, id: `${role.id}-acme` } },
		]),
	);
	async getManyByIds(businessId: string, ids: string[]) {
		return ids.flatMap((id) => {
			const found = this.stored.get(id);
			return found?.businessId === businessId ? [found.role] : [];
		});
	}
	async ensureDefaults(businessId: string) {
		const roles: IRole[] = [];
		for (const role of defaultRoles) {
			const id = `${role.id}-${businessId}`;
			if (!this.stored.has(id)) {
				this.stored.set(id, { businessId, role: { ...role, id } });
			}
			roles.push(this.stored.get(id)!.role);
		}
		return roles;
	}
	has(name: string, businessId: string) {
		return [...this.stored.values()].some(
			(found) => found.businessId === businessId && found.role.name === name,
		);
	}
}

class FakeBusinessesDao {
	businesses = new Map<
		string,
		{ id: string; name: string; ownerEmail: string }
	>();
	async create(business: { name: string; ownerEmail: string }) {
		const created = { id: `biz-${this.businesses.size + 1}`, ...business };
		this.businesses.set(created.id, created);
		return created;
	}
	async deleteOne(id: string) {
		this.businesses.delete(id);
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
	);
	const mail = {
		sendPasswordResetMail: async (_user: IUser, code: string) =>
			void sentCodes.push(code),
		sendVerificationMail: async (_user: IUser, code: string) =>
			void sentCodes.push(code),
	};
	service = new AuthService(helper, mail as never, usersDao as never);
	businessService = new BusinessService(
		businessesDao as never,
		usersDao as never,
		rolesDao as never,
		helper,
	);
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

	it('gives an owner role every permission', async () => {
		await addUser({ roleIds: ['super-admin-acme'] });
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

	/** Registers, then enters the emailed code: the owner is verified and signed in, with no business yet. */
	async function registerAndVerify(email = registration.email) {
		await service.registerOwner({ ...registration, email });
		const code = sentCodes.at(-1)!;
		return (await service.verifyEmail({
			email,
			verificationCode: code,
		})) as never as { data: any };
	}

	it('creates a pending owner with no business yet, and sends a code without signing anyone in', async () => {
		const result = (await service.registerOwner(registration)) as never as {
			data: Record<string, unknown>;
		};
		expect(result.data).toEqual({ email: 'owner@acme.com' });
		const owner = await usersDao.getByEmail('owner@acme.com');
		expect(owner?.businessId).toBeUndefined();
		expect(owner?.status).toBe(UserStatusEnum.PENDING_VERIFICATION);
		expect(owner?.roleIds).toEqual([]);
		expect(owner?.password).not.toBe(PASSWORD);
		expect(businessesDao.businesses.size).toBe(0);
		expect(sentCodes).toHaveLength(1);
	});

	it('cannot sign in until the email is verified', async () => {
		await service.registerOwner(registration);
		await expect(
			service.login({ email: registration.email, password: PASSWORD }),
		).rejects.toThrow(ForbiddenException);
		await expect(
			service.verifyEmail({
				email: registration.email,
				verificationCode: '000000',
			}),
		).rejects.toThrow(UnprocessableEntityException);
	});

	it('verifying signs the owner in, with no permissions until they create a business', async () => {
		const { data } = await registerAndVerify();
		expect(data.token).toBeTruthy();
		expect(data.user.hasBusiness).toBe(false);
		expect(data.user.isOwner).toBe(false);
		expect(data.user.permissions).toEqual([]);
		expect(JSON.stringify(data)).not.toContain('password');
	});

	it('creating the business gives the business its roles and makes the owner its owner', async () => {
		const { data } = await registerAndVerify();
		const created = (await businessService.create(data.user, {
			name: 'Acme',
		})) as never as { data: any };
		expect(created.data.user.hasBusiness).toBe(true);
		expect(created.data.user.isOwner).toBe(true);
		expect(created.data.user.permissions).toContain('role:delete');
		expect([...businessesDao.businesses.values()]).toEqual([
			{ id: 'biz-1', name: 'Acme', ownerEmail: 'owner@acme.com' },
		]);
		expect(rolesDao.has('Super admin', 'biz-1')).toBe(true);
		expect(rolesDao.has('HR', 'biz-1')).toBe(true);
	});

	it('does not let someone who already has a business create another', async () => {
		const { data } = await registerAndVerify();
		const created = (await businessService.create(data.user, {
			name: 'Acme',
		})) as never as { data: any };
		await expect(
			businessService.create(created.data.user, { name: 'Again' }),
		).rejects.toThrow(ConflictException);
		expect(businessesDao.businesses.size).toBe(1);
	});

	it('gives every owner a business of their own', async () => {
		const first = await registerAndVerify('owner@acme.com');
		await businessService.create(first.data.user, { name: 'Acme' });
		const second = await registerAndVerify('other@globex.com');
		await businessService.create(second.data.user, { name: 'Globex' });
		expect((await usersDao.getByEmail('owner@acme.com'))?.businessId).toBe(
			'user:::biz-1',
		);
		expect((await usersDao.getByEmail('other@globex.com'))?.businessId).toBe(
			'user:::biz-2',
		);
	});

	it('refuses an email that already has an account', async () => {
		await registerAndVerify();
		await expect(service.registerOwner(registration)).rejects.toThrow(
			ConflictException,
		);
	});

	it('lets the same email register again while it is unverified, replacing the first attempt', async () => {
		await service.registerOwner(registration);
		await service.registerOwner({ ...registration, name: 'Corny' });
		expect(usersDao.users.size).toBe(1);
		expect((await usersDao.getByEmail(registration.email))?.name).toBe('Corny');
	});

	it('resends a code only to someone waiting for verification, answering the same either way', async () => {
		await service.registerOwner(registration);
		await service.resendVerification({ email: registration.email });
		await service.resendVerification({ email: 'nobody@acme.com' });
		expect(sentCodes).toHaveLength(2);
	});
});
