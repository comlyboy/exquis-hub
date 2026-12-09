import {
	Body,
	Controller,
	Get,
	HttpCode,
	HttpStatus,
	Post,
	UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { DefinedUserPermissions } from '../../constant/index.js';
import { RequiredPermissions } from '../../decorator/permission.decorator.js';
import { CurrentUser } from '../../decorator/user.decorator.js';
import { PermissionGuard } from '../../guard/permission.guard.js';
import { InviteUserDto } from './dto/user.dto.js';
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

	@Post()
	@HttpCode(HttpStatus.CREATED)
	@RequiredPermissions(DefinedUserPermissions.user.add)
	invite(
		@Body() inviteUserDto: InviteUserDto,
		@CurrentUser() currentUser: ICurrentUser,
	) {
		return this.usersService.invite(inviteUserDto, currentUser);
	}
}
