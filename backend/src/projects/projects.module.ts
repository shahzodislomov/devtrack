import { Module } from '@nestjs/common';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';
import { ProjectsMembersService } from './project-members.service.js';
import { ProjectMembersController } from './project-members.controller.js';

@Module({
  controllers: [ProjectsController, ProjectMembersController],
  providers: [ProjectsService, ProjectsMembersService],
})
export class ProjectsModule { }
