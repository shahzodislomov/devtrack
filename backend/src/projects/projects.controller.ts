import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ProjectsService } from './projects.service.js';
import {
    createProjectSchema,
    updateProjectSchema,
    type CreateProjectDto,
    type UpdateProjectDto,
} from './projects.schema.js';

@Controller('projects')
export class ProjectsController {
    constructor(private readonly projectsService: ProjectsService) { }

    @Post()
    create(
        @CurrentUser('id') userId: string,
        @Body({ schema: createProjectSchema }) body: CreateProjectDto,
    ) {
        return this.projectsService.create(userId, body);
    }

    @Get()
    findMine(@CurrentUser('id') userId: string) {
        return this.projectsService.findMine(userId);
    }

    @Get(':projectId')
    findAccessible(
        @Param('projectId') projectId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.projectsService.findAccessible(userId, projectId);
    }

    @Patch(':projectId')
    update(
        @Param('projectId') projectId: string,
        @CurrentUser('id') userId: string,
        @Body({ schema: updateProjectSchema }) body: UpdateProjectDto,
    ) {
        return this.projectsService.update(projectId, userId, body);
    }

    @Delete(':projectId')
    @HttpCode(204)
    remove(
        @Param('projectId') projectId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.projectsService.remove(projectId, userId);
    }
}
