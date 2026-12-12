import {
	Body,
	Controller,
	Get,
	HttpCode,
	HttpStatus,
	Patch,
	Post,
	UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { DefinedUserPermissions } from '../../constant/index.js';
import { CurrentBusiness } from '../../decorator/business.decorator.js';
import { RequiredPermissions } from '../../decorator/permission.decorator.js';
import { CurrentUser } from '../../decorator/user.decorator.js';
import { PermissionGuard } from '../../guard/permission.guard.js';
import {
	ActivateAccountDto,
	InviteUserDto,
	UpdateUserSettingsDto,
} from './dto/user.dto.js';
import { type ICurrentUser } from './entities/user.interface.js';
import { UsersService } from './users.service.js';

@Controller('users')
@UseGuards(AuthGuard(), PermissionGuard)
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	/** Any signed-in person: no permission needed to see yourself. */
	@Get('me')
	getMe(@CurrentUser() currentUser: ICurrentUser) {
		return this.usersService.getMe(currentUser);
	}

	/** Any signed-in person: their own settings need no permission. */
	@Patch('me/settings')
	updateSettings(
		@CurrentUser() currentUser: ICurrentUser,
		@Body() updateUserSettingsDto: UpdateUserSettingsDto,
	) {
		return this.usersService.updateSettings(currentUser, updateUserSettingsDto);
	}

	/** The invited person's first step, while they are still on the temporary password. */
	@Post('me/activation')
	@HttpCode(HttpStatus.OK)
	activate(
		@CurrentUser() currentUser: ICurrentUser,
		@Body() activateAccountDto: ActivateAccountDto,
	) {
		return this.usersService.activate(currentUser, activateAccountDto);
	}

	@Get()
	@RequiredPermissions(DefinedUserPermissions.user.view)
	getUsers(@CurrentBusiness('id') businessId: string) {
		return this.usersService.getUsers(businessId);
	}

	@Post()
	@HttpCode(HttpStatus.CREATED)
	@RequiredPermissions(DefinedUserPermissions.user.add)
	invite(
		@Body() inviteUserDto: InviteUserDto,
		@CurrentBusiness('id') businessId: string,
		@CurrentUser() currentUser: ICurrentUser,
	) {
		return this.usersService.invite(inviteUserDto, businessId, currentUser);
	}
}
