import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ProjectsMembersService } from './project-members.service.js';
import {
    addMemberSchema,
    changeMemberRoleSchema,
    type AddMemberDto,
    type ChangeMemberRoleDto,
} from './project-members.schema.js';

@Controller('projects/:projectId/members')
export class ProjectMembersController {
    constructor(private readonly membersService: ProjectsMembersService) { }

    @Post()
    add(
        @Param('projectId') projectId: string,
        @CurrentUser('id') actingUserId: string,
        @Body({ schema: addMemberSchema }) body: AddMemberDto,
    ) {
        return this.membersService.add(projectId, actingUserId, body);
    }

    @Get()
    list(
        @Param('projectId') projectId: string,
        @CurrentUser('id') actingUserId: string,
    ) {
        return this.membersService.list(projectId, actingUserId);
    }

    @Patch(':memberId')
    updateRole(
        @Param('projectId') projectId: string,
        @Param('memberId') memberUserId: string,
        @CurrentUser('id') actingUserId: string,
        @Body({ schema: changeMemberRoleSchema }) body: ChangeMemberRoleDto,
    ) {
        return this.membersService.updateRole(projectId, actingUserId, memberUserId, body);
    }

    @Delete(':memberId')
    @HttpCode(204)
    remove(
        @Param('projectId') projectId: string,
        @Param('memberId') memberUserId: string,
        @CurrentUser('id') actingUserId: string,
    ) {
        return this.membersService.remove(projectId, actingUserId, memberUserId);
    }
}