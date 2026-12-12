import { type UsersDaoService } from '../../daos/users-dao.service.js';
import { type ICurrentUser } from './entities/user.interface.js';
import { DEFAULT_USER_SETTINGS } from './entities/user.schema.js';
import { UsersService } from './users.service.js';

describe('UsersService settings', () => {
	it('saves that the welcome tour is done, keeping the other settings', async () => {
		const updates: { id: string; data: unknown }[] = [];
		const usersDao = {
			updateOne: async (id: string, data: unknown) => {
				updates.push({ id, data });
			},
		};
		const service = new UsersService(
			usersDao as unknown as UsersDaoService,
			undefined as never,
			undefined as never,
			undefined as never,
			undefined as never,
		);
		const currentUser = {
			id: 'user-1',
			settings: { hasCompletedProductTour: false },
		} as unknown as ICurrentUser;
		await service.updateSettings(currentUser, {
			hasCompletedProductTour: true,
		});
		expect(updates).toEqual([
			{ id: 'user-1', data: { settings: { hasCompletedProductTour: true } } },
		]);
	});

	it('saves the theme the profile chooses, keeping the rest of the settings', async () => {
		const updates: { id: string; data: unknown }[] = [];
		const usersDao = {
			updateOne: async (id: string, data: unknown) => {
				updates.push({ id, data });
			},
		};
		const service = new UsersService(
			usersDao as unknown as UsersDaoService,
			undefined as never,
			undefined as never,
			undefined as never,
			undefined as never,
		);
		const currentUser = {
			id: 'user-1',
			settings: { ...DEFAULT_USER_SETTINGS, hasCompletedProductTour: true },
		} as unknown as ICurrentUser;
		await service.updateSettings(currentUser, {
			preferredTheme: 'dark' as never,
		});
		expect(updates[0]?.data).toEqual({
			settings: {
				...DEFAULT_USER_SETTINGS,
				hasCompletedProductTour: true,
				preferredTheme: 'dark',
			},
		});
	});

	it('changes only what was sent, even when the request object holds every field as undefined', async () => {
		const updates: { id: string; data: any }[] = [];
		const usersDao = {
			updateOne: async (id: string, data: unknown) => {
				updates.push({ id, data });
			},
		};
		const service = new UsersService(
			usersDao as unknown as UsersDaoService,
			undefined as never,
			undefined as never,
			undefined as never,
			undefined as never,
		);
		const currentUser = {
			id: 'user-1',
			settings: { ...DEFAULT_USER_SETTINGS },
		} as unknown as ICurrentUser;
		await service.updateSettings(currentUser, {
			acceptTermsCondition: undefined,
			acceptEmailNotification: undefined,
			preferredTheme: undefined,
			hasCompletedProductTour: true,
		});
		expect(updates[0]?.data.settings).toEqual({
			...DEFAULT_USER_SETTINGS,
			hasCompletedProductTour: true,
		});
	});

	it('gives an account from before settings existed the defaults beneath, with no welcome tour', async () => {
		const updates: { id: string; data: any }[] = [];
		const usersDao = {
			updateOne: async (id: string, data: unknown) => {
				updates.push({ id, data });
			},
		};
		const service = new UsersService(
			usersDao as unknown as UsersDaoService,
			undefined as never,
			undefined as never,
			undefined as never,
			undefined as never,
		);
		await service.updateSettings({ id: 'old' } as unknown as ICurrentUser, {
			preferredTheme: 'dark' as never,
		});
		expect(updates[0]?.data.settings.acceptTermsCondition).toBe(true);
		expect(updates[0]?.data.settings.hasCompletedProductTour).toBe(true);
	});
});
