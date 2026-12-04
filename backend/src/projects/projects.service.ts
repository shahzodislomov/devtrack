import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProjectDto, UpdateProjectDto } from './projects.schema.js';

@Injectable()
export class ProjectsService {
    constructor(private readonly prisma: PrismaService) { }
    create(ownerId: string, dto: CreateProjectDto) {
        return this.prisma.project.create({
            data: {
                name: dto.name,
                description: dto.description,
                ownerId,
            },
            include: {
                owner: {
                    select: { id: true, name: true, email: true }
                }
            }
        }
        )
    }
    findMine(userId: string) {
        return this.prisma.project.findMany({
            where: {
                OR: [
                    { ownerId: userId },
                    { members: { some: { userId } } }
                ]
            }
        })
    }
    async findOwned(userId: string, projectId: string) {
        const project = await this.prisma.project.findFirst({
            where: {
                id: projectId,
                ownerId: userId,
            }
        })
        if (!project) {
            throw new NotFoundException('Project not found or access denied')
        }
        return project
    }
    async findAccessible(userId: string, projectId: string) {
        const project = await this.prisma.project.findFirst({
            where: {
                id: projectId,
                OR: [
                    { ownerId: userId },
                    { members: { some: { userId } } }
                ]
            }
        })
        if (!project) {
            throw new NotFoundException('Project not found or access denied')
        }
        return project
    }
    async update(projectId: string, userId: string, dto: UpdateProjectDto) {
        await this.findOwned(userId, projectId)
        return this.prisma.project.update({
            where: { id: projectId },
            data: {
                ...dto
            }
        })
    }
    async remove(projectId: string, userId: string) {
        await this.findOwned(userId, projectId)
        return this.prisma.project.delete({
            where: { id: projectId }
        })
    }
}
