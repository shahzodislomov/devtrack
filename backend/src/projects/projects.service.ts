import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProjectDto } from './projects.schema.js';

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
    async findAccessible(userId: string, projectId: string) {
        return this.prisma.project.findMany({
            where: {
                id: projectId,
                OR: [
                    { ownerId: userId },
                    { members: { some: { userId } } }
                ]
            }
        })
    }
}
