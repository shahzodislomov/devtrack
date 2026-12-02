import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { User } from './user.js';

@Injectable()
export class UsersRepository {
    constructor(private readonly prisma: PrismaService) { }

    findById(id: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id },
            select: { id: true, name: true, email: true },
        });
    }

    findByEmail(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { email },
            select: { id: true, name: true, email: true },
        });
    }

    async findCredentials(email: string): Promise<{ user: User; passwordHash: string } | null> {
        const record = await this.prisma.user.findUnique({
            where: { email },
            select: { id: true, name: true, email: true, passwordHash: true },
        });
        if (!record) {
            return null;
        }
        const { passwordHash, ...user } = record;
        return { user, passwordHash };
    }

    async create(data: { email: string; name: string; passwordHash: string }): Promise<User> {
        try {
            return await this.prisma.user.create({
                data,
                select: { id: true, name: true, email: true },
            });
        } catch (error) {
            if (isUniqueConstraintError(error)) {
                throw new ConflictException('Email already registered');
            }
            throw error;
        }
    }

    async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
        await this.prisma.user.update({ where: { id }, data: { passwordHash } });
    }
}

function isUniqueConstraintError(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}