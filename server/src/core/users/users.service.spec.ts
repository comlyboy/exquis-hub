import { type UsersDaoService } from '../../daos/users-dao.service.js';
import { type ICurrentUser } from './entities/user.interface.js';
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
});
