import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	Patch,
	Post,
	UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { DefinedUserPermissions } from '../../constant/index.js';
import { RequiredPermissions } from '../../decorator/permission.decorator.js';
import { CurrentUser } from '../../decorator/user.decorator.js';
import { PermissionGuard } from '../../guard/permission.guard.js';
import { type ICurrentUser } from '../users/entities/user.interface.js';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto.js';
import { RolesService } from './roles.service.js';

const { role, user } = DefinedUserPermissions;

@Controller('roles')
@UseGuards(AuthGuard(), PermissionGuard)
export class RolesController {
	constructor(private readonly rolesService: RolesService) {}

	// Whoever invites or assigns people needs to see the roles to choose from, even without `role:view`.
	@Get()
	@RequiredPermissions(role.view, user.add, user.assignRole)
	getRoles(@CurrentUser() currentUser: ICurrentUser) {
		return this.rolesService.getRoles(currentUser);
	}

	@Get(':roleId')
	@RequiredPermissions(role.view, user.add, user.assignRole)
	getRole(
		@CurrentUser() currentUser: ICurrentUser,
		@Param('roleId') roleId: string,
	) {
		return this.rolesService.getRole(currentUser, roleId);
	}

	@Post()
	@HttpCode(HttpStatus.CREATED)
	@RequiredPermissions(role.add)
	createRole(
		@CurrentUser() currentUser: ICurrentUser,
		@Body() createRoleDto: CreateRoleDto,
	) {
		return this.rolesService.createRole(currentUser, createRoleDto);
	}

	@Patch(':roleId')
	@RequiredPermissions(role.edit)
	updateRole(
		@CurrentUser() currentUser: ICurrentUser,
		@Param('roleId') roleId: string,
		@Body() updateRoleDto: UpdateRoleDto,
	) {
		return this.rolesService.updateRole(currentUser, roleId, updateRoleDto);
	}

	@Delete(':roleId')
	@RequiredPermissions(role.delete)
	deleteRole(
		@CurrentUser() currentUser: ICurrentUser,
		@Param('roleId') roleId: string,
	) {
		return this.rolesService.deleteRole(currentUser, roleId);
	}
}
