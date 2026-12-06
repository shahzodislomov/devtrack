import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { AddMemberDto, ChangeMemberRoleDto } from "./project-members.schema.js";

@Injectable()
export class ProjectsMembersService {
    constructor(private readonly prisma: PrismaService) { }
    async add(projectId: string, actingUserId: string, dto: AddMemberDto) {
        await this.requireManager(projectId, actingUserId)
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email }
        })
        if (!user) {
            throw new NotFoundException('User not found')
        }
        return this.prisma.projectMember.upsert({
            where: {
                projectId_userId: {
                    projectId,
                    userId: user.id
                },
            },
            create: {
                projectId,
                userId: user.id,
                role: dto.role ?? 'MEMBER'
            },
            update: {
                role: dto.role ?? 'MEMBER'
            }
        })
    }
    async list(projectId: string, actingUserId: string) {
        await this.requireMember(projectId, actingUserId)
        return this.prisma.projectMember.findMany({
            where: { projectId },
            include: {
                user: {
                    select: { id: true, name: true, email: true }
                },
            },
            orderBy: { joinedAt: 'asc' }
        })
    }
    async updateRole(projectId: string, actingUserId: string, memberUserId: string, dto: ChangeMemberRoleDto) {
        await this.requireOwner(projectId, actingUserId)
        const member = await this.prisma.projectMember.findUnique({
            where: {
                projectId_userId: {
                    projectId,
                    userId: memberUserId,
                }
            }
        })
        if (!member) {
            throw new NotFoundException('Member not found')
        }
        if (member.role === 'OWNER') {
            const ownerCount = await this.prisma.projectMember.count({
                where: {
                    projectId,
                    role: 'OWNER'
                }
            })
            if (ownerCount <= 1) {
                throw new ForbiddenException('Cannot change role of the last owner')
            }
        }
        return this.prisma.projectMember.update({
            where: {
                projectId_userId: {
                    projectId,
                    userId: memberUserId,
                }
            },
            data: {
                role: dto.role
            }
        })
    }
    async remove(projectId: string, actingUserId: string, memberUserId: string) {
        await this.requireOwner(projectId, actingUserId)
        const member = await this.prisma.projectMember.findUnique({
            where: {
                projectId_userId: {
                    projectId,
                    userId: memberUserId
                }
            }
        })
        if (!member) {
            throw new NotFoundException('Member not found')
        }
        if (member.role === 'OWNER') {
            const ownerCount = await this.prisma.projectMember.count({
                where: {
                    projectId,
                    role: 'OWNER'
                }
            })
            if (ownerCount <= 1) {
                throw new ForbiddenException('Cannot remove the last owner')
            }
        }
        return this.prisma.projectMember.delete({
            where: {
                projectId_userId: {
                    projectId,
                    userId: memberUserId
                }
            }
        })
    }
    private async requireMember(projectId: string, userId: string) {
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
            throw new ForbiddenException()
        }
    }
    private async requireManager(projectId: string, userId: string) {
        const project = await this.prisma.project.findUnique({
            where: { id: projectId }
        })
        if (!project) {
            throw new NotFoundException('Project not found')
        }
        if (project.ownerId === userId) {
            return;
        }
        const membership = await this.prisma.projectMember.findUnique({
            where: {
                projectId_userId: {
                    projectId,
                    userId
                }
            }
        })
        if (membership?.role !== 'ADMIN') {
            throw new ForbiddenException()
        }
    }
    private async requireOwner(projectId: string, userId: string) {
        const project = await this.prisma.project.findUnique({
            where: {
                id: projectId
            }
        })
        if (!project) {
            throw new NotFoundException('Project not found')
        }
        if (project.ownerId !== userId) {
            throw new ForbiddenException()
        }
    }
}